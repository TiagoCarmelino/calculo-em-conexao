"""Serve a cópia de revisão no prefixo de um projeto do GitHub Pages."""
from argparse import ArgumentParser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

PROJECT = '/calculo-em-conexao'
ROOT = Path(__file__).resolve().parent.parent


class ProjectHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def translate_path(self, path):
        return super().translate_path(path[len(PROJECT):])

    def send_head(self):
        path = unquote(urlsplit(self.path).path)
        if path == PROJECT:
            self.send_response(301)
            self.send_header('Location', PROJECT + '/')
            self.send_header('Content-Length', '0')
            self.end_headers()
            return None
        if not path.startswith(PROJECT + '/') or any(part.startswith('.') for part in path.split('/') if part):
            self.send_error(404)
            return None
        return super().send_head()

    def list_directory(self, path):
        self.send_error(404)
        return None


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--porta', default=8735, type=int)
    args = parser.parse_args()
    with ThreadingHTTPServer(('127.0.0.1', args.porta), ProjectHandler) as server:
        print(f'http://127.0.0.1:{args.porta}{PROJECT}/', flush=True)
        server.serve_forever()
