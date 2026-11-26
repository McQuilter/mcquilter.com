"use client";
import { BLOCK_MAP, QuiltDoc, layoutMetrics, rotatePieces, rotationFor, brickOffset } from "@/lib/quilts";

function patternDef(id: string, slot: { color: string; pattern: string; patternUrl?: string }): React.ReactNode {
  const color = slot.color, pattern = slot.pattern;
  const w = "rgba(255,255,255,0.35)", b = "rgba(0,0,0,0.18)";
  if (pattern === "solid" && !slot.patternUrl) return null;
  return (
    <pattern key={id} id={id} width="20" height="20" patternUnits="userSpaceOnUse">
      <rect width="20" height="20" fill={color} />
      {slot.patternUrl && <image href={slot.patternUrl} width="20" height="20" preserveAspectRatio="none" />}
      {pattern === "dots" && (<><circle cx="5" cy="5" r="3" fill={w} /><circle cx="15" cy="15" r="3" fill={w} /></>)}
      {pattern === "stripes" && (<><line x1="0" y1="20" x2="20" y2="0" stroke={w} strokeWidth="4" /><line x1="-5" y1="5" x2="5" y2="-5" stroke={w} strokeWidth="4" /><line x1="15" y1="25" x2="25" y2="15" stroke={w} strokeWidth="4" /></>)}
      {pattern === "gingham" && (<><rect width="10" height="20" fill={w} /><rect width="20" height="10" fill={w} /><rect width="10" height="10" fill={b} /></>)}
      {pattern === "checker" && (<><rect width="10" height="10" fill={w} /><rect x="10" y="10" width="10" height="10" fill={w} /></>)}
      {pattern === "stars" && (<><polygon points="5,1 6,4 9,5 6,6 5,9 4,6 1,5 4,4" fill={w} /><polygon points="15,11 16,14 19,15 16,16 15,19 14,16 11,15 14,14" fill={w} /></>)}
      {pattern === "crosshatch" && (<><line x1="0" y1="20" x2="20" y2="0" stroke={w} strokeWidth="2" /><line x1="0" y1="0" x2="20" y2="20" stroke={w} strokeWidth="2" /></>)}
    </pattern>
  );
}
export function fillFor(q: QuiltDoc, slot: number): string {
  const s = q.palette[slot % q.palette.length];
  if (!s) return "#cccccc";
  return s.pattern === "solid" && !s.patternUrl ? s.color : `url(#fab-${slot}-${s.pattern})`;
}
export default function QuiltSvg({ quilt, cell = 72, onPieceClick, onPiecePointerDown, onPiecePointerEnter, showGrid = true }: {
  quilt: QuiltDoc; cell?: number;
  // onPieceClick fires for keyboard activation (Enter/Space). Mouse/touch
  // painting goes through onPiecePointerDown / onPiecePointerEnter so a
  // drag paints many pieces without also firing a click per piece.
  onPieceClick?: (row: number, col: number, piece: number) => void;
  onPiecePointerDown?: (row: number, col: number, piece: number) => void;
  onPiecePointerEnter?: (row: number, col: number, piece: number) => void;
  showGrid?: boolean;
}) {
  const block = BLOCK_MAP.get(quilt.block);
  const { sash, border, step, width: W, height: H } = layoutMetrics(quilt, cell);
  if (!block) return <p>Unknown block: {quilt.block}</p>;
  const defs = quilt.palette.map((s, i) => patternDef(`fab-${i}-${s.pattern}`, s));
  const interactive = !!(onPieceClick || onPiecePointerDown || onPiecePointerEnter);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`${block.name} quilt, ${quilt.cols} by ${quilt.rows} blocks`}
      style={{ display: "block", background: quilt.borderColor || "#111", borderRadius: 8 }}>
      <defs>{defs}</defs>
      <rect x="0" y="0" width={W} height={H} fill={quilt.borderColor || "#111"} />
      <rect x={border} y={border} width={W - border * 2} height={H - border * 2} fill={quilt.layout === "sashing" ? (quilt.sashingColor || "#fff") : fillFor(quilt, 1)} />
      {Array.from({ length: quilt.rows }).map((_, r) => Array.from({ length: quilt.cols }).map((_, c) => {
        const plain = quilt.layout === "alternating" && (r + c) % 2 === 1;
        const x0 = border + sash + c * step + brickOffset(quilt, r, cell);
        const y0 = border + sash + r * step;
        if (plain) {
          const slot = quilt.overrides?.[`${r},${c},0`] ?? 1;
          return <rect key={`${r}-${c}`} x={x0} y={y0} width={cell} height={cell} fill={fillFor(quilt, slot)} stroke={showGrid ? "rgba(0,0,0,0.15)" : "none"}
            tabIndex={interactive ? 0 : undefined} role={interactive ? "button" : undefined}
            aria-label={interactive ? `${block.name} — plain block ${r + 1},${c + 1}` : undefined}
            style={interactive ? { cursor: "pointer" } : undefined}
            onPointerDown={onPiecePointerDown ? (e) => { e.preventDefault(); onPiecePointerDown(r, c, 0); } : undefined}
            onPointerEnter={onPiecePointerEnter ? () => onPiecePointerEnter(r, c, 0) : undefined}
            onKeyDown={onPieceClick ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPieceClick(r, c, 0); } } : undefined}>
            <title>{`${block.name} — plain block ${r + 1},${c + 1}`}</title>
          </rect>;
        }
        const pieces = rotatePieces(block.pieces, rotationFor(quilt, r, c));
        return (
          <g key={`${r}-${c}`}>
            {pieces.map((p, i) => {
              const slot = quilt.overrides?.[`${r},${c},${i}`] ?? p.slot;
              const pts = p.points.map(([x, y]) => `${x0 + x * cell},${y0 + y * cell}`).join(" ");
              return <polygon key={i} points={pts} fill={fillFor(quilt, slot)} stroke={showGrid ? "rgba(0,0,0,0.18)" : "none"} strokeWidth="1"
                tabIndex={interactive ? 0 : undefined} role={interactive ? "button" : undefined}
                aria-label={interactive ? `${block.name} — block ${r + 1},${c + 1} piece ${i + 1}` : undefined}
                style={interactive ? { cursor: "pointer" } : undefined}
                onPointerDown={onPiecePointerDown ? (e) => { e.preventDefault(); onPiecePointerDown(r, c, i); } : undefined}
                onPointerEnter={onPiecePointerEnter ? () => onPiecePointerEnter(r, c, i) : undefined}
                onKeyDown={onPieceClick ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onPieceClick(r, c, i); } } : undefined}>
                <title>{`${block.name} — block ${r + 1},${c + 1} piece ${i + 1}`}</title>
              </polygon>;
            })}
          </g>
        );
      }))}
    </svg>
  );
}
export function BlockPreview({ blockId, palette, size = 120 }: { blockId: string; palette: QuiltDoc["palette"]; size?: number }) {
  const q: QuiltDoc = { schema: "mcquilter.quilt.v1", id: "preview", name: "preview", block: blockId, rows: 1, cols: 1, layout: "straight", rotationMode: "none", palette };
  return <QuiltSvg quilt={q} cell={size} showGrid={false} />;
}
