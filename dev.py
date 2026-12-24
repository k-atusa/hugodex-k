#!/usr/bin/env python3
"""Local development server and REST API for hugodex-k."""

from __future__ import annotations

import argparse
import json
import mimetypes
import re
import shutil
import threading
import time
import urllib.parse
import webbrowser
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

DEFAULT_PORT = 3000
HOST = "127.0.0.1"

ROOT_DIR = Path(__file__).resolve().parent
STATIC_DIR = ROOT_DIR / "static"
PUBLIC_DIR = ROOT_DIR / "public"
POSTS_DIR = ROOT_DIR / "content" / "posts"

IMAGE_EXTS = (".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg")

mimetypes.init()
CUSTOM_MIMETYPES = {
    ".html": "text/html; charset=utf-8",
    ".htm": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".mjs": "application/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif": "image/gif",
    ".webp": "image/webp",
    ".ico": "image/x-icon",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
    ".ttf": "font/ttf",
    ".otf": "font/otf",
    ".md": "text/markdown; charset=utf-8",
    ".txt": "text/plain; charset=utf-8",
}


# -----------------------------------------------------------------------------
# Front Matter Parsing & Serialization
# -----------------------------------------------------------------------------
def parse_scalar(val_str: str):
    s = val_str.strip()
    low = s.lower()
    if low == "true":
        return True
    if low == "false":
        return False
    if low in ("null", "~"):
        return None

    if len(s) >= 2 and s[0] == '"' and s[-1] == '"':
        try:
            return json.loads(s)
        except Exception:
            return s[1:-1]

    if len(s) >= 2 and s[0] == "'" and s[-1] == "'":
        return s[1:-1].replace("''", "'")

    if s.startswith("[") and s.endswith("]"):
        try:
            return json.loads(s)
        except Exception:
            inner = s[1:-1].strip()
            if not inner:
                return []
            items = []
            curr: list[str] = []
            in_quote = False
            q_char = ""
            escaped = False
            for ch in inner:
                if escaped:
                    curr.append(ch)
                    escaped = False
                    continue
                if ch == "\\" and in_quote and q_char == '"':
                    curr.append(ch)
                    escaped = True
                    continue
                if ch in ('"', "'"):
                    if not in_quote:
                        in_quote = True
                        q_char = ch
                    elif ch == q_char:
                        in_quote = False
                    curr.append(ch)
                elif ch == "," and not in_quote:
                    items.append("".join(curr).strip())
                    curr = []
                else:
                    curr.append(ch)
            if curr:
                items.append("".join(curr).strip())
            return [parse_scalar(item) for item in items if item]

    if re.match(r"^-?\d+$", s):
        try:
            return int(s)
        except ValueError:
            pass

    if re.match(r"^-?\d+\.\d+$", s):
        try:
            return float(s)
        except ValueError:
            pass

    return s


def strip_inline_comment(val: str) -> str:
    in_quote = False
    q_char = ""
    escaped = False
    for idx, ch in enumerate(val):
        if escaped:
            escaped = False
            continue
        if ch == "\\" and in_quote and q_char == '"':
            escaped = True
            continue
        if ch in ('"', "'"):
            if not in_quote:
                in_quote = True
                q_char = ch
            elif ch == q_char:
                in_quote = False
        elif ch == "#" and not in_quote and (idx == 0 or val[idx - 1].isspace()):
            return val[:idx].rstrip()
    return val


def parse_yaml_frontmatter(fm_text: str) -> dict:
    data: dict = {}
    lines = fm_text.splitlines()
    i = 0
    while i < len(lines):
        raw = lines[i]
        line = raw.strip()
        i += 1
        if not line or line.startswith("#") or ":" not in line:
            continue
        key, val = line.split(":", 1)
        key = key.strip()
        val = strip_inline_comment(val.strip())
        if not val:
            items = []
            while i < len(lines):
                nxt = lines[i].strip()
                if not nxt:
                    i += 1
                    continue
                if nxt.startswith("- "):
                    items.append(parse_scalar(strip_inline_comment(nxt[2:].strip())))
                    i += 1
                else:
                    break
            data[key] = items
        else:
            data[key] = parse_scalar(val)
    return data


