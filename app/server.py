import json
import os
import sys
import traceback
from wsgiref.simple_server import make_server
from urllib.parse import parse_qs
import cgi
import mimetypes

from .models import Database
from .storage.local import LocalStorage


DB_PATH = os.environ.get("DB_PATH", os.path.join(os.path.dirname(__file__), "data", "app.sqlite3"))
MEDIA_ROOT = os.environ.get("MEDIA_ROOT", os.path.join(os.path.dirname(__file__), "..", "storage"))
STORAGE_BACKEND = os.environ.get("STORAGE_BACKEND", "local")


def json_response(start_response, status_code: int, data):
    payload = json.dumps(data).encode("utf-8")
    headers = [("Content-Type", "application/json"), ("Content-Length", str(len(payload))) ]
    start_response(f"{status_code} {status_message(status_code)}", headers)
    return [payload]


def text_response(start_response, status_code: int, text: str, content_type: str = "text/plain"):
    payload = text.encode("utf-8")
    headers = [("Content-Type", content_type), ("Content-Length", str(len(payload)))]
    start_response(f"{status_code} {status_message(status_code)}", headers)
    return [payload]


def status_message(code: int) -> str:
    return {
        200: "OK",
        201: "Created",
        204: "No Content",
        400: "Bad Request",
        401: "Unauthorized",
        403: "Forbidden",
        404: "Not Found",
        405: "Method Not Allowed",
        500: "Internal Server Error",
    }.get(code, "OK")


def get_auth(environ):
    user_id = environ.get("HTTP_X_USER_ID")
    role = environ.get("HTTP_X_USER_ROLE", "user")
    return user_id, role


# Initialize global singletons
_db = Database(DB_PATH)
_db.init_schema()
_storage = LocalStorage(base_dir=os.path.abspath(MEDIA_ROOT))


# Helper: serve media files if using LocalStorage

def serve_media(environ, start_response):
    path_info = environ.get("PATH_INFO", "")
    if not path_info.startswith("/media/"):
        return json_response(start_response, 404, {"error": "Not Found"})
    stored_name = path_info.split("/media/", 1)[1]
    safe_name = os.path.basename(stored_name)
    file_path = _storage.resolve_path(safe_name)
    if not os.path.exists(file_path):
        return json_response(start_response, 404, {"error": "File not found"})
    ctype = mimetypes.guess_type(file_path)[0] or "application/octet-stream"
    try:
        with open(file_path, "rb") as f:
            data = f.read()
        headers = [("Content-Type", ctype), ("Content-Length", str(len(data)))]
        start_response("200 OK", headers)
        return [data]
    except Exception:
        return json_response(start_response, 500, {"error": "Failed to read file"})


# Validation helpers

def parse_float(value, name, errors, min_value=None, max_value=None):
    if value is None or value == "":
        return None
    try:
        f = float(value)
        if min_value is not None and f < min_value:
            errors.append(f"{name} must be >= {min_value}")
        if max_value is not None and f > max_value:
            errors.append(f"{name} must be <= {max_value}")
        return f
    except ValueError:
        errors.append(f"{name} must be a number")
        return None


def handle_create_catch(environ, start_response):
    user_id, role = get_auth(environ)
    if not user_id:
        return json_response(start_response, 401, {"error": "Missing X-User-Id header"})

    ctype = environ.get("CONTENT_TYPE", "")
    errors = []
    fields = {}
    files = []

    if ctype.startswith("multipart/form-data"):
        form = cgi.FieldStorage(fp=environ["wsgi.input"], environ=environ, keep_blank_values=True)
        for key in form.keys():
            item = form[key]
            # If this is a list of files or fields with the same name
            if isinstance(item, list):
                for it in item:
                    if getattr(it, 'filename', None):
                        files.append(it)
                    else:
                        fields[key] = it.value
            else:
                if getattr(item, 'filename', None):
                    files.append(item)
                else:
                    fields[key] = item.value
    elif ctype.startswith("application/json") or ctype == "":
        try:
            request_body_size = int(environ.get("CONTENT_LENGTH", 0) or 0)
        except ValueError:
            request_body_size = 0
        body = environ["wsgi.input"].read(request_body_size) if request_body_size > 0 else b""
        if body:
            try:
                fields = json.loads(body.decode("utf-8"))
            except Exception:
                return json_response(start_response, 400, {"error": "Invalid JSON body"})
    else:
        return json_response(start_response, 400, {"error": f"Unsupported Content-Type: {ctype}"})

    species = (fields.get("species") or "").strip()
    if not species:
        errors.append("species is required")

    visibility = (fields.get("visibility") or "private").strip().lower()
    if visibility not in ("public", "private"):
        errors.append("visibility must be 'public' or 'private'")

    weight = parse_float(fields.get("weight"), "weight", errors)
    length = parse_float(fields.get("length"), "length", errors)

    lat = parse_float(fields.get("lat"), "lat", errors, -90.0, 90.0)
    lng = parse_float(fields.get("lng"), "lng", errors, -180.0, 180.0)
    if (lat is None) ^ (lng is None):
        errors.append("lat and lng must both be provided together")

    captured_at = fields.get("captured_at")

    voyage_id_value = fields.get("voyage_id")
    voyage_id = None
    if voyage_id_value not in (None, ""):
        try:
            voyage_id = int(voyage_id_value)
        except ValueError:
            errors.append("voyage_id must be an integer")

    if voyage_id is not None:
        if not _db.voyage_belongs_to_user(voyage_id, user_id):
            errors.append("voyage_id does not exist or does not belong to the user")

    if errors:
        return json_response(start_response, 400, {"errors": errors})

    try:
        catch_id = _db.create_catch(
            user_id=user_id,
            species=species,
            weight=weight,
            length=length,
            lat=lat,
            lng=lng,
            visibility=visibility,
            captured_at=captured_at,
            voyage_id=voyage_id,
        )

        saved_media = []
        for f in files:
            info = _storage.save_file(f.file, getattr(f, 'filename', 'upload'), f.type or "application/octet-stream")
            saved_media.append(info)
        if saved_media:
            _db.add_media(catch_id, saved_media)

        created = _db.get_catch(catch_id)
        return json_response(start_response, 201, created)
    except Exception as e:
        traceback.print_exc()
        return json_response(start_response, 500, {"error": "Failed to create catch"})


