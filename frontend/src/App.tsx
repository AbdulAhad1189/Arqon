import { useState } from 'react';
import Dashboard from './pages/Dashboard';
import ProjectPage from './pages/ProjectPage';

function App() {
  const [view, setView] = useState<'dashboard' | 'project'>('dashboard');
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);

  const handleSelectProject = (id: number) => {
    setSelectedProjectId(id);
    setView('project');
  };

  const handleBackToDashboard = () => {
    setView('dashboard');
    setSelectedProjectId(null);
  };

  return (
    <div className="min-h-screen bg-darkBg text-slate-100 flex flex-col">
      {/* Navigation Header */}
      <header className="border-b border-darkBorder bg-darkCard/60 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <button 
            onClick={handleBackToDashboard} 
            className="flex items-center gap-2.5 hover:opacity-90 transition-all text-left"
          >
            <div className="w-8 h-8 rounded-lg bg-devAccent flex items-center justify-center text-white font-black text-sm tracking-wider">
              AQ
            </div>
            <div>
              <span className="font-extrabold text-slate-100 block leading-none tracking-widest text-sm font-mono">ARQON</span>
              <span className="text-[9px] text-slate-500 font-mono block mt-0.5">AI SOFTWARE ARCHITECT</span>
            </div>
          </button>

          {view === 'project' && (
            <button
              onClick={handleBackToDashboard}
              className="inline-flex items-center gap-1.5 bg-darkBg border border-darkBorder hover:border-devAccent/50 px-4 py-2 rounded-xl text-xs font-mono font-medium text-slate-300 hover:text-slate-100 transition-all"
            >
              + New Project
            </button>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow">
        {view === 'dashboard' ? (
          <Dashboard 
            onSelectProject={handleSelectProject}
            onGenerateSuccess={handleSelectProject}
          />
        ) : (
          selectedProjectId !== null && (
            <ProjectPage 
              projectId={selectedProjectId}
              onBack={handleBackToDashboard}
            />
          )
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-darkBorder py-6 text-center text-[10px] text-slate-600 font-mono bg-darkCard/20 mt-12">
        <p>&copy; {new Date().getFullYear()} Arqon AI · From idea to delivery-ready plan.</p>
      </footer>
    </div>
  );
}

export default App;
