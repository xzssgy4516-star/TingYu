"""Build Tingyu with the .NET Framework C# compiler, JDK 17, and Android SDK 35."""
from pathlib import Path
import hashlib,sys,os,shutil,subprocess,secrets,struct,zipfile
root=Path(__file__).resolve().parent
os.chdir(root)
out=root/'release'
out.mkdir(exist_ok=True)
build=root/'build';build.mkdir(exist_ok=True)
native=root/'android';web=root/'www'
from prepare import prepare_assets
def run(*args):
 subprocess.run(list(map(str,args)),check=True)
def ico():
 img=(native/'icon.png').read_bytes()
 (build/'tingyu.ico').write_bytes(struct.pack('<HHHBBBBHHII',0,1,1,0,0,0,0,1,32,len(img),22)+img)
def addweb(z,pre=''):
 h=hashlib.sha256()
 for f in sorted((web/'model').glob('part*.bin')):
  h.update(f.read_bytes());z.write(f,pre+'model/'+f.name,compress_type=zipfile.ZIP_STORED)
 assert h.hexdigest()=='a39469be791eeaa3089c1ed5e58b8731d1f2462ea0e7dae2bc44388e58f973d8'
 for p in web.rglob('*'):
  if not p.is_file() or p.parent.name=='model':continue
  path=pre+p.relative_to(web).as_posix()
  if p.name=='index.html':
   flags='window.TINGYU_NATIVE=true;'+('window.TINGYU_LITE=true;' if not pre else '')
   body=p.read_text('utf8').replace('<script src="fflate.js">','<script>'+flags+'</script><script src="fflate.js">')
   z.writestr(path,body.encode())
  else:z.write(p,path)
def windows():
 ico()
 with zipfile.ZipFile(build/'app.zip','w',zipfile.ZIP_DEFLATED,compresslevel=3) as z:addweb(z)
 csc=Path(os.getenv('WINDIR','C:/Windows'))/'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
 run(csc,'/nologo','/target:winexe','/platform:anycpu','/optimize+','/codepage:65001','/win32icon:build/tingyu.ico','/reference:System.IO.Compression.dll','/resource:build/app.zip,app.zip','/out:release/TingYu-Lite.exe',root/'windows/Offline.cs')
 print('Windows', (out/'TingYu-Lite.exe').stat().st_size,flush=True)
def android():
 jdk=Path(os.environ['JAVA_HOME'])/'bin'
 if 'ANDROID_HOME' in os.environ:
  sdk=Path(os.environ['ANDROID_HOME']);a=sdk/'build-tools/35.0.0';android=sdk/'platforms/android-35/android.jar'
 else:raise SystemExit('请设置 ANDROID_HOME，并安装 Android SDK 35。')
 a=Path(os.environ.get('TINGYU_BUILD_TOOLS',a))
 android=Path(os.environ.get('TINGYU_ANDROID_JAR',android))
 for path in ['res/drawable-nodpi','classes','dex']:(build/path).mkdir(exist_ok=True,parents=True)
 shutil.copy(native/'icon.png',build/'res/drawable-nodpi/icon.png')
 run(a/'aapt2.exe','compile','--dir','build/res','-o','build/res.zip')
 run(a/'aapt2.exe','link','-o','build/base.apk','-I',android,'--manifest',native/'AndroidManifest.xml','build/res.zip')
 run(jdk/'javac.exe','-encoding','UTF-8','-source','8','-target','8','-bootclasspath',str(a/'core-lambda-stubs.jar')+';'+str(android),'-d','build/classes',native/'MainActivity.java')
 run(jdk/'java.exe','-cp',a/'lib/d8.jar','com.android.tools.r8.D8','--lib',android,'--min-api','26','--release','--output','build/dex',*(build/'classes').rglob('*.class'))
 with zipfile.ZipFile(build/'base.apk','a',zipfile.ZIP_DEFLATED,compresslevel=3) as z:
  z.write('build/dex/classes.dex','classes.dex');addweb(z,'assets/')
 run(a/'zipalign.exe','-f','-p','4','build/base.apk','build/ready.apk')
 ks=build/'personal-testing.p12';pwd=build/'local-signing.pass'
 if not ks.exists():
  pwd.write_text(secrets.token_urlsafe(30),encoding='ascii')
  run(jdk/'keytool.exe','-genkeypair','-keystore',ks,'-storetype','PKCS12','-storepass:file',pwd,'-alias','tingyu','-keyalg','RSA','-keysize','3072','-validity','10000','-dname','CN=TingYu Personal Test')
 target=out/'TingYu-Android.apk'
 run(jdk/'java.exe','-jar',a/'lib/apksigner.jar','sign','--ks',ks,'--ks-pass','file:'+str(pwd),'--out',target,'build/ready.apk')
 run(jdk/'java.exe','-jar',a/'lib/apksigner.jar','verify','--verbose',target)
 run(a/'zipalign.exe','-c','4',target)
 (out/'安卓').mkdir(exist_ok=True)
 shutil.copy2(target,out/'安卓'/target.name)
 print('Android',target.stat().st_size,flush=True)
def studio():
 ico()
 csc=Path(os.getenv('WINDIR','C:/Windows'))/'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
 dest=out/'Studio'
 dest.mkdir(exist_ok=True)
 for name in ['studio.py','engine.py','requirements.txt']:
  shutil.copy2(root/'windows'/name,dest/name)
 shutil.copytree(web,dest/'www',dirs_exist_ok=True)
 shutil.copy2(root/'windows/iphone.html',dest/'www/iphone.html')
 shutil.copy2(root/'examples/dialogue.mp3',dest/'www/dialogue.mp3')
 run(csc,'/nologo','/target:winexe','/platform:anycpu','/optimize+','/codepage:65001','/win32icon:build/tingyu.ico','/out:release/TingYu.exe',root/'windows/Launcher.cs')
 print('Studio',dest)
if __name__=='__main__':
 import argparse
 ap=argparse.ArgumentParser()
 ap.add_argument('target',choices=['win','android','studio'])
 args=ap.parse_args()
 prepare_assets()
 {'win':windows,'android':android,'studio':studio}[args.target]()