def parse_post_file(content_str: str) -> tuple[dict, str]:
    content_str = content_str.lstrip("\ufeff")
    lines = content_str.splitlines(keepends=True)
    if not lines or lines[0].strip() != "---":
        return {}, content_str

    end_idx = -1
    for idx in range(1, len(lines)):
        if lines[idx].strip() == "---":
            end_idx = idx
            break

    if end_idx == -1:
        return {}, content_str

    fm = parse_yaml_frontmatter("".join(lines[1:end_idx]))
    body = "".join(lines[end_idx + 1 :]).lstrip("\r\n")
    return fm, body


def extract_single_category(fm: dict) -> str:
    cats = fm.get("categories")
    if isinstance(cats, list) and cats:
        return str(cats[0]).strip()
    if isinstance(cats, str) and cats.strip():
        return cats.strip()
    cat = fm.get("category")
    if isinstance(cat, str) and cat.strip():
        return cat.strip()
    return ""


def normalize_frontmatter(fm: dict, slug: str, fill_defaults: bool = False) -> dict:
    out = dict(fm)
    if fill_defaults:
        if not str(out.get("title") or "").strip():
            out["title"] = slug
        if not out.get("date"):
            out["date"] = datetime.now().astimezone().isoformat(timespec="seconds")
        if "draft" not in out:
            out["draft"] = False

    category = extract_single_category(out)
    out.pop("category", None)
    out["categories"] = [category] if category else []

    tags = out.get("tags")
    if isinstance(tags, str):
        out["tags"] = [t.strip() for t in tags.split(",") if t.strip()]
    elif isinstance(tags, list):
        out["tags"] = [str(t).strip() for t in tags if str(t).strip()]
    elif fill_defaults:
        out["tags"] = []

    if "description" in out and not str(out["description"] or "").strip():
        out.pop("description", None)

    return out


def serialize_yaml(data: dict) -> str:
    lines = ["---"]
    preferred = [
        "title",
        "date",
        "draft",
        "categories",
        "tags",
        "description",
        "math",
        "mermaid",
    ]
    keys = [k for k in preferred if k in data] + [k for k in data if k not in preferred]

    for key in keys:
        val = data[key]
        if isinstance(val, bool):
            lines.append(f"{key}: {'true' if val else 'false'}")
        elif isinstance(val, (int, float)):
            lines.append(f"{key}: {val}")
        elif isinstance(val, list):
            items = []
            for item in val:
                if isinstance(item, bool):
                    items.append("true" if item else "false")
                elif isinstance(item, (int, float)):
                    items.append(str(item))
                else:
                    items.append(json.dumps(str(item), ensure_ascii=False))
            lines.append(f"{key}: [{', '.join(items)}]")
        elif isinstance(val, str):
            if key in ("title", "description", "category"):
                lines.append(f"{key}: {json.dumps(val, ensure_ascii=False)}")
            elif re.match(
                r"^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:\s?(?:Z|[+-]\d{2}:?\d{2}))?)?$",
                val,
            ):
                lines.append(f"{key}: {val}")
            elif (
                any(c in val for c in (":", '"', "'", "#", "{", "}", "[", "]", "\n"))
                or val.startswith(("- ", "? ", "*", "&", "!", "%", "@", "`", "|", ">"))
                or val in ("-", "?")
                or val.strip() != val
                or val.lower() in ("true", "false", "null", "~", "none", "")
            ):
                lines.append(f"{key}: {json.dumps(val, ensure_ascii=False)}")
            else:
                lines.append(f"{key}: {val}")
        elif val is None:
            lines.append(f"{key}: null")
        else:
            lines.append(f"{key}: {json.dumps(val, ensure_ascii=False)}")

    lines.append("---")
    return "\n".join(lines)


# -----------------------------------------------------------------------------
# Path & Post Helpers
# -----------------------------------------------------------------------------
def is_within(child: Path, parent: Path) -> bool:
    try:
        child_r = child.resolve()
        parent_r = parent.resolve()
        return parent_r in child_r.parents
    except Exception:
        return False


