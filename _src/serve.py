"""Local preview server that mimics Vercel's clean URLs.

Run from the site folder:  python3 _src/serve.py   then open http://localhost:8000
/our-story serves our-story.html, just like the live site.
"""
import http.server
import json
import subprocess
import os
import socketserver
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent
PORT = int(os.environ.get("PORT", 8000))


class CleanURLHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(SITE), **kwargs)

    def do_GET(self):
        # Run Vercel-style functions in api/ with Node, like the live site does
        name = self.path.split("?")[0]
        if name.startswith("/api/") and (SITE / (name.lstrip("/") + ".js")).is_file():
            return self.run_function(SITE / (name.lstrip("/") + ".js"))
        return super().do_GET()

    def run_function(self, script):
        harness = (
            "const h=require(process.argv[1]);let code=200;const headers={};"
            "const res={setHeader(k,v){headers[k]=v},status(c){code=c;return this},"
            "json(o){process.stdout.write(JSON.stringify({code,body:o}))}};"
            "Promise.resolve(h({method:'GET'},res)).catch(e=>{process.stdout.write(JSON.stringify({code:500,body:{error:String(e)}}))});"
        )
        try:
            out = subprocess.run(["node", "-e", harness, str(script)], capture_output=True, text=True, timeout=30).stdout
            result = json.loads(out)
        except Exception as exc:  # node missing, timeout, bad output
            result = {"code": 500, "body": {"error": str(exc)}}
        data = json.dumps(result["body"]).encode()
        self.send_response(result["code"])
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def translate_path(self, path):
        local = super().translate_path(path)
        if not os.path.exists(local) and os.path.exists(local + ".html"):
            return local + ".html"
        return local


socketserver.TCPServer.allow_reuse_address = True
with socketserver.TCPServer(("", PORT), CleanURLHandler) as httpd:
    print(f"Previewing at http://localhost:{PORT}")
    httpd.serve_forever()
