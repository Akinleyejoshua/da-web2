import { create } from 'zustand';

export type WidgetType = 'bar' | 'line' | 'area' | 'pie' | 'donut' | 'scatter' | 'kpi' | 'slicer' | 'text';

export interface Widget {
  id: string;
  type: WidgetType;
  title: string;
  layout: { x: number; y: number; w: number; h: number };
  config: {
    tableId?: string;
    tableIds?: string[];
    fields?: string[];
    values?: string[];
    colors?: string[];
    backgroundColor?: string;
    textColor?: string;
    fontSize?: number;
    // Slicer specific
    filterColumn?: string;
    filterValues?: any[];
  };
}

interface CanvasState {
  widgets: Widget[];
  theme: 'light' | 'dark';
  accentColor: string;
  isPresentationMode: boolean;
  currentProjectId: string | null;
  isLoading: boolean;
  addWidget: (widget: Widget) => void;
  removeWidget: (id: string) => void;
  updateWidget: (id: string, updates: Partial<Widget>) => void;
  updateLayout: (layouts: { i: string; x: number; y: number; w: number; h: number }[]) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  setPresentationMode: (mode: boolean) => void;
}

export const useCanvasStore = create<CanvasState>((set) => ({
  widgets: [],
  theme: 'light',
  accentColor: '#4169E1',
  isPresentationMode: false,
  currentProjectId: null,
  isLoading: false,
  addWidget: (widget) => set((state) => ({ widgets: [...state.widgets, widget] })),
  removeWidget: (id) => set((state) => ({ widgets: state.widgets.filter((w) => w.id !== id) })),
  updateWidget: (id, updates) => set((state) => ({
    widgets: state.widgets.map((w) => w.id === id ? { ...w, ...updates } : w)
  })),
  updateLayout: (layouts) => set((state) => ({
    widgets: state.widgets.map((w) => {
      const l = layouts.find((layout) => layout.i === w.id);
      return l ? { ...w, layout: { x: l.x, y: l.y, w: l.w, h: l.h } } : w;
    })
  })),
  setTheme: (theme) => set({ theme }),
  setPresentationMode: (isPresentationMode) => set({ isPresentationMode }),
}));
