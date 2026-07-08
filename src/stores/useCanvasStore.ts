import { create } from "zustand";
import type { CanvasItem, FillAction, Stroke } from "../types/game";
import { isStroke } from "../types/game";
import { PALETTE, BRUSH_SIZES, type DrawTool } from "../lib/canvas";

interface CanvasState {
  color: string;
  brushSize: number;
  activeTool: DrawTool;
  history: CanvasItem[];
  setColor: (color: string) => void;
  setBrushSize: (size: number) => void;
  setActiveTool: (tool: DrawTool) => void;
  setHistory: (history: CanvasItem[]) => void;
  addStroke: (stroke: Stroke) => void;
  addFill: (fill: FillAction) => void;
  appendPoint: (point: { x: number; y: number }) => void;
  popItem: () => void;
  clearHistory: () => void;
  reset: () => void;
}

export const useCanvasStore = create<CanvasState>((set) => ({
  color: PALETTE[0],
  brushSize: BRUSH_SIZES[2],
  activeTool: "brush",
  history: [],
  setColor: (color) => set({ color, activeTool: "brush" }),
  setBrushSize: (brushSize) => set({ brushSize, activeTool: "brush" }),
  setActiveTool: (activeTool) => set({ activeTool }),
  setHistory: (history) => set({ history }),
  addStroke: (stroke) => set((s) => ({ history: [...s.history, stroke] })),
  addFill: (fill) => set((s) => ({ history: [...s.history, fill] })),
  appendPoint: (point) =>
    set((s) => {
      const history = [...s.history];
      for (let i = history.length - 1; i >= 0; i--) {
        const item = history[i];
        if (isStroke(item)) {
          history[i] = { ...item, points: [...item.points, point] };
          return { history };
        }
      }
      return s;
    }),
  popItem: () => set((s) => ({ history: s.history.slice(0, -1) })),
  clearHistory: () => set({ history: [] }),
  reset: () =>
    set({
      color: PALETTE[0],
      brushSize: BRUSH_SIZES[2],
      activeTool: "brush",
      history: [],
    }),
}));
