import http.server,os,urllib.parse
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
class H(http.server.SimpleHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def do_POST(s):
        p=os.path.normpath(urllib.parse.unquote(s.path.lstrip('/')));d=s.rfile.read(int(s.headers['Content-Length']))
        ok=p.replace('\\','/').startswith('video/out/')
        if ok:
            os.makedirs(os.path.dirname(p),exist_ok=True);open(p,'wb').write(d)
        s.send_response(200 if ok else 403);s.send_header('Content-Length','0');s.end_headers()
    def end_headers(s):s.send_header('Cache-Control','no-store');super().end_headers()
    def log_message(s,*a):pass
http.server.ThreadingHTTPServer(('127.0.0.1',48641),H).serve_forever()
