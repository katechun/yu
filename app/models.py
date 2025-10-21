import os
import sqlite3
from typing import Any, Dict, List, Optional


class Database:
    def __init__(self, db_path: str) -> None:
        self.db_path = db_path
        os.makedirs(os.path.dirname(db_path), exist_ok=True)
        self.conn = sqlite3.connect(self.db_path, check_same_thread=False)
        self.conn.row_factory = sqlite3.Row
        self.conn.execute("PRAGMA foreign_keys = ON")

    def init_schema(self) -> None:
        cur = self.conn.cursor()
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS voyages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id TEXT NOT NULL,
                name TEXT,
                start_date TEXT,
                end_date TEXT
            )
            """
        )
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS catches (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id TEXT NOT NULL,
                species TEXT NOT NULL,
                weight REAL,
                length REAL,
                lat REAL,
                lng REAL,
                visibility TEXT NOT NULL DEFAULT 'private' CHECK (visibility IN ('public','private')),
                captured_at TEXT DEFAULT (datetime('now')),
                voyage_id INTEGER,
                created_at TEXT NOT NULL DEFAULT (datetime('now')),
                updated_at TEXT NOT NULL DEFAULT (datetime('now')),
                FOREIGN KEY (voyage_id) REFERENCES voyages(id) ON DELETE SET NULL
            )
            """
        )
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS catch_media (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                catch_id INTEGER NOT NULL,
                url TEXT NOT NULL,
                path TEXT,
                filename TEXT,
                stored_name TEXT,
                mime_type TEXT,
                size INTEGER,
                created_at TEXT NOT NULL DEFAULT (datetime('now')),
                FOREIGN KEY (catch_id) REFERENCES catches(id) ON DELETE CASCADE
            )
            """
        )
        cur.execute(
            """
            CREATE INDEX IF NOT EXISTS idx_catches_user_date ON catches(user_id, captured_at DESC)
            """
        )
        self.conn.commit()

    def create_voyage(self, user_id: str, name: str, start_date: Optional[str] = None, end_date: Optional[str] = None) -> int:
        cur = self.conn.cursor()
        cur.execute(
            "INSERT INTO voyages (user_id, name, start_date, end_date) VALUES (?,?,?,?)",
            (user_id, name, start_date, end_date),
        )
        self.conn.commit()
        return int(cur.lastrowid)

    def voyage_belongs_to_user(self, voyage_id: int, user_id: str) -> bool:
        cur = self.conn.cursor()
        cur.execute("SELECT 1 FROM voyages WHERE id = ? AND user_id = ?", (voyage_id, user_id))
        return cur.fetchone() is not None

    def create_catch(
        self,
        *,
        user_id: str,
        species: str,
        weight: Optional[float] = None,
        length: Optional[float] = None,
        lat: Optional[float] = None,
        lng: Optional[float] = None,
        visibility: str = "private",
        captured_at: Optional[str] = None,
        voyage_id: Optional[int] = None,
    ) -> int:
        cur = self.conn.cursor()
        cur.execute(
            """
            INSERT INTO catches (user_id, species, weight, length, lat, lng, visibility, captured_at, voyage_id)
            VALUES (?,?,?,?,?,?,?,?,?)
            """,
            (user_id, species, weight, length, lat, lng, visibility, captured_at, voyage_id),
        )
        self.conn.commit()
        return int(cur.lastrowid)

    def add_media(self, catch_id: int, media: List[Dict[str, Any]]) -> None:
        cur = self.conn.cursor()
        for m in media:
            cur.execute(
                """
                INSERT INTO catch_media (catch_id, url, path, filename, stored_name, mime_type, size)
                VALUES (?,?,?,?,?,?,?)
                """,
                (
                    catch_id,
                    m.get("url"),
                    m.get("path"),
                    m.get("filename"),
                    m.get("stored_name"),
                    m.get("mime_type"),
                    int(m.get("size") or 0),
                ),
            )
        self.conn.commit()

    def get_catch(self, catch_id: int) -> Optional[Dict[str, Any]]:
        cur = self.conn.cursor()
        cur.execute("SELECT * FROM catches WHERE id = ?", (catch_id,))
        row = cur.fetchone()
        if not row:
            return None
        catch = dict(row)
        catch["media"] = self.get_media_for_catch(catch_id)
        return catch

    def get_media_for_catch(self, catch_id: int) -> List[Dict[str, Any]]:
        cur = self.conn.cursor()
        cur.execute("SELECT id, url, filename, stored_name, mime_type, size FROM catch_media WHERE catch_id = ? ORDER BY id ASC", (catch_id,))
        return [dict(r) for r in cur.fetchall()]

    def list_catches(
        self,
        *,
        requester_user_id: Optional[str],
        requester_role: str,
        user_id: Optional[str] = None,
        limit: int = 50,
        offset: int = 0,
    ) -> List[Dict[str, Any]]:
        params: List[Any] = []
        where: List[str] = []

        # Determine visibility rules
        if requester_role == "admin":
            if user_id:
                where.append("user_id = ?")
                params.append(user_id)
            # else admin can see all
        else:
            if user_id and requester_user_id == user_id:
                where.append("user_id = ?")
                params.append(user_id)
            elif user_id and requester_user_id != user_id:
                where.append("user_id = ? AND visibility = 'public'")
                params.append(user_id)
            else:
                # default: show own catches if requester known, else only public catches
                if requester_user_id:
                    where.append("user_id = ?")
                    params.append(requester_user_id)
                else:
                    where.append("visibility = 'public'")
        sql = "SELECT * FROM catches"
        if where:
            sql += " WHERE " + " AND ".join(where)
        sql += " ORDER BY captured_at DESC, id DESC LIMIT ? OFFSET ?"
        params.extend([limit, offset])
        cur = self.conn.cursor()
        cur.execute(sql, params)
        rows = cur.fetchall()
        result: List[Dict[str, Any]] = []
        for r in rows:
            catch = dict(r)
            catch["media"] = self.get_media_for_catch(catch["id"])
            result.append(catch)
        return result

    def update_catch(self, catch_id: int, fields: Dict[str, Any]) -> None:
        if not fields:
            return
        allowed = {"species", "weight", "length", "lat", "lng", "visibility", "captured_at", "voyage_id"}
        sets = []
        params: List[Any] = []
        for k, v in fields.items():
            if k in allowed:
                sets.append(f"{k} = ?")
                params.append(v)
        if not sets:
            return
        sets.append("updated_at = datetime('now')")
        sql = "UPDATE catches SET " + ", ".join(sets) + " WHERE id = ?"
        params.append(catch_id)
        cur = self.conn.cursor()
        cur.execute(sql, params)
        self.conn.commit()
