// Rateall – Copyright 2026 Elio – Apache License 2.0 (vedi LICENSE e NOTICE). Autore originale: Elio.
import Cocoa
import WebKit
import AVFoundation

final class AppDelegate: NSObject, NSApplicationDelegate, WKUIDelegate, WKNavigationDelegate, WKDownloadDelegate, WKScriptMessageHandler {
    var window: NSWindow!
    var web: WKWebView!
    var headless = false
    var recorder: AVAudioRecorder?
    var recURL: URL?

    func applicationDidFinishLaunching(_ notification: Notification) {
        if CommandLine.arguments.contains("--check") { runHeadless(); return }
        NSApp.setActivationPolicy(.regular)
        buildMenu()

        let cfg = WKWebViewConfiguration()
        cfg.userContentController.add(self, name: "dict")
        cfg.userContentController.add(self, name: "notify")
        cfg.userContentController.add(self, name: "rec")
        web = WKWebView(frame: .zero, configuration: cfg)
        web.uiDelegate = self
        web.navigationDelegate = self

        window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 1100, height: 820),
                          styleMask: [.titled, .closable, .miniaturizable, .resizable],
                          backing: .buffered, defer: false)
        window.title = "Rateall"
        window.minSize = NSSize(width: 380, height: 520)
        window.appearance = NSAppearance(named: .darkAqua)
        window.titlebarAppearsTransparent = true
        window.backgroundColor = NSColor(calibratedRed: 0.02, green: 0.016, blue: 0.035, alpha: 1)
        window.contentView = web
        window.setFrameAutosaveName("RateallMain")
        if !window.setFrameUsingName("RateallMain") { window.center() }
        window.makeKeyAndOrderFront(nil)

        if let res = Bundle.main.resourceURL {
            web.loadFileURL(res.appendingPathComponent("web/index.html"), allowingReadAccessTo: res)
        }
        NSApp.activate(ignoringOtherApps: true)
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { return true }

    func buildMenu() {
        let main = NSMenu()
        let appItem = NSMenuItem()
        main.addItem(appItem)
        let appMenu = NSMenu()
        appItem.submenu = appMenu
        appMenu.addItem(withTitle: "Nascondi Rateall", action: #selector(NSApplication.hide(_:)), keyEquivalent: "h")
        appMenu.addItem(NSMenuItem.separator())
        appMenu.addItem(withTitle: "Esci da Rateall", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")

        let editItem = NSMenuItem()
        main.addItem(editItem)
        let edit = NSMenu(title: "Modifica")
        editItem.submenu = edit
        edit.addItem(withTitle: "Annulla", action: Selector(("undo:")), keyEquivalent: "z")
        edit.addItem(withTitle: "Ripeti", action: Selector(("redo:")), keyEquivalent: "Z")
        edit.addItem(NSMenuItem.separator())
        edit.addItem(withTitle: "Taglia", action: #selector(NSText.cut(_:)), keyEquivalent: "x")
        edit.addItem(withTitle: "Copia", action: #selector(NSText.copy(_:)), keyEquivalent: "c")
        edit.addItem(withTitle: "Incolla", action: #selector(NSText.paste(_:)), keyEquivalent: "v")
        edit.addItem(withTitle: "Seleziona tutto", action: #selector(NSText.selectAll(_:)), keyEquivalent: "a")

        let winItem = NSMenuItem()
        main.addItem(winItem)
        let win = NSMenu(title: "Finestra")
        winItem.submenu = win
        win.addItem(withTitle: "Riduci a icona", action: #selector(NSWindow.performMiniaturize(_:)), keyEquivalent: "m")
        win.addItem(withTitle: "Chiudi", action: #selector(NSWindow.performClose(_:)), keyEquivalent: "w")
        NSApp.mainMenu = main
    }

    // Controllo uscite in background (lanciato dal Mac all'accensione, a app chiusa)
    func runHeadless() {
        headless = true
        NSApp.setActivationPolicy(.accessory)
        if let bid = Bundle.main.bundleIdentifier {
            let me = NSRunningApplication.current
            if NSRunningApplication.runningApplications(withBundleIdentifier: bid).contains(where: { $0 != me }) {
                NSApp.terminate(nil)
                return
            }
        }
        let cfg = WKWebViewConfiguration()
        cfg.userContentController.add(self, name: "notify")
        cfg.userContentController.addUserScript(WKUserScript(source: "window.HEADLESS=true;", injectionTime: .atDocumentStart, forMainFrameOnly: true))
        web = WKWebView(frame: NSRect(x: 0, y: 0, width: 400, height: 300), configuration: cfg)
        web.navigationDelegate = self
        window = NSWindow(contentRect: NSRect(x: -3000, y: -3000, width: 400, height: 300), styleMask: [.borderless], backing: .buffered, defer: false)
        window.contentView = web
        window.orderBack(nil)
        if let res = Bundle.main.resourceURL {
            web.loadFileURL(res.appendingPathComponent("web/index.html"), allowingReadAccessTo: res)
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + 150) { NSApp.terminate(nil) }
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        if headless {
            webView.callAsyncJavaScript("await window.headlessCheck(); return 1", arguments: [:], in: nil, in: .page) { _ in
                NSApp.terminate(nil)
            }
        }
    }

    // Registrazione vocale (poi trascritta dalla pagina con Gemini)
    func handleRec() {
        if let r = recorder, r.isRecording { stopRec(); return }
        AVCaptureDevice.requestAccess(for: .audio) { ok in
            DispatchQueue.main.async {
                if !ok {
                    self.jsErr("Microfono non consentito. Apri Impostazioni di Sistema → Privacy e sicurezza → Microfono e abilita Rateall.")
                    return
                }
                let url = FileManager.default.temporaryDirectory.appendingPathComponent("rateall-rec.wav")
                try? FileManager.default.removeItem(at: url)
                let settings: [String: Any] = [
                    AVFormatIDKey: Int(kAudioFormatLinearPCM),
                    AVSampleRateKey: 16000.0,
                    AVNumberOfChannelsKey: 1,
                    AVLinearPCMBitDepthKey: 16,
                    AVLinearPCMIsFloatKey: false,
                    AVLinearPCMIsBigEndianKey: false
                ]
                do {
                    let r = try AVAudioRecorder(url: url, settings: settings)
                    if r.record() {
                        self.recorder = r
                        self.recURL = url
                        self.web.evaluateJavaScript("window.onRecState && onRecState(true)", completionHandler: nil)
                    } else {
                        self.jsErr("Non riesco ad avviare la registrazione.")
                    }
                } catch {
                    self.jsErr("Non riesco ad avviare la registrazione.")
                }
            }
        }
    }

    func stopRec() {
        guard let r = recorder, let url = recURL else { return }
        r.stop()
        recorder = nil
        web.evaluateJavaScript("window.onRecState && onRecState(false)", completionHandler: nil)
        if let d = try? Data(contentsOf: url) {
            web.callAsyncJavaScript("window.onNativeAudio(b)", arguments: ["b": d.base64EncodedString()], in: nil, in: .page, completionHandler: nil)
        }
        try? FileManager.default.removeItem(at: url)
        recURL = nil
    }

    func jsErr(_ m: String) {
        web.callAsyncJavaScript("window.onNativeAudioError(m)", arguments: ["m": m], in: nil, in: .page, completionHandler: nil)
    }

    // Messaggi dalla pagina: dettatura del Mac, registrazione e notifiche
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        if message.name == "dict" {
            NSApp.sendAction(Selector(("startDictation:")), to: nil, from: nil)
        } else if message.name == "rec" {
            handleRec()
        } else if message.name == "notify", let d = message.body as? [String: Any] {
            func clean(_ s: String) -> String {
                return s.replacingOccurrences(of: "\\", with: " ").replacingOccurrences(of: "\"", with: "'")
            }
            let title = clean((d["t"] as? String) ?? "Rateall")
            let body = clean((d["b"] as? String) ?? "")
            let p = Process()
            p.executableURL = URL(fileURLWithPath: "/usr/bin/osascript")
            p.arguments = ["-e", "display notification \"" + body + "\" with title \"" + title + "\""]
            try? p.run()
        }
    }

    // Finestre di dialogo JavaScript: alert e confirm
    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
        let a = NSAlert()
        a.messageText = message
        a.addButton(withTitle: "OK")
        a.runModal()
        completionHandler()
    }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let a = NSAlert()
        a.messageText = message
        a.addButton(withTitle: "OK")
        a.addButton(withTitle: "Annulla")
        completionHandler(a.runModal() == .alertFirstButtonReturn)
    }

    // Scelta file (importa backup, carica immagine)
    func webView(_ webView: WKWebView, runOpenPanelWith parameters: WKOpenPanelParameters, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping ([URL]?) -> Void) {
        let p = NSOpenPanel()
        p.allowsMultipleSelection = parameters.allowsMultipleSelection
        p.canChooseDirectories = false
        p.begin { r in completionHandler(r == .OK ? p.urls : nil) }
    }

    // Link esterni (Google Immagini) nel browser predefinito
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let u = navigationAction.request.url { NSWorkspace.shared.open(u) }
        return nil
    }

    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        if navigationAction.shouldPerformDownload {
            decisionHandler(.download)
            return
        }
        if let u = navigationAction.request.url, navigationAction.navigationType == .linkActivated, (u.scheme == "http" || u.scheme == "https") {
            NSWorkspace.shared.open(u)
            decisionHandler(.cancel)
            return
        }
        decisionHandler(.allow)
    }

    // Esporta backup: salvataggio file
    func webView(_ webView: WKWebView, navigationAction: WKNavigationAction, didBecome download: WKDownload) {
        download.delegate = self
    }

    func webView(_ webView: WKWebView, navigationResponse: WKNavigationResponse, didBecome download: WKDownload) {
        download.delegate = self
    }

    func download(_ download: WKDownload, decideDestinationUsing response: URLResponse, suggestedFilename: String, completionHandler: @escaping (URL?) -> Void) {
        let p = NSSavePanel()
        p.nameFieldStringValue = suggestedFilename
        p.begin { r in completionHandler(r == .OK ? p.url : nil) }
    }
}

let app = NSApplication.shared
let delegate = AppDelegate()
app.delegate = delegate
app.run()