def sanitize_slug(raw_slug: str) -> str:
    slug = raw_slug.strip()
    if not slug or slug in (".", "..") or "/" in slug or "\\" in slug or "\x00" in slug:
        return ""
    slug = re.sub(r"[^a-zA-Z0-9가-힣._-]", "-", slug)
    slug = re.sub(r"-+", "-", slug).strip(".-")
    return slug


def sanitize_filename(raw_name: str) -> str:
    name = urllib.parse.unquote(raw_name).replace("\\", "/").split("/")[-1].strip()
    name = name.replace("\x00", "")
    if not name or name in (".", ".."):
        return ""
    if name.startswith("."):
        name = name.lstrip(".")
    if not name or name.lower().endswith(".md"):
        return ""
    return name


def sanitize_category_dir(raw_category: str) -> str:
    cat = re.sub(r'[<>:"/\\|?*\x00-\x1f]', "", raw_category or "")
    cat = re.sub(r"\s+", " ", cat).strip().strip(".")
    if not cat or cat in (".", ".."):
        return ""
    return cat


def is_post_bundle(directory: Path) -> bool:
    return directory.is_dir() and any(
        (directory / name).is_file() for name in ("index.md", "index.ko.md", "index.en.md")
    )


def iter_post_dirs() -> list[tuple[Path, str]]:
    results: list[tuple[Path, str]] = []
    if not POSTS_DIR.exists():
        return results

    for item in sorted(POSTS_DIR.iterdir()):
        if not item.is_dir() or item.name.startswith("."):
            continue
        if is_post_bundle(item):
            results.append((item, ""))
            continue
        for child in sorted(item.iterdir()):
            if not child.is_dir() or child.name.startswith("."):
                continue
            if is_post_bundle(child):
                results.append((child, item.name))
    return results


def find_post_dir(slug: str) -> tuple[Path | None, str]:
    if not POSTS_DIR.exists() or not slug:
        return None, ""
    if "/" in slug or "\\" in slug or "\x00" in slug or slug in (".", ".."):
        return None, ""
    direct = POSTS_DIR / slug
    if is_post_bundle(direct) and is_within(direct, POSTS_DIR):
        return direct, ""
    for cat_dir in sorted(POSTS_DIR.iterdir()):
        if not cat_dir.is_dir() or cat_dir.name.startswith("."):
            continue
        candidate = cat_dir / slug
        if is_post_bundle(candidate) and is_within(candidate, POSTS_DIR):
            return candidate, cat_dir.name
    return None, ""


def prune_empty_category_dir(folder: Path):
    try:
        if folder != POSTS_DIR and is_within(folder, POSTS_DIR) and folder.is_dir():
            if not any(folder.iterdir()):
                folder.rmdir()
    except Exception:
        pass


def sync_post_folder(post_dir: Path, slug: str, category: str) -> tuple[Path, str]:
    cat_folder = sanitize_category_dir(category)
    target_dir = (POSTS_DIR / cat_folder / slug) if cat_folder else (POSTS_DIR / slug)
    if not is_within(target_dir, POSTS_DIR):
        raise ValueError("Invalid target category directory")
    if post_dir.resolve() == target_dir.resolve():
        return post_dir, cat_folder
    if target_dir.exists():
        raise FileExistsError(f"Post '{slug}' already exists in '{cat_folder or 'root'}'")

    target_dir.parent.mkdir(parents=True, exist_ok=True)
    old_parent = post_dir.parent
    shutil.move(str(post_dir), str(target_dir))
    prune_empty_category_dir(old_parent)
    return target_dir, cat_folder


def get_post_rel_folder(slug: str, category_folder: str) -> str:
    return f"{category_folder}/{slug}" if category_folder else slug


def get_post_files_list(post_dir: Path) -> list[str]:
    files: list[str] = []
    try:
        for item in sorted(post_dir.iterdir()):
            if item.is_file() and not item.name.endswith(".md") and not item.name.startswith("."):
                files.append(item.name)
    except Exception:
        pass
    return files


