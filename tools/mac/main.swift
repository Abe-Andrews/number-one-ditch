// Journey to the Number One Ditch, as a Mac app: a window with the system's web view, playing the game
// from its own copy of the files inside the app (Contents/Resources/game). They're served on a private
// nod:// address, so the game never touches the internet or the website. Built by tools/build-apps.sh.
import Cocoa
import WebKit

final class GameFiles: NSObject, WKURLSchemeHandler {
    let root: URL
    init(root: URL) { self.root = root }
    static let types = ["html": "text/html", "js": "text/javascript", "css": "text/css", "png": "image/png",
                        "jpg": "image/jpeg", "jpeg": "image/jpeg", "m4a": "audio/mp4", "mp3": "audio/mpeg",
                        "json": "application/json", "webmanifest": "application/manifest+json", "svg": "image/svg+xml"]
    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url else { return }
        var path = url.path.removingPercentEncoding ?? url.path
        if path.isEmpty || path == "/" { path = "/index.html" }
        let file = root.appendingPathComponent(String(path.dropFirst())).standardizedFileURL
        // (only files inside the game folder)
        guard file.path.hasPrefix(root.standardizedFileURL.path), let data = try? Data(contentsOf: file) else {
            task.didFailWithError(NSError(domain: NSURLErrorDomain, code: NSURLErrorFileDoesNotExist)); return
        }
        let type = GameFiles.types[file.pathExtension.lowercased()] ?? "application/octet-stream"
        let resp = HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1",
                                   headerFields: ["Content-Type": type, "Content-Length": String(data.count), "Cache-Control": "no-cache"])!
        task.didReceive(resp); task.didReceive(data); task.didFinish()
    }
    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
}

final class AppDelegate: NSObject, NSApplicationDelegate, NSWindowDelegate {
    var window: NSWindow!
    var web: WKWebView!
    func applicationDidFinishLaunching(_ note: Notification) {
        let root = Bundle.main.resourceURL!.appendingPathComponent("game")
        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(GameFiles(root: root), forURLScheme: "nod")
        config.mediaTypesRequiringUserActionForPlayback = []
        config.websiteDataStore = .default() // (save files stay with the app, between launches)
        if ProcessInfo.processInfo.environment["NOD_SNAPSHOT"] != nil {
            config.userContentController.addUserScript(WKUserScript(source: "window.addEventListener('error', e => { window.__err = (window.__err || '') + e.message + ' @' + e.filename + ':' + e.lineno + ' | '; });", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        web = WKWebView(frame: NSRect(x: 0, y: 0, width: 960, height: 640), configuration: config)
        web.setValue(false, forKey: "drawsBackground")
        window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 960, height: 640),
                          styleMask: [.titled, .closable, .miniaturizable, .resizable], backing: .buffered, defer: false)
        window.title = "Journey to the Number One Ditch"
        window.backgroundColor = NSColor(red: 0.07, green: 0.055, blue: 0.094, alpha: 1)
        window.contentView = web
        window.contentMinSize = NSSize(width: 480, height: 320)
        window.delegate = self
        window.center()
        window.setFrameAutosaveName("NumberOneDitchWindow")
        window.makeKeyAndOrderFront(nil)
        window.makeFirstResponder(web)
        web.load(URLRequest(url: URL(string: "nod://game/index.html")!))
        NSApp.activate(ignoringOtherApps: true)
        // (for testing the build: NOD_SNAPSHOT=/path.png saves what the window shows after a few seconds, then quits)
        if let shot = ProcessInfo.processInfo.environment["NOD_SNAPSHOT"] {
            // (on top of everything, so the system doesn't pause a covered window's drawing)
            window.level = .floating; window.orderFrontRegardless()
            DispatchQueue.main.asyncAfter(deadline: .now() + 6) {
                let js = "JSON.stringify({tick: typeof G !== 'undefined' && G.tick, g: typeof G, scene: typeof G !== 'undefined' && G.scene === G.title ? 'title' : String(typeof G !== 'undefined' && G.scene && G.scene.constructor), version: typeof G !== 'undefined' && G.version, err: window.__err || null, proto: location.protocol, canvas: (() => { const c = document.querySelector('canvas'); if (!c) return 'none'; const x = c.getContext('2d'); const d = x.getImageData(c.width/2|0, 20, 1, 1).data; return c.width + 'x' + c.height + ' px ' + Array.from(d).join(','); })()})"
                self.web.evaluateJavaScript(js) { res, err in
                    try? String(describing: res ?? err ?? "nil").write(toFile: shot + ".txt", atomically: true, encoding: .utf8)
                }
                self.web.takeSnapshot(with: nil) { img, _ in
                    if let img = img, let tiff = img.tiffRepresentation, let rep = NSBitmapImageRep(data: tiff),
                       let png = rep.representation(using: .png, properties: [:]) { try? png.write(to: URL(fileURLWithPath: shot)) }
                    NSApp.terminate(nil)
                }
            }
        }
    }
    func applicationShouldTerminateAfterLastWindowClosed(_ app: NSApplication) -> Bool { true }
}

let app = NSApplication.shared
app.setActivationPolicy(.regular)
// the menu bar: the app menu (with Quit) and View (full screen)
let bar = NSMenu()
let appItem = NSMenuItem(); bar.addItem(appItem)
let appMenu = NSMenu()
appMenu.addItem(withTitle: "Hide Number One Ditch", action: #selector(NSApplication.hide(_:)), keyEquivalent: "h")
appMenu.addItem(NSMenuItem.separator())
appMenu.addItem(withTitle: "Quit Number One Ditch", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
appItem.submenu = appMenu
let viewItem = NSMenuItem(); bar.addItem(viewItem)
let viewMenu = NSMenu(title: "View")
let full = NSMenuItem(title: "Enter Full Screen", action: #selector(NSWindow.toggleFullScreen(_:)), keyEquivalent: "f")
full.keyEquivalentModifierMask = [.command, .control]
viewMenu.addItem(full)
viewItem.submenu = viewMenu
app.mainMenu = bar
let delegate = AppDelegate()
app.delegate = delegate
app.run()
