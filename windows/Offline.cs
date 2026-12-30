using System;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Threading;
using System.IO.Compression;
using System.Diagnostics;
using System.Windows.Forms;
using System.Drawing;
using System.Reflection;
using System.Text;
using System.Text.RegularExpressions;

[assembly:AssemblyTitle("听屿 · 多人演播")]
[assembly:AssemblyVersion("2.1.0.0")]
class TingYu {
 const int Port=18647;
 const string Host="127.0.0.1:18647";
 const string BaseUrl="http://127.0.0.1:18647/";
 static TcpListener server;
 static long last=DateTime.UtcNow.Ticks;
 static NotifyIcon tray;
 static string Mime(string key){
 switch(Path.GetExtension(key)){
 case ".html":return "text/html; charset=utf-8";
 case ".css":return "text/css; charset=utf-8";
 case ".mjs":case ".js":return "text/javascript; charset=utf-8";
 case ".webmanifest":return "application/manifest+json";
 case ".mp3":return "audio/mpeg";
 case ".png":return "image/png";
 case ".wasm":return "application/wasm";
 case ".txt":return "text/plain; charset=utf-8";
 default:return "application/octet-stream";
 }}
 static void Send(Stream s,int code,string mime,long len){
 byte[] header=Encoding.ASCII.GetBytes("HTTP/1.1 "+code+(code==200?" OK":" Not Found")+"\r\nContent-Type: "+mime+"\r\nContent-Length: "+len+"\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\nX-Frame-Options: DENY\r\nCross-Origin-Resource-Policy: same-origin\r\nConnection: close\r\n\r\n");
 s.Write(header,0,header.Length);
 }
 static void Serve(object obj){
 using(TcpClient c=(TcpClient)obj)try{
 c.ReceiveTimeout=5000;c.SendTimeout=45000;
 using(NetworkStream s=c.GetStream()){
 var header=new StringBuilder(512);
 while(header.Length<16384){int n=s.ReadByte();if(n==-1)return;header.Append((char)n);int l=header.Length;if(l>=4&&header[l-4]=='\r'&&header[l-3]=='\n'&&header[l-2]=='\r'&&header[l-1]=='\n')break;}
 string h=header.ToString();var a=h.Split(' ');if(a.Length<3||a[0]!="GET"||h.IndexOf("\r\nHost: "+Host+"\r\n",StringComparison.OrdinalIgnoreCase)<0)return;
 string key=a[1].Split('?')[0].TrimStart('/');if(key=="")key="index.html";
 if(key=="alive"){Interlocked.Exchange(ref last,DateTime.UtcNow.Ticks);Send(s,200,"text/plain",0);return;}
 if(key.Length>150||key.Contains("..")||!Regex.IsMatch(key,@"^[\w./-]+$")){Send(s,404,"text/plain",0);return;}
 using(Stream bundle=Assembly.GetExecutingAssembly().GetManifestResourceStream("app.zip"))
 using(var zip=new ZipArchive(bundle,ZipArchiveMode.Read)){
 var item=zip.GetEntry(key);if(item==null){Send(s,404,"text/plain",0);return;}
 Interlocked.Exchange(ref last,DateTime.UtcNow.Ticks);Send(s,200,Mime(key),item.Length);using(var part=item.Open())part.CopyTo(s,131072);
 }
 }
 }catch(IOException){}catch(SocketException){}catch(Exception){}
 }
 static void Listen(){
 try{while(true)ThreadPool.QueueUserWorkItem(Serve,server.AcceptTcpClient());}catch(SocketException){}catch(ObjectDisposedException){}
 }
 static void ShowApp(){
 foreach(var root in new string[]{Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86),Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles)}){
 var exe=Path.Combine(root,@"Microsoft\Edge\Application\msedge.exe");if(File.Exists(exe)){Process.Start(exe,"--app="+BaseUrl+" --window-size=1230,875");return;}
 }
 Process.Start(new ProcessStartInfo(BaseUrl){UseShellExecute=true});
 }
 [STAThread]static void Main(string[] args){
 bool test=Array.IndexOf(args,"--test")!=-1;
 using(var gate=new Mutex(false,@"Local\TingYuReader-v2-18647")){
 bool owned=false;try{owned=gate.WaitOne(0);}catch(AbandonedMutexException){owned=true;}
 if(!owned){if(!test)ShowApp();return;}
 try{
 server=new TcpListener(IPAddress.Loopback,Port);server.ExclusiveAddressUse=true;server.Start();
 new Thread(Listen){IsBackground=true}.Start();
 if(test){Thread.Sleep(60000);return;}
 Application.EnableVisualStyles();
 tray=new NotifyIcon{Text="听屿 · 多人演播",Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath),Visible=true,ContextMenuStrip=new ContextMenuStrip()};
 tray.ContextMenuStrip.Items.Add("打开听屿",null,(s,e)=>ShowApp());tray.ContextMenuStrip.Items.Add("退出",null,(s,e)=>Application.Exit());
 tray.DoubleClick+=(s,e)=>ShowApp();ShowApp();
 var timer=new System.Windows.Forms.Timer{Interval=30000};timer.Tick+=(s,e)=>{if(new TimeSpan(DateTime.UtcNow.Ticks-Interlocked.Read(ref last)).TotalMinutes>10)Application.Exit();};timer.Start();
 Application.Run();timer.Dispose();
 }catch(Exception e){if(!test)MessageBox.Show("无法打开听屿。请检查 18647 端口或浏览器。\n"+e.Message,"听屿");}
 finally{if(tray!=null){tray.Visible=false;tray.Dispose();}if(server!=null)server.Stop();gate.ReleaseMutex();}
 }}
}