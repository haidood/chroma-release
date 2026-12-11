import Foundation

struct CommunityBeat: Identifiable, Codable {
    let id: String
    let title: String
    let author: String
    let platform: String?
    let bpm: Int
    let scale: String
    let kit: String
    var votes: Int
    var plays: Int?
    var upvoted: Bool?
    let createdAt: Double?
    let beatData: PocketBeatData
}

private struct BeatsListResponse: Decodable {
    let ok: Bool?
    let beats: [CommunityBeat]?
}

private struct UploadBeatRequest: Encodable {
    let title: String
    let author: String
    let platform: String
    let deviceId: String
    let bpm: Int
    let scale: String
    let kit: String
    let beatData: PocketBeatData
}

private struct UploadBeatResponse: Decodable {
    let ok: Bool?
    let error: String?
    let beat: CommunityBeat?
}

private struct VoteRequest: Encodable {
    let deviceId: String
}

private struct VoteResponse: Decodable {
    let ok: Bool?
    let id: String?
    let votes: Int?
    let upvoted: Bool?
}

private struct PlayResponse: Decodable {
    let ok: Bool?
    let id: String?
    let plays: Int?
}

@MainActor
final class ChromaBeatHub: ObservableObject {
    static let cloudApiBase = "https://chroma-pocket-beats.chromaaudio.workers.dev"

    @Published var beats: [CommunityBeat] = []
    @Published var sortMode: String = "top"
    @Published var isLoading = false
    @Published var statusText = "GLOBAL LEADERBOARD // TAP ↻ TO SYNC"

    private let deviceIdKey = "chroma_pocket_ios_device_id"
    private let handleKey = "chroma_pocket_ios_handle"
    private let noteNames = ["C","C#","D","Eb","E","F","F#","G","Ab","A","Bb","B"]

    var deviceId: String {
        if let cur = UserDefaults.standard.string(forKey: deviceIdKey), !cur.isEmpty {
            return cur
        }
        let next = UUID().uuidString
        UserDefaults.standard.set(next, forKey: deviceIdKey)
        return next
    }

    var savedHandle: String {
        get { UserDefaults.standard.string(forKey: handleKey) ?? "" }
        set {
            let clean = newValue.trimmingCharacters(in: .whitespacesAndNewlines)
            if !clean.isEmpty && clean.uppercased() != "ANON" {
                UserDefaults.standard.set(String(clean.prefix(24)), forKey: handleKey)
            }
        }
    }

    func fetchBeats() async {
        if isLoading { return }
        isLoading = true
        statusText = "SYNCING GLOBAL BEATS..."
        defer { isLoading = false }

        let epoch = Int(Date().timeIntervalSince1970)
        let encodedDev = deviceId.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed) ?? deviceId
        let urlStr = "\(Self.cloudApiBase)/beats?sort=\(sortMode)&limit=50&deviceId=\(encodedDev)&t=\(epoch)"
        guard let url = URL(string: urlStr) else {
            statusText = "INVALID BOARD URL"
            return
        }

        var req = URLRequest(url: url, cachePolicy: .reloadIgnoringLocalAndRemoteCacheData, timeoutInterval: 8.0)
        req.setValue("no-cache", forHTTPHeaderField: "Cache-Control")
        req.setValue("ChromaPocket/0.2.4 iOS", forHTTPHeaderField: "User-Agent")

