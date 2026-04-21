import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Database, 
  Share2, 
  Settings, 
  Layers, 
  FileJson, 
  ChevronRight,
  Menu,
  Moon,
  Sun,
  User,
  LogOut,
  LogIn,
  Save,
  Loader2,
  FolderOpen,
  Eye,
  Trash2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Sidebar, 
  SidebarContent, 
  SidebarHeader, 
  SidebarMenu, 
  SidebarMenuItem, 
  SidebarMenuButton,
  SidebarProvider
} from '@/components/ui/sidebar';
import DashboardCanvas from '@/components/canvas/DashboardCanvas';
import DataManager from '@/components/data/DataManager';
import RelationshipManager from '@/components/data/RelationshipManager';
import { useCanvasStore } from '@/store/useCanvasStore';
import { useDataStore } from '@/store/useDataStore';
import { Label } from '@/components/ui/label';
import { auth, signInWithGoogle, logout, db, handleFirestoreError } from '@/lib/firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { collection, doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';

import { Routes, Route, BrowserRouter } from 'react-router-dom';
import SharedView from './components/SharedView';
import { Toaster, toast } from 'sonner';

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-center" richColors />
      <Routes>
        <Route path="/share/:shareId" element={<SharedView />} />
        <Route path="*" element={<MainApp />} />
      </Routes>
    </BrowserRouter>
  );
}

