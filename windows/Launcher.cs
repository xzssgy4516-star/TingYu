using System;
using System.Net;
using System.IO;
using System.Diagnostics;
using System.Threading;
using System.Windows.Forms;
class TingYu {
 const string Home="http://127.0.0.1:18648/";
 static string folder=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"Studio");
 static bool Ready(){
  try{
   var r=WebRequest.Create(Home+"alive");r.Proxy=null;r.Timeout=750;
   using(var a=r.GetResponse())using(var reader=new StreamReader(a.GetResponseStream()))return reader.ReadToEnd()=="TingYu-Studio-2";
  }catch{return false;}
 }
 [STAThread] static void Main(string[] args){
  try{
   string arg=args.Length==0?"":args[0];
   if(arg=="android"){
    string f=Path.GetFullPath(Path.Combine(folder,@"..\安卓\TingYu-Android.apk"));
    if(!File.Exists(f))throw new Exception("未找到安卓安装包");
    Process.Start("explorer.exe","/select,\""+f+"\"");return;
   }
   if(!Ready()){
    Process.Start(new ProcessStartInfo(Path.Combine(folder,@"runtime\Scripts\pythonw.exe"),"-X utf8 studio.py"){WorkingDirectory=folder,UseShellExecute=false,CreateNoWindow=true,WindowStyle=ProcessWindowStyle.Hidden});
    for(int i=0;i<26&&!Ready();i++)Thread.Sleep(300);
   }
   if(!Ready())throw new Exception("听屿启动失败。请查看 D:\\听屿\\Studio\\studio.log");
   string url=Home+(arg=="iphone"?"iphone.html":arg=="pair"?"#pair":"");
   foreach(string root in new[]{Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86),Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles),Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData)}){
    var exe=Path.Combine(root,@"Microsoft\Edge\Application\msedge.exe");
    if(File.Exists(exe)){Process.Start(exe,"--app="+url+" --window-size=1230,875");return;}
   }
   Process.Start(new ProcessStartInfo(url){UseShellExecute=true});
  }catch(Exception e){MessageBox.Show(e.Message,"听屿 · 启动提示");}
 }
}