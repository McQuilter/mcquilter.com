// ---------------------------------------------------------------------------
// Cutting list for a quilt.
//
// Groups the block's pieces by colour slot, shape, and finished size, and
// counts how many of each the whole quilt needs. Cut sizes add 1/2" to each
// finished dimension (1/4" seam allowance on every side) — the standard
// quilting allowance. This is a starting list, not a substitute for checking
// one block first: curved and appliqué pieces need templates, not just a
// rectangle, and directional fabric needs extra.
// ---------------------------------------------------------------------------
import { BLOCK_MAP, QuiltDoc, effectiveBlockSize, isBackgroundPiece, polygonArea } from "./quilts";

export type CuttingRow = {
  slot: number;
  color: string;
  pattern: string;
  shape: string;
  finishedW: number;
  finishedH: number;
  cutW: number;
  cutH: number;
  count: number;
};

function shapeName(points: [number, number][]): string {
  if (points.length === 3) return "Triangle";
  if (points.length === 4) {
    const xs = points.map(([x]) => x), ys = points.map(([, y]) => y);
    const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
    return Math.abs(w - h) < 0.001 ? "Square" : "Rectangle";
  }
  return "Curved / appliqué piece";
}
function round2(n: number): number { return Math.round(n * 100) / 100; }

export function cuttingList(q: QuiltDoc): CuttingRow[] {
  const block = BLOCK_MAP.get(q.block);
  if (!block) return [];
  const bs = effectiveBlockSize(q);
  const piecedBlocks = q.rows * q.cols - (q.layout === "alternating" ? Math.floor((q.rows * q.cols) / 2) : 0);
  const plainBlocks = q.rows * q.cols - piecedBlocks;
  // If the real pieces tile the block (area ≈ 1), the full-square background
  // is just a rendering base — skip it. If they don't (motif / appliqué
  // blocks), the background square is real fabric to appliqué onto.
  const tiledArea = block.pieces.filter((p) => !isBackgroundPiece(p)).reduce((n, p) => n + polygonArea(p.points), 0);
  const skipBackground = tiledArea >= 0.99;
  const map = new Map<string, CuttingRow>();

  // Per-block pieces, with painted overrides honoured where a piece's slot
  // was changed. Overrides are per-position, so count them separately:
  // first count the unpainted quilt, then move painted pieces between rows.
  block.pieces.forEach((p) => {
    if (isBackgroundPiece(p) && skipBackground) return; // rendering base, not a cut piece
    const xs = p.points.map(([x]) => x), ys = p.points.map(([, y]) => y);
    const fw = round2((Math.max(...xs) - Math.min(...xs)) * bs);
    const fh = round2((Math.max(...ys) - Math.min(...ys)) * bs);
    const s = q.palette[p.slot % q.palette.length];
    const key = `${p.slot}|${shapeName(p.points)}|${fw}x${fh}`;
    const row = map.get(key) ?? {
      slot: p.slot, color: s?.color ?? "#cccccc", pattern: s?.pattern ?? "solid",
      shape: shapeName(p.points), finishedW: fw, finishedH: fh,
      cutW: round2(fw + 0.5), cutH: round2(fh + 0.5), count: 0,
    };
    row.count += piecedBlocks;
    map.set(key, row);
  });
  if (plainBlocks > 0) {
    const slot = 1;
    const s = q.palette[slot % q.palette.length];
    const key = `${slot}|Square|${bs}x${bs}`;
    const row = map.get(key) ?? {
      slot, color: s?.color ?? "#cccccc", pattern: s?.pattern ?? "solid",
      shape: "Square", finishedW: bs, finishedH: bs,
      cutW: round2(bs + 0.5), cutH: round2(bs + 0.5), count: 0,
    };
    row.count += plainBlocks;
    map.set(key, row);
  }
  // Painted pieces: move one count from the piece's original row to its
  // painted slot's row (same shape/size, different colour).
  for (const [key, slot] of Object.entries(q.overrides || {})) {
    const [, , pieceIdx] = key.split(",").map(Number);
    const p = block.pieces[pieceIdx];
    if (!p || p.slot === slot || (isBackgroundPiece(p) && skipBackground)) continue;
    const xs = p.points.map(([x]) => x), ys = p.points.map(([, y]) => y);
    const fw = round2((Math.max(...xs) - Math.min(...xs)) * bs);
    const fh = round2((Math.max(...ys) - Math.min(...ys)) * bs);
    const shape = shapeName(p.points);
    const fromKey = `${p.slot}|${shape}|${fw}x${fh}`;
    const from = map.get(fromKey);
    if (from && from.count > 0) from.count -= 1;
    const s = q.palette[slot % q.palette.length];
    const toKey = `${slot}|${shape}|${fw}x${fh}`;
    const to = map.get(toKey);
    if (to) to.count += 1;
    else map.set(toKey, {
      slot, color: s?.color ?? "#cccccc", pattern: s?.pattern ?? "solid",
      shape, finishedW: fw, finishedH: fh, cutW: round2(fw + 0.5), cutH: round2(fh + 0.5), count: 1,
    });
  }
  return [...map.values()].filter((r) => r.count > 0).sort((a, b) => a.slot - b.slot || a.finishedW - b.finishedW || a.shape.localeCompare(b.shape));
}
