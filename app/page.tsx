import Link from "next/link";
import { BLOCKS, PALETTES } from "@/lib/quilts";
import { BlockPreview } from "@/components/QuiltSvg";
export default function Home() {
  const featured = ["ohio-star", "log-cabin", "dresden-plate", "lone-star", "bears-paw", "mariners-compass"];
  const pal = PALETTES[0].slots;
  const heroBlocks = ["ohio-star", "nine-patch", "log-cabin", "pinwheel", "shoo-fly", "disappearing-nine-patch"];
  const heroPals = [PALETTES[0].slots, PALETTES[6].slots, PALETTES[4].slots, PALETTES[2].slots, PALETTES[5].slots, PALETTES[8].slots];
  return (<>
    <section className="hero">
      <div>
        <h1>A history of quilts — and a way to make your own.</h1>
        <p className="lede">Quilting is one of the oldest textile arts in the world: layers stitched together for warmth, then turned, over centuries, into picture, protest, memory, and pure geometry. This site tells that story, catalogues the common styles, and lets you design a quilt yourself — in any of those styles, in your own colours and patterns — without an account or a server.</p>
        <p><Link className="btn" href="/simulator">Open the simulator →</Link><Link className="btn secondary" href="/learn">Start your first quilt</Link><Link className="btn secondary" href="/gallery">See the gallery</Link><Link className="btn secondary" href="/interactive">Play: eras &amp; quiz</Link><Link className="btn secondary" href="/techniques">Learn the techniques</Link><Link className="btn secondary" href="/archive">Explore the archive</Link></p>
        <p className="muted">Drag to paint · Undo · Per-block rotation · Fabric yardage · Cutting list · Print your pattern</p>
      </div>
      <div className="patchwork" aria-hidden="true">{heroBlocks.map((id, i) => <div key={id}><BlockPreview blockId={id} palette={heroPals[i]} size={160} /></div>)}</div>
    </section>
    <div className="callout"><strong>“Every quilt possible,” honestly:</strong> nobody can list infinity. What this site does is give you the finite ingredients — {BLOCKS.length} blocks, 4 layouts, rotations, drag-to-paint, and any palette — whose combinations already run into the millions. Change one colour and you have a quilt no one has made before. That is the point.</div>
    <h2>Try a block</h2>
    <div className="grid">{featured.map((id) => {
      const b = BLOCKS.find((x) => x.id === id)!;
      return (<div className="card" key={id}><BlockPreview blockId={id} palette={pal} size={150} /><h3><Link href={`/quilts/${id}`}>{b.name}</Link></h3><p className="muted">{b.category} · {b.difficulty}</p><p>{b.description}</p></div>);
    })}</div>
    <h2>From design to a real quilt</h2>
    <ol>
      <li><strong>Design</strong> in the <Link href="/simulator">simulator</Link> — pick a block, a layout, colours, fabric patterns, and drag to paint individual pieces. It estimates your fabric and prints a cutting list with seam allowance.</li>
      <li><strong>Learn</strong> the steps on the <Link href="/learn">Learn page</Link> — your first quilt in five steps, starting with Four Patch or Nine Patch.</li>
      <li><strong>Save</strong> the design as a small JSON file into <code>$XDG_CONFIG/mcquilter/quilts/</code> (see <Link href="/save">Save</Link>). In Chrome you can pick that folder directly; otherwise download and move the file, or use the included <code>mcquilter</code> command-line tool.</li>
      <li><strong>Share</strong> by copying your file into the <code>community/</code> folder and opening a pull request (see <Link href="/share">Share</Link>). It then appears in the <Link href="/gallery">gallery</Link>, where anyone can open it in the simulator.</li>
    </ol>
    <h2>Start with history, or start with making</h2>
    <p>Quilts were bedding long before they were art, and art long before they were a hobby industry. The <Link href="/history">history page</Link> follows them from quilted clothing in ancient Egypt and China, through medieval Europe, to American patchwork, Amish quilts, Gee&apos;s Bend, and the AIDS Memorial Quilt — including one famous story that is probably folklore, labelled as such.</p>
  </>);
}
