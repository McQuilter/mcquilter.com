"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import QuiltSvg, { BlockPreview } from "@/components/QuiltSvg";
import { BLOCKS, PALETTES, QuiltDoc, defaultQuilt } from "@/lib/quilts";
import { encodeShare } from "@/lib/share";

type Era = { title: string; dates: string; text: string; blocks: string[] };
const ERAS: Era[] = [
  {
    title: "Early patchwork",
    dates: "1700s – early 1800s",
    text: "Patchwork begins as thrift: small pieces, precious fabric, and a grid. The first blocks are all squares and triangles — the ones beginners still start with today.",
    blocks: ["four-patch", "nine-patch", "pinwheel", "friendship-star", "churn-dash", "bow-tie", "basket", "shoo-fly", "jacobs-ladder"],
  },
  {
    title: "The great American century",
    dates: "1800s",
    text: "The century when most blocks were named and standardised. Stars, log cabins, and flying geese — made for weddings, fundraisers, and departures, and signed by friends.",
    blocks: ["ohio-star", "sawtooth-star", "log-cabin", "courthouse-steps", "snail-trail", "flying-geese", "half-square", "quarter-square", "storm-at-sea", "tumbling-blocks", "bears-paw", "double-irish-chain", "lemoyne-star", "mariners-compass"],
  },
  {
    title: "Colonial Revival",
    dates: "1920s – 1930s",
    text: "Pattern books, newspaper quilt columns, and kit companies turn quilting into a national hobby. Appliqué flowers, wedding rings, and feed-sack pastels.",
    blocks: ["dresden-plate", "grandmothers-flower", "double-wedding-ring", "lone-star", "drunkards-path", "grandmothers-fan", "maple-leaf"],
  },
  {
    title: "Modern & improv",
    dates: "1970s – today",
    text: "After the 1971 Whitney exhibition put quilts on museum walls, quilting splits into art quilts and the modern movement: improv piecing, negative space, bold solids, asymmetry.",
    blocks: ["bargello", "crazy-quilt", "rail-fence", "tumbling-blocks", "disappearing-nine-patch", "card-trick"],
  },
  {
    title: "Quilts beyond America",
    dates: "Everywhere, always",
    text: "Hawaiian appliqué, Indian kantha, Pakistani ralli, Japanese sashiko, European wholecloth — quilting is a world tradition, not an American one. Read their stories on the history page.",
    blocks: ["dresden-plate", "crazy-quilt", "nine-patch", "drunkards-path", "log-cabin"],
  },
];

function shuffled<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function makeQuestion(excludeId?: string) {
  const pool = BLOCKS.filter((b) => b.id !== excludeId);
  const correct = pool[Math.floor(Math.random() * pool.length)];
  const others = shuffled(pool.filter((b) => b.id !== correct.id)).slice(0, 3);
  return { correct, options: shuffled([correct, ...others]) };
}

export default function Interactive() {
  const [eraIdx, setEraIdx] = useState(1);
  const era = ERAS[eraIdx];

  const [blockId, setBlockId] = useState("ohio-star");
  const [paletteId, setPaletteId] = useState("amish");
  const [layout, setLayout] = useState<QuiltDoc["layout"]>("straight");
  const [rotation, setRotation] = useState<QuiltDoc["rotationMode"]>("none");
  const quilt: QuiltDoc = useMemo(() => {
    const pal = PALETTES.find((p) => p.id === paletteId) ?? PALETTES[0];
    return { ...defaultQuilt(blockId), rows: 5, cols: 5, layout, rotationMode: rotation, palette: pal.slots, name: `${BLOCKS.find((b) => b.id === blockId)?.name} — try it` };
  }, [blockId, paletteId, layout, rotation]);

  const [question, setQuestion] = useState(() => ({ correct: BLOCKS.find((b) => b.id === "ohio-star")!, options: shuffled([BLOCKS.find((b) => b.id === "ohio-star")!, BLOCKS.find((b) => b.id === "log-cabin")!, BLOCKS.find((b) => b.id === "pinwheel")!, BLOCKS.find((b) => b.id === "dresden-plate")!]) }));
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [asked, setAsked] = useState(0);
  const pal = PALETTES.find((p) => p.id === paletteId) ?? PALETTES[0];

  return (<>
    <h1>Interactive quilts</h1>
    <p className="lede">Don&apos;t just read about quilts — play with them. Explore an era, build a quilt in seconds, and test whether you can name the blocks.</p>

    <h2>Explore an era</h2>
    <p>{ERAS.map((e, i) => <button key={e.title} className={i === eraIdx ? "" : "secondary"} onClick={() => setEraIdx(i)}>{e.title}</button>)}</p>
    <div className="card">
      <h3>{era.title} · <span className="muted">{era.dates}</span></h3>
      <p>{era.text}</p>
      <p><Link href="/history">Read the full history →</Link></p>
      <div className="grid">{era.blocks.map((id) => {
        const b = BLOCKS.find((x) => x.id === id)!;
        return (<div className="card" key={id}><BlockPreview blockId={id} palette={pal.slots} size={120} /><h3><Link href={`/quilts/${id}`}>{b.name}</Link></h3><p className="muted">{b.difficulty}</p><p>{b.origin}</p></div>);
      })}</div>
    </div>

    <h2>Build a quilt in seconds</h2>
    <p className="muted">Pick a block, a palette, a layout, and a rotation — then open it in the full simulator to paint, size, and print it.</p>
    <div className="controls">
      <div><label>Block</label><select value={blockId} onChange={(e) => setBlockId(e.target.value)}>{BLOCKS.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></div>
      <div><label>Palette</label><select value={paletteId} onChange={(e) => setPaletteId(e.target.value)}>{PALETTES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
      <div><label>Layout</label><select value={layout} onChange={(e) => setLayout(e.target.value as QuiltDoc["layout"])}><option value="straight">Straight</option><option value="alternating">Alternating</option><option value="brick">Brick</option><option value="sashing">Sashing</option></select></div>
      <div><label>Rotation</label><select value={rotation} onChange={(e) => setRotation(e.target.value as QuiltDoc["rotationMode"])}><option value="none">None</option><option value="checker">Checkerboard</option><option value="pinwheel">Pinwheel</option><option value="random">Random</option></select></div>
    </div>
    <div style={{ maxWidth: 560, margin: "16px 0" }}><QuiltSvg quilt={quilt} cell={64} /></div>
    <p><Link className="btn" href={`/simulator?q=${encodeShare(quilt)}`}>Open this quilt in the full simulator →</Link></p>

    <h2>Name that block</h2>
    <p className="muted">Score: {score} correct out of {asked} {asked === 1 ? "question" : "questions"}</p>
    <div className="card">
      <BlockPreview blockId={question.correct.id} palette={PALETTES[3].slots} size={180} />
      <p>{question.options.map((o) => (
        <button key={o.id} className={picked === o.id ? (o.id === question.correct.id ? "" : "secondary") : "secondary"} disabled={picked !== null} onClick={() => { setPicked(o.id); setAsked((n) => n + 1); if (o.id === question.correct.id) setScore((n) => n + 1); }}>{o.name}</button>
      ))}</p>
      {picked !== null && (<>
        <p>{picked === question.correct.id ? "Correct!" : `Not quite — that's the ${question.correct.name}.`} {question.correct.origin}</p>
        <p><Link href={`/quilts/${question.correct.id}`}>About the {question.correct.name} →</Link></p>
        <p><button onClick={() => { setQuestion(makeQuestion(question.correct.id)); setPicked(null); }}>Next block →</button></p>
      </>)}
    </div>
  </>);
}