def detect_thumbnail(post_dir: Path, slug: str) -> str | None:
    try:
        for item in sorted(post_dir.iterdir()):
            if item.is_file() and item.suffix.lower() in IMAGE_EXTS:
                return f"/posts/{urllib.parse.quote(slug)}/{urllib.parse.quote(item.name)}"
    except Exception:
        pass
    return None


def scan_all_posts() -> list[dict]:
    posts: list[dict] = []
    for item, cat_folder in iter_post_dirs():
        target_file = None
        default_lang = "ko"
        if (item / "index.md").exists():
            target_file = item / "index.md"
            default_lang = "ko"
        elif (item / "index.ko.md").exists():
            target_file = item / "index.ko.md"
            default_lang = "ko"
        elif (item / "index.en.md").exists():
            target_file = item / "index.en.md"
            default_lang = "en"

        if not target_file:
            continue

        slug = item.name
        try:
            content_str = target_file.read_text(encoding="utf-8", errors="replace")
            fm, _ = parse_post_file(content_str)
        except Exception:
            fm = {}

        langs = []
        if (item / "index.md").exists() or (item / "index.ko.md").exists():
            langs.append("ko")
        if (item / "index.en.md").exists():
            langs.append("en")

        # Keep category synced with physical folder on disk
        category = cat_folder

        tags = fm.get("tags")
        if isinstance(tags, str):
            tags = [t.strip() for t in tags.split(",") if t.strip()]
        elif not isinstance(tags, list):
            tags = [str(tags)] if tags else []

        draft = bool(fm.get("draft", False))

        posts.append({
            "slug": slug,
            "folder": get_post_rel_folder(slug, cat_folder),
            "category_folder": cat_folder,
            "title": str(fm.get("title") or slug),
            "date": str(fm.get("date") or ""),
            "draft": draft,
            "lang": default_lang,
            "langs": langs,
            "category": category,
            "categories": [category] if category else [],
            "tags": tags,
            "thumbnail": detect_thumbnail(item, slug),
        })

    posts.sort(key=lambda p: str(p.get("date", "")), reverse=True)
    return posts


# -----------------------------------------------------------------------------
# Multipart Upload Parser
# -----------------------------------------------------------------------------
def parse_multipart(body: bytes, content_type: str) -> list[dict]:
    match = re.search(r"boundary=([^;]+)", content_type)
    if not match:
        return []
    boundary = match.group(1).strip("\"'").encode("latin1")
    parts = body.split(b"--" + boundary)
    files: list[dict] = []

    for part in parts:
        if not part or part.startswith(b"--"):
            continue
        if part.startswith(b"\r\n"):
            part = part[2:]
        if part.endswith(b"\r\n"):
            part = part[:-2]
        if not part:
            continue

        if b"\r\n\r\n" in part:
            header_bytes, file_bytes = part.split(b"\r\n\r\n", 1)
        elif b"\n\n" in part:
            header_bytes, file_bytes = part.split(b"\n\n", 1)
        else:
            continue

        headers_str = header_bytes.decode("utf-8", errors="replace")
        raw_filename = None

        utf8_match = re.search(r"filename\*\s*=\s*UTF-8''([^\r\n;]+)", headers_str, re.IGNORECASE)
        if utf8_match:
            raw_filename = urllib.parse.unquote(utf8_match.group(1).strip())
        else:
            fn_match = (
                re.search(r'filename="([^"]+)"', headers_str)
                or re.search(r"filename='([^']+)'", headers_str)
                or re.search(r"filename=([^\s;]+)", headers_str)
            )
            if fn_match:
                raw_filename = fn_match.group(1)

        if raw_filename:
            filename = sanitize_filename(raw_filename)
            if filename:
                files.append({"filename": filename, "data": file_bytes})
    return files


