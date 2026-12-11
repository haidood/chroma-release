import SwiftUI

struct CrystalStageView: View {
    @EnvironmentObject var engine: ChromaAudioEngine
    @Binding var xNorm: Float
    @Binding var yNorm: Float
    @State private var phase: Float = 0

    var body: some View {
        TimelineView(.animation(minimumInterval: 1.0 / 30.0)) { _ in
            Canvas { ctx, size in
                let w = size.width
                let h = size.height
                let energy = min(1.0, engine.peakL)
                let localPhase = phase + (engine.isPlaying || energy > 0.01 ? 0.04 : 0.01)
                let cx = w * 0.5 + CGFloat(xNorm - 0.5) * 14
                let cy = h * 0.5 + CGFloat(0.5 - yNorm) * 10
                let baseR = min(w, h) * 0.215
                let atonal = CGFloat(engine.atonality)

                // Terrain wireframe
                let rows = 7
                let cols = 12
                for r in 0..<rows {
                    let depth = CGFloat(r) / CGFloat(rows - 1)
                    let persp = 0.42 + depth * 0.9
                    let baseY = h * 0.34 + depth * depth * (h * 0.62)
                    var path = Path()
                    for c in 0..<cols {
                        let u = (CGFloat(c) / CGFloat(cols - 1)) - 0.5
                        let sVal = CGFloat(engine.scopeBuffer[(c * 16) & 255])
                        let hill = sin(u * 6.2 + CGFloat(localPhase) * 0.7 + CGFloat(r) * 0.65)
                        let disp = (hill * (0.45 + CGFloat(yNorm) * 0.8) + sVal * 0.9) * (10 + depth * 18)
                        let px = cx + u * w * 1.18 * persp
                        let py = baseY - disp
                        if c == 0 { path.move(to: CGPoint(x: px, y: py)) }
                        else { path.addLine(to: CGPoint(x: px, y: py)) }
                    }
                    ctx.stroke(path, with: .color(Color.white.opacity(0.08 + Double(r) * 0.025)), lineWidth: 0.8)
                }

                // Harmonic Waveform Horizon Ribbon
                var waveRibbon = Path()
                let waveCols = 64
                for c in 0..<waveCols {
                    let u = CGFloat(c) / CGFloat(waveCols - 1)
                    let wx = 8 + u * (w - 16)
                    let sVal = CGFloat(engine.scopeBuffer[(c * 4) & 255])
                    let wy = h * 0.34 - sVal * (14 + CGFloat(energy) * 18)
                    if c == 0 { waveRibbon.move(to: CGPoint(x: wx, y: wy)) }
                    else { waveRibbon.addLine(to: CGPoint(x: wx, y: wy)) }
                }
                ctx.stroke(waveRibbon, with: .color(ChromaThemeIOS.iceCyan.opacity(0.60)), lineWidth: 1.5)

                // DarkHeart Sub-Reactor Shockwaves
                let slam = CGFloat(min(1, max(0, engine.masterSubSlam)))
                let subPulse = CGFloat(min(1, max(engine.subEnergy, energy * 0.45)))
                let subGlow = min(1.0, subPulse * (0.45 + slam * 1.15))
                if slam > 0.03 || subPulse > 0.03 {
                    let reactorR = baseR * (0.62 + subGlow * 0.85 + slam * 0.22)
                    let crimson = Color(red: 0.91, green: 0.24, blue: 0.42)
                    let rRect1 = CGRect(x: cx - reactorR * 0.88, y: cy - reactorR * 0.88, width: reactorR * 1.76, height: reactorR * 1.76)
                    ctx.fill(Path(ellipseIn: rRect1), with: .color(crimson.opacity(0.08 + Double(subGlow) * 0.26)))
                    let rRect2 = CGRect(x: cx - reactorR, y: cy - reactorR, width: reactorR * 2, height: reactorR * 2)
                    ctx.stroke(Path(ellipseIn: rRect2), with: .color(crimson.opacity(0.25 + Double(subGlow) * 0.68)), lineWidth: 1.6)
                }

                // 12-Spoke crystalline mandala
                let rotOffset = CGFloat(xNorm - 0.5) * 0.35 + sin(CGFloat(localPhase) * 0.45) * atonal * 0.14
                let activeSpoke = engine.isPlaying ? (engine.currentStep % 12) : -1
                for i in 0..<12 {
                    let parity: CGFloat = (i % 2 == 0) ? 1.0 : -1.25
                    let twist: CGFloat = atonal > 0.01 ? (atonal * 0.24 * parity * sin(CGFloat(i) * 1.7 + CGFloat(localPhase) * 0.3)) : 0.0
                    let ang = -CGFloat.pi * 0.5 + CGFloat(i) * (2.0 * CGFloat.pi / 12.0) + rotOffset + twist
                    let ca = cos(ang), sa = sin(ang)
                    let px = -sa, py = ca
                    let isKey = (i == 0 || i == 2 || i == 4 || i == 7)
                    let isBeat = (i == activeSpoke)
                    let pulse: CGFloat = isBeat ? (0.28 + CGFloat(energy) * 0.35) : (CGFloat(energy) * 0.16)
                    let innerR = baseR * (0.72 - atonal * 0.08)
                    let outerWarp: CGFloat = atonal > 0.01 ? (1.0 + sin(CGFloat(i) * 2.3) * atonal * 0.18) : 1.0
                    let keyScale: CGFloat = isKey ? 1.62 : 1.22
                    let outerR = baseR * keyScale * (1.0 + CGFloat(yNorm) * 0.24 + pulse) * outerWarp
                    let halfW = baseR * (isKey ? 0.18 : 0.12)
                    let midR = innerR + (outerR - innerR) * 0.42
                    let ridgeR = innerR + (outerR - innerR) * 0.56

                    let pB = CGPoint(x: cx + ca * innerR, y: cy + sa * innerR)
                    let pT = CGPoint(x: cx + ca * outerR, y: cy + sa * outerR)
                    let pG = CGPoint(x: cx + ca * ridgeR, y: cy + sa * ridgeR)
                    let pL = CGPoint(x: cx + ca * midR + px * halfW, y: cy + sa * midR + py * halfW)
                    let pR = CGPoint(x: cx + ca * midR - px * halfW, y: cy + sa * midR - py * halfW)

                    var left = Path(); left.move(to: pT); left.addLine(to: pL); left.addLine(to: pG); left.closeSubpath()
                    ctx.fill(left, with: .color((isKey || isBeat) ? ChromaThemeIOS.platinum : ChromaThemeIOS.titanium))

                    var mid = Path(); mid.move(to: pB); mid.addLine(to: pL); mid.addLine(to: pG); mid.closeSubpath()
                    ctx.fill(mid, with: .color(Color.white.opacity(0.28)))

                    var edge = Path(); edge.move(to: pT); edge.addLine(to: pL); edge.addLine(to: pB); edge.addLine(to: pR); edge.closeSubpath()
                    ctx.stroke(edge, with: .color(Color.white.opacity(isKey || isBeat ? 0.85 : 0.42)), lineWidth: 0.9)
                }

                // HUD text
                let atPct = Int(engine.atonality * 100)
                let slamPct = Int(engine.masterSubSlam * 100)
                let hud = atPct > 2
                    ? "ATONAL \(atPct)%  SLAM \(slamPct)%  CUT \(Int(xNorm * 100))%  FOLD \(Int(yNorm * 100))%"
                    : "SLAM \(slamPct)%  CUT \(Int(xNorm * 100))%  FOLD \(Int(yNorm * 100))%"
                ctx.draw(Text("09 // CRYSTAL LATTICE").font(.system(size: 9, weight: .bold, design: .monospaced)).foregroundColor(ChromaThemeIOS.titanium),
                         at: CGPoint(x: 78, y: 12))
                ctx.draw(Text(hud).font(.system(size: 9, weight: .bold, design: .monospaced)).foregroundColor(ChromaThemeIOS.titanium),
                         at: CGPoint(x: w - 95, y: 12))
            }
            .background(ChromaThemeIOS.bgObsidian)
            .cornerRadius(9)
            .overlay(RoundedRectangle(cornerRadius: 9).stroke(ChromaThemeIOS.borderSteel, lineWidth: 1))
            .gesture(
                DragGesture(minimumDistance: 0)
                    .onChanged { val in
                        phase += 0.05
                        xNorm = Float(min(1, max(0, val.location.x / 340)))
                        yNorm = Float(min(1, max(0, 1 - val.location.y / 170)))
                    }
            )
        }
    }
}
