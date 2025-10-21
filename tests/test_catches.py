import os
import shutil
import threading
import time
import json
import unittest
from urllib import request, parse
from wsgiref.simple_server import make_server


def start_test_server(env_overrides=None):
    # Set environment before importing the app
    if env_overrides:
        os.environ.update(env_overrides)
    from app import server as srv

    # Override storage location if provided
    media_root = os.environ.get("MEDIA_ROOT")
    if media_root:
        from app.storage.local import LocalStorage
        srv._storage = LocalStorage(base_dir=media_root)

    httpd = make_server("127.0.0.1", 0, srv.app)
    port = httpd.server_port

    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()

    # Give the server a moment to start
    time.sleep(0.1)

    return srv, httpd, port


def stop_test_server(httpd):
    httpd.shutdown()


def encode_multipart(fields, files):
    boundary = "----WebKitFormBoundary7MA4YWxkTrZu0gW"
    crlf = "\r\n"
    lines = []
    for name, value in fields.items():
        lines.append(f"--{boundary}")
        lines.append(f'Content-Disposition: form-data; name="{name}"')
        lines.append("")
        lines.append(str(value))
    for (name, filename, content, content_type) in files:
        lines.append(f"--{boundary}")
        lines.append(
            f'Content-Disposition: form-data; name="{name}"; filename="{filename}"'
        )
        lines.append(f"Content-Type: {content_type}")
        lines.append("")
        lines.append(content)
    lines.append(f"--{boundary}--")
    lines.append("")

    body = b""
    for item in lines:
        if isinstance(item, bytes):
            body += item + crlf.encode()
        else:
            body += item.encode() + crlf.encode()
    content_type = f"multipart/form-data; boundary={boundary}"
    return content_type, body


class TestCatchAPI(unittest.TestCase):
    def setUp(self):
        self.tmpdir = os.path.join(os.path.dirname(__file__), "..", "tmp_test1")
        self.tmpdir = os.path.abspath(self.tmpdir)
        self.db_path = os.path.join(self.tmpdir, "db.sqlite3")
        self.media_root = os.path.join(self.tmpdir, "media")
        os.makedirs(self.media_root, exist_ok=True)
        os.makedirs(os.path.dirname(self.db_path), exist_ok=True)
        self.srv, self.httpd, self.port = start_test_server(
            {
                "DB_PATH": self.db_path,
                "MEDIA_ROOT": self.media_root,
            }
        )

    def tearDown(self):
        stop_test_server(self.httpd)
        shutil.rmtree(self.tmpdir, ignore_errors=True)

    def _request(self, method, path, headers=None, data=None):
        url = f"http://127.0.0.1:{self.port}{path}"
        req = request.Request(url, method=method)
        if headers:
            for k, v in headers.items():
                req.add_header(k, v)
        if data is not None:
            req.data = data
        try:
            with request.urlopen(req, timeout=5) as resp:
                return resp.status, resp.read(), resp.headers
        except Exception as e:
            if hasattr(e, 'code'):
                return e.code, e.read(), getattr(e, 'headers', {})
            raise

    def test_create_catch_with_multiple_photos(self):
        fields = {
            "species": "Tuna",
            "visibility": "public",
            "weight": "12.5",
            "length": "100.2",
            "lat": "34.05",
            "lng": "-118.25",
        }
        files = [
            ("media", "photo1.jpg", b"fakejpegdata1", "image/jpeg"),
            ("media", "photo2.png", b"fakepngdata2", "image/png"),
        ]
        ctype, body = encode_multipart(fields, files)
        status, resp_body, headers = self._request(
            "POST",
            "/catches",
            headers={
                "Content-Type": ctype,
                "X-User-Id": "user1",
            },
            data=body,
        )
        self.assertEqual(status, 201, resp_body)
        payload = json.loads(resp_body.decode())
        self.assertEqual(payload["species"], "Tuna")
        self.assertEqual(payload["visibility"], "public")
        self.assertIn("media", payload)
        self.assertEqual(len(payload["media"]), 2)
        # Check files stored on disk
        for m in payload["media"]:
            stored_name = m["stored_name"]
            self.assertTrue(os.path.exists(os.path.join(self.media_root, stored_name)))

        # List catches for the same user
        status, list_body, _ = self._request(
            "GET",
            "/catches",
            headers={"X-User-Id": "user1"},
        )
        self.assertEqual(status, 200)
        data = json.loads(list_body.decode())
        self.assertEqual(data["count"], 1)

    def test_access_rules_public_private_and_admin(self):
        # Create one private and one public catch for userA
        for visibility in ["private", "public"]:
            fields = {
                "species": f"Bass-{visibility}",
                "visibility": visibility,
            }
            ctype, body = encode_multipart(fields, [])
            status, resp_body, _ = self._request(
                "POST",
                "/catches",
                headers={
                    "Content-Type": ctype,
                    "X-User-Id": "userA",
                },
                data=body,
            )
            self.assertEqual(status, 201, resp_body)

        # As owner, should see both
        status, body, _ = self._request(
            "GET",
            "/catches",
            headers={"X-User-Id": "userA"},
        )
        self.assertEqual(status, 200)
        data = json.loads(body.decode())
        self.assertEqual(data["count"], 2)

        # As other user, querying userA, should only see public
        status, body, _ = self._request(
            "GET",
            "/catches?user_id=userA",
            headers={"X-User-Id": "userB"},
        )
        self.assertEqual(status, 200)
        data = json.loads(body.decode())
        self.assertEqual(data["count"], 1)
        self.assertEqual(data["items"][0]["visibility"], "public")

        # As admin, should see all when querying userA
        status, body, _ = self._request(
            "GET",
            "/catches?user_id=userA",
            headers={"X-User-Id": "adminUser", "X-User-Role": "admin"},
        )
        self.assertEqual(status, 200)
        data = json.loads(body.decode())
        self.assertEqual(data["count"], 2)


