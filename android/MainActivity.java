package app.tingyu.reader;
import android.app.Activity;
import android.content.*;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.net.Uri;
import android.speech.tts.*;
import android.widget.*;
import java.util.*;
import java.io.*;
import android.util.Base64;
import org.json.JSONObject;

public final class MainActivity extends Activity {
 private WebView view;
 private TextToSpeech tts;
 private boolean ready;
 private ValueCallback<Uri[]> picker;
 static final String ROOT="https://appassets.androidplatform.net/";
 static final int PICK=32, SAVE=33;
 private File cache;
 private FileOutputStream writing;
 private String name;
 private void toast(String message){runOnUiThread(()->Toast.makeText(this,message,Toast.LENGTH_LONG).show());}
 private void done(String id, boolean error){
  if(!id.matches("[0-9]+"))return;
  runOnUiThread(()->{if(view!=null)view.evaluateJavascript("window.nativeDone&&window.nativeDone("+id+","+error+")",null);});
 }
 private class Bridge {
  @JavascriptInterface public void speak(String text,float speed,float pitch,float vol,int token){
   runOnUiThread(()->{
    if(!ready){done(""+token,true);return;}
    tts.setSpeechRate(speed);tts.setPitch(pitch);
    Bundle p=new Bundle();p.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME,vol);
    if(tts.speak(text,TextToSpeech.QUEUE_FLUSH,p,""+token)==TextToSpeech.ERROR)done(""+token,true);
   });
  }
  @JavascriptInterface public void stop(){runOnUiThread(()->{if(tts!=null)tts.stop();});}
  @JavascriptInterface public synchronized void beginFile(String n)throws IOException {
   if(writing!=null)writing.close();
   name=n.replaceAll("[/\\\\]","_");cache=new File(getCacheDir(),"render.mp3");writing=new FileOutputStream(cache);
  }
  @JavascriptInterface public synchronized void filePart(String b64)throws IOException {
   if(writing==null||cache.length()>200000000||b64.length()>68000)throw new IOException();
   writing.write(Base64.decode(b64,Base64.DEFAULT));
  }
  @JavascriptInterface public synchronized void endFile()throws IOException {
   if(writing==null)return;writing.close();writing=null;
   runOnUiThread(()->{Intent i=new Intent(Intent.ACTION_CREATE_DOCUMENT);i.setType("audio/mpeg");i.addCategory(Intent.CATEGORY_OPENABLE);i.putExtra(Intent.EXTRA_TITLE,name);startActivityForResult(i,SAVE);});
  }
 }
 private String mime(String path){
  if(path.endsWith(".js")||path.endsWith(".mjs"))return "application/javascript";
  if(path.endsWith(".css"))return "text/css";
  if(path.endsWith(".html"))return "text/html";
  if(path.endsWith(".wasm"))return "application/wasm";
  if(path.endsWith(".mp3"))return "audio/mpeg";
  if(path.endsWith(".png"))return "image/png";
  if(path.endsWith(".txt"))return "text/plain";
  if(path.endsWith(".webmanifest"))return "application/manifest+json";
  return "application/octet-stream";
 }
 @Override protected void onCreate(Bundle state){
  super.onCreate(state);
  view=new WebView(this);setContentView(view);view.setBackgroundColor(0xfffcfaf7);
  if(Build.VERSION.SDK_INT>=35){
   getWindow().getDecorView().setOnApplyWindowInsetsListener((v,insets)->{
    android.graphics.Insets b=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
    v.setPadding(b.left,b.top,b.right,b.bottom);return WindowInsets.CONSUMED;});
  }
  WebSettings s=view.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setMediaPlaybackRequiresUserGesture(false);
  s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);s.setSupportMultipleWindows(false);s.setJavaScriptCanOpenWindowsAutomatically(false);
  tts=new TextToSpeech(this,status->{if(status==TextToSpeech.SUCCESS){
   ready=tts.setLanguage(Locale.SIMPLIFIED_CHINESE)>=0;
   tts.setOnUtteranceProgressListener(new UtteranceProgressListener(){
    public void onStart(String id){} public void onDone(String id){done(id,false);} public void onError(String id){done(id,true);}
   });
  }});
  view.addJavascriptInterface(new Bridge(),"AndroidReader");
  view.setWebViewClient(new WebViewClient(){
   @Override public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest req){return true;}
   @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest req){
    Uri u=req.getUrl();String url=u.toString();
    if("https".equals(u.getScheme())&&u.getHost()!=null&&u.getHost().matches("[a-z0-9]+\\.tts\\.speech\\.microsoft\\.com")&&!req.isForMainFrame())return null;
    if(!url.startsWith(ROOT))return new WebResourceResponse("text/plain","utf-8",null);
    String path=u.getPath().substring(1);if(path.length()==0)path="index.html";
    if(path.matches("[\\w./-]+")&&!path.contains("..")){
     try{return new WebResourceResponse(mime(path),path.matches(".*\\.(m?js|css|html|txt|webmanifest)")?"UTF-8":null,getAssets().open(path,android.content.res.AssetManager.ACCESS_STREAMING));}catch(Exception ignored){}
    }
    return new WebResourceResponse("text/plain","utf-8",404,"Not Found",Collections.<String,String>emptyMap(),new ByteArrayInputStream(new byte[0]));
   }
  });
  view.setWebChromeClient(new WebChromeClient(){
   @Override public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> result,FileChooserParams params){
    if(picker!=null)picker.onReceiveValue(null);picker=result;
    Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT);i.setType("*/*");i.addCategory(Intent.CATEGORY_OPENABLE);i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE,params.getMode()==FileChooserParams.MODE_OPEN_MULTIPLE);
    try{startActivityForResult(i,PICK);}catch(Exception e){picker.onReceiveValue(null);picker=null;toast("没有可用的文件选择器");}
    return true;
   }
  });
  String text=Intent.ACTION_SEND.equals(getIntent().getAction())?getIntent().getStringExtra(Intent.EXTRA_TEXT):null;
  view.loadUrl(ROOT+(text==null?"":"?shareText="+Uri.encode(text.substring(0,Math.min(60000,text.length())))));
 }
 @Override protected void onActivityResult(int code,int result,Intent data){
  super.onActivityResult(code,result,data);
  if(code==PICK&&picker!=null){
   ArrayList<Uri> files=new ArrayList<>();
   if(result==RESULT_OK&&data!=null){ClipData c=data.getClipData();if(c!=null){for(int i=0;i<c.getItemCount();i++)files.add(c.getItemAt(i).getUri());}else if(data.getData()!=null)files.add(data.getData());}
   files.removeIf(x->x==null||!"content".equals(x.getScheme()));
   picker.onReceiveValue(files.isEmpty()?null:files.toArray(new Uri[0]));picker=null;
  }
  if(code==SAVE&&result==RESULT_OK&&data!=null&&data.getData()!=null&&cache!=null){
   Uri dst=data.getData();File audio=cache;
   new Thread(()->{try(InputStream in=new FileInputStream(audio);OutputStream out=getContentResolver().openOutputStream(dst,"w")){
    byte[] buf=new byte[65536];int len;while((len=in.read(buf))!=-1)out.write(buf,0,len);out.flush();toast("MP3 已保存");
   }catch(Exception e){toast("保存失败，请检查存储空间");}}).start();
  }
 }
 @Override public void onBackPressed(){view.evaluateJavascript("window.appBack&&appBack()",v->{if(!"true".equals(v))moveTaskToBack(true);});}
 @Override protected void onDestroy(){if(tts!=null){tts.stop();tts.shutdown();}if(writing!=null)try{writing.close();}catch(IOException ignore){}if(view!=null){view.destroy();view=null;}super.onDestroy();}
}