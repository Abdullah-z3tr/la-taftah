# serve.py FOLDER PORT: the game on this computer only (127.0.0.1)
import http.server, sys, os
class H(http.server.SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'; extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.ogg': 'audio/ogg', '.bin': 'application/octet-stream'}
    def end_headers(self): self.send_header('Cache-Control', 'no-cache'); super().end_headers()
    def log_message(self, *a): pass
class S(http.server.ThreadingHTTPServer):
    request_queue_size = 128; daemon_threads = True
os.chdir(sys.argv[1]); S(('127.0.0.1', int(sys.argv[2])), H).serve_forever()
