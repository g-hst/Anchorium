import { useEffect, useMemo, useRef, useState } from "preact/hooks";

type Theme = "abyss" | "obsidian";
type QL = {
  open: boolean;
  x: number;
  y: number;
  pinned: boolean;
  content: { kind: "text" | "image" | "other"; title: string; body?: string; src?: string } | null;
};

const WIDTH_PRESETS = ["200px", "240px", "320px"] as const;
const cyclePreset = (w: string) => {
  const i = WIDTH_PRESETS.indexOf(w as any);
  return WIDTH_PRESETS[(i + 1) % WIDTH_PRESETS.length];
};

export default function App() {
  /* theme */
  const [theme, setTheme] = useState<Theme>("obsidian"); // deep black initial
  useEffect(() => document.documentElement.setAttribute("data-theme", theme), [theme]);

  /* rails */
  const [leftW, setLeftW] = useState("200px");
  const [rightW, setRightW] = useState("48px"); // icon rail default
  const rightCollapsed = rightW === "48px";

  /* phases / focus */
  const [phase, setPhase] = useState<1 | 2 | 3>(1);
  const [focusedPane, setFocusedPane] = useState("pane-1");
  const paneIsBrowser = focusedPane === "pane-2"; // demo: pane-2 is a browser

  /* favorites tabs + quickfind */
  const [favTab, setFavTab] = useState<"files" | "web">("files");
  const [quickFind, setQuickFind] = useState("");
  const [relayOn, setRelayOn] = useState(false);
  const [relayTarget, setRelayTarget] = useState<"browser-1" | "browser-2">("browser-1");

  /* quick look */
  const [ql, setQL] = useState<QL>({ open: false, x: 0, y: 0, pinned: false, content: null });

  /* keybindings */
  const lastMouse = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const onMove = (e: MouseEvent) => (lastMouse.current = { x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      // phases
      if (e.ctrlKey && !e.shiftKey && !e.altKey) {
        if (e.key === "1") setPhase(1);
        if (e.key === "2") setPhase(2);
        if (e.key === "3") setPhase(3);
      }
      // rails collapse
      if (e.altKey && !e.shiftKey && !e.ctrlKey) {
        if (e.key === "[") setLeftW((w) => (w === "48px" ? "200px" : "48px"));
        if (e.key === "]") setRightW((w) => (w === "48px" ? "200px" : "48px"));
      }
      // rails cycle widths
      if (e.altKey && e.shiftKey && !e.ctrlKey) {
        if (e.key === "[") setLeftW((w) => (w === "48px" ? "200px" : cyclePreset(w)));
        if (e.key === "]") setRightW((w) => (w === "48px" ? "200px" : cyclePreset(w)));
      }
      // Quick-Look
      if (e.code === "Space") {
        e.preventDefault();
        const { x, y } = lastMouse.current;
        if (e.shiftKey) {
          if (rightCollapsed) setRightW("200px"); // pin to rail = expand
          setQL((q) => ({ ...q, pinned: true }));
        } else {
          setQL((q) =>
            q.open
              ? { ...q, open: false }
              : {
                  open: true,
                  x,
                  y,
                  pinned: false,
                  content: { kind: "text", title: "README.md", body: "This is a preview.\n(Space = toggle, Shift+Space = pin to right.)" },
                }
          );
        }
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [rightCollapsed]);

  const appStyle = useMemo(
    () => ({ "--left-pane-width": leftW, "--right-pane-width": rightW }) as any,
    [leftW, rightW]
  );

  return (
    <div className="app" style={appStyle}>
      {/* Crown row 1 */}
      <div className="crown row1">
        <div className="brand">ANCHORIUM</div>
        <div className="utils">
          <button className="iconbtn" title="Toggle theme" onClick={() => setTheme((t) => (t === "abyss" ? "obsidian" : "abyss"))}>🌗</button>
          <button className="iconbtn" title="Right rail" onClick={() => setRightW((w) => (w === "48px" ? "200px" : "48px"))}>
            {rightCollapsed ? "⮜ Expand" : "⮞ Collapse"}
          </button>
        </div>
      </div>

      {/* Crown row 2 */}
      <div className="crown row2">
        <div className="phases">
          <button className={phase === 1 ? "active" : ""} onClick={() => setPhase(1)}>I</button>
          <button className={phase === 2 ? "active" : ""} onClick={() => setPhase(2)}>II</button>
          <button className={phase === 3 ? "active" : ""} onClick={() => setPhase(3)}>III</button>
        </div>
        <input
          className="global-search"
          placeholder={paneIsBrowser ? "Type URL or search…" : "Search everywhere…"}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              const v = (e.currentTarget as HTMLInputElement).value.trim();
              if (!v) return;
              if (paneIsBrowser) alert("Navigate browser → " + v);
              else alert("Global search → " + v);
              (e.currentTarget as HTMLInputElement).value = "";
            }
          }}
        />
      </div>

      {/* Body */}
      <div className="body">
        {/* LEFT RAIL */}
        <aside className="rail" style={{ display: "flex", flexDirection: "column" }}>
          {/* fixed-height header area */}
          <div>
            <div className="tabs">
              <button className={`tab ${favTab === "files" ? "active" : ""}`} onClick={() => setFavTab("files")}>Files</button>
              <button className={`tab ${favTab === "web" ? "active" : ""}`} onClick={() => setFavTab("web")}>Web</button>
              <div className="quickwrap">
                <input
                  className="quickfind"
                  placeholder={favTab === "files" ? "Filter…" : "Search the web…"}
                  value={quickFind}
                  onInput={(e) => setQuickFind((e.currentTarget as HTMLInputElement).value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      const q = quickFind.trim();
                      if (!q) return;
                      if (favTab === "files" && !relayOn) alert("Filter favorites → " + q);
                      else alert(`Relay to ${relayTarget} → ${q}`);
                      setQuickFind("");
                    }
                  }}
                />
                <button
                  className={`globe ${relayOn ? "on" : ""}`}
                  title={relayOn ? `Relay ON → ${relayTarget}` : "Relay OFF"}
                  onClick={() => setRelayOn((v) => !v)}
                  onContextMenu={(e) => { e.preventDefault(); setRelayTarget((t) => (t === "browser-1" ? "browser-2" : "browser-1")); }}
                >🌐</button>
              </div>
            </div>
          </div>

          {/* scrollable content that won't change rail width */}
          <div className="rail-scroll">
            <div className="module">
              <div className="module-b" style={{ paddingTop: 8 }}>
                {favTab === "files" ? (
                  <ul className="left-list">
                    <li>Projects</li><li>Downloads</li><li>Anchorite</li><li>Rituals</li><li>Screens</li><li>Temp</li>
                  </ul>
                ) : (
                  <ul className="left-list">
                    <li>News</li><li>Docs</li><li>StackOverflow</li><li>Github</li>
                  </ul>
                )}
              </div>
            </div>

            <div className="module">
              <div className="module-h"><span>Recents</span><span className="spacer" /><span className="grip">⋮⋮</span></div>
              <div className="module-b">
                <ul className="left-list"><li>notes.txt</li><li>screenshot.png</li></ul>
              </div>
            </div>

            <div className="module">
              <div className="module-h"><span>Staging</span><span className="spacer" /><span className="grip">⋮⋮</span></div>
              <div className="module-b">
                <div style={{ border: "1px dashed var(--sep-color)", borderRadius: 0, padding: 10, color: "var(--muted)" }}>
                  Drag items here
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* CENTER GRID */}
        <main className="grid">
          {/* Pane 1 — folder */}
          <section className="pane" onMouseDown={() => setFocusedPane("pane-1")}>
            <div className="pane-h">
              <a className="crumb" href="#">Drive</a><span className="sepchar">›</span>
              <a className="crumb" href="#">Modules</a><span className="sepchar">›</span>
              <a className="crumb" href="#">devtools</a>
            </div>
            <table className="table">
              <thead className="thead">
                <tr><th>Name</th><th>Date modified</th><th>Type</th><th>Size</th></tr>
              </thead>
              <tbody>
                <tr onContextMenu={(e)=>{ e.preventDefault(); setQL({ open:true, x:e.clientX, y:e.clientY, pinned:false, content:{ kind:"text", title:"README.md", body:"This is a test file. (Space toggles Quick-Look)" } }); }}>
                  <td>README.md</td><td>2025-07-21 23:35</td><td>MD File</td><td>4 KB</td>
                </tr>
                <tr><td>echo_ingest</td><td>2025-07-21 23:30</td><td>Folder</td><td>—</td></tr>
              </tbody>
            </table>
          </section>

          {/* Pane 2 — browser */}
          <section className="pane" onMouseDown={() => setFocusedPane("pane-2")}>
            <div className="pane-h">
              <button className="btn">←</button>
              <button className="btn">→</button>
              <input className="url" defaultValue="https://example.com" />
              <button className="btn">⟳</button>
            </div>
            <div style={{ display:"grid", placeItems:"center", height:"100%", color:"#cfd6df" }}>
              <div style="background:#e8edf5;color:#111;padding:18px 22px;border-radius:0;">Example Domain</div>
            </div>
          </section>

          {/* Pane 3 — empty */}
          <section className="pane" onMouseDown={() => setFocusedPane("pane-3")}>
            <div className="pane-h">SoftUL_espProject</div>
            <div style={{ display:"grid", placeItems:"center", height:"100%", color:"var(--muted)" }}>Drag items here</div>
          </section>

          {/* Pane 4 — empty */}
          <section className="pane" onMouseDown={() => setFocusedPane("pane-4")}>
            <div className="pane-h">SoftUL_aRtflVk</div>
            <div style={{ display:"grid", placeItems:"center", height:"100%", color:"var(--muted)" }}>Drag items here</div>
          </section>
        </main>

        {/* RIGHT RAIL */}
        <aside className="rail">
          <div className="right-h">
            <span>Preview</span>
            <div style={{ display:"flex", gap:6 }}>
              <button className="iconbtn" title="Cycle width" onClick={() => setRightW((w)=> w==="48px" ? "200px" : cyclePreset(w))}>⇔</button>
              <button className="iconbtn" title={rightCollapsed ? "Expand" : "Collapse to icons"} onClick={() => setRightW((w)=> w==="48px" ? "200px" : "48px")}>
                {rightCollapsed ? "⮜" : "⮞"}
              </button>
            </div>
          </div>
          {rightCollapsed ? (
            <div className="icon-rail"><div>🗎</div><div>🖼️</div><div>🎬</div></div>
          ) : (
            <div style={{ padding:8 }}>
              <div style={{ fontWeight:600, marginBottom:6 }}>README.md</div>
              <div style={{ color:"#cfd4dc", lineHeight:1.45 }}>This is a preview. Press <b>Space</b> for Quick-Look; <b>Shift+Space</b> pins here.</div>
            </div>
          )}
        </aside>
      </div>

      {/* Quick-Look overlay (cursor-anchored) */}
      {ql.open && !ql.pinned && ql.content ? (
        <div className="qlook" style={overlayRect(ql.x, ql.y)}>
          <div className="qlook-h">{ql.content.title}</div>
          {ql.content.kind === "text" ? <div style={{ whiteSpace: "pre-wrap" }}>{ql.content.body}</div> : null}
        </div>
      ) : null}
    </div>
  );
}

function overlayRect(x:number, y:number){
  const pad = 12;
  const w = Math.min(window.innerWidth * 0.6, 640);
  const h = Math.min(window.innerHeight * 0.7, 420);
  const left = x + w + pad > window.innerWidth ? Math.max(pad, x - w - pad) : x + pad;
  const top  = y + h + pad > window.innerHeight ? Math.max(pad, y - h - pad) : y + pad;
  return { left, top, width: w, height: h };
}