class MockStorage:
    def __init__(self):
        self.saved = []

    def save_file(self, fileobj, filename, content_type):
        data = fileobj.read()
        info = {
            "url": f"mock:///{filename}",
            "path": None,
            "filename": filename,
            "stored_name": filename,
            "mime_type": content_type,
            "size": len(data),
        }
        self.saved.append(info)
        return info

    def url_for(self, stored_name: str) -> str:
        return f"mock:///{stored_name}"


class TestMediaHandlingWithMockStorage(unittest.TestCase):
    def setUp(self):
        # Ensure isolated DB
        self.tmpdir = os.path.join(os.path.dirname(__file__), "..", "tmp_test2")
        self.tmpdir = os.path.abspath(self.tmpdir)
        self.db_path = os.path.join(self.tmpdir, "db.sqlite3")
        os.makedirs(os.path.dirname(self.db_path), exist_ok=True)
        os.environ.update({"DB_PATH": self.db_path})
        from app import server as srv
        self.srv = srv
        # Reinitialize database for isolated tests
        from app.models import Database
        self.srv._db = Database(self.db_path)
        self.srv._db.init_schema()
        # Patch storage
        self.mock_storage = MockStorage()
        self.srv._storage = self.mock_storage

        self.httpd = make_server("127.0.0.1", 0, self.srv.app)
        self.port = self.httpd.server_port
        self.t = threading.Thread(target=self.httpd.serve_forever, daemon=True)
        self.t.start()
        time.sleep(0.05)

    def tearDown(self):
        self.httpd.shutdown()
        shutil.rmtree(self.tmpdir, ignore_errors=True)

    def _request(self, method, path, headers=None, data=None):
        url = f"http://127.0.0.1:{self.port}{path}"
        req = request.Request(url, method=method)
        if headers:
            for k, v in headers.items():
                req.add_header(k, v)
        if data is not None:
            req.data = data
        try:
            with request.urlopen(req, timeout=5) as resp:
                return resp.status, resp.read(), resp.headers
        except Exception as e:
            if hasattr(e, 'code'):
                return e.code, e.read(), getattr(e, 'headers', {})
            raise

    def test_media_saved_via_mock_storage(self):
        fields = {"species": "Salmon"}
        files = [("media", "img.jpg", b"jpgdata", "image/jpeg")]
        ctype, body = encode_multipart(fields, files)
        status, resp_body, _ = self._request(
            "POST",
            "/catches",
            headers={
                "Content-Type": ctype,
                "X-User-Id": "user1",
            },
            data=body,
        )
        self.assertEqual(status, 201, resp_body)
        payload = json.loads(resp_body.decode())
        self.assertEqual(len(payload.get("media", [])), 1)
        self.assertTrue(payload["media"][0]["url"].startswith("mock:///"))


if __name__ == "__main__":
    unittest.main()
