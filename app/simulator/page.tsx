"use client";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import QuiltSvg from "@/components/QuiltSvg";
import { BLOCKS, BLOCK_MAP, FABRIC_PATTERNS, PALETTES, QuiltDoc, defaultQuilt, effectiveBlockSize, rotationFor, slugify } from "@/lib/quilts";
import { buildFullQuilt } from "@/lib/full-quilt";
import { estimateFabric } from "@/lib/yardage";
import { cuttingList } from "@/lib/cutting";

// Share links: modern base64url via TextEncoder/TextDecoder. Old links
// used escape()/unescape(), so decoding falls back to that form.
function decodeShare(q: string | null): QuiltDoc | null {
  if (!q) return null;
  try {
    const b64 = q.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64);
    const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
    const doc = JSON.parse(new TextDecoder().decode(bytes));
    return normalizeQuilt(doc);
  } catch {
    try {
      const json = decodeURIComponent(escape(atob(q.replace(/-/g, "+").replace(/_/g, "/"))));
      return normalizeQuilt(JSON.parse(json));
    } catch { return null; }
  }
}
function encodeShare(q: QuiltDoc): string {
  const bytes = new TextEncoder().encode(JSON.stringify(q));
  let bin = "";
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function download(name: string, content: string, type = "application/json") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = name; a.click(); URL.revokeObjectURL(a.href);
}
function clampRowsCols(n: number): number { return Math.max(1, Math.min(20, Number(n) || 1)); }

// Accept older files (no blockSizeInches / blockRotations) and clamp
// anything out of range, instead of rejecting the whole file.
function normalizeQuilt(doc: unknown): QuiltDoc | null {
  if (!doc || typeof doc !== "object") return null;
  const d = doc as Partial<QuiltDoc> & { schema?: string };
  if (d.schema !== "mcquilter.quilt.v1" || !d.block || !BLOCK_MAP.has(d.block)) return null;
  if (!Array.isArray(d.palette) || d.palette.length === 0) return null;
  return {
    ...defaultQuilt(),
    ...d,
    rows: clampRowsCols(d.rows ?? 5),
    cols: clampRowsCols(d.cols ?? 5),
    blockSizeInches: d.blockSizeInches && d.blockSizeInches >= 4 && d.blockSizeInches <= 18 ? d.blockSizeInches : 12,
    palette: d.palette.slice(0, 6),
    overrides: d.overrides || {},
    blockRotations: d.blockRotations || {},
  };
}

