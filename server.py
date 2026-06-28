#!/usr/bin/env python3
"""ClearPath Health — local dev server on http://localhost:3000"""
import http.server
import socketserver
import os

PORT = 3000
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def log_message(self, fmt, *args):
        print(f"  {self.address_string()} → {fmt % args}")

print(f"\n  ClearPath Health")
print(f"  ─────────────────────────────────────")
print(f"  Local:  http://localhost:{PORT}")
print(f"  Pages:  /index.html  /services.html  /contact.html")
print(f"  ─────────────────────────────────────")
print(f"  Press Ctrl+C to stop\n")

with socketserver.TCPServer(("", PORT), Handler) as httpd:
    httpd.serve_forever()
