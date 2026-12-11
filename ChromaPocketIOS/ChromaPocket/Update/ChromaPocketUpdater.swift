import Foundation

private struct PocketManifestPayload: Decodable {
    let version: String?
    let build: Int?
    let notes: String?
    let ios_ipa_url: String?
    let altstore_source_url: String?
}

@MainActor
final class ChromaPocketUpdater: ObservableObject {
    @Published var updateAvailable = false
    @Published var latestVersion = ""
    @Published var latestBuild = 0
    @Published var releaseNotes = ""
    @Published var ipaUrl: URL? = URL(string: "https://github.com/haidood/chroma-release/releases/download/pocket-v0.2.4/ChromaPocket_v0.2.4_iOS_unsigned.ipa")
    @Published var altStoreAddUrl: URL? = URL(string: "altstore://source?url=https://haidood.github.io/chroma-release/altstore_source.json")
    @Published var statusText = ""
    @Published var isChecking = false

    var currentVersion: String {
        (Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String) ?? "0.2.4"
    }

    var currentBuild: Int {
        if let raw = Bundle.main.infoDictionary?["CFBundleVersion"] as? String, let val = Int(raw) {
            return val
        }
        return 6
    }

    func checkForUpdates(manual: Bool = false) async {
        if isChecking { return }
        isChecking = true
        defer { isChecking = false }

        let epoch = Int(Date().timeIntervalSince1970)
        let urls = [
            "https://raw.githubusercontent.com/haidood/chroma-release/main/pocket_manifest.json?t=\(epoch)",
            "https://haidood.github.io/chroma-release/pocket_manifest.json?t=\(epoch)"
        ]

        for urlStr in urls {
            guard let url = URL(string: urlStr) else { continue }
            var req = URLRequest(url: url, cachePolicy: .reloadIgnoringLocalAndRemoteCacheData, timeoutInterval: 7.0)
            req.setValue("no-cache", forHTTPHeaderField: "Cache-Control")
            do {
                let (data, resp) = try await URLSession.shared.data(for: req)
                if let http = resp as? HTTPURLResponse, !(200...299).contains(http.statusCode) {
                    continue
                }
                let decoded = try JSONDecoder().decode(PocketManifestPayload.self, from: data)
                let remoteVer = decoded.version ?? currentVersion
                let remoteBuild = decoded.build ?? currentBuild
                let hasNewer = remoteBuild > currentBuild

                latestVersion = remoteVer
                latestBuild = remoteBuild
                releaseNotes = decoded.notes ?? ""
                if let uStr = decoded.ios_ipa_url, let u = URL(string: uStr) {
                    ipaUrl = u
                }
                if let altStr = decoded.altstore_source_url,
                   let encoded = altStr.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed),
                   let altAdd = URL(string: "altstore://source?url=\(encoded)") {
                    altStoreAddUrl = altAdd
                }
                updateAvailable = hasNewer
                statusText = hasNewer
                    ? "Update available: v\(remoteVer) (build \(remoteBuild))"
                    : "Up to date (v\(currentVersion) · build \(currentBuild))"
                return
            } catch {
                continue
            }
        }

        if manual {
            statusText = "Could not reach update server cleanly."
        }
    }
}
