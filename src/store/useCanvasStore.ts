import { create } from 'zustand';

export type WidgetType = 'bar' | 'line' | 'area' | 'pie' | 'donut' | 'scatter' | 'kpi' | 'slicer' | 'text' | 'map' | 'histogram';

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
    // Text specific
    content?: string;
  };
}

export interface Project {
  id: string;
  name: string;
  widgets: Widget[];
  createdAt: string;
}

interface CanvasState {
  widgets: Widget[];
  projects: Project[];
  theme: 'light' | 'dark';
  accentColor: string;
  isPresentationMode: boolean;
  currentProjectId: string | null;
  isLoading: boolean;
  globalFilters: Record<string, any[]>; // column -> selected values
  addWidget: (widget: Widget) => void;
  removeWidget: (id: string) => void;
  updateWidget: (id: string, updates: Partial<Widget>) => void;
  updateLayout: (layouts: { i: string; x: number; y: number; w: number; h: number }[]) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  setPresentationMode: (mode: boolean) => void;
  setGlobalFilter: (column: string, values: any[]) => void;
  clearGlobalFilters: () => void;
  saveProject: (name: string) => void;
  loadProject: (id: string) => void;
  deleteProject: (id: string) => void;
}

export const useCanvasStore = create<CanvasState>((set) => ({
  widgets: [],
  projects: [],
  theme: 'light',
  accentColor: '#4169E1',
  isPresentationMode: false,
  currentProjectId: null,
  isLoading: false,
  globalFilters: {},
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
  setGlobalFilter: (column, values) => set((state) => ({
    globalFilters: { ...state.globalFilters, [column]: values }
  })),
  clearGlobalFilters: () => set({ globalFilters: {} }),
  saveProject: (name) => set((state) => {
    const newProject: Project = {
      id: crypto.randomUUID(),
      name,
      widgets: [...state.widgets],
      createdAt: new Date().toISOString()
    };
    return { projects: [...state.projects, newProject] };
  }),
  loadProject: (id) => set((state) => {
    const project = state.projects.find(p => p.id === id);
    if (project) {
      return { widgets: project.widgets, currentProjectId: id };
    }
    return state;
  }),
  deleteProject: (id) => set((state) => ({
    projects: state.projects.filter(p => p.id !== id),
    currentProjectId: state.currentProjectId === id ? null : state.currentProjectId
  })),
}));
