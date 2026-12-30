"""听屿 2.1. 本机环回，显式开启的局域网会话使用独立临时地址。"""
import os,sys,time,threading,json,secrets,traceback,io,socket,ipaddress,urllib.parse,re,concurrent.futures
from pathlib import Path
from http.server import ThreadingHTTPServer,BaseHTTPRequestHandler
base=Path(__file__).resolve().parent
os.chdir(base)
sys.stdout=sys.stderr=open(base/'studio.log','a',encoding='utf8',buffering=1)
import engine
www=base/'www'
apk=base.parent/'安卓'/'TingYu-Android.apk'
pc='127.0.0.1:18648'
media={'html':'text/html; charset=utf-8','js':'application/javascript','mjs':'application/javascript','css':'text/css','png':'image/png','mp3':'audio/mpeg','wasm':'application/wasm','webmanifest':'application/manifest+json','txt':'text/plain; charset=utf-8','apk':'application/vnd.android.package-archive'}
pool=concurrent.futures.ThreadPoolExecutor(max_workers=1)
slots=threading.BoundedSemaphore(5)
def private(ip):
 try:return any(ipaddress.ip_address(ip) in ipaddress.ip_network(net) for net in ('10.0.0.0/8','172.16.0.0/12','192.168.0.0/16'))
 except ValueError:return False
def addresses():
 try:return sorted(set(s[4][0] for s in socket.getaddrinfo(socket.gethostname(),None,socket.AF_INET) if private(s[4][0])),key=lambda ip:(not ip.startswith('192.168.'),ip))
 except Exception:return []
def qr(text):
 import qrcode
 q=qrcode.QRCode(border=4);q.add_data(text);q.make(fit=True)
 path=''.join(f'M{x} {y}h1v1h-1z' for y,row in enumerate(q.get_matrix()) for x,b in enumerate(row) if b)
 n=len(q.get_matrix())
 return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {n} {n}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path d="{path}"/></svg>'
class Share:
 server=None
 url=''
 last=0
 lock=threading.Lock()
 def start(self,ip):
  with self.lock:
   if self.server:
    self.server.shutdown();self.server.server_close();self.server=None;self.url=''
   if ip:
    if ip not in addresses():raise ValueError()
    x=Host((ip,18649),Request)
    x.authority=f'{ip}:18649'
    x.prefix='/'+secrets.token_urlsafe(21)+'/'
    self.url='http://'+x.authority+x.prefix
    self.server=x;self.last=time.time()
    threading.Thread(target=x.serve_forever,daemon=True).start()
share=Share()
class Host(ThreadingHTTPServer):
 allow_reuse_address=False
 authority=pc
 prefix='/'
 touched=time.time()
 def server_bind(self):
  if hasattr(socket,'SO_EXCLUSIVEADDRUSE'):self.socket.setsockopt(socket.SOL_SOCKET,socket.SO_EXCLUSIVEADDRUSE,1)
  super().server_bind()
