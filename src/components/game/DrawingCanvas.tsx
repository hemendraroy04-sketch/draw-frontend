import { useRef, useEffect, useCallback } from "react";
import { useCanvasStore } from "../../stores/useCanvasStore";
import { useRoomStore } from "../../stores/useRoomStore";
import { useIsDrawer } from "../../hooks/useIsDrawer";
import { emit, getSocket } from "../../lib/socket";
import {
  redrawCanvas,
  drawStroke,
  normalizePoint,
  createFillAction,
  floodFill,
} from "../../lib/canvas";
import { cn } from "../../lib/cn";
import type { FillAction } from "../../types/game";

interface DrawingCanvasProps {
  className?: string;
}

export function DrawingCanvas({ className }: DrawingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const isDrawing = useRef(false);
  const skipRedrawRef = useRef(false);

  const history = useCanvasStore((s) => s.history);
  const color = useCanvasStore((s) => s.color);
  const brushSize = useCanvasStore((s) => s.brushSize);
  const activeTool = useCanvasStore((s) => s.activeTool);
  const roomId = useRoomStore((s) => s.roomId);
  const isDrawer = useIsDrawer();

  const getCanvasContext = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return null;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    return { canvas, container, ctx, rect: container.getBoundingClientRect() };
  }, []);

  const paintCanvas = useCallback(() => {
    const refs = getCanvasContext();
    if (!refs) return;
    const { ctx, rect } = refs;
    redrawCanvas(ctx, useCanvasStore.getState().history, rect.width, rect.height);
  }, [getCanvasContext]);

  const resizeCanvas = useCallback(() => {
    const refs = getCanvasContext();
    if (!refs) return;

    const { canvas, ctx, rect } = refs;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paintCanvas();
  }, [getCanvasContext, paintCanvas]);

  useEffect(() => {
    resizeCanvas();
    const observer = new ResizeObserver(resizeCanvas);
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [resizeCanvas]);

  useEffect(() => {
    if (skipRedrawRef.current) {
      skipRedrawRef.current = false;
      return;
    }
    paintCanvas();
  }, [history, paintCanvas]);

  const getPoint = (e: React.PointerEvent) => {
    const rect = containerRef.current!.getBoundingClientRect();
    return normalizePoint(e.clientX, e.clientY, rect);
  };

  const applyFill = useCallback(
    (fillColor: string, normX: number, normY: number) => {
      if (!roomId) return;

      const refs = getCanvasContext();
      if (!refs) return;

      const fill = createFillAction(fillColor, normX, normY);

      floodFill(refs.ctx, normX, normY, fillColor);

      skipRedrawRef.current = true;
      useCanvasStore.getState().addFill(fill);
      emit("fill-canvas", {
        roomId,
        color: fillColor,
        x: normX,
        y: normY,
        id: fill.id,
      });
    },
    [roomId, getCanvasContext]
  );

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!isDrawer || !roomId) return;

    const refs = getCanvasContext();
    if (!refs) return;

    const point = getPoint(e);

    if (activeTool === "fill") {
      e.preventDefault();
      applyFill(color, point.x, point.y);
      return;
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawing.current = true;

    const stroke = {
      id: crypto.randomUUID(),
      color,
      size: brushSize,
      points: [point],
    };

    useCanvasStore.getState().addStroke(stroke);
    emit("start-stroke", { roomId, stroke });
    drawStroke(refs.ctx, stroke, refs.rect.width, refs.rect.height);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDrawing.current || !isDrawer || !roomId || activeTool === "fill") return;

    const refs = getCanvasContext();
    if (!refs) return;

    const point = getPoint(e);
    useCanvasStore.getState().appendPoint(point);
    emit("stroke-point", { roomId, point });

    const currentHistory = useCanvasStore.getState().history;
    const last = currentHistory[currentHistory.length - 1];
    if (last && "points" in last) {
      drawStroke(refs.ctx, last, refs.rect.width, refs.rect.height);
    }
  };

  const handlePointerUp = () => {
    isDrawing.current = false;
  };

  useEffect(() => {
    const handler = (data: FillAction) => {
      if (!data || data.type !== "fill" || typeof data.x !== "number" || typeof data.y !== "number") {
        return;
      }

      const refs = getCanvasContext();
      if (!refs) return;

      floodFill(refs.ctx, data.x, data.y, data.color);
      skipRedrawRef.current = true;
      useCanvasStore.getState().addFill(data);
    };

    const socket = getSocket();
    socket.on("fill-canvas", handler);
    return () => {
      socket.off("fill-canvas", handler);
    };
  }, [getCanvasContext]);

  const cursorClass =
    activeTool === "fill" && isDrawer
      ? "cursor-cell"
      : isDrawer
        ? "cursor-crosshair"
        : "cursor-default";

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative flex-1 bg-white rounded-2xl overflow-hidden border-2 border-border shadow-panel min-h-0",
        className
      )}
    >
      {activeTool === "fill" && isDrawer && (
        <div className="absolute top-2 left-1/2 -translate-x-1/2 z-20 rounded-lg bg-panel/95 border border-border px-3 py-1 text-xs text-muted pointer-events-none">
          Click a region on the canvas to fill
        </div>
      )}
      <canvas
        ref={canvasRef}
        className={cn("absolute inset-0 touch-none", cursorClass)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      />
      {!isDrawer && <div className="absolute inset-0 z-10" />}
    </div>
  );
}
