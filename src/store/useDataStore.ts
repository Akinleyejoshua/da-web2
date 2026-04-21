import { create } from 'zustand';

export interface Column {
  name: string;
  type: 'string' | 'number' | 'date' | 'boolean';
}

export interface Table {
  id: string;
  name: string;
  columns: Column[];
  rows: any[];
}

export interface Relationship {
  id: string;
  sourceTableId: string;
  sourceColumn: string;
  targetTableId: string;
  targetColumn: string;
  cardinality: '1:1' | '1:N' | 'N:1';
}

interface DataState {
  tables: Table[];
  relationships: Relationship[];
  filters: Record<string, { column: string, values: any[] }>; // tableId -> { column: string, values: any[] }
  addTable: (table: Table) => void;
  removeTable: (id: string) => void;
  updateTable: (id: string, updates: Partial<Table>) => void;
  addRelationship: (rel: Relationship) => void;
  removeRelationship: (id: string) => void;
  setFilter: (tableId: string, column: string, values: any[]) => void;
  addCalculatedColumn: (tableId: string, name: string, formula: string) => void;
}

export const useDataStore = create<DataState>((set) => ({
  tables: [],
  relationships: [],
  filters: {},
  addTable: (table) => set((state) => ({ tables: [...state.tables, table] })),
  removeTable: (id) => set((state) => ({ tables: state.tables.filter((t) => t.id !== id) })),
  updateTable: (id, updates) => set((state) => ({
    tables: state.tables.map((t) => t.id === id ? { ...t, ...updates } : t)
  })),
  addRelationship: (rel) => set((state) => ({ relationships: [...state.relationships, rel] })),
  removeRelationship: (id) => set((state) => ({ relationships: state.relationships.filter((r) => r.id !== id) })),
  setFilter: (tableId, column, values) => set((state) => ({
    filters: { ...state.filters, [tableId]: { column, values } }
  })),
  addCalculatedColumn: (tableId, name, formula) => set((state) => ({
    tables: state.tables.map(t => {
      if (t.id !== tableId) return t;
      const newRows = t.rows.map(row => ({
        ...row,
        [name]: formula === 'sum' ? Object.values(row).reduce((a: any, b: any) => (typeof b === 'number' ? a + b : a), 0) : 0
      }));
      return { 
        ...t, 
        columns: [...t.columns, { name, type: 'number' as const }],
        rows: newRows 
      };
    })
  })),
}));
