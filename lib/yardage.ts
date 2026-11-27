// ---------------------------------------------------------------------------
// Fabric yardage estimate for a quilt.
//
// This is an estimate, not a cutting diagram: visible area is measured by
// sampling each block on a 20×20 grid and taking the topmost piece at each
// point — that handles overlapping pieces and background bases correctly,
// where summing polygon areas would double-count them. Seam allowance is
// already inside the finished piece area for yardage purposes — real
// cutting adds 1/4" per seam, grain and waste vary by fabric. Usable fabric
// width is 42" (44" bolt minus selvedges), plus 10% waste. Sashing and
// border are estimated from the quilt's finished dimensions. Round up when
// buying.
// ---------------------------------------------------------------------------
import { BLOCK_MAP, QuiltDoc, Pt, effectiveBlockSize, isBackgroundPiece } from "./quilts";

export type SlotEstimate = {
  slot: number;
  color: string;
  pattern: string;
  pieces: number;
  areaSqIn: number;
  yards: number;
};
export type FabricEstimate = {
  blockSizeInches: number;
  finishedWidthIn: number;
  finishedHeightIn: number;
  slots: SlotEstimate[];
  sashing: { color: string; areaSqIn: number; yards: number } | null;
  border: { color: string; areaSqIn: number; yards: number };
  totalYards: number;
};

const USABLE_WIDTH_IN = 42;
const WASTE = 1.1;

function yardsFor(areaSqIn: number): number {
  return (areaSqIn / USABLE_WIDTH_IN / 36) * WASTE;
}
function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
function pointInPolygon(x: number, y: number, points: Pt[]): boolean {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [xi, yi] = points[i], [xj, yj] = points[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
const GRID = 20;

export function estimateFabric(q: QuiltDoc): FabricEstimate {
  const block = BLOCK_MAP.get(q.block);
  const bs = effectiveBlockSize(q);
  const blockArea = bs * bs;
  const perSlot = new Map<number, { pieces: number; area: number }>();

  if (block) {
    for (let r = 0; r < q.rows; r++) {
      for (let c = 0; c < q.cols; c++) {
        const plain = q.layout === "alternating" && (r + c) % 2 === 1;
        if (plain) {
          const slot = q.overrides?.[`${r},${c},0`] ?? 1;
          const e = perSlot.get(slot) ?? { pieces: 0, area: 0 };
          e.pieces += 1;
          e.area += 1;
          perSlot.set(slot, e);
          continue;
        }
        // Pieces count (for display): real pieces, not the rendering base.
        block.pieces.forEach((p, i) => {
          if (isBackgroundPiece(p)) return;
          const slot = q.overrides?.[`${r},${c},${i}`] ?? p.slot;
          const e = perSlot.get(slot) ?? { pieces: 0, area: 0 };
          e.pieces += 1;
          perSlot.set(slot, e);
        });
        // Visible area: sample the block, topmost piece wins.
        for (let gy = 0; gy < GRID; gy++) {
          for (let gx = 0; gx < GRID; gx++) {
            const x = (gx + 0.5) / GRID, y = (gy + 0.5) / GRID;
            for (let i = block.pieces.length - 1; i >= 0; i--) {
              const p = block.pieces[i];
              if (!pointInPolygon(x, y, p.points)) continue;
              const slot = q.overrides?.[`${r},${c},${i}`] ?? p.slot;
              const e = perSlot.get(slot) ?? { pieces: 0, area: 0 };
              e.area += 1 / (GRID * GRID);
              perSlot.set(slot, e);
              break;
            }
          }
        }
      }
    }
  }

  const slots: SlotEstimate[] = q.palette.map((s, i) => {
    const e = perSlot.get(i) ?? { pieces: 0, area: 0 };
    const areaSqIn = e.area * blockArea;
    return { slot: i, color: s.color, pattern: s.pattern, pieces: e.pieces, areaSqIn: round2(areaSqIn), yards: round2(yardsFor(areaSqIn)) };
  });

  // Finished size, including sashing and border.
  const sashIn = q.layout === "sashing" ? 0.12 * bs : 0;
  const borderIn = 0.125 * bs;
  const innerW = q.cols * bs + (q.layout === "sashing" ? (q.cols + 1) * sashIn : 0);
  const innerH = q.rows * bs + (q.layout === "sashing" ? (q.rows + 1) * sashIn : 0);
  const finishedWidthIn = round2(innerW + borderIn * 2);
  const finishedHeightIn = round2(innerH + borderIn * 2);

  let sashing: FabricEstimate["sashing"] = null;
  if (q.layout === "sashing") {
    const areaSqIn = innerW * innerH - q.cols * q.rows * blockArea;
    sashing = { color: q.sashingColor || "#ffffff", areaSqIn: round2(areaSqIn), yards: round2(yardsFor(areaSqIn)) };
  }
  const borderArea = finishedWidthIn * finishedHeightIn - innerW * innerH;
  const border: FabricEstimate["border"] = {
    color: q.borderColor || "#111111",
    areaSqIn: round2(borderArea),
    yards: round2(yardsFor(borderArea)),
  };

  const totalYards = round2(
    slots.reduce((n, s) => n + s.yards, 0) + (sashing?.yards ?? 0) + border.yards
  );
  return { blockSizeInches: bs, finishedWidthIn, finishedHeightIn, slots, sashing, border, totalYards };
}
