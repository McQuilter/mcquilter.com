import Link from "next/link";
import { BLOCKS } from "@/lib/quilts";

export default function Learn() {
  const firstBlocks = ["four-patch", "nine-patch", "rail-fence", "pinwheel"].map((id) => BLOCKS.find((b) => b.id === id)!);
  return (<>
    <h1>Learn to quilt: your first quilt</h1>
    <p className="lede">No experience needed. One weekend, one simple block, and a quilt you can actually finish — then the rest of the catalogue opens up.</p>

    <h2>Your first quilt, in five steps</h2>
    <ol>
      <li><strong>Pick a block.</strong> Start with Four Patch or Nine Patch below — all squares, no triangles to match, no curves. Make it 4×5 blocks at 12″ and you have a crib quilt, about 48″ × 60″ before borders.</li>
      <li><strong>Pick two fabrics.</strong> One light, one dark, both 100% cotton quilting fabric. A fat quarter of each is enough for a first small top; buy a yard of each and you will have room for mistakes.</li>
      <li><strong>Design it first.</strong> Open the block in the <Link href="/simulator">simulator</Link>, try a palette, and print the cutting list. Cut one block first and sew it before you cut the whole quilt — that one test block teaches you more than any guide.</li>
      <li><strong>Sew with a ¼″ seam.</strong> That is the one rule that matters most. Press seams to one side (usually the dark side), nest the seams where blocks meet, and square up each block before joining it to the next.</li>
      <li><strong>Layer, quilt, bind.</strong> Top, batting, backing — baste them flat, stitch in the ditch or in straight lines, trim, and bind the edge with 2½″ strips. A finished quilt beats a perfect unfinished one.</li>
    </ol>

    <h2>Start with one of these</h2>
    <div className="grid">{firstBlocks.map((b) => (
      <div className="card" key={b.id}>
        <h3><Link href={`/quilts/${b.id}`}>{b.name}</Link></h3>
        <p className="muted">{b.category} · {b.difficulty}</p>
        <p>{b.description}</p>
        <p><Link className="btn secondary" href={`/simulator?block=${b.id}`}>Try it in the simulator →</Link></p>
      </div>))}
    </div>

    <h2>Tools you actually need</h2>
    <ul>
      <li><strong>Sewing machine</strong> with a ¼″ foot if you have one — a walking foot helps for quilting the layers.</li>
      <li><strong>Rotary cutter, mat, and a long ruler</strong> — faster and more accurate than scissors for straight cuts.</li>
      <li><strong>Iron and pressing surface</strong> — pressing, not ironing back and forth, keeps blocks square.</li>
      <li><strong>Thread, pins or clips, seam ripper</strong> — the ripper is not a failure, it is a tool. Everyone uses it.</li>
    </ul>

    <h2>What the numbers on this site mean</h2>
    <ul>
      <li><strong>Finished size</strong> is the size after sewing, not after cutting. Cut sizes in the simulator add ½″ (¼″ seam on each side).</li>
      <li><strong>Yardage</strong> is an estimate at 42″ usable width plus 10% waste. Buy a little extra of your main fabric.</li>
      <li><strong>Difficulty</strong> on each block page is about piecing accuracy — triangles and curves need more care than squares, not more talent.</li>
    </ul>

    <h2>Where to go next</h2>
    <p>When your first quilt is done, try a star — <Link href="/quilts/ohio-star">Ohio Star</Link> or <Link href="/quilts/friendship-star">Friendship Star</Link> — then <Link href="/quilts/log-cabin">Log Cabin</Link>. Read the <Link href="/history">history</Link> when you want the stories behind the blocks, browse the <Link href="/gallery">gallery</Link> when you want ideas to steal, and work through the <Link href="/techniques">techniques</Link> when you are ready for paper piecing, appliqué, and binding.</p>
  </>);
}
