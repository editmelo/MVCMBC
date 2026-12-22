"""Local preview server that mimics Vercel's clean URLs.

Run from the site folder:  python3 _src/serve.py   then open http://localhost:8000
/our-story serves our-story.html, just like the live site.
"""
import http.server
import os
import socketserver
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent
PORT = int(os.environ.get("PORT", 8000))


class CleanURLHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(SITE), **kwargs)

    def translate_path(self, path):
        local = super().translate_path(path)
        if not os.path.exists(local) and os.path.exists(local + ".html"):
            return local + ".html"
        return local


socketserver.TCPServer.allow_reuse_address = True
with socketserver.TCPServer(("", PORT), CleanURLHandler) as httpd:
    print(f"Previewing at http://localhost:{PORT}")
    httpd.serve_forever()
