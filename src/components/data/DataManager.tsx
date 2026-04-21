import React, { useCallback, useState } from 'react';
import { Upload, X, Check, Trash2, Filter, Calculator, Edit3, Eye, Database, Search } from 'lucide-react';
import { parseCSV, parseExcel, transformData } from '@/lib/data-utils';
import { useDataStore, Table as ITable } from '@/store/useDataStore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Table, TableBody, TableCell, TableHeader, TableRow, TableHead } from '@/components/ui/table';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

export default function DataManager() {
  const { tables, addTable, removeTable, updateTable } = useDataStore();
  const [inspectingTableId, setInspectingTableId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const inspectedTable = tables.find(t => t.id === inspectingTableId);

  const handleFileUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const promise = async () => {
      if (file.name.endsWith('.csv')) {
        const data = await parseCSV(file);
        addTable({
          id: crypto.randomUUID(),
          name: file.name.replace('.csv', ''),
          columns: Object.keys(data[0] || {}).map(name => ({ name, type: 'string' })),
          rows: data
        });
      } else if (file.name.endsWith('.xlsx')) {
        const sheets = await parseExcel(file);
        Object.entries(sheets).forEach(([name, rows]) => {
          addTable({
            id: crypto.randomUUID(),
            name: name,
            columns: Object.keys(rows[0] || {}).map(colName => ({ name: colName, type: 'string' })),
            rows: rows
          });
        });
      }
    };

    toast.promise(promise(), {
      loading: `Importing ${file.name}...`,
      success: `Successfully imported ${file.name}`,
      error: (err) => `Failed to import: ${err.message}`
    });
  }, [addTable]);

  const handleTransform = (tableId: string, operation: any, options?: any) => {
    const table = tables.find(t => t.id === tableId);
    if (!table) return;

    try {
      const transformedRows = transformData(table.rows, operation, options);
      updateTable(tableId, { rows: Array.isArray(transformedRows) ? transformedRows : table.rows });
      toast.success(`Applied ${operation} to ${table.name}`);
    } catch (error) {
      toast.error(`Transformation failed: ${operation}`);
    }
  };

  const handleRemoveTable = (id: string, name: string) => {
    removeTable(id);
    toast.info(`Table "${name}" removed from workspace`);
  };

  return (
    <div className="p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black tracking-tight">Data Workspace</h2>
          <p className="text-zinc-500 font-medium">Ingest and transform your raw data assets.</p>
        </div>
        <div className="relative">
          <input 
            type="file" 
            accept=".csv,.xlsx" 
            onChange={handleFileUpload} 
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
          />
          <Button className="bg-royal-blue text-white gap-2 rounded-xl">
            <Upload className="w-4 h-4" /> Import Data
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tables.map((table) => (
          <Card key={table.id} className="border-zinc-200 dark:border-zinc-800 shadow-sm hover:shadow-md transition-shadow group">
            <CardHeader className="pb-3 border-b border-zinc-100 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-900/50">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-bold truncate max-w-[180px]">{table.name}</CardTitle>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-500 hover:text-royal-blue" onClick={() => setInspectingTableId(table.id)}>
                    <Eye className="w-4 h-4" />
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-500">
                        <Edit3 className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48 rounded-xl font-medium">
                      <DropdownMenuItem onClick={() => handleTransform(table.id, 'remove-nulls')}>
                        <X className="w-4 h-4 mr-2" /> Remove Nulls
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleTransform(table.id, 'remove-duplicates')}>
                        <Check className="w-4 h-4 mr-2" /> Remove Duplicates
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleTransform(table.id, 'trim-whitespace')}>
                        <Edit3 className="w-4 h-4 mr-2" /> Trim Whitespace
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Calculator className="w-4 h-4 mr-2" /> Sum Column
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive" onClick={() => handleRemoveTable(table.id, table.name)}>
                        <Trash2 className="w-4 h-4 mr-2" /> Delete Table
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
              <CardDescription className="font-mono text-[10px] uppercase">
                {table.rows.length} rows • {table.columns.length} columns
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-48">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-zinc-50/50 dark:bg-zinc-900/50 border-b border-zinc-100 dark:border-zinc-800">
                      {table.columns.slice(0, 3).map(col => (
                        <TableHead key={col.name} className="text-[10px] h-8 font-bold uppercase tracking-wider text-zinc-400">
                          {col.name}
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {table.rows.slice(0, 5).map((row, i) => (
                      <TableRow key={i} className="border-b border-zinc-100 dark:border-zinc-900">
                        {table.columns.slice(0, 3).map(col => (
                          <TableCell key={col.name} className="py-2 text-[11px] font-medium text-zinc-600 truncate max-w-[100px]">
                            {String(row[col.name])}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {table.rows.length > 5 && (
                  <div className="p-2 text-center text-[10px] font-bold text-zinc-400 italic">
                    +{table.rows.length - 5} more rows...
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        ))}

        {tables.length === 0 && (
          <div className="col-span-full h-96 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl flex flex-col items-center justify-center space-y-4 bg-zinc-50/50 dark:bg-zinc-900/10">
            <div className="w-16 h-16 rounded-full bg-royal-blue/10 flex items-center justify-center">
              <Database className="w-8 h-8 text-royal-blue" />
            </div>
            <div className="text-center">
              <h3 className="text-lg font-bold">No data assets found</h3>
              <p className="text-sm text-zinc-500 max-w-xs font-medium">Upload CSV or Excel files to begin building your BI dashboard.</p>
            </div>
          </div>
        )}
      </div>

      <Dialog open={!!inspectingTableId} onOpenChange={() => setInspectingTableId(null)}>
         <DialogContent className="max-w-[90vw] w-[1200px] h-[80vh] flex flex-col p-0 overflow-hidden bg-white dark:bg-zinc-950 rounded-3xl">
            <DialogHeader className="p-8 border-b border-zinc-100 dark:border-zinc-900 bg-zinc-50/30 flex-row items-center justify-between space-y-0">
               <div>
                  <DialogTitle className="text-2xl font-black">{inspectedTable?.name}</DialogTitle>
                  <p className="text-sm font-medium text-zinc-500">{inspectedTable?.rows.length} total rows</p>
               </div>
               <div className="relative w-72">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                  <Input 
                    placeholder="Search in table..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 h-10 rounded-xl border-zinc-200 dark:border-zinc-800 bg-white"
                  />
               </div>
            </DialogHeader>
            <div className="flex-1 overflow-auto p-4 bg-zinc-50/50 dark:bg-zinc-900/20">
               <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white overflow-hidden shadow-sm">
                  <Table>
                    <TableHeader className="bg-zinc-50 dark:bg-zinc-900/50">
                      <TableRow>
                        {inspectedTable?.columns.map((col) => (
                          <TableHead key={col.name} className="font-bold text-[11px] uppercase tracking-wider h-12 text-zinc-500">
                             {col.name}
                          </TableHead>
                        ))}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {inspectedTable?.rows
                        .filter(row => 
                          Object.values(row).some(v => 
                            String(v).toLowerCase().includes(searchTerm.toLowerCase())
                          )
                        )
                        .slice(0, 100)
                        .map((row, i) => (
                        <TableRow key={i} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50">
                          {inspectedTable?.columns.map((col) => (
                            <TableCell key={col.name} className="py-3 text-xs font-medium text-zinc-600">
                               {String(row[col.name])}
                            </TableCell>
                          ))}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  {inspectedTable && inspectedTable.rows.length > 100 && (
                    <div className="p-4 text-center text-xs font-bold text-zinc-400 bg-zinc-50/50 italic">
                       Showing first 100 rows. Use export for full analysis.
                    </div>
                  )}
               </div>
            </div>
         </DialogContent>
      </Dialog>
    </div>
  );
}
