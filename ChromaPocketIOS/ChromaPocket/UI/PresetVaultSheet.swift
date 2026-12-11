import SwiftUI

struct PresetVaultSheet: View {
    @EnvironmentObject var engine: ChromaAudioEngine
    @Environment(\.dismiss) var dismiss
    @State private var selectedCat: PresetCategory? = nil

    var filtered: [FactoryPreset] {
        if let c = selectedCat { return kFactoryPresets.filter { $0.category == c } }
        return kFactoryPresets
    }

    var body: some View {
        NavigationView {
            VStack(spacing: 8) {
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 6) {
                        Button("ALL (\(kFactoryPresets.count))") { selectedCat = nil }
                            .buttonStyle(ChromaPillStyle(active: selectedCat == nil))
                        ForEach(PresetCategory.allCases, id: \.self) { cat in
                            Button(cat.rawValue) { selectedCat = cat }
                                .buttonStyle(ChromaPillStyle(active: selectedCat == cat))
                        }
                    }
                    .padding(.horizontal, 12)
                }

                List(filtered) { p in
                    Button {
                        engine.loadFactoryGroove(p.id)
                        engine.isPlaying = true
                    } label: {
                        HStack {
                            VStack(alignment: .leading, spacing: 2) {
                                Text(p.name)
                                    .font(.system(size: 12, weight: .bold, design: .monospaced))
                                    .foregroundColor(engine.currentGrooveIdx == p.id ? ChromaThemeIOS.iceCyan : ChromaThemeIOS.platinum)
                                let at = p.atonality > 0.02 ? " • ATONAL \(Int(p.atonality * 100))%" : ""
                                Text("\(p.category.rawValue) • \(Int(p.bpm)) BPM • \(p.scale.label)\(at)")
                                    .font(.system(size: 9.5, design: .monospaced))
                                    .foregroundColor(ChromaThemeIOS.titanium)
                            }
                            Spacer()
                            Text(engine.currentGrooveIdx == p.id ? "LIVE" : "▶")
                                .font(.system(size: 11, weight: .bold, design: .monospaced))
                                .foregroundColor(engine.currentGrooveIdx == p.id ? ChromaThemeIOS.iceCyan : ChromaThemeIOS.muted)
                        }
                        .padding(.vertical, 4)
                    }
                    .listRowBackground(engine.currentGrooveIdx == p.id ? Color(red: 26/255, green: 34/255, blue: 48/255) : ChromaThemeIOS.bgPanel)
                }
                .listStyle(.plain)
            }
            .padding(.top, 8)
            .background(ChromaThemeIOS.bgObsidian.ignoresSafeArea())
            .navigationTitle("PRESET VAULT // \(kFactoryPresets.count)")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button("Done") { dismiss() }.foregroundColor(ChromaThemeIOS.iceCyan)
                }
            }
        }
    }
}

struct ChromaPillStyle: ButtonStyle {
    var active: Bool = false
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .font(.system(size: 10, weight: .bold, design: .monospaced))
            .padding(.horizontal, 9)
            .frame(height: 28)
            .background(active ? ChromaThemeIOS.platinum : ChromaThemeIOS.bgPanel)
            .foregroundColor(active ? ChromaThemeIOS.bgObsidian : ChromaThemeIOS.platinum)
            .cornerRadius(6)
            .overlay(RoundedRectangle(cornerRadius: 6).stroke(active ? Color.white : ChromaThemeIOS.borderSteel, lineWidth: 1))
            .opacity(configuration.isPressed ? 0.75 : 1.0)
    }
}
