#!/usr/bin/env python3
"""Aqua — server to try the site on this computer (see DOCUMENTAZIONE.md, 6.3).

Like GitHub Pages and the .htaccess on Aruba, it opens the pages without ".html":
/menu → menu.html, /food → food.html, /privacy → privacy.html; a missing address gets 404.html.

Usage, from the project folder:   python3 deploy/server-locale.py   (then http://localhost:8080/)
Optional port:                     python3 deploy/server-locale.py 8090
"""
import http.server
import os
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8080


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def send_head(self):
        path = self.translate_path(self.path)
        # /menu → menu.html, when there is no file or folder with that exact name
        if not os.path.exists(path) and os.path.isfile(path + '.html'):
            self.path = self.path.split('?', 1)[0].split('#', 1)[0] + '.html'
        elif not os.path.exists(path):
            self.send_error(404)
            return None
        return super().send_head()

    def send_error(self, code, message=None, explain=None):
        # missing address: the site's own 404 page, as online
        page = os.path.join(ROOT, '404.html')
        if code == 404 and os.path.isfile(page):
            body = open(page, 'rb').read()
            self.send_response(404)
            self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            if self.command != 'HEAD':
                self.wfile.write(body)
            return
        super().send_error(code, message, explain)


if __name__ == '__main__':
    with http.server.ThreadingHTTPServer(('127.0.0.1', PORT), Handler) as server:
        print(f'Aqua in locale: http://localhost:{PORT}/   (Ctrl+C per fermare)')
        server.serve_forever()
