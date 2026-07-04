import { useState } from "react"

const API_BASE = "http://localhost:8000"

const NICHES = [
  { id: "skincare", label: "✨ Skincare" },
  { id: "tech", label: "🤖 Tech / AI" },
  { id: "general", label: "🎬 General" },
]
const STYLES = ["informative", "funny", "storytelling"]
const DURATIONS = [30, 60]

export default function App() {
  const [topic, setTopic] = useState("")
  const [niche, setNiche] = useState("skincare")
  const [style, setStyle] = useState("informative")
  const [duration, setDuration] = useState(30)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState("")

  const generate = async () => {
    if (!topic.trim()) return
    setLoading(true)
    setError("")
    setResult(null)
    try {
      const res = await fetch(`${API_BASE}/generate-full`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, niche, style, duration }),
      })
      const data = await res.json()
      if (data.success) setResult(data)
      else setError("Generation failed. Check API keys.")
    } catch {
      setError("Cannot connect to backend.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight:"100vh", background:"#0A0F1A", color:"#e2e8f0", fontFamily:"sans-serif", padding:"24px", maxWidth:"660px", margin:"0 auto" }}>
      <h1 style={{ textAlign:"center", fontSize:"36px", fontWeight:800, background:"linear-gradient(135deg,#3DFFA0,#7C3AED)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>🌿 ReelMint</h1>
      <p style={{ textAlign:"center", color:"#64748b", marginBottom:"32px" }}>Fresh AI scripts. Every time.</p>

      <div style={{ background:"#111827", borderRadius:"16px", padding:"24px", marginBottom:"20px" }}>
        <label style={{ fontSize:"12px", color:"#64748b", display:"block", marginBottom:"8px" }}>TOPIC</label>
        <input
          style={{ width:"100%", background:"#0A0F1A", border:"1px solid #1e293b", borderRadius:"10px", padding:"12px", color:"#f1f5f9", fontSize:"15px", outline:"none", boxSizing:"border-box" }}
          placeholder="e.g. benefits of niacinamide serum"
          value={topic}
          onChange={e => setTopic(e.target.value)}
          onKeyDown={e => e.key === "Enter" && generate()}
        />

        <label style={{ fontSize:"12px", color:"#64748b", display:"block", margin:"16px 0 8px" }}>NICHE</label>
        <div style={{ display:"flex", gap:"8px" }}>
          {NICHES.map(n => (
            <button key={n.id} onClick={() => setNiche(n.id)}
              style={{ padding:"8px 14px", borderRadius:"999px", border:`1px solid ${niche===n.id?"#3DFFA0":"#1e293b"}`, background:niche===n.id?"rgba(61,255,160,0.1)":"#0A0F1A", color:niche===n.id?"#3DFFA0":"#64748b", cursor:"pointer", fontSize:"13px" }}>
              {n.label}
            </button>
          ))}
        </div>

        <label style={{ fontSize:"12px", color:"#64748b", display:"block", margin:"16px 0 8px" }}>STYLE</label>
        <div style={{ display:"flex", gap:"8px" }}>
          {STYLES.map(s => (
            <button key={s} onClick={() => setStyle(s)}
              style={{ padding:"6px 12px", borderRadius:"999px", border:`1px solid ${style===s?"#3DFFA0":"#1e293b"}`, background:style===s?"rgba(61,255,160,0.1)":"#0A0F1A", color:style===s?"#3DFFA0":"#64748b", cursor:"pointer", fontSize:"12px" }}>
              {s}
            </button>
          ))}
        </div>

        <label style={{ fontSize:"12px", color:"#64748b", display:"block", margin:"16px 0 8px" }}>DURATION</label>
        <div style={{ display:"flex", gap:"8px" }}>
          {DURATIONS.map(d => (
            <button key={d} onClick={() => setDuration(d)}
              style={{ padding:"6px 12px", borderRadius:"999px", border:`1px solid ${duration===d?"#3DFFA0":"#1e293b"}`, background:duration===d?"rgba(61,255,160,0.1)":"#0A0F1A", color:duration===d?"#3DFFA0":"#64748b", cursor:"pointer", fontSize:"12px" }}>
              {d}s
            </button>
          ))}
        </div>

        <button onClick={generate} disabled={loading || !topic.trim()}
          style={{ width:"100%", marginTop:"20px", padding:"14px", borderRadius:"12px", border:"none", background:"linear-gradient(135deg,#3DFFA0,#7C3AED)", color:"#0A0F1A", fontSize:"15px", fontWeight:800, cursor:"pointer", opacity:loading||!topic.trim()?0.5:1 }}>
          {loading ? "⏳ Minting..." : "🌿 Mint Script"}
        </button>

        {error && <p style={{ color:"#f87171", marginTop:"12px", fontSize:"13px" }}>⚠️ {error}</p>}
      </div>

      {result && (
        <div style={{ background:"#111827", borderRadius:"16px", padding:"24px" }}>
          <h2 style={{ marginBottom:"16px", fontSize:"18px" }}>Your Script 🎬</h2>
          {[["🪝 HOOK", result.script.hook], ["📣 CTA", result.script.cta]].map(([label, text]) => (
            <div key={label} style={{ background:"#0A0F1A", borderRadius:"10px", padding:"14px", marginBottom:"10px" }}>
              <div style={{ fontSize:"10px", color:"#3DFFA0", fontWeight:700, marginBottom:"6px" }}>{label}</div>
              <p style={{ fontSize:"14px", color:"#cbd5e1", margin:0 }}>{text}</p>
            </div>
          ))}
          <div style={{ background:"#0d1f18", border:"1px solid #1a3a2a", borderRadius:"10px", padding:"14px", marginBottom:"10px" }}>
            <div style={{ fontSize:"10px", color:"#3DFFA0", fontWeight:700, marginBottom:"6px" }}>🎙️ FULL SCRIPT</div>
            <p style={{ fontSize:"14px", color:"#cbd5e1", lineHeight:"1.8", margin:0 }}>{result.script.full_script}</p>
          </div>
          {result.script.hashtags && (
            <div style={{ background:"#0A0F1A", borderRadius:"10px", padding:"14px" }}>
              <div style={{ fontSize:"10px", color:"#3DFFA0", fontWeight:700, marginBottom:"6px" }}>#️⃣ HASHTAGS</div>
              <p style={{ fontSize:"13px", color:"#7c3aed", margin:0 }}>{result.script.hashtags.join("  ")}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}