# -----------------------------------------------------------------------------
# HTTP Request Handler
# -----------------------------------------------------------------------------
class DevServerHandler(BaseHTTPRequestHandler):
    server_version = "hugodex-k/2.1"

    def log_message(self, format, *args):
        if str(format) == '"%s" %s %s' and len(args) >= 2:
            msg = f"{args[0]} - {args[1]}"
        else:
            try:
                msg = str(format) % args if args else str(format)
            except Exception:
                msg = " ".join(str(a) for a in args) if args else str(format)
        print(f"[{datetime.now().strftime('%H:%M:%S')}] {msg}")

    def send_json(self, data, status: int = 200):
        body = json.dumps(data, ensure_ascii=False, indent=2).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def serve_file(self, file_path: Path, allowed_root: Path = ROOT_DIR):
        try:
            resolved = file_path.resolve()
            root_r = allowed_root.resolve()
            if root_r not in resolved.parents and resolved != root_r:
                self.send_json({"error": "Forbidden"}, 403)
                return
            if not resolved.is_file():
                self.send_json({"error": "Not Found"}, 404)
                return

            ext = resolved.suffix.lower()
            content_type = (
                CUSTOM_MIMETYPES.get(ext)
                or mimetypes.guess_type(str(resolved))[0]
                or "application/octet-stream"
            )
            file_bytes = resolved.read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", content_type)
            self.send_header("Content-Length", str(len(file_bytes)))
            self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
            self.end_headers()
            if self.command != "HEAD":
                self.wfile.write(file_bytes)
        except Exception as e:
            self.send_json({"error": str(e)}, 500)

    def read_json_body(self) -> tuple[dict | None, str | None]:
        raw_len = self.headers.get("Content-Length", "0")
        try:
            length = int(raw_len)
        except ValueError:
            return None, "Invalid Content-Length"
        if length <= 0:
            return None, "Empty request body"
        try:
            raw = self.rfile.read(length).decode("utf-8")
            parsed = json.loads(raw)
            if not isinstance(parsed, dict):
                return None, "Expected JSON object"
            return parsed, None
        except Exception as e:
            return None, f"Invalid JSON: {e}"

    def do_HEAD(self):
        self.do_GET()

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Allow", "GET, HEAD, POST, PUT, DELETE, OPTIONS")
        self.end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        qs = urllib.parse.parse_qs(parsed.query)

        if path == "/api/status":
            has_build = (PUBLIC_DIR / "index.html").is_file()
            hugo_available = shutil.which("hugo") is not None
            self.send_json({
                "has_build": has_build,
                "hugo_available": hugo_available,
                "post_count": len(scan_all_posts()),
            })
            return

        if path == "/api/posts":
            self.send_json(scan_all_posts())
            return

        if path.startswith("/api/posts/"):
            slug = urllib.parse.unquote(path[len("/api/posts/") :].strip("/"))
            post_dir, cat_folder = find_post_dir(slug)
            if not post_dir:
                self.send_json({"error": f"Post '{slug}' not found"}, 404)
                return

            lang = qs.get("lang", ["ko"])[0].lower()
            has_primary_ko = (post_dir / "index.md").exists() or (post_dir / "index.ko.md").exists()
            if lang == "en":
                target_file = post_dir / "index.en.md"
                is_primary = not has_primary_ko
            else:
                target_file = post_dir / "index.md"
                if not target_file.exists() and (post_dir / "index.ko.md").exists():
                    target_file = post_dir / "index.ko.md"
                is_primary = True

            if not target_file.is_file():
                self.send_json({"error": f"Language '{lang}' not found for '{slug}'"}, 404)
                return

            try:
                content_str = target_file.read_text(encoding="utf-8", errors="replace")
                fm, body = parse_post_file(content_str)
                # Primary language category stays strictly synced with disk category folder
                if is_primary:
                    fm["category"] = cat_folder
                    fm["categories"] = [cat_folder] if cat_folder else []
                else:
                    en_cat = extract_single_category(fm)
                    fm["category"] = en_cat
                    fm["categories"] = [en_cat] if en_cat else []
                rel_folder = get_post_rel_folder(slug, cat_folder)
                self.send_json({
                    "slug": slug,
                    "folder": rel_folder,
                    "category_folder": cat_folder,
                    "file_path": f"content/posts/{rel_folder}/{target_file.name}",
                    "lang": lang,
                    "frontmatter": fm,
                    "content": body,
                    "files": get_post_files_list(post_dir),
                    "thumbnail": detect_thumbnail(post_dir, slug),
                })
            except Exception as e:
                self.send_json({"error": str(e)}, 500)
            return

        # Editor SPA
        if path in ("/editor", "/editor/"):
            self.serve_file(STATIC_DIR / "editor" / "index.html", STATIC_DIR / "editor")
            return
        if path.startswith("/editor/"):
            rel = path[len("/editor/") :].lstrip("/")
            self.serve_file(STATIC_DIR / "editor" / rel, STATIC_DIR / "editor")
            return

        # Shared static assets
        for prefix in ("/vendor/", "/css/", "/js/"):
            if path.startswith(prefix):
                rel = path.lstrip("/")
                self.serve_file(STATIC_DIR / rel, STATIC_DIR / prefix.strip("/"))
                return

        # Post co-located assets: /posts/{slug}/{file} or /content/posts/{slug}/{file}
        if path.startswith("/posts/") or path.startswith("/content/posts/"):
            prefix = "/posts/" if path.startswith("/posts/") else "/content/posts/"
            subpath = urllib.parse.unquote(path[len(prefix) :].lstrip("/"))
            parts = subpath.split("/", 1)
            if len(parts) == 2:
                p_slug, f_name = parts[0], parts[1]
                p_dir, _ = find_post_dir(p_slug)
                if p_dir and not f_name.lower().endswith(".md"):
                    candidate = p_dir / f_name
                    if candidate.is_file() and is_within(candidate, p_dir):
                        self.serve_file(candidate, p_dir)
                        return

        # Root & built Hugo site (if public/ exists)
        if path == "/" and not (PUBLIC_DIR / "index.html").is_file():
            self.send_response(302)
            self.send_header("Location", "/editor/")
            self.end_headers()
            return

        rel = path.lstrip("/")
        if (PUBLIC_DIR / "index.html").is_file():
            candidate = PUBLIC_DIR / rel if rel else PUBLIC_DIR / "index.html"
            if candidate.is_file():
                self.serve_file(candidate, PUBLIC_DIR)
                return
            if (candidate / "index.html").is_file():
                self.serve_file(candidate / "index.html", PUBLIC_DIR)
                return

        static_candidate = STATIC_DIR / rel
        if rel and static_candidate.is_file():
            self.serve_file(static_candidate, STATIC_DIR)
            return

        self.send_json({"error": "Not Found"}, 404)

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path == "/api/posts":
            body, err = self.read_json_body()
            if err or body is None:
                self.send_json({"error": err or "Bad request"}, 400)
                return

            fm_in = body.get("frontmatter") if isinstance(body.get("frontmatter"), dict) else {}
            content = str(body.get("content") or "")
            lang = "en" if str(body.get("lang", "ko")).lower() == "en" else "ko"

            raw_slug = str(body.get("slug") or "")
            slug = sanitize_slug(raw_slug) if raw_slug.strip() else sanitize_slug(str(fm_in.get("title") or "new-post"))
            if not slug:
                self.send_json({"error": "Invalid slug"}, 400)
                return

            existing_dir, _ = find_post_dir(slug)
            if existing_dir:
                self.send_json({"error": f"Post '{slug}' already exists"}, 409)
                return

            fm = normalize_frontmatter(fm_in, slug, fill_defaults=True)
            cat_folder = sanitize_category_dir(extract_single_category(fm))
            post_dir = (POSTS_DIR / cat_folder / slug) if cat_folder else (POSTS_DIR / slug)
            if not is_within(post_dir, POSTS_DIR):
                self.send_json({"error": "Invalid slug or category"}, 400)
                return
            if post_dir.exists():
                self.send_json({"error": f"Post '{slug}' already exists"}, 409)
                return

            try:
                post_dir.mkdir(parents=True, exist_ok=True)
                serialized = serialize_yaml(fm) + "\n\n" + content.lstrip("\r\n")
                target_file = post_dir / ("index.en.md" if lang == "en" else "index.md")
                target_file.write_text(serialized, encoding="utf-8")
                rel_folder = get_post_rel_folder(slug, cat_folder)
                self.send_json(
                    {
                        "success": True,
                        "slug": slug,
                        "folder": rel_folder,
                        "category_folder": cat_folder,
                        "file_path": f"content/posts/{rel_folder}/{target_file.name}",
                        "lang": lang,
                        "file": target_file.name,
                    },
                    201,
                )
            except Exception as e:
                self.send_json({"error": str(e)}, 500)
            return

        if path.startswith("/api/upload/"):
            slug = urllib.parse.unquote(path[len("/api/upload/") :].strip("/"))
            post_dir, _ = find_post_dir(slug)
            if not post_dir:
                self.send_json({"error": f"Post '{slug}' not found"}, 404)
                return

            try:
                content_length = int(self.headers.get("Content-Length", "0"))
            except ValueError:
                self.send_json({"error": "Invalid Content-Length"}, 400)
                return
            if content_length <= 0:
                self.send_json({"error": "Empty upload payload"}, 400)
                return

            content_type = self.headers.get("Content-Type", "")
            body_bytes = self.rfile.read(content_length)

            files: list[dict] = []
            if "multipart/form-data" in content_type:
                files = parse_multipart(body_bytes, content_type)
            else:
                custom_fn = self.headers.get("X-Filename")
                if custom_fn:
                    clean = sanitize_filename(custom_fn)
                    if clean:
                        files = [{"filename": clean, "data": body_bytes}]

            if not files:
                self.send_json({"error": "No valid file found"}, 400)
                return

            saved: list[str] = []
            try:
                for item in files:
                    filename = item["filename"]
                    dest = post_dir / filename
                    if not is_within(dest, post_dir):
                        continue
                    dest.write_bytes(item["data"])
                    saved.append(filename)

                if not saved:
                    self.send_json({"error": "No files saved"}, 400)
                    return

                self.send_json({
                    "success": True,
                    "slug": slug,
                    "filename": saved[0],
                    "files": get_post_files_list(post_dir),
                    "thumbnail": detect_thumbnail(post_dir, slug),
                })
            except Exception as e:
                self.send_json({"error": str(e)}, 500)
            return

        self.send_json({"error": "Not Found"}, 404)

    def do_PUT(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path.startswith("/api/posts/"):
            slug = urllib.parse.unquote(path[len("/api/posts/") :].strip("/"))
            post_dir, cat_folder = find_post_dir(slug)
            if not post_dir:
                self.send_json({"error": f"Post '{slug}' not found"}, 404)
                return

            body, err = self.read_json_body()
            if err or body is None:
                self.send_json({"error": err or "Bad request"}, 400)
                return

            fm_in = body.get("frontmatter") if isinstance(body.get("frontmatter"), dict) else {}
            content = str(body.get("content") or "")
            lang = "en" if str(body.get("lang", "ko")).lower() == "en" else "ko"

            try:
                fm = normalize_frontmatter(fm_in, slug, fill_defaults=True)
                has_primary_ko = (post_dir / "index.md").exists() or (post_dir / "index.ko.md").exists()
                is_primary = (lang == "ko") or (not has_primary_ko)

                # Sync physical category folder whenever primary language category changes
                if is_primary:
                    post_dir, cat_folder = sync_post_folder(post_dir, slug, extract_single_category(fm))

                target_file = post_dir / ("index.en.md" if lang == "en" else "index.md")
                if lang == "ko":
                    legacy_ko = post_dir / "index.ko.md"
                    if legacy_ko.exists() and legacy_ko != target_file:
                        legacy_ko.unlink(missing_ok=True)

                serialized = serialize_yaml(fm) + "\n\n" + content.lstrip("\r\n")
                target_file.write_text(serialized, encoding="utf-8")
                rel_folder = get_post_rel_folder(slug, cat_folder)
                self.send_json({
                    "success": True,
                    "slug": slug,
                    "folder": rel_folder,
                    "category_folder": cat_folder,
                    "file_path": f"content/posts/{rel_folder}/{target_file.name}",
                    "lang": lang,
                    "file": target_file.name,
                    "frontmatter": fm,
                })
            except FileExistsError as e:
                self.send_json({"error": str(e)}, 409)
            except Exception as e:
                self.send_json({"error": str(e)}, 500)
            return

        self.send_json({"error": "Not Found"}, 404)

    def do_DELETE(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        qs = urllib.parse.parse_qs(parsed.query)

        # DELETE /api/posts/{slug}/files/{filename}
        m_file = re.match(r"^/api/posts/([^/]+)/files/(.+)$", path)
        if m_file:
            slug = urllib.parse.unquote(m_file.group(1))
            filename = sanitize_filename(m_file.group(2))
            post_dir, _ = find_post_dir(slug)
            if not post_dir or not filename:
                self.send_json({"error": "Invalid path"}, 404)
                return

            target = post_dir / filename
            if not is_within(target, post_dir) or not target.is_file():
                self.send_json({"error": "File not found"}, 404)
                return

            try:
                target.unlink()
                self.send_json({
                    "success": True,
                    "slug": slug,
                    "removed": filename,
                    "files": get_post_files_list(post_dir),
                    "thumbnail": detect_thumbnail(post_dir, slug),
                })
            except Exception as e:
                self.send_json({"error": str(e)}, 500)
            return

        # DELETE /api/posts/{slug} (optional ?lang=en to delete single translation)
        if path.startswith("/api/posts/"):
            slug = urllib.parse.unquote(path[len("/api/posts/") :].strip("/"))
            post_dir, _ = find_post_dir(slug)
            if not post_dir:
                self.send_json({"error": f"Post '{slug}' not found"}, 404)
                return

            lang = qs.get("lang", [None])[0]
            old_parent = post_dir.parent
            try:
                if lang in ("ko", "en"):
                    if lang == "en":
                        target = post_dir / "index.en.md"
                    else:
                        target = post_dir / "index.md"
                        if not target.exists() and (post_dir / "index.ko.md").exists():
                            target = post_dir / "index.ko.md"
                    if target.is_file():
                        target.unlink()
                        remaining = [f for f in post_dir.iterdir() if f.name.endswith(".md")]
                        if not remaining:
                            shutil.rmtree(post_dir)
                            prune_empty_category_dir(old_parent)
                        self.send_json({"success": True, "slug": slug, "lang": lang})
                        return
                    self.send_json({"error": "Language file not found"}, 404)
                    return

                shutil.rmtree(post_dir)
                prune_empty_category_dir(old_parent)
                self.send_json({"success": True, "slug": slug})
            except Exception as e:
                self.send_json({"error": str(e)}, 500)
            return

        self.send_json({"error": "Not Found"}, 404)


def open_browser_delayed(url: str, delay: float = 0.4):
    time.sleep(delay)
    try:
        webbrowser.open(url)
    except Exception:
        pass


def run_server(port: int = DEFAULT_PORT, open_browser: bool = True):
    POSTS_DIR.mkdir(parents=True, exist_ok=True)
    STATIC_DIR.mkdir(parents=True, exist_ok=True)

    ThreadingHTTPServer.allow_reuse_address = True
    try:
        httpd = ThreadingHTTPServer((HOST, port), DevServerHandler)
    except OSError as e:
        raise SystemExit(f"Failed to bind {HOST}:{port}: {e}")

    editor_url = f"http://{HOST}:{port}/editor/"
    print(f"hugodex-k server: {editor_url}")
    if (PUBLIC_DIR / "index.html").is_file():
        print(f"Built site:       http://{HOST}:{port}/")
    print(f"Posts directory:  {POSTS_DIR}")

    if open_browser:
        threading.Thread(target=open_browser_delayed, args=(editor_url,), daemon=True).start()

    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")
    finally:
        httpd.server_close()


def main():
    parser = argparse.ArgumentParser(description="hugodex-k local dev server")
    parser.add_argument("port", nargs="?", type=int, default=DEFAULT_PORT)
    parser.add_argument("--port", dest="port_opt", type=int, default=None)
    parser.add_argument("--no-browser", action="store_true")
    args = parser.parse_args()
    port = args.port_opt if args.port_opt is not None else args.port
    run_server(port=port, open_browser=not args.no_browser)


if __name__ == "__main__":
    main()