function MainApp() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'data' | 'relationships'>('dashboard');
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isProjectDialogOpen, setIsProjectDialogOpen] = useState(false);
  
  const { theme, setTheme, isPresentationMode, widgets, accentColor, currentProjectId, isLoading, projects, loadProject, deleteProject, saveProject: saveToStore, setPresentationMode } = useCanvasStore();
  const { tables, relationships } = useDataStore();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  const toggleTheme = () => setTheme(theme === 'light' ? 'dark' : 'light');

  const saveProject = async () => {
    if (!user) return toast.error('Please sign in to save your project.');
    
    setIsSaving(true);
    try {
      const projectId = currentProjectId || crypto.randomUUID();
      const projectRef = doc(db, 'projects', projectId);
      
      const projectData = {
        name: 'Lumina Project',
        ownerId: user.uid,
        canvas: { widgets, theme, accentColor },
        data: { tables, relationships },
        updatedAt: serverTimestamp(),
      };

      if (!currentProjectId) {
        (projectData as any).createdAt = serverTimestamp();
      }

      await setDoc(projectRef, projectData, { merge: true });
      saveToStore('Lumina Project');
      useCanvasStore.setState({ currentProjectId: projectId } as any);
      toast.success('Project saved successfully!');
    } catch (error) {
      handleFirestoreError(error, 'write', 'projects');
      toast.error('Failed to save project');
    } finally {
      setIsSaving(false);
    }
  };

  const shareProject = async () => {
    if (!user || !currentProjectId) return toast.error('Please save your project first to share it.');
    
    try {
      const shareId = crypto.randomUUID();
      const shareRef = doc(db, 'shares', shareId);
      
      await setDoc(shareRef, {
        projectId: currentProjectId,
        createdAt: serverTimestamp(),
      });

      const url = `${window.location.origin}/share/${shareId}`;
      navigator.clipboard.writeText(url);
      toast.success('Read-only link copied to clipboard!');
    } catch (error) {
      handleFirestoreError(error, 'create', 'shares');
      toast.error('Failed to create share link');
    }
  };

  const downloadProject = () => {
    const project = {
      name: 'Lumina Project',
      timestamp: new Date().toISOString(),
      canvas: { widgets, theme, accentColor },
      data: { tables, relationships }
    };
    const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lumina-project-${Date.now()}.json`;
    a.click();
  };

  if (isPresentationMode) {
    return <DashboardCanvas />;
  }

  return (
    <SidebarProvider>
      <div className={cn("flex h-screen w-full transition-colors", theme === 'dark' ? "bg-zinc-950 text-white dark" : "bg-white text-black")}>
        <Sidebar className="border-r border-zinc-200 dark:border-zinc-800">
          <SidebarHeader className="p-6 border-b border-zinc-100 dark:border-zinc-900">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-royal-blue rounded-lg flex items-center justify-center text-white font-bold">
                L
              </div>
              <h1 className="text-xl font-extrabold tracking-tight">Lumina BI</h1>
            </div>
          </SidebarHeader>
          <SidebarContent className="p-4 flex flex-col h-full">
            <div className="flex-1">
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton 
                    isActive={activeTab === 'dashboard'} 
                    onClick={() => setActiveTab('dashboard')}
                    className={cn(activeTab === 'dashboard' && "bg-royal-blue/10 text-royal-blue")}
                  >
                    <LayoutDashboard className="w-5 h-5" />
                    <span className="font-semibold">Dashboard</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton 
                    isActive={activeTab === 'data'} 
                    onClick={() => setActiveTab('data')}
                    className={cn(activeTab === 'data' && "bg-royal-blue/10 text-royal-blue")}
                  >
                    <Database className="w-5 h-5" />
                    <span className="font-semibold">Data Engine</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton 
                    isActive={activeTab === 'relationships'} 
                    onClick={() => setActiveTab('relationships')}
                    className={cn(activeTab === 'relationships' && "bg-royal-blue/10 text-royal-blue")}
                  >
                    <Layers className="w-5 h-5" />
                    <span className="font-semibold">Relationships</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>

              <div className="mt-8 space-y-4 px-2">
                <Label className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold px-2">Quick Actions</Label>
                <Button onClick={shareProject} variant="ghost" className="w-full justify-start gap-2 h-9 text-xs font-medium">
                  <Share2 className="w-4 h-4" /> Share Dashboard
                </Button>
                <Button onClick={downloadProject} variant="ghost" className="w-full justify-start gap-2 h-9 text-xs font-medium">
                  <FileJson className="w-4 h-4" /> Download config
                </Button>
                <Button onClick={toggleTheme} variant="ghost" className="w-full justify-start gap-2 h-9 text-xs font-medium">
                  {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                  {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
                </Button>
                <Button onClick={() => setIsProjectDialogOpen(true)} variant="ghost" className="w-full justify-start gap-2 h-9 text-xs font-medium">
                  <FolderOpen className="w-4 h-4" /> My Projects
                </Button>
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-100 dark:border-zinc-900 px-2 pb-4">
              {user ? (
                <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-zinc-50 dark:bg-zinc-900">
                  <div className="flex items-center gap-2 truncate">
                    <div className="w-8 h-8 rounded-full bg-royal-blue/20 flex items-center justify-center text-royal-blue font-bold text-xs">
                      {user.displayName?.[0] || 'U'}
                    </div>
                    <div className="flex flex-col truncate">
                      <span className="text-xs font-bold truncate">{user.displayName}</span>
                      <span className="text-[10px] text-zinc-500 truncate">{user.email}</span>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" onClick={async () => {
                    await logout();
                    toast.info('Logged out successfully');
                  }} className="h-8 w-8 text-zinc-400 hover:text-destructive">
                    <LogOut className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <Button onClick={signInWithGoogle} className="w-full bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 rounded-xl gap-2 font-bold h-10">
                  <LogIn className="w-4 h-4" /> Sign In
                </Button>
              )}
            </div>
          </SidebarContent>
        </Sidebar>

        <main className="flex-1 overflow-hidden flex flex-col bg-zinc-50 dark:bg-zinc-950/50">
          <header className="h-16 border-b border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-md flex items-center justify-between px-8">
            <h2 className="text-sm font-semibold text-zinc-500 uppercase tracking-widest">
              {activeTab}
            </h2>
            <div className="flex items-center gap-4">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={saveProject}
                disabled={isSaving || !user}
                className="rounded-full px-4 text-xs font-bold border-zinc-200 bg-white dark:bg-zinc-900 gap-2"
              >
                {isSaving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3 h-3" />}
                {isSaving ? 'Saving...' : 'Save Project'}
              </Button>
              <Button 
                onClick={() => {
                  useCanvasStore.setState({ widgets: [], currentProjectId: null } as any);
                  useDataStore.setState({ tables: [], relationships: [] });
                  toast.success('Workspace reset. Started new project.');
                }}
                className="bg-royal-blue hover:bg-royal-blue/90 text-white rounded-full px-6 text-xs font-bold shadow-lg shadow-royal-blue/20 transition-all active:scale-95"
              >
                New Project
              </Button>
            </div>
          </header>

          <div className="flex-1 overflow-auto">
            {activeTab === 'dashboard' && <DashboardCanvas />}
            {activeTab === 'data' && <DataManager />}
            {activeTab === 'relationships' && <RelationshipManager />}
          </div>
        </main>
      </div>

      <Dialog open={isProjectDialogOpen} onOpenChange={setIsProjectDialogOpen}>
        <DialogContent className="max-w-2xl bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 rounded-3xl p-0 overflow-hidden">
          <div className="flex flex-col h-[600px]">
            <DialogHeader className="p-8 border-b border-zinc-100 dark:border-zinc-900 bg-zinc-50/30">
               <DialogTitle className="text-2xl font-black">Project Repository</DialogTitle>
               <DialogDescription className="text-sm font-medium">Access your saved analytical workspaces and visualizations.</DialogDescription>
            </DialogHeader>
            <ScrollArea className="flex-1 p-6">
               <div className="grid grid-cols-1 gap-4">
                  {projects.map(project => (
                    <div key={project.id} className="group p-5 rounded-2xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:shadow-xl hover:shadow-royal-blue/5 transition-all flex flex-col gap-4">
                       <div className="flex items-center justify-between">
                          <div>
                             <h4 className="font-bold text-lg">{project.name}</h4>
                             <p className="text-[10px] uppercase font-black tracking-widest text-zinc-400">Created: {new Date(project.createdAt).toLocaleDateString()}</p>
                          </div>
                          <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                             <Button 
                               size="sm" 
                               variant="outline" 
                               className="h-8 rounded-lg text-[10px] font-black uppercase tracking-widest gap-2 bg-royal-blue/5 border-royal-blue/20 text-royal-blue"
                               onClick={() => {
                                 loadProject(project.id);
                                 setPresentationMode(true);
                                 setIsProjectDialogOpen(false);
                               }}
                             >
                                <Eye className="w-3 h-3" /> View Canvas
                             </Button>
                             <Button 
                               size="sm" 
                               className="h-8 rounded-lg text-[10px] font-black uppercase tracking-widest gap-2 bg-royal-blue text-white shadow-lg shadow-royal-blue/20"
                               onClick={() => {
                                 loadProject(project.id);
                                 toast.success(`Loaded "${project.name}" workspace`);
                                 setIsProjectDialogOpen(false);
                               }}
                             >
                                <FolderOpen className="w-3 h-3" /> Open Workspace
                             </Button>
                             <Button 
                               size="icon" 
                               variant="destructive" 
                               className="h-8 w-8 rounded-lg"
                               onClick={() => deleteProject(project.id)}
                             >
                                <Trash2 className="w-3.5 h-3.5" />
                             </Button>
                          </div>
                       </div>
                       <div className="flex gap-2">
                          {Array.from(new Set(project.widgets.map(w => w.type))).map(type => (
                            <div key={type} className="px-2 py-1 rounded bg-zinc-100 dark:bg-zinc-800 text-[9px] font-black uppercase tracking-widest text-zinc-500">
                               {type}
                            </div>
                          ))}
                       </div>
                    </div>
                  ))}
                  {projects.length === 0 && (
                    <div className="h-64 flex flex-col items-center justify-center text-center space-y-3 opacity-40">
                       <FolderOpen className="w-12 h-12" />
                       <div className="font-bold">No saved projects found</div>
                    </div>
                  )}
               </div>
            </ScrollArea>
          </div>
        </DialogContent>
      </Dialog>
    </SidebarProvider>
  );
}
