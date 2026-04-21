import React, { useState } from 'react';
import { 
  Settings, 
  Trash2, 
  ChevronRight, 
  Database,
  BarChart as BarChartIcon,
  TrendingUp,
  PieChart as PieChartIcon,
  Type,
  ListFilter,
  Move
} from 'lucide-react';
// @ts-ignore
import { Responsive, WidthProvider } from 'react-grid-layout/legacy';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import { Widget, useCanvasStore } from '@/store/useCanvasStore';
import { useDataStore } from '@/store/useDataStore';
import { ChartView, KPIView } from '@/components/viz/Visualizations';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle,
  SheetDescription
} from '@/components/ui/sheet';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';

const ResponsiveGridLayout = WidthProvider(Responsive);

export default function DashboardCanvas() {
  const { widgets, updateLayout, addWidget, removeWidget, updateWidget, globalFilters, setGlobalFilter, clearGlobalFilters } = useCanvasStore();
  const { tables } = useDataStore();
  const [selectedWidgetId, setSelectedWidgetId] = useState<string | null>(null);

  const selectedWidget = widgets.find(w => w.id === selectedWidgetId);
  
  // Data blending and global filtering logic
  const getWidgetData = (widget: Widget) => {
    const tableIds = widget.config.tableIds || (widget.config.tableId ? [widget.config.tableId] : []);
    if (tableIds.length === 0) return [];
    
    let relevantTables = tables.filter(t => tableIds.includes(t.id));
    if (relevantTables.length === 0) return [];

    // Apply global filters
    const filterData = (rows: any[]) => {
       return rows.filter(row => {
          return Object.entries(globalFilters).every(([col, selectedValues]) => {
             if (!selectedValues || selectedValues.length === 0) return true;
             if (row[col] === undefined) return true; // Column might not exist in this table
             return selectedValues.includes(row[col]);
          });
       });
    };

    if (relevantTables.length === 1) return filterData(relevantTables[0].rows);

    // Advanced: Data Blending (Join by shared column name)
    const xAxis = widget.config.fields?.[0];
    if (!xAxis) return filterData(relevantTables[0].rows);

    const blended: any[] = [];
    relevantTables.forEach((table) => {
       table.rows.forEach(row => {
          const key = row[xAxis];
          if (key === undefined) return;
          
          let existing = blended.find(b => b[xAxis] === key);
          if (!existing) {
             existing = { [xAxis]: key };
             blended.push(existing);
          }
          
          Object.keys(row).forEach(k => {
             if (k !== xAxis) {
                existing[k] = row[k];
             }
          });
       });
    });
    
    return filterData(blended);
  };

  const selectedTable = tables.find(t => t.id === selectedWidget?.config.tableId);
  // For multi-select, we group columns from all tables
  const availableColumns = React.useMemo(() => {
    const tableIds = selectedWidget?.config.tableIds || (selectedWidget?.config.tableId ? [selectedWidget?.config.tableId] : []);
    const relevantTables = tables.filter(t => tableIds.includes(t.id));
    const cols = new Set<string>();
    relevantTables.forEach(t => t.columns.forEach(c => cols.add(c.name)));
    return Array.from(cols);
  }, [selectedWidget, tables]);

  const onLayoutChange = (layout: any, layouts: any) => {
    updateLayout(layout);
  };

  const handleAddWidget = (type: any) => {
    const id = crypto.randomUUID();
    const newWidget: Widget = {
      id,
      type,
      title: `New ${type.toUpperCase()}`,
      layout: { x: 0, y: 0, w: type === 'kpi' ? 2 : 4, h: type === 'kpi' ? 2 : 6 },
      config: {
        backgroundColor: '#ffffff',
        textColor: '#000000',
        fontSize: 14,
        fields: [],
        values: []
      }
    };
    addWidget(newWidget);
    setSelectedWidgetId(id);
    toast.success(`${type.toUpperCase()} widget added to canvas`);
  };

  const handleRemoveWidget = (id: string) => {
    removeWidget(id);
    toast.info('Widget removed from canvas');
  };

  return (
    <div className="flex h-full w-full bg-zinc-50/50 dark:bg-transparent">
      {/* Sidebar Library */}
      <div className="w-20 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-y-auto flex flex-col items-center py-6 gap-6 shrink-0">
        <div className="text-[10px] uppercase font-bold tracking-widest text-zinc-400 rotate-180 [writing-mode:vertical-lr]">Visual Library</div>
        <div className="flex flex-col gap-4">
           {[
             { type: 'bar', icon: BarChartIcon },
             { type: 'line', icon: TrendingUp },
             { type: 'pie', icon: PieChartIcon },
             { type: 'kpi', icon: Database },
             { type: 'slicer', icon: ListFilter },
             { type: 'text', icon: Type },
           ].map((item) => (
             <Button
               key={item.type}
               onClick={() => handleAddWidget(item.type as any)}
               variant="ghost"
               size="icon"
               className="h-12 w-12 rounded-xl group transition-all hover:bg-royal-blue/10"
             >
               <item.icon className="w-5 h-5 group-hover:text-royal-blue transition-colors" />
             </Button>
           ))}
        </div>
      </div>

      {/* Grid Canvas */}
      <div className="flex-1 relative overflow-auto p-4 lg:p-8">
        <ResponsiveGridLayout
          className="layout"
          layouts={{ lg: widgets.map(w => ({ i: w.id, ...w.layout })) }}
          breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
          cols={{ lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 }}
          rowHeight={30}
          draggableHandle=".drag-handle"
          onLayoutChange={onLayoutChange}
          margin={[16, 16]}
        >
          {widgets.map((widget) => {
            const table = tables.find(t => t.id === widget.config.tableId);
            return (
              <div key={widget.id}>
                <Card className="w-full h-full border-zinc-200 dark:border-zinc-800 shadow-sm transition-all overflow-hidden relative group hover:shadow-xl hover:shadow-royal-blue/5">
                  <div className="drag-handle absolute top-0 left-0 w-full h-6 flex items-center justify-center cursor-move opacity-0 group-hover:opacity-100 transition-opacity z-10">
                    <div className="w-8 h-1 rounded-full bg-zinc-200 dark:bg-zinc-800" />
                  </div>
                  
                  <div className="absolute top-2 right-2 flex gap-1 z-20 opacity-0 group-hover:opacity-100 transition-all scale-90 active:scale-100">
                    <Button 
                      variant="secondary" 
                      size="icon" 
                      onClick={() => setSelectedWidgetId(widget.id)}
                      className="h-7 w-7 rounded-lg bg-white/80 dark:bg-zinc-800/80 backdrop-blur"
                    >
                      <Settings className="w-3.5 h-3.5" />
                    </Button>
                    <Button 
                      variant="destructive" 
                      size="icon" 
                      onClick={() => handleRemoveWidget(widget.id)}
                      className="h-7 w-7 rounded-lg"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>

                  <CardContent className="w-full h-full p-4 pt-6 overflow-auto">
                    {/* Render specific widget type */}
                    {['bar', 'line', 'area', 'pie', 'donut', 'scatter', 'histogram', 'map'].includes(widget.type) ? (
                      <div className="w-full h-full min-h-0">
                        <ChartView 
                          type={widget.type as any} 
                          data={getWidgetData(widget)} 
                          xAxis={widget.config.fields?.[0] || ''} 
                          yAxes={widget.config.values || []}
                        />
                      </div>
                    ) : widget.type === 'kpi' ? (
                      <KPIView 
                        title={widget.title}
                        value={getWidgetData(widget)[0]?.[widget.config.values?.[0] || ''] ?? '---'}
                      />
                    ) : widget.type === 'slicer' ? (
                        <div className="p-2 space-y-4 h-full flex flex-col">
                          <div className="flex items-center justify-between shrink-0">
                            <div className="text-[10px] font-bold uppercase text-zinc-400 tracking-widest">{widget.title}</div>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="h-5 px-1.5 text-[9px] font-bold hover:bg-zinc-100"
                              onClick={() => setGlobalFilter(widget.config.filterColumn || '', [])}
                            >
                              Clear
                            </Button>
                          </div>
                          <ScrollArea className="flex-1 min-h-0">
                            <div className="space-y-1 pb-4">
                               {Array.from(new Set(tables.find(t => t.id === (widget.config.tableIds?.[0] || widget.config.tableId))?.rows.map(r => r[widget.config.filterColumn || '']) || [])).slice(0, 100).map((val: any) => {
                                 const isSelected = globalFilters[widget.config.filterColumn || '']?.includes(val);
                                 return (
                                  <button 
                                    key={val} 
                                    onClick={() => {
                                       const current = globalFilters[widget.config.filterColumn || ''] || [];
                                       const next = current.includes(val) 
                                         ? current.filter(v => v !== val) 
                                         : [...current, val];
                                       setGlobalFilter(widget.config.filterColumn || '', next);
                                       toast.info(`Filter updated: ${val}`);
                                    }}
                                    className={cn(
                                       "w-full flex items-center gap-3 p-2 rounded-xl text-left transition-all group",
                                       isSelected 
                                         ? "bg-royal-blue text-white shadow-lg shadow-royal-blue/20" 
                                         : "hover:bg-zinc-100 dark:hover:bg-zinc-800"
                                    )}
                                  >
                                     <div className={cn(
                                       "w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-colors",
                                       isSelected ? "border-white bg-white/20" : "border-zinc-200 bg-white"
                                     )}>
                                        {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white animate-in zoom-in-50" />}
                                     </div>
                                     <span className={cn(
                                       "text-xs font-bold truncate",
                                       isSelected ? "text-white" : "text-zinc-600 dark:text-zinc-400"
                                     )}>{String(val)}</span>
                                  </button>
                                 );
                               })}
                            </div>
                          </ScrollArea>
                        </div>
                    ) : widget.type === 'text' ? (
                      <div className="w-full h-full p-2">
                        <textarea
                          value={widget.config.content || ''}
                          onChange={(e) => updateWidget(widget.id, { config: { ...widget.config, content: e.target.value } })}
                          className="w-full h-full bg-transparent border-none resize-none focus:ring-0 text-sm font-medium leading-relaxed placeholder:opacity-20 translate-y-[-4px]"
                          placeholder="Project notes, annotations, or custom analytical conclusions..."
                        />
                      </div>
                    ) : (
                      <div className="flex items-center justify-center h-full text-zinc-400 font-bold uppercase text-[10px] tracking-widest bg-zinc-50/50 rounded-lg">
                        {widget.type} widget
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            );
          })}
        </ResponsiveGridLayout>

        {widgets.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center space-y-6">
             <div className="w-24 h-24 rounded-full bg-royal-blue/5 flex items-center justify-center border border-royal-blue/10 animate-pulse">
                <Move className="w-10 h-10 text-royal-blue/40" />
             </div>
             <div>
                <h3 className="text-xl font-black">Canvas Emptiness</h3>
                <p className="text-zinc-500 max-w-sm mt-1">Select a visual from the left library to start populating your analytical workspace.</p>
             </div>
          </div>
        )}
      </div>

      <Sheet open={!!selectedWidgetId} onOpenChange={(open) => !open && setSelectedWidgetId(null)}>
        <SheetContent side="right" className="w-full sm:max-w-md border-l border-zinc-200 dark:border-zinc-800 p-0 overflow-hidden">
          <div className="h-full flex flex-col">
            <SheetHeader className="p-6 pb-4 border-b border-zinc-100 dark:border-zinc-900 shrink-0">
              <SheetTitle className="text-xl font-black">Visual Settings</SheetTitle>
              <SheetDescription className="text-xs font-medium">Configure the data source and visual properties.</SheetDescription>
            </SheetHeader>
            
            <ScrollArea className="flex-1 overflow-y-auto">
              {selectedWidget && (
                <div className="p-6 space-y-8">
                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Basic Info</Label>
                    <Input 
                      value={selectedWidget.title} 
                      onChange={(e) => updateWidget(selectedWidget.id, { title: e.target.value })}
                      placeholder="Title"
                      className="rounded-xl border-zinc-200 h-12 font-bold px-4 focus:ring-royal-blue"
                    />
                  </div>

                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Data Sources (Shift+Click for Multi)</Label>
                    <div className="grid grid-cols-1 gap-2">
                       {tables.map(t => (
                         <Button
                            key={t.id}
                            variant={(selectedWidget.config.tableIds || [selectedWidget.config.tableId]).includes(t.id) ? 'default' : 'outline'}
                            className="justify-start h-10 rounded-xl px-3 text-xs font-bold"
                            onClick={() => {
                               const current = selectedWidget.config.tableIds || (selectedWidget.config.tableId ? [selectedWidget.config.tableId] : []);
                               const next = current.includes(t.id) 
                                 ? current.filter(id => id !== t.id)
                                 : [...current, t.id];
                               updateWidget(selectedWidget.id, { 
                                  config: { 
                                    ...selectedWidget.config, 
                                    tableIds: next, 
                                    tableId: next[0],
                                    fields: [], 
                                    values: [] 
                                  } 
                               });
                            }}
                         >
                            <Database className="w-3.5 h-3.5 mr-2" />
                            {t.name}
                         </Button>
                       ))}
                    </div>
                  </div>

                  {(selectedWidget.config.tableIds?.length || selectedWidget.config.tableId) && (
                    <>
                      <div className="space-y-3">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Dimension (X-Axis)</Label>
                        <Select 
                          value={selectedWidget.config.fields?.[0]} 
                          onValueChange={(v) => updateWidget(selectedWidget.id, { config: { ...selectedWidget.config, fields: [v] } })}
                        >
                          <SelectTrigger className="rounded-xl border-zinc-200 h-12">
                            <SelectValue placeholder="Select Axis" />
                          </SelectTrigger>
                          <SelectContent>
                            {availableColumns.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-3">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Measures (Y-Axis)</Label>
                        <div className="grid grid-cols-2 gap-2">
                          {availableColumns.map(c => (
                            <Button 
                              key={c}
                              variant={selectedWidget.config.values?.includes(c) ? 'default' : 'outline'}
                              size="sm"
                              className={cn(
                                "rounded-xl text-[10px] font-bold h-10 border-zinc-200 justify-start px-3",
                                selectedWidget.config.values?.includes(c) ? "bg-royal-blue text-white border-transparent" : "text-zinc-600 hover:bg-zinc-50"
                              )}
                              onClick={() => {
                                const current = selectedWidget.config.values || [];
                                const next = current.includes(c) 
                                  ? current.filter(v => v !== c) 
                                  : [...current, c];
                                updateWidget(selectedWidget.id, { config: { ...selectedWidget.config, values: next } });
                              }}
                            >
                              <TrendingUp className="w-3 h-3 mr-2 shrink-0 opacity-50" />
                              <span className="truncate">{c}</span>
                            </Button>
                          ))}
                        </div>
                      </div>

                      {selectedWidget.type === 'slicer' && (
                        <div className="space-y-3">
                          <Label className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Filter Column</Label>
                          <Select 
                            value={selectedWidget.config.filterColumn} 
                            onValueChange={(v) => updateWidget(selectedWidget.id, { config: { ...selectedWidget.config, filterColumn: v } })}
                          >
                            <SelectTrigger className="rounded-xl border-zinc-200 h-12">
                              <SelectValue placeholder="Select Column" />
                            </SelectTrigger>
                            <SelectContent>
                              {selectedTable.columns.map(c => <SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>)}
                            </SelectContent>
                          </Select>
                        </div>
                      )}
                    </>
                  )}

                  <div className="pt-8 border-t border-zinc-100 dark:border-zinc-900 space-y-6">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Customization</Label>
                    <div className="flex items-center justify-between">
                       <span className="text-sm font-semibold capitalize">Show Legend</span>
                       <Button variant="ghost" size="sm" className="rounded-full bg-zinc-100 h-6 w-10 p-0">
                          <div className="w-4 h-4 bg-white rounded-full shadow-sm ml-auto mr-1" />
                       </Button>
                    </div>
                  </div>
                </div>
              )}
            </ScrollArea>
            
            <div className="p-6 border-t border-zinc-100 dark:border-zinc-900 bg-zinc-50/30 shrink-0">
               <Button 
                 onClick={() => {
                   setSelectedWidgetId(null);
                   toast.success('Widget settings applied');
                 }} 
                 className="w-full bg-royal-blue text-white rounded-xl h-11 font-bold shadow-xl shadow-royal-blue/20 transition-all hover:translate-y-[-1px] active:translate-y-[0]"
               >
                 Apply Settings
               </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