function SimulatorInner() {
  const params = useSearchParams();
  const [quilt, setQuilt] = useState<QuiltDoc>(() => defaultQuilt());
  const [brush, setBrush] = useState<number | "cycle">("cycle");
  const [tool, setTool] = useState<"paint" | "rotate">("paint");
  const [cell, setCell] = useState(64);
  const [notice, setNotice] = useState("");
  const [paletteChoice, setPaletteChoice] = useState("");
  const wrapRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);

  // Undo / redo: past holds snapshots, future holds undone ones (cap 50).
  const [past, setPast] = useState<QuiltDoc[]>([]);
  const [future, setFuture] = useState<QuiltDoc[]>([]);
  const strokeRef = useRef(false);
  // For continuous edits (typing, colour picker, number fields) take one
  // snapshot on focus and push it on blur, so one edit = one undo step.
  const editSnapshotRef = useRef<QuiltDoc | null>(null);

  useEffect(() => {
    const shared = decodeShare(params.get("q"));
    const block = params.get("block");
    if (shared) setQuilt(shared);
    else if (block && BLOCK_MAP.has(block)) setQuilt((q) => ({ ...q, block }));
    else {
      try { const saved = localStorage.getItem("mcquilter.autosave"); if (saved) { const doc = normalizeQuilt(JSON.parse(saved)); if (doc) setQuilt(doc); } } catch { /* ignore */ }
    }
    setLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { if (loaded) { try { localStorage.setItem("mcquilter.autosave", JSON.stringify(quilt)); } catch { /* ignore */ } } }, [quilt, loaded]);
  useEffect(() => {
    const up = () => { strokeRef.current = false; };
    window.addEventListener("pointerup", up);
    return () => window.removeEventListener("pointerup", up);
  }, []);
  const block = BLOCK_MAP.get(quilt.block)!;
  const estimate = useMemo(() => estimateFabric(quilt), [quilt]);
  const cuts = useMemo(() => cuttingList(quilt), [quilt]);
  const pieceCount = useMemo(() => quilt.rows * quilt.cols * block.pieces.length, [quilt, block]);

  const commit = (next: QuiltDoc | ((q: QuiltDoc) => QuiltDoc)) => {
    setQuilt((q) => {
      const resolved = typeof next === "function" ? (next as (q: QuiltDoc) => QuiltDoc)(q) : next;
      if (resolved === q) return q;
      setPast((p) => [...p.slice(-49), q]);
      setFuture([]);
      return resolved;
    });
  };
  const set = (patch: Partial<QuiltDoc>) => commit((q) => ({ ...q, ...patch }));
  const undo = () => {
    setPast((p) => {
      if (!p.length) return p;
      const prev = p[p.length - 1];
      setFuture((f) => [quilt, ...f]);
      setQuilt(prev);
      return p.slice(0, -1);
    });
  };
  const redo = () => {
    setFuture((f) => {
      if (!f.length) return f;
      const next = f[0];
      setPast((p) => [...p, quilt]);
      setQuilt(next);
      return f.slice(1);
    });
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT")) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") { e.preventDefault(); redo(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [past, future, quilt]);
  const beginEdit = () => { if (!editSnapshotRef.current) editSnapshotRef.current = quilt; };
  const endEdit = () => {
    const snap = editSnapshotRef.current;
    editSnapshotRef.current = null;
    if (snap && JSON.stringify(snap) !== JSON.stringify(quilt)) {
      setPast((p) => [...p.slice(-49), snap]);
      setFuture([]);
    }
  };
  // Continuous fields update live, but only become one undo step on blur.
  const updateNoHistory = (patch: Partial<QuiltDoc>) => setQuilt((q) => ({ ...q, ...patch }));

  const paintOne = (q: QuiltDoc, r: number, c: number, i: number): QuiltDoc => {
    const key = `${r},${c},${i}`;
    const cur = q.overrides?.[key] ?? block.pieces[i]?.slot ?? 1;
    const next = brush === "cycle" ? (cur + 1) % q.palette.length : brush;
    const base = block.pieces[i]?.slot ?? 1;
    if (next === cur) return q;
    const overrides = { ...(q.overrides || {}) };
    if (next === base) delete overrides[key]; else overrides[key] = next;
    return { ...q, overrides };
  };
  // Single click / keyboard activation: one undo step.
  const onPieceActivate = (r: number, c: number, i: number) => {
    if (tool === "rotate") { rotateBlock(r, c); return; }
    commit((q) => paintOne(q, r, c, i));
  };
  // Drag painting: pointerdown takes one undo step for the whole stroke,
  // pointerenter paints the rest without adding history per piece.
  const onPiecePointerDown = (r: number, c: number, i: number) => {
    if (tool === "rotate") { rotateBlock(r, c); return; }
    strokeRef.current = true;
    commit((q) => paintOne(q, r, c, i));
  };
  const onPiecePointerEnter = (r: number, c: number, i: number) => {
    if (tool !== "paint" || !strokeRef.current) return;
    setQuilt((q) => paintOne(q, r, c, i));
  };
  const rotateBlock = (r: number, c: number) => {
    commit((q) => {
      const current = rotationFor(q, r, c);
      const next = (current + 90) % 360;
      return { ...q, blockRotations: { ...(q.blockRotations || {}), [`${r},${c}`]: next } };
    });
    setNotice(`Block ${r + 1},${c + 1} rotated 90°. Use Undo, or Clear block rotations, to put it back.`);
  };

  const setSlot = (i: number, patch: Partial<(typeof quilt.palette)[number]>) =>
    updateNoHistory({ palette: quilt.palette.map((s, j) => (j === i ? { ...s, ...patch } : s)) });

  const exportSvg = () => {
    const svg = wrapRef.current?.querySelector("svg");
    if (!svg) return;
    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    const w = svg.viewBox.baseVal.width || 760;
    const h = svg.viewBox.baseVal.height || 760;
    clone.setAttribute("width", String(Math.round(w)));
    clone.setAttribute("height", String(Math.round(h)));
    download(`${quilt.id}.svg`, new XMLSerializer().serializeToString(clone), "image/svg+xml");
  };
  const exportPng = async () => {
    const svg = wrapRef.current?.querySelector("svg");
    if (!svg) return;
    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    const w = svg.viewBox.baseVal.width || 760;
    const h = svg.viewBox.baseVal.height || 760;
    // Explicit pixel size: the on-screen SVG is width="100%", which made
    // the old export read img.width as 0 and produce a broken PNG.
    clone.setAttribute("width", String(Math.round(w * 2)));
    clone.setAttribute("height", String(Math.round(h * 2)));
    const text = new XMLSerializer().serializeToString(clone);
    const url = URL.createObjectURL(new Blob([text], { type: "image/svg+xml;charset=utf-8" }));
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(w * 2); canvas.height = Math.round(h * 2);
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("no canvas");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((b) => {
          if (b) { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = `${quilt.id}.png`; a.click(); setNotice("PNG downloaded (2× size)."); }
          else setNotice("PNG export failed — a custom pattern image from another site can block it. Try SVG instead, or remove the custom pattern URL.");
          URL.revokeObjectURL(url);
        }, "image/png");
      } catch { setNotice("PNG export failed in this browser — SVG download still works."); URL.revokeObjectURL(url); }
    };
    img.onerror = () => { setNotice("PNG export failed — the SVG could not be turned into an image here. Try SVG instead."); URL.revokeObjectURL(url); };
    img.src = url;
  };
  const saveToXdgFolder = async () => {
    const picker = (window as unknown as { showDirectoryPicker?: () => Promise<{ getDirectoryHandle: (n: string, o?: object) => Promise<{ getFileHandle: (n: string, o?: object) => Promise<{ createWritable: () => Promise<{ write: (s: string) => Promise<void>; close: () => Promise<void> }> }> }> }> }).showDirectoryPicker;
    if (!picker) { download(`${quilt.id}.json`, JSON.stringify(quilt, null, 2)); setNotice("Your browser cannot pick a folder, so the quilt downloaded instead. Move it to $XDG_CONFIG/mcquilter/quilts/ (see Save page)."); return; }
    try {
      const root = await picker();
      const quilts = await root.getDirectoryHandle("quilts", { create: true });
      const fh = await quilts.getFileHandle(`${quilt.id}.json`, { create: true });
      const w = await fh.createWritable(); await w.write(JSON.stringify(quilt, null, 2)); await w.close();
      setNotice("Saved into the folder you picked. If that was $XDG_CONFIG/mcquilter, the quilt is now in quilts/ there.");
    } catch { setNotice("Folder save was cancelled or blocked — use Download JSON instead."); }
  };
  const loadFile = async (f: File) => {
    try {
      const doc = JSON.parse(await f.text());
      if (doc.schema === "mcquilter.quilt.v1") {
        const q = normalizeQuilt(doc);
        if (q) { commit(q); setNotice(`Loaded ${q.name}.`); } else setNotice("That file is not a valid mcquilter quilt.");
      }
      else if (doc.schema === "mcquilter.quilt-full.v1" && doc.source) {
        const q = normalizeQuilt(doc.source);
        if (q) { commit(q); setNotice(`Loaded ${q.name} from its shareable full file (editable source restored).`); } else setNotice("That full file's source could not be read as a quilt.");
      }
      else if (doc.schema === "mcquilter.quilt-full.v1") { setNotice(`That full file (${doc.name}) has no editable source inside it, so it is render-only here — but its embedded SVG still renders anywhere. Download its SVG from the file's "svg" field, or re-create it parametrically.`); }
      else setNotice("That file is not a mcquilter quilt (mcquilter.quilt.v1 or mcquilter.quilt-full.v1).");
    }
    catch { setNotice("Could not read that file as JSON."); }
  };

  const shuffleColours = () => {
    commit((q) => {
      const colors = q.palette.map((s) => s.color);
      for (let i = colors.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [colors[i], colors[j]] = [colors[j], colors[i]]; }
      return { ...q, palette: q.palette.map((s, i) => ({ ...s, color: colors[i] })) };
    });
  };
  const randomizeQuilt = () => {
    const b = BLOCKS[Math.floor(Math.random() * BLOCKS.length)];
    const p = PALETTES[Math.floor(Math.random() * PALETTES.length)];
    const modes: QuiltDoc["rotationMode"][] = ["none", "checker", "pinwheel", "random"];
    commit((q) => ({ ...q, block: b.id, palette: p.slots, rotationMode: modes[Math.floor(Math.random() * modes.length)], overrides: {}, blockRotations: {} }));
    setNotice(`Random quilt: ${b.name} in ${p.name}. Undo puts your quilt back.`);
  };
  const addSlot = () => {
    if (quilt.palette.length >= 6) { setNotice("Six colour slots is the limit — remove one first."); return; }
    commit((q) => ({ ...q, palette: [...q.palette, { color: "#ffffff", pattern: "solid" as const }] }));
  };
  const removeSlot = () => {
    const last = quilt.palette.length - 1;
    if (last < 1) return;
    const usedByBlock = block.pieces.some((p) => p.slot === last);
    const usedByOverride = Object.values(quilt.overrides || {}).some((v) => v === last);
    if (usedByBlock || usedByOverride) { setNotice(`Slot ${last} is used by this block or by painted pieces, so it cannot be removed. Repaint those pieces first, or pick a block that does not use it.`); return; }
    commit((q) => ({ ...q, palette: q.palette.slice(0, -1) }));
  };

  const bs = effectiveBlockSize(quilt);

  return (<>
    <h1>Quilt simulator</h1>
    <p className="lede">Pick a block, set the size, choose colours and fabric patterns — then click or drag across any pieces in the quilt to repaint them. {block.name}: {block.description}</p>
    <div>
      <button className="secondary" onClick={undo} disabled={!past.length}>↩ Undo</button>
      <button className="secondary" onClick={redo} disabled={!future.length}>↪ Redo</button>
      <button className="secondary" onClick={() => { commit(defaultQuilt()); setNotice("Reset to the starter quilt. Undo puts yours back."); }}>Reset</button>
      <button className="secondary" onClick={randomizeQuilt}>🎲 Surprise me</button>
      <span className="muted"> Ctrl/⌘+Z undo · Ctrl/⌘+Shift+Z redo</span>
    </div>
    <div>
      <button className={tool === "paint" ? "" : "secondary"} onClick={() => setTool("paint")}>🖌 Paint pieces</button>
      <button className={tool === "rotate" ? "" : "secondary"} onClick={() => setTool("rotate")}>🔄 Rotate a block</button>
      <span className="muted"> {tool === "paint" ? "Click or drag across pieces to paint them. Plain blocks in an alternating layout can be painted too." : "Click any block to turn it 90°. That block keeps its own rotation, whatever the quilt-wide rotation is."}</span>
    </div>
    <div className="controls">
      <div><label>Block</label><select value={quilt.block} onChange={(e) => set({ block: e.target.value })}>{BLOCKS.map((b) => <option key={b.id} value={b.id}>{b.name} — {b.category}</option>)}</select></div>
      <div><label>Columns</label><input type="number" min={1} max={20} value={quilt.cols} onFocus={beginEdit} onBlur={endEdit} onChange={(e) => updateNoHistory({ cols: clampRowsCols(Number(e.target.value)) })} /></div>
      <div><label>Rows</label><input type="number" min={1} max={20} value={quilt.rows} onFocus={beginEdit} onBlur={endEdit} onChange={(e) => updateNoHistory({ rows: clampRowsCols(Number(e.target.value)) })} /></div>
      <div><label>Block size (inches)</label><input type="number" min={4} max={18} value={bs} onFocus={beginEdit} onBlur={endEdit} onChange={(e) => updateNoHistory({ blockSizeInches: Math.max(4, Math.min(18, Number(e.target.value) || 12)) })} /></div>
      <div><label>Layout</label><select value={quilt.layout} onChange={(e) => set({ layout: e.target.value as QuiltDoc["layout"] })}><option value="straight">Straight set</option><option value="alternating">Alternating plain</option><option value="sashing">With sashing</option><option value="brick">Brick offset</option></select></div>
      <div><label>Block rotation</label><select value={quilt.rotationMode} onChange={(e) => set({ rotationMode: e.target.value as QuiltDoc["rotationMode"] })}><option value="none">None</option><option value="checker">Checkerboard 90°</option><option value="pinwheel">Pinwheel</option><option value="random">Pseudo-random (stable)</option></select></div>
      <div><label>Starter palette</label><select value={paletteChoice} onChange={(e) => { const p = PALETTES.find((x) => x.id === e.target.value); if (p) set({ palette: p.slots }); setPaletteChoice(""); }}><option value="" disabled>Apply a palette…</option>{PALETTES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
      <div><label>Border colour</label><input type="color" value={quilt.borderColor || "#111111"} onFocus={beginEdit} onBlur={endEdit} onChange={(e) => updateNoHistory({ borderColor: e.target.value })} /></div>
      {quilt.layout === "sashing" && <div><label>Sashing colour</label><input type="color" value={quilt.sashingColor || "#ffffff"} onFocus={beginEdit} onBlur={endEdit} onChange={(e) => updateNoHistory({ sashingColor: e.target.value })} /></div>}
    </div>
    <div>
      <label>Quilt name</label>
      <input value={quilt.name} onFocus={beginEdit} onBlur={endEdit} onChange={(e) => updateNoHistory({ name: e.target.value, id: slugify(e.target.value) })} style={{ width: "100%", maxWidth: 420 }} />
      <span className="muted"> File name: <code>{quilt.id}.json</code> · Finished size about {estimate.finishedWidthIn}″ × {estimate.finishedHeightIn}″ at {bs}″ blocks · {quilt.rows * quilt.cols} blocks · {pieceCount} pieces</span>
    </div>
    <h2>Your colours &amp; fabric patterns</h2>
    <p className="muted">Each block uses colour slots 0–{quilt.palette.length - 1}. Change a slot here and every piece using it changes. Patterns are printed on the colour — dots, gingham, and so on.</p>
    <div className="grid">{quilt.palette.map((s, i) => (
      <div className="card" key={i}>
        <span className="swatch" style={{ background: s.color }} />
        <label>Slot {i} colour</label><input type="color" value={s.color} onFocus={beginEdit} onBlur={endEdit} onChange={(e) => setSlot(i, { color: e.target.value })} />
        <input value={s.color} onFocus={beginEdit} onBlur={endEdit} onChange={(e) => setSlot(i, { color: e.target.value })} aria-label={`Slot ${i} hex colour`} />
        <label>Fabric pattern</label><select value={s.pattern} onChange={(e) => setSlot(i, { pattern: e.target.value as typeof s.pattern })}>{FABRIC_PATTERNS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
        <label>Custom pattern tile URL (optional, SVG preferred)</label><input value={s.patternUrl || ""} placeholder="/patterns/dots.svg or https://…/tile.svg" onFocus={beginEdit} onBlur={endEdit} onChange={(e) => setSlot(i, { patternUrl: e.target.value || undefined, patternFormat: e.target.value.toLowerCase().endsWith(".png") ? "png" : "svg" })} />
        <small className="muted">Overrides the built-in motif above. It is linked, not embedded, in the shareable quilt.json — except that the standalone SVG still embeds a reference to it.</small>
        <div><button className="secondary" onClick={() => setBrush(i)}>Use as paintbrush</button></div>
      </div>))}
    </div>
    <div>
      <button className="secondary" onClick={addSlot}>+ Add colour slot</button>
      <button className="secondary" onClick={removeSlot} disabled={quilt.palette.length <= 1}>− Remove last slot</button>
      <span className="muted"> Up to 6 slots.</span>
    </div>
    <div>
      <button className="secondary" onClick={() => setBrush("cycle")}>Paintbrush: cycle colours {brush === "cycle" ? "(active)" : ""}</button>
      <button className="secondary" onClick={() => commit((q) => ({ ...q, overrides: {} }))}>Clear piece painting</button>
      <button className="secondary" onClick={() => commit((q) => ({ ...q, blockRotations: {} }))}>Clear block rotations</button>
      <button className="secondary" onClick={() => set({ rotationMode: quilt.rotationMode === "random" ? "none" : "random" })}>Shuffle rotations</button>
      <button className="secondary" onClick={shuffleColours}>Shuffle colours</button>
      <span className="muted"> {tool === "paint" ? (brush === "cycle" ? "Click or drag a piece to cycle its colour. Clicking a piece back to its original colour removes the override." : `Click or drag pieces to paint them slot ${brush}.`) : "Click a block to rotate it 90°."} Clearing is undoable.</span>
    </div>
    <div>
      <label>Zoom</label>
      <button className="secondary" onClick={() => setCell((c) => Math.max(32, c - 16))}>−</button>
      <input type="range" min={32} max={120} value={cell} onChange={(e) => setCell(Number(e.target.value))} aria-label="Zoom" style={{ verticalAlign: "middle" }} />
      <button className="secondary" onClick={() => setCell((c) => Math.min(120, c + 16))}>+</button>
      <span className="muted"> {cell}px per block</span>
    </div>
    <div ref={wrapRef} style={{ maxWidth: 760, margin: "16px 0" }}><QuiltSvg quilt={quilt} cell={cell} onPieceClick={onPieceActivate} onPiecePointerDown={onPiecePointerDown} onPiecePointerEnter={onPiecePointerEnter} /></div>
    {notice && <div className="callout">{notice}</div>}
    <h2>Fabric estimate</h2>
    <p className="muted">Approximate, at 42″ usable width plus 10% waste. Round up when buying — real cutting adds seam allowance, grain and waste. This is not a cutting diagram.</p>
    <div className="grid">{estimate.slots.map((s) => (
      <div className="card" key={s.slot}>
        <span className="swatch" style={{ background: s.color }} />
        <strong>Slot {s.slot}</strong> · {s.pattern}<br />
        <span className="muted">{s.pieces} pieces · {s.areaSqIn} sq in</span><br />
        <strong>{s.yards.toFixed(2)} yd</strong>
      </div>))}
      {estimate.sashing && <div className="card"><span className="swatch" style={{ background: estimate.sashing.color }} /><strong>Sashing</strong><br /><span className="muted">{estimate.sashing.areaSqIn} sq in</span><br /><strong>{estimate.sashing.yards.toFixed(2)} yd</strong></div>}
      <div className="card"><span className="swatch" style={{ background: estimate.border.color }} /><strong>Border</strong><br /><span className="muted">{estimate.border.areaSqIn} sq in</span><br /><strong>{estimate.border.yards.toFixed(2)} yd</strong></div>
    </div>
    <p><strong>Total fabric: about {estimate.totalYards.toFixed(2)} yards</strong> · Finished size {estimate.finishedWidthIn}″ × {estimate.finishedHeightIn}″</p>
    <h2>Cutting list</h2>
    <p className="muted">Cut sizes add ½″ to each finished dimension (¼″ seam allowance on each side). Curved / appliqué pieces need templates, not just a rectangle. Sew one test block before cutting the whole quilt.</p>
    <div className="table-scroll"><table><thead><tr><th>Colour</th><th>Shape</th><th>Finished</th><th>Cut</th><th>Count</th></tr></thead><tbody>
      {cuts.map((c, i) => <tr key={i}><td><span className="swatch" style={{ background: c.color, width: 22, height: 22, verticalAlign: "middle" }} /> Slot {c.slot} · {c.pattern}</td><td>{c.shape}</td><td>{c.finishedW}″ × {c.finishedH}″</td><td>{c.cutW}″ × {c.cutH}″</td><td>{c.count}</td></tr>)}
    </tbody></table></div>
    <h2>Save, export, share</h2>
    <div>
      <button onClick={saveToXdgFolder}>Save to $XDG_CONFIG folder…</button>
      <button className="secondary" onClick={() => download(`${quilt.id}.json`, JSON.stringify(quilt, null, 2))}>Download quilt JSON (editable)</button>
      <button onClick={() => { try { download(`${quilt.id}.full.json`, JSON.stringify(buildFullQuilt(quilt), null, 2)); setNotice("Shareable full quilt downloaded: every piece as SVG geometry, a standalone SVG, and links to the pattern tiles (SVG preferred)."); } catch (e) { setNotice(`Could not build the full quilt: ${String(e)}`); } }}>Download shareable quilt.json (full SVG)</button>
      <button className="secondary" onClick={() => download(`${quilt.id}-palette.json`, JSON.stringify({ schema: "mcquilter.palette.v1", id: `${quilt.id}-palette`, name: `${quilt.name} palette`, slots: quilt.palette }, null, 2))}>Download palette JSON</button>
      <button className="secondary" onClick={exportSvg}>Download SVG</button>
      <button className="secondary" onClick={exportPng}>Download PNG</button>
      <button className="secondary" onClick={() => window.print()}>Print pattern (quilt + cutting list + yardage)</button>
      <button className="secondary" onClick={async () => { const url = `${window.location.origin}${window.location.pathname}?q=${encodeShare(quilt)}`; try { await navigator.clipboard.writeText(url); setNotice("Share link copied — anyone opening it gets this exact quilt."); } catch { setNotice(`Share link: ${url}`); } }}>Copy share link</button>
      <label>Load a quilt JSON file</label><input type="file" accept=".json,application/json" onChange={(e) => { const f = e.target.files?.[0]; if (f) loadFile(f); }} />
    </div>
    <p className="muted">Your work also autosaves in this browser (localStorage) so a refresh does not lose it. That is <em>not</em> the $XDG_CONFIG save — use Save / Download for a file you can keep, back up, and share. See <Link href="/save">Save to $XDG_CONFIG</Link> for the folder layout and the command-line tool.</p>
    <h2>Size presets</h2>
    <p><button className="secondary" onClick={() => set({ rows: 4, cols: 5 })}>Crib 4×5</button><button className="secondary" onClick={() => set({ rows: 6, cols: 5 })}>Throw 5×6</button><button className="secondary" onClick={() => set({ rows: 8, cols: 6 })}>Twin 6×8</button><button className="secondary" onClick={() => set({ rows: 8, cols: 8 })}>Queen 8×8</button></p>
  </>);
}
export default function SimulatorPage() {
  return <Suspense fallback={<p>Loading simulator…</p>}><SimulatorInner /></Suspense>;
}
