import type { CanvasItem, FillAction, Stroke } from "../types/game";
import { isFillAction, isStroke } from "../types/game";

const FILL_TOLERANCE = 28;

export function drawStroke(
  ctx: CanvasRenderingContext2D,
  stroke: Stroke,
  width: number,
  height: number
) {
  if (stroke.points.length === 0) return;

  ctx.strokeStyle = stroke.color;
  ctx.lineWidth = stroke.size;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  ctx.beginPath();
  const first = stroke.points[0];
  ctx.moveTo(first.x * width, first.y * height);

  for (let i = 1; i < stroke.points.length; i++) {
    const p = stroke.points[i];
    ctx.lineTo(p.x * width, p.y * height);
  }
  ctx.stroke();
}

export function redrawCanvas(
  ctx: CanvasRenderingContext2D,
  history: CanvasItem[],
  width: number,
  height: number,
  bgColor = "#ffffff"
) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, width, height);

  for (const item of history) {
    if (isStroke(item)) {
      drawStroke(ctx, item, width, height);
    } else if (isFillAction(item)) {
      floodFill(ctx, item.x, item.y, item.color);
    }
  }
}

export function normalizePoint(
  clientX: number,
  clientY: number,
  rect: DOMRect
): { x: number; y: number } {
  return {
    x: Math.min(1, Math.max(0, (clientX - rect.left) / rect.width)),
    y: Math.min(1, Math.max(0, (clientY - rect.top) / rect.height)),
  };
}

function colorsMatch(
  r1: number,
  g1: number,
  b1: number,
  a1: number,
  r2: number,
  g2: number,
  b2: number,
  a2: number,
  tolerance = FILL_TOLERANCE
) {
  return (
    Math.abs(r1 - r2) <= tolerance &&
    Math.abs(g1 - g2) <= tolerance &&
    Math.abs(b1 - b2) <= tolerance &&
    Math.abs(a1 - a2) <= tolerance
  );
}

/** Flood fill at normalized canvas coordinates (0–1). */
export function floodFill(
  ctx: CanvasRenderingContext2D,
  normX: number,
  normY: number,
  fillColor: string
): boolean {
  const canvas = ctx.canvas;
  const pixelWidth = canvas.width;
  const pixelHeight = canvas.height;

  if (pixelWidth === 0 || pixelHeight === 0) return false;

  const startX = Math.min(
    pixelWidth - 1,
    Math.max(0, Math.floor(normX * pixelWidth))
  );
  const startY = Math.min(
    pixelHeight - 1,
    Math.max(0, Math.floor(normY * pixelHeight))
  );

  const saved = ctx.getTransform();
  ctx.setTransform(1, 0, 0, 1, 0, 0);

  const imageData = ctx.getImageData(0, 0, pixelWidth, pixelHeight);
  const data = imageData.data;

  const startIdx = (startY * pixelWidth + startX) * 4;
  const targetR = data[startIdx];
  const targetG = data[startIdx + 1];
  const targetB = data[startIdx + 2];
  const targetA = data[startIdx + 3];

  const fill = hexToRgba(fillColor);

  if (colorsMatch(targetR, targetG, targetB, targetA, fill.r, fill.g, fill.b, fill.a, 0)) {
    ctx.setTransform(saved);
    return false;
  }

  const stack: [number, number][] = [[startX, startY]];
  const visited = new Uint8Array(pixelWidth * pixelHeight);

  while (stack.length > 0) {
    const [px, py] = stack.pop()!;
    if (px < 0 || py < 0 || px >= pixelWidth || py >= pixelHeight) continue;

    const visitIdx = py * pixelWidth + px;
    if (visited[visitIdx]) continue;

    const idx = visitIdx * 4;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    const a = data[idx + 3];

    if (!colorsMatch(r, g, b, a, targetR, targetG, targetB, targetA)) continue;

    visited[visitIdx] = 1;
    data[idx] = fill.r;
    data[idx + 1] = fill.g;
    data[idx + 2] = fill.b;
    data[idx + 3] = fill.a;

    stack.push([px + 1, py], [px - 1, py], [px, py + 1], [px, py - 1]);
  }

  ctx.putImageData(imageData, 0, 0);
  ctx.setTransform(saved);
  return true;
}

export function createFillAction(
  color: string,
  x: number,
  y: number
): FillAction {
  return {
    id: crypto.randomUUID(),
    type: "fill",
    color,
    x,
    y,
  };
}

function hexToRgba(hex: string) {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const num = parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
    a: 255,
  };
}

export const PALETTE = [
  "#000000",
  "#ffffff",
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#3b82f6",
  "#8b5cf6",
  "#ec4899",
  "#22d3ee",
];

export const BRUSH_SIZES = [2, 4, 8, 12, 20];

export type DrawTool = "brush" | "fill";