        do {
            let (data, resp) = try await URLSession.shared.data(for: req)
            if let http = resp as? HTTPURLResponse, !(200...299).contains(http.statusCode) {
                statusText = "SYNC ERROR (HTTP \(http.statusCode))"
                return
            }
            let decoded = try JSONDecoder().decode(BeatsListResponse.self, from: data)
            if let list = decoded.beats {
                beats = list
                statusText = "GLOBAL LIVE // \(list.count) BEATS (iOS • ANDROID • WEB)"
            }
        } catch {
            statusText = "OFFLINE // CHECK CONNECTION"
        }
    }

    func uploadBeat(titleRaw: String, authorRaw: String, engine: ChromaAudioEngine) async -> (Bool, String) {
        let trimmedTitle = titleRaw.trimmingCharacters(in: .whitespacesAndNewlines)
        let title = trimmedTitle.isEmpty ? "Untitled Crystal" : String(trimmedTitle.prefix(36))
        let trimmedAuthor = authorRaw.trimmingCharacters(in: .whitespacesAndNewlines)
        let author = trimmedAuthor.isEmpty ? "ANON" : String(trimmedAuthor.prefix(24))
        savedHandle = author

        let rootLbl = noteNames[((engine.rootMidi % 12) + 12) % 12]
        let scaleLbl = "\(rootLbl) \(engine.currentScale.label)"
        let kitIdx = min(kDrumKitNames.count - 1, max(0, engine.tracks[0].soundVariant))
        let kitLbl = kDrumKitNames[kitIdx]

        let payload = UploadBeatRequest(
            title: title,
            author: author,
            platform: "IOS",
            deviceId: deviceId,
            bpm: Int(engine.bpm),
            scale: scaleLbl,
            kit: kitLbl,
            beatData: engine.exportBeatData()
        )

        guard let url = URL(string: "\(Self.cloudApiBase)/beats") else {
            return (false, "Invalid endpoint URL.")
        }

        var req = URLRequest(url: url, cachePolicy: .reloadIgnoringLocalAndRemoteCacheData, timeoutInterval: 10.0)
        req.httpMethod = "POST"
        req.setValue("application/json", forHTTPHeaderField: "Content-Type")
        req.setValue("ChromaPocket/0.2.4 iOS", forHTTPHeaderField: "User-Agent")

        do {
            req.httpBody = try JSONEncoder().encode(payload)
            let (data, resp) = try await URLSession.shared.data(for: req)
            let code = (resp as? HTTPURLResponse)?.statusCode ?? 0
            let decoded = try? JSONDecoder().decode(UploadBeatResponse.self, from: data)
            if (200...299).contains(code), decoded?.ok == true {
                sortMode = "new"
                await fetchBeats()
                return (true, "Published '\(title)' as \(author)!")
            }
            return (false, decoded?.error ?? "Upload failed (HTTP \(code)).")
        } catch {
            return (false, "Network error: \(error.localizedDescription)")
        }
    }

    func toggleLike(beatId: String) async {
        guard let idx = beats.firstIndex(where: { $0.id == beatId }) else { return }
        let wasLiked = beats[idx].upvoted ?? false
        beats[idx].upvoted = !wasLiked
        beats[idx].votes = max(0, beats[idx].votes + (wasLiked ? -1 : 1))

        guard let url = URL(string: "\(Self.cloudApiBase)/beats/\(beatId)/vote") else { return }
        var req = URLRequest(url: url, cachePolicy: .reloadIgnoringLocalAndRemoteCacheData, timeoutInterval: 7.0)
        req.httpMethod = "POST"
        req.setValue("application/json", forHTTPHeaderField: "Content-Type")
        req.setValue("ChromaPocket/0.2.4 iOS", forHTTPHeaderField: "User-Agent")
        req.httpBody = try? JSONEncoder().encode(VoteRequest(deviceId: deviceId))

        do {
            let (data, resp) = try await URLSession.shared.data(for: req)
            if let http = resp as? HTTPURLResponse, (200...299).contains(http.statusCode),
               let res = try? JSONDecoder().decode(VoteResponse.self, from: data) {
                if let targetIdx = beats.firstIndex(where: { $0.id == beatId }) {
                    if let v = res.votes { beats[targetIdx].votes = v }
                    if let u = res.upvoted { beats[targetIdx].upvoted = u }
                }
                if sortMode == "top" {
                    beats.sort {
                        if $0.votes != $1.votes { return $0.votes > $1.votes }
                        return ($0.createdAt ?? 0) > ($1.createdAt ?? 0)
                    }
                }
            }
        } catch {}
    }

    func recordPlay(beatId: String) async {
        if let idx = beats.firstIndex(where: { $0.id == beatId }) {
            beats[idx].plays = (beats[idx].plays ?? 0) + 1
        }
        guard let url = URL(string: "\(Self.cloudApiBase)/beats/\(beatId)/play") else { return }
        var req = URLRequest(url: url, cachePolicy: .reloadIgnoringLocalAndRemoteCacheData, timeoutInterval: 5.0)
        req.httpMethod = "POST"
        req.setValue("application/json", forHTTPHeaderField: "Content-Type")
        req.setValue("ChromaPocket/0.2.4 iOS", forHTTPHeaderField: "User-Agent")
        req.httpBody = Data("{}".utf8)
        if let (data, _) = try? await URLSession.shared.data(for: req),
           let res = try? JSONDecoder().decode(PlayResponse.self, from: data),
           let newPlays = res.plays,
           let idx = beats.firstIndex(where: { $0.id == beatId }) {
            beats[idx].plays = newPlays
        }
    }
}
