import UIKit
import WebKit
import AVFoundation
import Network

// Only bundled assets are accessible to this loopback listener.
final class Assets {
    let work = DispatchQueue(label: "app.tingyu.assets")
    private var listener: NWListener?
    private let host = "127.0.0.1"
    let port = UInt16(18648)
    private let types = ["html":"text/html; charset=utf-8","js":"application/javascript","mjs":"application/javascript","wasm":"application/wasm","css":"text/css","webmanifest":"application/manifest+json","png":"image/png","mp3":"audio/mpeg","txt":"text/plain; charset=utf-8"]
    func start(_ ready: @escaping (Bool) -> Void) {
        let p = NWParameters.tcp
        p.allowLocalEndpointReuse = true
        p.requiredLocalEndpoint = .hostPort(host: .ipv4(.loopback), port: NWEndpoint.Port(rawValue: port)!)
        do {
            let l = try NWListener(using: p)
            listener = l
            l.stateUpdateHandler = { state in
                switch state {
                case .ready: DispatchQueue.main.async { ready(true) }
                case .failed(_): DispatchQueue.main.async { ready(false) }
                default: break
                }
            }
            l.newConnectionHandler = { [weak self] c in
                guard let self = self else { c.cancel(); return }
                c.start(queue: self.work)
                self.receive(c, Data())
            }
            l.start(queue:work)
        } catch { ready(false) }
    }
    private func receive(_ c:NWConnection, _ partial:Data) {
        c.receive(minimumIncompleteLength:1, maximumLength:16384) { [weak self] data, _, finished, err in
            guard let self = self, let data = data, err == nil, partial.count < 32768 else { c.cancel(); return }
            let bytes = partial + data
            let text = String(decoding:bytes,as:UTF8.self)
            if !text.contains("\r\n\r\n") {
                if finished { c.cancel() } else { self.receive(c, bytes) }
                return
            }
            let req = text.components(separatedBy:"\r\n")[0].split(separator:" ")
            guard req.count==3, req[0]=="GET", text.lowercased().contains("\r\nhost: 127.0.0.1:18648\r\n") else { c.cancel();return }
            var path = String(req[1]).components(separatedBy:"?")[0]
            if path == "/" { path = "/index.html" }
            guard !path.contains(".."), path.range(of:"^/[A-Za-z0-9_./-]+$",options:.regularExpression) != nil,
                  let base=Bundle.main.resourceURL else { c.cancel();return }
            let url = base.appendingPathComponent("www").appendingPathComponent(String(path.dropFirst()))
            let raw = try? Data(contentsOf:url,options:.mappedIfSafe)
            var body = raw ?? Data()
            let type = self.types[url.pathExtension] ?? "application/octet-stream"
            var status = raw == nil ? "404 Not Found" : "200 OK"
            var extra = ""
            if type=="audio/mpeg",let line=text.lowercased().components(separatedBy:"\r\n").first(where:{$0.hasPrefix("range: bytes=")}) {
                let parts = String(line.dropFirst(13)).components(separatedBy:"-")
                if parts.count==2,let lower=Int(parts[0]),lower>=0,lower<body.count {
                    let upper=min(Int(parts[1]) ?? (body.count-1),body.count-1)
                    if upper>=lower {
                        extra="Content-Range: bytes \(lower)-\(upper)/\(body.count)\r\n"
                        status="206 Partial Content"
                        body=body.subdata(in:lower..<(upper+1))
                    }
                }
            }
            let header="HTTP/1.1 \(status)\r\nContent-Type: \(type)\r\nContent-Length: \(body.count)\r\n\(extra)Accept-Ranges: bytes\r\nCache-Control: no-store\r\nX-Frame-Options: DENY\r\nConnection: close\r\n\r\n"
            c.send(content:Data(header.utf8)+body,completion:.contentProcessed { _ in c.cancel() })
        }
    }
    deinit { listener?.cancel() }
}
@main
class AppDelegate: UIResponder, UIApplicationDelegate {
    var window: UIWindow?
    func application(_ application:UIApplication,didFinishLaunchingWithOptions options:[UIApplication.LaunchOptionsKey:Any]?) -> Bool {
        let w = UIWindow(frame:UIScreen.main.bounds)
        w.rootViewController=ReaderController()
        w.makeKeyAndVisible()
        window=w
        return true
    }
}
final class ReaderController: UIViewController, WKScriptMessageHandler, WKNavigationDelegate, AVSpeechSynthesizerDelegate, WKDownloadDelegate {
    let assets=Assets()
    let narrator=AVSpeechSynthesizer()
    var web: WKWebView!
    var tokens:[ObjectIdentifier:Int]=[:]
    var downloads:[ObjectIdentifier:URL]=[:]
    override func viewDidLoad() {
        super.viewDidLoad()
        narrator.delegate=self
        try? AVAudioSession.sharedInstance().setCategory(.playback,mode:.spokenAudio)
        try? AVAudioSession.sharedInstance().setActive(true)
        let config=WKWebViewConfiguration()
        config.allowsInlineMediaPlayback=true
        config.mediaTypesRequiringUserActionForPlayback=[]
        config.userContentController.add(self,name:"speak")
        config.userContentController.addUserScript(WKUserScript(source:"window.TINGYU_NATIVE=true",injectionTime:.atDocumentStart,forMainFrameOnly:true))
        web=WKWebView(frame:view.bounds,configuration:config)
        web.navigationDelegate=self
        web.autoresizingMask=[.flexibleHeight,.flexibleWidth]
        web.scrollView.contentInsetAdjustmentBehavior = .never
        view.addSubview(web)
        assets.start { [weak self] started in
            guard let self = self else {return}
            if started {self.web.load(URLRequest(url:URL(string:"http://127.0.0.1:18648/")!))}
            else {self.web.loadHTMLString("<h1>听屿无法启动。请关闭应用后重试。</h1>", baseURL:nil)}
        }
    }
    func userContentController(_ controller:WKUserContentController,didReceive message:WKScriptMessage) {
        guard message.frameInfo.isMainFrame, message.frameInfo.securityOrigin.host=="127.0.0.1",
              let m=message.body as? [String:Any] else {return}
        if m["action"] as? String=="stop" {narrator.stopSpeaking(at:.immediate);tokens.removeAll();return}
        guard let t=m["text"] as? String,let key=m["token"] as? Int else{return}
        let u=AVSpeechUtterance(string:t)
        u.voice=AVSpeechSynthesisVoice(language:"zh-CN")
        u.rate=min(AVSpeechUtteranceMaximumSpeechRate,AVSpeechUtteranceDefaultSpeechRate*((m["speed"] as? NSNumber)?.floatValue ?? 1))
        u.pitchMultiplier=(m["pitch"] as? NSNumber)?.floatValue ?? 1
        u.volume=(m["volume"] as? NSNumber)?.floatValue ?? 1
        tokens[ObjectIdentifier(u)]=key
        narrator.speak(u)
    }
    func speechSynthesizer(_ synth:AVSpeechSynthesizer,didFinish utterance:AVSpeechUtterance){
        if let key=tokens.removeValue(forKey:ObjectIdentifier(utterance)) {web.evaluateJavaScript("window.nativeDone(\(key),false)")}
    }
    func webView(_ webView:WKWebView,decidePolicyFor action:WKNavigationAction,decisionHandler:@escaping(WKNavigationActionPolicy)->Void){
        let u=action.request.url
        if action.shouldPerformDownload && u?.scheme=="blob" {decisionHandler(.download)}
        else if u?.host=="127.0.0.1" && u?.port==18648 || u?.scheme=="about" {decisionHandler(.allow)}
        else {decisionHandler(.cancel)}
    }
    func webView(_ webView:WKWebView,navigationAction:WKNavigationAction,didBecome download:WKDownload){download.delegate=self}
    func download(_ download:WKDownload,decideDestinationUsing response:URLResponse,suggestedFilename:String,completionHandler:@escaping(URL?)->Void){
        let dir=FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        try? FileManager.default.createDirectory(at:dir,withIntermediateDirectories:true)
        let target=dir.appendingPathComponent((suggestedFilename as NSString).lastPathComponent)
        downloads[ObjectIdentifier(download)]=target
        completionHandler(target)
    }
    func downloadDidFinish(_ download:WKDownload){
        guard let file=downloads.removeValue(forKey:ObjectIdentifier(download)) else{return}
        let share=UIActivityViewController(activityItems:[file],applicationActivities:nil)
        share.popoverPresentationController?.sourceView=view
        share.popoverPresentationController?.sourceRect=CGRect(x:view.bounds.midX,y:view.bounds.midY,width:1,height:1)
        present(share,animated:true)
    }
}