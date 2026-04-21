import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import DashboardCanvas from '@/components/canvas/DashboardCanvas';
import { useCanvasStore } from '@/store/useCanvasStore';
import { useDataStore } from '@/store/useDataStore';
import { Loader2 } from 'lucide-react';

export default function SharedView() {
  const { shareId } = useParams();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSharedProject = async () => {
      if (!shareId) return;
      
      try {
        // 1. Get share doc
        const shareDoc = await getDoc(doc(db, 'shares', shareId));
        if (!shareDoc.exists()) {
          setError('Share link not found or expired.');
          return;
        }

        const { projectId } = shareDoc.data();
        
        // 2. Get project doc
        const projectDoc = await getDoc(doc(db, 'projects', projectId));
        if (!projectDoc.exists()) {
          setError('Original project not found.');
          return;
        }

        const projectData = projectDoc.data();
        
        // 3. Hydrate stores (read-only mode)
        useCanvasStore.setState({
          widgets: projectData.canvas.widgets,
          theme: projectData.canvas.theme,
          accentColor: projectData.canvas.accentColor,
          isPresentationMode: true, // Force presentation mode for shared view
        } as any);

        useDataStore.setState({
          tables: projectData.data.tables,
          relationships: projectData.data.relationships,
        });

      } catch (err) {
        console.error(err);
        setError('Failed to load shared dashboard.');
      } finally {
        setLoading(false);
      }
    };

    loadSharedProject();
  }, [shareId]);

  if (loading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center gap-4 bg-zinc-950 text-white">
        <Loader2 className="w-10 h-10 animate-spin text-royal-blue" />
        <p className="text-zinc-500 font-bold animate-pulse">Initializing Lumina Engine...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center gap-4 bg-zinc-950 text-white p-4">
        <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-2xl text-center">
          <h2 className="text-xl font-bold text-destructive mb-2">Error</h2>
          <p className="text-sm font-medium">{error}</p>
        </div>
      </div>
    );
  }

  return <DashboardCanvas />;
}