class Request(BaseHTTPRequestHandler):
 def log_message(self,*a):pass
 def setup(self):
  super().setup();self.connection.settimeout(40)
 def send(self,b=b'',mime='text/plain; charset=utf-8',code=200):
  if type(b)==str:b=b.encode('utf8')
  file=isinstance(b,Path)
  length=b.stat().st_size if file else len(b);start=0;end=length-1
  rg=re.fullmatch(r'bytes=(\d+)-(\d*)',self.headers.get('Range','')) if mime=='audio/mpeg' else None
  if rg:
   start=int(rg[1]);end=min(end,int(rg[2] or end))
   if start>end:return self.send(code=416)
   code=206
  self.send_response(code)
  self.send_header('Content-Type',mime);self.send_header('Content-Length',str(end+1-start))
  self.send_header('Cache-Control','no-store');self.send_header('X-Content-Type-Options','nosniff');self.send_header('Referrer-Policy','no-referrer');self.send_header('X-Frame-Options','DENY')
  self.send_header('Cross-Origin-Resource-Policy','same-origin')
  if mime=='audio/mpeg':self.send_header('Accept-Ranges','bytes')
  if mime==media['apk']:self.send_header('Content-Disposition','attachment; filename="TingYu-Android.apk"')
  if rg:self.send_header('Content-Range',f'bytes {start}-{end}/{length}')
  self.end_headers()
  if self.command=='HEAD':return
  if file:
   with b.open('rb') as f:
    f.seek(start);left=end-start+1
    while left>0:
     block=f.read(min(262144,left))
     if not block:break
     self.wfile.write(block);left-=len(block)
  else:self.wfile.write(b[start:end+1])
 def do_HEAD(self):self.run()
 def do_GET(self):self.run()
 def do_POST(self):self.run()
 def run(self):
  try:self.route()
  except (BrokenPipeError,ConnectionResetError,ConnectionAbortedError,TimeoutError):pass
  except (ValueError,KeyError,TypeError,AssertionError):self.send(code=400)
  except Exception:
   traceback.print_exc();self.send(code=500)
 def route(self):
  global last
  srv=self.server
  phone=srv.prefix!='/'
  path=self.path.split('?',1)[0]
  if self.headers.get('Host')!=srv.authority or not path.startswith(srv.prefix):return self.send(code=403)
  if phone and (not private(self.client_address[0]) or share.server!=srv):return self.send(code=403)
  path=path[len(srv.prefix):] or 'index.html'
  if not re.fullmatch('[a-zA-Z0-9_.\\-/]+',path) or '..' in path or path.startswith('/'):return self.send(code=404)
  if phone:share.last=time.time()
  last=time.time()
  if self.command=='POST':
   if self.headers.get('Origin')!='http://'+srv.authority:return self.send(code=403)
   n=int(self.headers.get('Content-Length',-1))
   if not phone and path=='save':
    if self.headers.get('Content-Type')!='audio/mpeg' or not 100<n<=195000000:return self.send(code=400)
    name=re.sub(r'[<>:"/\\|?*\x00-\x1f]','_',urllib.parse.unquote(self.headers.get('X-Name','听屿'))).strip(' .')[:110]
    d=base.parent/'导出音频';d.mkdir(exist_ok=True)
    stem=name.removesuffix('.mp3') or '听屿'
    if re.fullmatch('(?i:con|prn|aux|nul|com[0-9]|lpt[0-9])',stem):stem='听屿-'+stem
    body=self.rfile.read(n)
    if len(body)!=n or not (body.startswith(b'ID3') or body[0]==255):raise ValueError()
    for i in range(5000):
     f=d/(stem+('' if i==0 else f' ({i})')+'.mp3')
     try:
      with f.open('xb') as dest:dest.write(body)
      return self.send(str(f))
     except FileExistsError:pass
    return self.send(code=409)
   if self.headers.get_content_type()!='application/json' or not 0<n<8192:return self.send(code=400)
   data=json.loads(self.rfile.read(n))
   if path=='connect' and not phone:
    share.start(data['ip']);return self.send('ok')
   if path!='speak':return self.send(code=403)
   num=int(data['n']);speed=float(data['speed']);pitch=float(data['pitch'])
   if not (0<=num<12 and .45<=speed<=2 and .6<=pitch<=1.6 and 0<len(data['text'])<=500 and data['mood'] in engine.moods):return self.send(code=400)
   if not slots.acquire(False):return self.send(code=429)
   try:body=pool.submit(engine.say,num,data['mood'],data['text'],data.get('guide',''),speed,pitch).result()
   finally:slots.release()
   return self.send(body,'application/octet-stream')
  if path=='alive':return self.send('TingYu-Studio-2')
  if path=='connect' and not phone:return self.send(json.dumps({'url':share.url,'ips':addresses()}),'application/json')
  if path=='qr' and not phone and share.url:return self.send(qr(share.url),'image/svg+xml')
  if path=='TingYu-Android.apk' and apk.exists():return self.send(apk,media['apk'])
  if path=='index.html':
   flags='window.TINGYU_NATIVE=true;window.TINGYU_STUDIO=true;window.TINGYU_PHONE='+('true' if phone else 'false')+';'
   return self.send((www/path).read_text('utf8').replace('<script src="fflate.js">','<script>'+flags+'</script><script src="fflate.js">'),media['html'])
  p=(www/path).resolve()
  if not p.is_relative_to(www) or not p.is_file():return self.send(code=404)
  self.send(p,media.get(p.suffix[1:],'application/octet-stream'))
last=time.time()
def keep():
 while True:
  time.sleep(15)
  if share.server and time.time()-share.last>1800:share.start('')
  if time.time()-last>900 and not share.server and not engine.lock.locked():main.shutdown();return
  if engine.model is not None and time.time()-engine.last>155:pool.submit(engine.unload)
if __name__=='__main__':
 main=Host(('127.0.0.1',18648),Request)
 threading.Thread(target=keep,daemon=True).start()
 print(time.ctime(),'听屿启动')
 main.serve_forever()
