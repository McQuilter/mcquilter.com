import Link from "next/link";
import QuiltSvg from "@/components/QuiltSvg";
import { BLOCK_MAP, QuiltDoc } from "@/lib/quilts";
import { estimateFabric } from "@/lib/yardage";
import { encodeShare } from "@/lib/share";
import logCabin from "@/community/quilts/log-cabin-autumn.json";
import ohioStar from "@/community/quilts/ohio-star-indigo.json";
import bearsPaw from "@/community/quilts/bears-paw-rust.json";
import geesBend from "@/community/palettes/gees-bend-bold.json";

const QUILTS: QuiltDoc[] = [logCabin as unknown as QuiltDoc, ohioStar as unknown as QuiltDoc, bearsPaw as unknown as QuiltDoc];

export default function Gallery() {
  return (<>
    <h1>Community gallery</h1>
    <p className="lede">Quilts shared by McQuilter users, rendered live from the files in <code>community/quilts/</code>. Every one is CC0 unless it says otherwise — open it in the simulator, remix it, and sew it.</p>
    <div className="grid">{QUILTS.map((q) => {
      const block = BLOCK_MAP.get(q.block);
      const est = estimateFabric(q);
      return (
        <div className="card" key={q.id}>
          <QuiltSvg quilt={q} cell={48} />
          <h3>{q.name}</h3>
          <p className="muted">{block?.name} · {q.cols}×{q.rows} blocks · {est.finishedWidthIn}″ × {est.finishedHeightIn}″ · about {est.totalYards.toFixed(2)} yd</p>
          <p className="muted">{q.author ? `By ${q.author}` : ""} {q.license ? `· ${q.license}` : ""}</p>
          <p><Link className="btn" href={`/simulator?q=${encodeShare(q)}`}>Open in the simulator →</Link></p>
          <p><Link href={`/quilts/${q.block}`}>About the {block?.name} block →</Link></p>
        </div>
      );
    })}</div>
    <h2>A palette to try</h2>
    <div className="card">
      <h3>{(geesBend as { name: string }).name}</h3>
      <p className="muted">{(geesBend as { note?: string }).note}</p>
      <div className="swatches">{(geesBend as { slots: { color: string }[] }).slots.map((s, i) => <span key={i} className="swatch" style={{ background: s.color }} title={s.color} />)}</div>
      <p>Apply it in the simulator from the Starter palette menu.</p>
    </div>
    <h2>Share yours</h2>
    <p>Design a quilt in the <Link href="/simulator">simulator</Link>, download its JSON, and open a pull request adding it to <code>community/quilts/</code>. See <Link href="/share">Share</Link> for the steps — files must pass <code>npm run validate-community</code>, and the file name must match the <code>id</code> inside it.</p>
    <p className="muted">Only three quilts so far — this gallery is meant to grow. Yours could be next.</p>
  </>);
}
