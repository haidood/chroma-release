import SwiftUI

private let kSuiteURL = URL(string: "https://haidood.github.io/chroma-release/")!
private let kPocketWebURL = URL(string: "https://haidood.github.io/chroma-release/pocket/")!
private let kNoteNames = ["C","C#","D","Eb","E","F","F#","G","Ab","A","Bb","B"]

struct ContentView: View {
    @EnvironmentObject var engine: ChromaAudioEngine
    @StateObject private var updater = ChromaPocketUpdater()
    @StateObject private var beatHub = ChromaBeatHub()
    @State private var activeTab = 0
    @State private var showVault = false
    @State private var showSoundPicker = false
    @State private var showShareSheet = false
    @State private var showUpdateSheet = false
    @State private var showUploadSheet = false
    @State private var uploadTitle = ""
    @State private var uploadAuthor = ""
    @State private var uploadStatus = ""
    @State private var isUploading = false

    private var rootLabel: String {
        kNoteNames[((engine.rootMidi % 12) + 12) % 12]
    }

    private var currentSoundLabel: String {
        if engine.masterKnobMode || kChromaTrackMeta[engine.activeTrackIdx].isDrum {
            return "KIT: \(kDrumKitNames[engine.tracks[0].soundVariant])"
        }
        let row = max(0, engine.activeTrackIdx - 4)
        return "SND: \(kSynthPatchNames[row][engine.tracks[engine.activeTrackIdx].soundVariant])"
    }

    var body: some View {
        VStack(spacing: 5) {
            // 1. HEADER
            HStack(spacing: 6) {
                Button { showShareSheet = true } label: {
                    VStack(alignment: .leading, spacing: 1) {
                        (Text("CHROMA ").foregroundColor(ChromaThemeIOS.platinum) +
                         Text("POCKET").foregroundColor(ChromaThemeIOS.titanium))
                            .font(.system(size: 12, weight: .light))
                            .tracking(2)
                        Text("v\(updater.currentVersion) // 8-TRACK ⓘ")
                            .font(.system(size: 8.5, weight: .bold, design: .monospaced))
                            .foregroundColor(ChromaThemeIOS.muted)
                    }
                }
                Spacer()
                Button(engine.isPlaying ? "■ STOP" : "▶ PLAY") {
                    engine.isPlaying.toggle()
                }
                .buttonStyle(ChromaPillStyle(active: engine.isPlaying))

                Button("RND") {
                    engine.randomizeAll()
                }
                .buttonStyle(ChromaPillStyle(active: false))

                if updater.updateAvailable {
                    Button("↑ UPD") { showUpdateSheet = true }
                        .buttonStyle(ChromaPillStyle(active: true))
                }

                ShareLink(item: kPocketWebURL) {
                    Text("SHARE")
                }
                .buttonStyle(ChromaPillStyle(active: false))
            }
            .padding(8)
            .background(ChromaThemeIOS.bgChassis)
            .cornerRadius(8)
            .overlay(RoundedRectangle(cornerRadius: 8).stroke(ChromaThemeIOS.borderSteel, lineWidth: 1))

            // 2. TRANSPORT
            HStack(spacing: 4) {
                Button("−") { engine.bpm = max(70, engine.bpm - 2) }.buttonStyle(ChromaPillStyle())
                Text("\(Int(engine.bpm)) BPM")
                    .font(.system(size: 10, weight: .bold, design: .monospaced))
                    .foregroundColor(ChromaThemeIOS.platinum)
                    .frame(width: 50)
                Button("+") { engine.bpm = min(180, engine.bpm + 2) }.buttonStyle(ChromaPillStyle())
                Button("‹") { engine.loadFactoryGroove(engine.currentGrooveIdx - 1) }.buttonStyle(ChromaPillStyle())
                Button(engine.activeBeatTitle ?? kFactoryPresets[engine.currentGrooveIdx].name) { showVault = true }
                    .buttonStyle(ChromaPillStyle())
                    .lineLimit(1)
                Button("›") { engine.loadFactoryGroove(engine.currentGrooveIdx + 1) }.buttonStyle(ChromaPillStyle())
                Button(currentSoundLabel) { showSoundPicker = true }
                    .buttonStyle(ChromaPillStyle())
                    .lineLimit(1)
                Button("\(rootLabel) \(engine.currentScale.label)") {
                    let cases = MusicalScale.allCases
                    let next = (engine.currentScale.rawValue + 1) % cases.count
                    engine.currentScale = cases[next]
                }
                .buttonStyle(ChromaPillStyle())
            }

            // 3. TRACK STRIP
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 5) {
                    Button("★ MASTER") { engine.masterKnobMode = true }
                        .buttonStyle(ChromaPillStyle(active: engine.masterKnobMode))
                    ForEach(0..<8, id: \.self) { i in
                        let sel = !engine.masterKnobMode && engine.activeTrackIdx == i
                        Button("\(i + 1) \(kChromaTrackMeta[i].name)") {
                            engine.masterKnobMode = false
                            engine.activeTrackIdx = i
                        }
                        .buttonStyle(ChromaPillStyle(active: sel))
                    }
                }
            }

