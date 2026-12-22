import Link from "next/link";
import { BLOCKS, PALETTES } from "@/lib/quilts";
import { BlockPreview } from "@/components/QuiltSvg";
import { ARCHIVE_IMAGES } from "@/lib/archive-images";

export default function Home() {
  const featured = ["ohio-star", "log-cabin", "dresden-plate", "lone-star", "bears-paw", "mariners-compass"];
  const pal = PALETTES[0].slots;
  const hero = ARCHIVE_IMAGES.find((i) => i.title.startsWith("Infinite Variety")) ?? ARCHIVE_IMAGES[0];
  const pillars = [
    { href: "/history", title: "History", note: "36 articles, ancient padding to quilting online — folklore labelled as folklore." },
    { href: "/quilts", title: "Block catalogue", note: `${BLOCKS.length} classic blocks with geometry, difficulty, and yardage maths.` },
    { href: "/simulator", title: "Simulator", note: "Drag to paint, rotate blocks, estimate fabric, print a cutting list." },
    { href: "/archive", title: "The archive", note: "50 outside links: museums, guilds, shows, communities, public images." },
    { href: "/techniques", title: "Techniques", note: "Piecing, appliqué, binding, batting, precuts, and the ten beginner mistakes." },
    { href: "/interactive", title: "Eras & quiz", note: "Explore quilts by era, build one in seconds, play Name That Block." },
  ];
  return (<>
    <section className="nexus-hero" style={{ backgroundImage: `linear-gradient(rgba(43,24,32,.72), rgba(92,42,74,.62)), url(${hero.src})` }}>
      <p className="nexus-kicker">The quilting nexus</p>
      <h1>A history of quilts — and a way to make your own.</h1>
      <p className="lede">Quilting is one of the oldest textile arts in the world: layers stitched together for warmth, then turned, over centuries, into picture, protest, memory, and pure geometry. This site tells that story, catalogues the common styles, links outward to everything quilting has built on the internet, and lets you design a quilt yourself — without an account or a server.</p>
      <p><Link className="btn" href="/simulator">Open the simulator →</Link><Link className="btn secondary" href="/archive">Explore the archive</Link><Link className="btn secondary" href="/history">Read the history</Link></p>
      <p className="nexus-credit">Hero: {hero.title}. {hero.licence}{hero.credit ? ` · ${hero.credit}` : ""} · <a href={hero.source} target="_blank" rel="noopener noreferrer">Source</a></p>
    </section>

    <div className="stats" role="list">
      <div role="listitem"><strong>{BLOCKS.length}</strong><span>blocks catalogued</span></div>
      <div role="listitem"><strong>36</strong><span>history articles</span></div>
      <div role="listitem"><strong>50</strong><span>archive links outward</span></div>
      <div role="listitem"><strong>8</strong><span>public quilt images hosted</span></div>
    </div>

    <h2>Start anywhere</h2>
    <div className="grid">{pillars.map((p) => (
      <div className="card pillar" key={p.href}>
        <h3><Link href={p.href}>{p.title} →</Link></h3>
        <p>{p.note}</p>
      </div>))}
    </div>

    <div className="callout"><strong>“Every quilt possible,” honestly:</strong> nobody can list infinity. What this site does is give you the finite ingredients — {BLOCKS.length} blocks, 4 layouts, rotations, drag-to-paint, and any palette — whose combinations already run into the millions. Change one colour and you have a quilt no one has made before. That is the point.</div>

    <h2>Real quilts, public images</h2>
    <p className="muted">Historic quilts this archive hosts itself — public domain, CC0, or CC BY with credit. <Link href="/archive">See all eight, with licences, in the archive →</Link></p>
    <div className="photo-strip">{ARCHIVE_IMAGES.slice(0, 4).map((im) => (
      <figure key={im.title}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={im.src} alt={im.title} loading="lazy" />
        <figcaption>{im.title} <span className="muted">({im.licence})</span></figcaption>
      </figure>))}
    </div>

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
    <p>Quilts were bedding long before they were art, and art long before they were a hobby industry. The <Link href="/history">history page</Link> follows them from quilted clothing in ancient Egypt and China, through medieval Europe, to American patchwork, Amish quilts, Gee&apos;s Bend, and the AIDS Memorial Quilt — including one famous story that is probably folklore, labelled as such. Then follow the <Link href="/archive">archive</Link> outward to the museums, guilds, and communities keeping it all alive.</p>
  </>);
}