def handle_list_catches(environ, start_response):
    user_id, role = get_auth(environ)
    query = parse_qs(environ.get("QUERY_STRING", ""))
    target_user = None
    if "user_id" in query:
        target_user = query["user_id"][0]

    limit = int(query.get("limit", ["50"])[0])
    offset = int(query.get("offset", ["0"])[0])

    catches = _db.list_catches(
        requester_user_id=user_id,
        requester_role=role or "user",
        user_id=target_user,
        limit=limit,
        offset=offset,
    )
    return json_response(start_response, 200, {"items": catches, "count": len(catches)})


def handle_get_catch(environ, start_response, catch_id: int):
    user_id, role = get_auth(environ)
    item = _db.get_catch(catch_id)
    if not item:
        return json_response(start_response, 404, {"error": "Catch not found"})
    if role != "admin":
        if user_id != item.get("user_id") and item.get("visibility") != "public":
            return json_response(start_response, 403, {"error": "Forbidden"})
    return json_response(start_response, 200, item)


def handle_update_catch(environ, start_response, catch_id: int):
    user_id, role = get_auth(environ)
    item = _db.get_catch(catch_id)
    if not item:
        return json_response(start_response, 404, {"error": "Catch not found"})
    if role != "admin" and user_id != item.get("user_id"):
        return json_response(start_response, 403, {"error": "Forbidden"})

    try:
        request_body_size = int(environ.get("CONTENT_LENGTH", 0) or 0)
    except ValueError:
        request_body_size = 0
    body = environ["wsgi.input"].read(request_body_size) if request_body_size > 0 else b""
    try:
        fields = json.loads(body.decode("utf-8")) if body else {}
    except Exception:
        return json_response(start_response, 400, {"error": "Invalid JSON body"})

    errors = []
    updates = {}
    if "species" in fields:
        if not (fields.get("species") or "").strip():
            errors.append("species cannot be empty")
        else:
            updates["species"] = fields.get("species").strip()
    if "visibility" in fields:
        vis = (fields.get("visibility") or "").strip().lower()
        if vis not in ("public", "private"):
            errors.append("visibility must be 'public' or 'private'")
        else:
            updates["visibility"] = vis
    if "weight" in fields:
        try:
            updates["weight"] = float(fields.get("weight")) if fields.get("weight") is not None else None
        except (ValueError, TypeError):
            errors.append("weight must be a number")
    if "length" in fields:
        try:
            updates["length"] = float(fields.get("length")) if fields.get("length") is not None else None
        except (ValueError, TypeError):
            errors.append("length must be a number")
    lat_present = "lat" in fields
    lng_present = "lng" in fields
    if lat_present or lng_present:
        try:
            lat = float(fields.get("lat")) if lat_present else None
            lng = float(fields.get("lng")) if lng_present else None
            if (lat is None) ^ (lng is None):
                errors.append("lat and lng must both be provided together")
            else:
                if lat is not None and (lat < -90.0 or lat > 90.0):
                    errors.append("lat must be between -90 and 90")
                if lng is not None and (lng < -180.0 or lng > 180.0):
                    errors.append("lng must be between -180 and 180")
                updates["lat"] = lat
                updates["lng"] = lng
        except (ValueError, TypeError):
            errors.append("lat/lng must be numbers")
    if "captured_at" in fields:
        updates["captured_at"] = fields.get("captured_at")
    if errors:
        return json_response(start_response, 400, {"errors": errors})

    _db.update_catch(catch_id, updates)
    updated = _db.get_catch(catch_id)
    return json_response(start_response, 200, updated)


def app(environ, start_response):
    try:
        path = environ.get("PATH_INFO", "")
        method = environ.get("REQUEST_METHOD", "GET").upper()

        if path == "/health":
            return text_response(start_response, 200, "ok")

        if path.startswith("/media/"):
            return serve_media(environ, start_response)

        if path == "/catches" and method == "POST":
            return handle_create_catch(environ, start_response)
        if path == "/catches" and method == "GET":
            return handle_list_catches(environ, start_response)
        if path.startswith("/catches/") and method == "GET":
            try:
                cid = int(path.rsplit("/", 1)[1])
            except ValueError:
                return json_response(start_response, 404, {"error": "Not Found"})
            return handle_get_catch(environ, start_response, cid)
        if path.startswith("/catches/") and method == "PATCH":
            try:
                cid = int(path.rsplit("/", 1)[1])
            except ValueError:
                return json_response(start_response, 404, {"error": "Not Found"})
            return handle_update_catch(environ, start_response, cid)

        return json_response(start_response, 404, {"error": "Not Found"})
    except Exception as e:
        traceback.print_exc()
        return json_response(start_response, 500, {"error": "Internal Server Error"})


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "8000"))
    with make_server("0.0.0.0", port, app) as httpd:
        sa = httpd.socket.getsockname()
        print(f"Serving on port {sa[1]}...")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("Shutting down.")
