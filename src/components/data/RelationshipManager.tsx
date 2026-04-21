import React, { useState } from 'react';
import { Layers, Plus, Link as LinkIcon, Trash2, ArrowRight } from 'lucide-react';
import { useDataStore, Relationship } from '@/store/useDataStore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

import { toast } from 'sonner';

export default function RelationshipManager() {
  const { tables, relationships, addRelationship, removeRelationship } = useDataStore();
  const [sourceTable, setSourceTable] = useState<string>('');
  const [sourceColumn, setSourceColumn] = useState<string>('');
  const [targetTable, setTargetTable] = useState<string>('');
  const [targetColumn, setTargetColumn] = useState<string>('');
  const [cardinality, setCardinality] = useState<'1:1' | '1:N' | 'N:1'>('1:N');

  const handleAdd = () => {
    if (!sourceTable || !sourceColumn || !targetTable || !targetColumn) return;
    
    const src = tables.find(t => t.id === sourceTable);
    const tgt = tables.find(t => t.id === targetTable);

    addRelationship({
      id: crypto.randomUUID(),
      sourceTableId: sourceTable,
      sourceColumn,
      targetTableId: targetTable,
      targetColumn,
      cardinality
    });
    
    toast.success(`Connected ${src?.name} and ${tgt?.name}`);
    
    // Reset
    setSourceColumn('');
    setTargetColumn('');
  };

  const handleRemove = (relId: string) => {
    removeRelationship(relId);
    toast.info('Relationship removed');
  };

  const currentSourceColumns = tables.find(t => t.id === sourceTable)?.columns || [];
  const currentTargetColumns = tables.find(t => t.id === targetTable)?.columns || [];

  return (
    <div className="p-8 space-y-10 max-w-6xl mx-auto">
      <div>
        <h2 className="text-3xl font-black tracking-tight">Data Relationships</h2>
        <p className="text-zinc-500 font-medium">Link your tables to enable cross-dimensional analytics.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        <Card className="md:col-span-1 border-zinc-200 dark:border-zinc-800 shadow-xl shadow-royal-blue/5">
          <CardHeader>
            <CardTitle className="text-lg font-bold">New Connection</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2 text-xs font-bold uppercase tracking-wider text-zinc-400">Source Table</div>
            <Select value={sourceTable} onValueChange={setSourceTable}>
              <SelectTrigger className="rounded-xl border-zinc-200">
                <SelectValue placeholder="Select table" />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                {tables.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
              </SelectContent>
            </Select>

            <Select value={sourceColumn} onValueChange={setSourceColumn} disabled={!sourceTable}>
              <SelectTrigger className="rounded-xl border-zinc-200">
                <SelectValue placeholder="Select column" />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                {currentSourceColumns.map(c => <SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>

            <div className="flex justify-center py-2 h-0">
              <div className="w-px h-8 bg-zinc-200 absolute z-0" />
              <div className="p-2 bg-royal-blue text-white rounded-full relative z-10 shadow-lg shadow-royal-blue/20">
                <LinkIcon className="w-3 h-3" />
              </div>
            </div>

            <div className="space-y-4 pt-6">
              <div className="space-y-2 text-xs font-bold uppercase tracking-wider text-zinc-400">Target Table</div>
              <Select value={targetTable} onValueChange={setTargetTable}>
                <SelectTrigger className="rounded-xl border-zinc-200">
                  <SelectValue placeholder="Select table" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  {tables.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}
                </SelectContent>
              </Select>

              <Select value={targetColumn} onValueChange={setTargetColumn} disabled={!targetTable}>
                <SelectTrigger className="rounded-xl border-zinc-200">
                  <SelectValue placeholder="Select column" />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  {currentTargetColumns.map(c => <SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2 pt-4">
              <div className="space-y-2 text-xs font-bold uppercase tracking-wider text-zinc-400">Cardinality</div>
              <Select value={cardinality} onValueChange={(v: any) => setCardinality(v)}>
                <SelectTrigger className="rounded-xl border-zinc-200">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="1:1">One-to-One (1:1)</SelectItem>
                  <SelectItem value="1:N">One-to-Many (1:N)</SelectItem>
                  <SelectItem value="N:1">Many-to-One (N:1)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button 
              onClick={handleAdd} 
              disabled={!sourceTable || !sourceColumn || !targetTable || !targetColumn}
              className="w-full bg-royal-blue hover:bg-royal-blue/90 text-white rounded-xl h-11 font-bold"
            >
              <Plus className="w-4 h-4 mr-2" /> Connect Tables
            </Button>
          </CardContent>
        </Card>

        <div className="md:col-span-2 space-y-4">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-400">Active Relationships</h3>
            <Badge variant="secondary" className="rounded-full px-3">{relationships.length}</Badge>
          </div>
          
          <div className="grid grid-cols-1 gap-4">
            {relationships.map((rel) => {
              const src = tables.find(t => t.id === rel.sourceTableId);
              const tgt = tables.find(t => t.id === rel.targetTableId);
              return (
                <Card key={rel.id} className="border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm overflow-hidden group">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-6">
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="text-lg font-black truncate">{src?.name}</div>
                          <div className="font-mono text-[10px] text-zinc-400 px-2 py-0.5 bg-zinc-100 dark:bg-zinc-800 rounded inline-block truncate max-w-full">
                            Column: {rel.sourceColumn}
                          </div>
                        </div>
                        
                        <div className="flex flex-col items-center gap-1 shrink-0">
                           <Badge variant="outline" className="text-[9px] font-bold border-royal-blue/30 text-royal-blue bg-royal-blue/5">
                             {rel.cardinality}
                           </Badge>
                           <ArrowRight className="w-5 h-5 text-zinc-300 group-hover:translate-x-1 transition-transform" />
                        </div>
 
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="text-lg font-black truncate">{tgt?.name}</div>
                          <div className="font-mono text-[10px] text-zinc-400 px-2 py-0.5 bg-zinc-100 dark:bg-zinc-800 rounded inline-block truncate max-w-full">
                            Column: {rel.targetColumn}
                          </div>
                        </div>
                      </div>

                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => handleRemove(rel.id)}
                        className="text-zinc-300 hover:text-destructive transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}

            {relationships.length === 0 && (
              <div className="h-64 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl flex flex-col items-center justify-center space-y-3 opacity-60">
                <Layers className="w-10 h-10 text-zinc-300" />
                <p className="text-sm font-medium text-zinc-500">No active data relationships.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