            // 4. WORKSPACE
            Group {
                if activeTab == 0 {
                    crystalTab
                } else if activeTab == 1 {
                    sequencerTab
                } else if activeTab == 2 {
                    mixerTab
                } else if activeTab == 3 {
                    leaderboardTab
                } else {
                    fxTab
                }
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .padding(7)
            .background(ChromaThemeIOS.bgChassis)
            .cornerRadius(9)
            .overlay(RoundedRectangle(cornerRadius: 9).stroke(ChromaThemeIOS.borderSteel, lineWidth: 1))

            // 5. TABS
            HStack(spacing: 4) {
                ForEach(Array(["CRYSTAL","SEQ","MIX","TOP","FX"].enumerated()), id: \.offset) { idx, title in
                    Button(title) {
                        activeTab = idx
                        if idx == 3 {
                            Task { await beatHub.fetchBeats() }
                        }
                    }
                    .buttonStyle(ChromaPillStyle(active: activeTab == idx))
                    .frame(maxWidth: .infinity)
                }
            }
        }
        .padding(8)
        .background(ChromaThemeIOS.bgObsidian.ignoresSafeArea())
        .sheet(isPresented: $showVault) {
            PresetVaultSheet().environmentObject(engine)
        }
        .sheet(isPresented: $showSoundPicker) {
            soundPickerSheet
        }
        .sheet(isPresented: $showShareSheet) {
            infoSheet
        }
        .sheet(isPresented: $showUpdateSheet) {
            updateSheet
        }
        .sheet(isPresented: $showUploadSheet) {
            uploadBeatSheet
        }
        .task {
            await updater.checkForUpdates(manual: false)
        }
    }

    private var crystalTab: some View {
        VStack(spacing: 6) {
            CrystalStageView(xNorm: $engine.masterCutoff, yNorm: $engine.masterFold)
                .frame(height: 168)

            HStack(spacing: 2) {
                RotaryKnobView(label: "CUTOFF", value: $engine.masterCutoff, defaultVal: 0.92,
                               formatter: { "\(Int(110 + $0 * $0 * 16500))Hz" })
                RotaryKnobView(label: "FOLD", value: $engine.masterFold, defaultVal: 0.08)
                RotaryKnobView(label: "ATONAL", value: $engine.atonality, defaultVal: 0.0, accent: ChromaThemeIOS.iceCyan)
                RotaryKnobView(label: "DELAY", value: $engine.delayMix, defaultVal: 0.25)
                RotaryKnobView(label: "SPACE", value: $engine.verbMix, defaultVal: 0.34)
            }
            .padding(.vertical, 4)
            .background(ChromaThemeIOS.bgPanel)
            .cornerRadius(8)
            .overlay(RoundedRectangle(cornerRadius: 8).stroke(ChromaThemeIOS.borderSteel, lineWidth: 1))

            let cols = Array(repeating: GridItem(.flexible(), spacing: 5), count: 4)
            LazyVGrid(columns: cols, spacing: 5) {
                ForEach(0..<16, id: \.self) { p in
                    let isDrum = kChromaTrackMeta[engine.activeTrackIdx].isDrum
                    let note = isDrum ? (36 + p) : engine.scaleNoteForPad(p)
                    let lbl = isDrum ? "HIT \(p + 1)" : "\(kNoteNames[note % 12])\(note / 12 - 1)"
                    Button {
                        engine.triggerLivePad(trackIdx: engine.activeTrackIdx, padIdx: p, vel: 0.94)
                    } label: {
                        VStack(spacing: 2) {
                            Text(lbl)
                                .font(.system(size: 11, weight: .bold, design: .monospaced))
                                .foregroundColor(ChromaThemeIOS.platinum)
                            Text(kChromaTrackMeta[engine.activeTrackIdx].name)
                                .font(.system(size: 8, design: .monospaced))
                                .foregroundColor(ChromaThemeIOS.titanium)
                        }
                        .frame(maxWidth: .infinity, minHeight: 46)
                        .background(ChromaThemeIOS.bgPanel)
                        .cornerRadius(6)
                        .overlay(RoundedRectangle(cornerRadius: 6).stroke(ChromaThemeIOS.borderSteel, lineWidth: 1))
                    }
                }
            }
            Spacer(minLength: 0)
        }
    }

    private var sequencerTab: some View {
        ScrollView {
            VStack(spacing: 5) {
                ForEach(0..<8, id: \.self) { t in
                    HStack(spacing: 3) {
                        Button("\(t + 1) \(kChromaTrackMeta[t].name)") {
                            engine.masterKnobMode = false
                            engine.activeTrackIdx = t
                        }
                        .font(.system(size: 9, weight: .bold, design: .monospaced))
                        .foregroundColor(engine.activeTrackIdx == t ? ChromaThemeIOS.iceCyan : ChromaThemeIOS.titanium)
                        .frame(width: 58, alignment: .leading)

                        HStack(spacing: 2) {
                            ForEach(0..<16, id: \.self) { s in
                                let on = engine.patternNotes[t][s] > 0
                                let ph = engine.isPlaying && engine.currentStep == s
                                RoundedRectangle(cornerRadius: 2)
                                    .fill(on ? ChromaThemeIOS.platinum : ChromaThemeIOS.bgPanel)
                                    .frame(height: 26)
                                    .overlay(RoundedRectangle(cornerRadius: 2).stroke(ph ? ChromaThemeIOS.iceCyan : ChromaThemeIOS.borderSteel, lineWidth: ph ? 1.5 : 0.7))
                                    .onTapGesture { engine.toggleStep(track: t, step: s) }
                            }
                        }
                    }
                }
            }
        }
    }

    private var mixerTab: some View {
        ScrollView {
            let cols = Array(repeating: GridItem(.flexible(), spacing: 6), count: 2)
            LazyVGrid(columns: cols, spacing: 6) {
                ForEach(0..<8, id: \.self) { t in
                    let tr = engine.tracks[t]
                    VStack(alignment: .leading, spacing: 6) {
                        HStack {
                            Text("\(t + 1) \(tr.meta.name)")
                                .font(.system(size: 10, weight: .bold, design: .monospaced))
                                .foregroundColor(ChromaThemeIOS.platinum)
                            Spacer()
                            Button(tr.muted ? "MUTE" : "ON") {
                                tr.muted.toggle()
                                engine.objectWillChange.send()
                            }
                            .buttonStyle(ChromaPillStyle(active: !tr.muted))
                        }
                        Slider(value: Binding(
                            get: { Double(tr.volume) },
                            set: { tr.volume = Float($0); engine.objectWillChange.send() }
                        ), in: 0...1)
                        .tint(ChromaThemeIOS.iceCyan)
                    }
                    .padding(8)
                    .background(ChromaThemeIOS.bgPanel)
                    .cornerRadius(7)
                    .overlay(RoundedRectangle(cornerRadius: 7).stroke(ChromaThemeIOS.borderSteel, lineWidth: 1))
                }
            }
        }
    }

    private var fxTab: some View {
        ScrollView {
            VStack(spacing: 8) {
                VStack(alignment: .leading, spacing: 6) {
                    Text("CHROMAVERB LITE // STEREO FDN")
                        .font(.system(size: 10, weight: .bold, design: .monospaced))
                        .foregroundColor(ChromaThemeIOS.platinum)
                    HStack {
                        RotaryKnobView(label: "MIX", value: $engine.verbMix, defaultVal: 0.34)
                        RotaryKnobView(label: "SIZE", value: $engine.verbSize, defaultVal: 0.72)
                        RotaryKnobView(label: "DAMP", value: $engine.verbDamp, defaultVal: 0.36)
                    }
                }
                .padding(10).background(ChromaThemeIOS.bgPanel).cornerRadius(8)

                VStack(alignment: .leading, spacing: 6) {
                    Text("CHROMADELAY + MASTER // BUS")
                        .font(.system(size: 10, weight: .bold, design: .monospaced))
                        .foregroundColor(ChromaThemeIOS.platinum)
                    HStack {
                        RotaryKnobView(label: "DLY MIX", value: $engine.delayMix, defaultVal: 0.25)
                        RotaryKnobView(label: "DRIVE", value: $engine.masterDrive, defaultVal: 0.30)
                        RotaryKnobView(label: "SWING", value: $engine.swing, defaultVal: 0.08)
                    }
                }
                .padding(10).background(ChromaThemeIOS.bgPanel).cornerRadius(8)

                // Subtle non-ad Desktop VST Lineage plate
                VStack(alignment: .leading, spacing: 6) {
                    Text("CHROMA AUDIO // DESKTOP LINEAGE")
                        .font(.system(size: 10, weight: .bold, design: .monospaced))
                        .foregroundColor(ChromaThemeIOS.titanium)
                    Text("Powered by engines from ChromaDeep, ChromaCore, ChromaX, ChromaPulse, ChromaVerb & ChromaDelay for Windows x64 DAWs.")
                        .font(.system(size: 11))
                        .foregroundColor(ChromaThemeIOS.muted)
                    Link("Desktop Suite (19 VST3 Plugins) ↗", destination: kSuiteURL)
                        .font(.system(size: 11, weight: .bold, design: .monospaced))
                        .foregroundColor(ChromaThemeIOS.iceCyan)
                        .padding(.top, 2)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(10)
                .background(ChromaThemeIOS.bgPanel)
                .cornerRadius(8)
                .overlay(RoundedRectangle(cornerRadius: 8).stroke(ChromaThemeIOS.borderSteel, lineWidth: 1))

                // In-App Update & AltStore Auto-Update card
                VStack(alignment: .leading, spacing: 6) {
                    Text("UPDATES // v\(updater.currentVersion) (BUILD \(updater.currentBuild))")
                        .font(.system(size: 10, weight: .bold, design: .monospaced))
                        .foregroundColor(ChromaThemeIOS.platinum)
                    if !updater.statusText.isEmpty {
                        Text(updater.statusText)
                            .font(.system(size: 10.5, design: .monospaced))
                            .foregroundColor(ChromaThemeIOS.iceCyan)
                    }
                    HStack(spacing: 8) {
                        Button(updater.isChecking ? "CHECKING..." : "CHECK UPDATES") {
                            Task {
                                await updater.checkForUpdates(manual: true)
                                if updater.updateAvailable { showUpdateSheet = true }
                            }
                        }
                        .buttonStyle(ChromaPillStyle(active: updater.updateAvailable))
                        if let alt = updater.altStoreAddUrl {
                            Link("ALTSTORE SOURCE ↗", destination: alt)
                                .font(.system(size: 10, weight: .bold, design: .monospaced))
                                .foregroundColor(ChromaThemeIOS.iceCyan)
                        }
                    }
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(10)
                .background(ChromaThemeIOS.bgPanel)
                .cornerRadius(8)
                .overlay(RoundedRectangle(cornerRadius: 8).stroke(ChromaThemeIOS.borderSteel, lineWidth: 1))
            }
        }
    }

    private var leaderboardTab: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack(spacing: 5) {
                Button("♥ TOP") {
                    beatHub.sortMode = "top"
                    Task { await beatHub.fetchBeats() }
                }
                .buttonStyle(ChromaPillStyle(active: beatHub.sortMode == "top"))

                Button("NEW") {
                    beatHub.sortMode = "new"
                    Task { await beatHub.fetchBeats() }
                }
                .buttonStyle(ChromaPillStyle(active: beatHub.sortMode == "new"))

                Button("↑ UPLOAD") {
                    uploadAuthor = beatHub.savedHandle
                    uploadStatus = ""
                    showUploadSheet = true
                }
                .buttonStyle(ChromaPillStyle(active: true))

                Spacer()

                Button("↻") {
                    Task { await beatHub.fetchBeats() }
                }
                .buttonStyle(ChromaPillStyle())
            }

            Text(beatHub.statusText)
                .font(.system(size: 9, weight: .bold, design: .monospaced))
                .foregroundColor(ChromaThemeIOS.titanium)

            ScrollView {
                LazyVStack(spacing: 6) {
                    ForEach(Array(beatHub.beats.enumerated()), id: \.element.id) { idx, beat in
                        beatCardRow(idx: idx, beat: beat)
                    }
                }
            }
        }
        .task {
            if beatHub.beats.isEmpty {
                await beatHub.fetchBeats()
            }
        }
    }

    private func beatCardRow(idx: Int, beat: CommunityBeat) -> some View {
        let plat = (beat.platform ?? "WEB").uppercased()
        let playsCount = beat.plays ?? 0
        let liked = beat.upvoted ?? false

        return HStack(spacing: 7) {
            Text("#\(idx + 1)")
                .font(.system(size: 11, weight: .bold, design: .monospaced))
                .foregroundColor(idx == 0 ? ChromaThemeIOS.iceCyan : ChromaThemeIOS.titanium)
                .frame(width: 26, alignment: .center)

            VStack(alignment: .leading, spacing: 2) {
                Text(beat.title)
                    .font(.system(size: 11.5, weight: .bold, design: .monospaced))
                    .foregroundColor(ChromaThemeIOS.platinum)
                    .lineLimit(1)
                Text("by \(beat.author) [\(plat)] • \(beat.bpm) BPM • \(beat.scale) • ▶ \(playsCount)")
                    .font(.system(size: 9, design: .monospaced))
                    .foregroundColor(ChromaThemeIOS.titanium)
                    .lineLimit(1)
            }
            Spacer(minLength: 4)

            Button("▶") {
                engine.importBeatData(beat.beatData, title: beat.title.uppercased())
                engine.isPlaying = true
                Task { await beatHub.recordPlay(beatId: beat.id) }
            }
            .buttonStyle(ChromaPillStyle())

            Button("♥ \(beat.votes)") {
                Task { await beatHub.toggleLike(beatId: beat.id) }
            }
            .buttonStyle(ChromaPillStyle(active: liked))
        }
        .padding(8)
        .background(ChromaThemeIOS.bgPanel)
        .cornerRadius(7)
        .overlay(RoundedRectangle(cornerRadius: 7).stroke(ChromaThemeIOS.borderSteel, lineWidth: 1))
    }

    private var uploadBeatSheet: some View {
        NavigationView {
            VStack(alignment: .leading, spacing: 12) {
                Text("UPLOAD TO GLOBAL BEAT BOARD")
                    .font(.system(size: 13, weight: .bold, design: .monospaced))
                    .foregroundColor(ChromaThemeIOS.platinum)
                Text("Share your live 8-track beat across iOS, Android & Web. Leave producer name blank to post as ANON.")
                    .font(.system(size: 11.5))
                    .foregroundColor(ChromaThemeIOS.titanium)

                TextField("Beat Title (e.g. Obsidian Pulse)", text: $uploadTitle)
                    .padding(10)
                    .background(ChromaThemeIOS.bgPanel)
                    .foregroundColor(ChromaThemeIOS.platinum)
                    .cornerRadius(7)
                    .overlay(RoundedRectangle(cornerRadius: 7).stroke(ChromaThemeIOS.borderSteel, lineWidth: 1))

                TextField("Producer Name (blank = ANON)", text: $uploadAuthor)
                    .padding(10)
                    .background(ChromaThemeIOS.bgPanel)
                    .foregroundColor(ChromaThemeIOS.platinum)
                    .cornerRadius(7)
                    .overlay(RoundedRectangle(cornerRadius: 7).stroke(ChromaThemeIOS.borderSteel, lineWidth: 1))

                if !uploadStatus.isEmpty {
                    Text(uploadStatus)
                        .font(.system(size: 11, design: .monospaced))
                        .foregroundColor(ChromaThemeIOS.iceCyan)
                }

                Button(isUploading ? "PUBLISHING..." : "↑ PUBLISH TO GLOBAL BOARD") {
                    guard !isUploading else { return }
                    isUploading = true
                    Task {
                        let (ok, msg) = await beatHub.uploadBeat(titleRaw: uploadTitle, authorRaw: uploadAuthor, engine: engine)
                        isUploading = false
                        uploadStatus = msg
                        if ok {
                            uploadTitle = ""
                            showUploadSheet = false
                        }
                    }
                }
                .disabled(isUploading)
                .buttonStyle(ChromaPillStyle(active: true))

                Button("POST AS ANON") {
                    guard !isUploading else { return }
                    isUploading = true
                    Task {
                        let (ok, msg) = await beatHub.uploadBeat(titleRaw: uploadTitle, authorRaw: "ANON", engine: engine)
                        isUploading = false
                        uploadStatus = msg
                        if ok {
                            uploadTitle = ""
                            showUploadSheet = false
                        }
                    }
                }
                .disabled(isUploading)
                .buttonStyle(ChromaPillStyle())

                Spacer()
            }
            .padding(16)
            .background(ChromaThemeIOS.bgObsidian.ignoresSafeArea())
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button("Close") { showUploadSheet = false }
                }
            }
        }
    }

    private var soundPickerSheet: some View {
        let isDrum = engine.masterKnobMode || kChromaTrackMeta[engine.activeTrackIdx].isDrum
        let items = isDrum ? kDrumKitNames : kSynthPatchNames[max(0, engine.activeTrackIdx - 4)]
        return NavigationView {
            List(Array(items.enumerated()), id: \.offset) { idx, name in
                Button("\(idx + 1). \(name)") {
                    if isDrum {
                        for d in 0..<4 { engine.tracks[d].soundVariant = idx }
                        engine.triggerLivePad(trackIdx: 0, padIdx: 0)
                    } else {
                        engine.tracks[engine.activeTrackIdx].soundVariant = idx
                        engine.triggerLivePad(trackIdx: engine.activeTrackIdx, padIdx: 0)
                    }
                    engine.objectWillChange.send()
                    showSoundPicker = false
                }
                .font(.system(size: 12, weight: .bold, design: .monospaced))
                .foregroundColor(ChromaThemeIOS.platinum)
                .listRowBackground(ChromaThemeIOS.bgPanel)
            }
            .listStyle(.plain)
            .background(ChromaThemeIOS.bgObsidian.ignoresSafeArea())
            .navigationTitle(isDrum ? "DRUM KITS (12)" : "SYNTH PATCHES (12)")
            .navigationBarTitleDisplayMode(.inline)
        }
    }

    private var infoSheet: some View {
        NavigationView {
            VStack(alignment: .leading, spacing: 12) {
                Text("CHROMA POCKET v\(updater.currentVersion)")
                    .font(.system(size: 14, weight: .bold, design: .monospaced))
                    .foregroundColor(ChromaThemeIOS.platinum)
                Text("48 Factory Presets · 12 Drum Kits · 48 Synth Patches · Real-Time Atonal Morph.\n\nShare the zero-fee iPhone & Android companion with friends:")
                    .font(.system(size: 12))
                    .foregroundColor(ChromaThemeIOS.titanium)
                ShareLink(item: kPocketWebURL) {
                    Label("Share Chroma Pocket Link", systemImage: "square.and.arrow.up")
                        .frame(maxWidth: .infinity)
                        .padding(10)
                        .background(ChromaThemeIOS.platinum)
                        .foregroundColor(ChromaThemeIOS.bgObsidian)
                        .cornerRadius(8)
                }
                Button(updater.isChecking ? "Checking..." : "Check for iOS Updates") {
                    Task {
                        await updater.checkForUpdates(manual: true)
                        showShareSheet = false
                        showUpdateSheet = true
                    }
                }
                .buttonStyle(ChromaPillStyle(active: updater.updateAvailable))
                Link("Desktop Suite (19 VST3 Plugins) ↗", destination: kSuiteURL)
                    .font(.system(size: 12, weight: .bold, design: .monospaced))
                    .foregroundColor(ChromaThemeIOS.iceCyan)
                Spacer()
            }
            .padding(16)
            .background(ChromaThemeIOS.bgObsidian.ignoresSafeArea())
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button("Close") { showShareSheet = false }
                }
            }
        }
    }

    private var updateSheet: some View {
        NavigationView {
            VStack(alignment: .leading, spacing: 12) {
                Text(updater.updateAvailable ? "UPDATE AVAILABLE // v\(updater.latestVersion)" : "CHROMA POCKET // UP TO DATE")
                    .font(.system(size: 13, weight: .bold, design: .monospaced))
                    .foregroundColor(updater.updateAvailable ? ChromaThemeIOS.iceCyan : ChromaThemeIOS.platinum)

                Text("Installed: v\(updater.currentVersion) (build \(updater.currentBuild))")
                    .font(.system(size: 11, design: .monospaced))
                    .foregroundColor(ChromaThemeIOS.titanium)

                if updater.latestBuild > 0 {
                    Text("Latest: v\(updater.latestVersion) (build \(updater.latestBuild))")
                        .font(.system(size: 11, design: .monospaced))
                        .foregroundColor(ChromaThemeIOS.platinum)
                }

                if !updater.releaseNotes.isEmpty {
                    Text(updater.releaseNotes)
                        .font(.system(size: 12))
                        .foregroundColor(ChromaThemeIOS.titanium)
                }

                if let ipa = updater.ipaUrl {
                    Link(destination: ipa) {
                        Text(updater.updateAvailable ? "Download Latest .ipa Update ↗" : "Download .ipa Mirror ↗")
                            .font(.system(size: 12, weight: .bold, design: .monospaced))
                            .frame(maxWidth: .infinity)
                            .padding(11)
                            .background(ChromaThemeIOS.platinum)
                            .foregroundColor(ChromaThemeIOS.bgObsidian)
                            .cornerRadius(8)
                    }
                }

                if let alt = updater.altStoreAddUrl {
                    Link(destination: alt) {
                        Text("Add AltStore / SideStore Auto-Update Source ↗")
                            .font(.system(size: 11, weight: .bold, design: .monospaced))
                            .frame(maxWidth: .infinity)
                            .padding(10)
                            .background(ChromaThemeIOS.bgPanel)
                            .foregroundColor(ChromaThemeIOS.iceCyan)
                            .cornerRadius(8)
                            .overlay(RoundedRectangle(cornerRadius: 8).stroke(ChromaThemeIOS.borderSteel, lineWidth: 1))
                    }
                }

                Button(updater.isChecking ? "Checking..." : "Re-Check Server Now") {
                    Task { await updater.checkForUpdates(manual: true) }
                }
                .buttonStyle(ChromaPillStyle())

                Spacer()
            }
            .padding(16)
            .background(ChromaThemeIOS.bgObsidian.ignoresSafeArea())
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button("Done") { showUpdateSheet = false }
                }
            }
        }
    }
}
