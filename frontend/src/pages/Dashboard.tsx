import React, { useState, useEffect } from 'react';
import { Send, History, Clock, ArrowUpRight, Sparkles } from 'lucide-react';
import api from '../services/api';
import type { Project } from '../types/blueprint';

interface DashboardProps {
  onSelectProject: (projectId: number) => void;
  onGenerateSuccess: (projectId: number) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onSelectProject, onGenerateSuccess }) => {
  const [idea, setIdea] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [projects, setProjects] = useState<Project[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Analysis steps (honest description of what the single analyzer agent does during the call)
  const analysisSteps = [
    'Parsing project description...',
    'Extracting target users and system roles...',
    'Drafting functional and non-functional requirements...',
    'Decomposing project into features and constraints...',
    'Evaluating technology requirements & stack compatibility...',
    'Formatting structured Project Blueprint...',
  ];

  useEffect(() => {
    fetchHistory();
  }, []);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (loading) {
      // Rotate steps every 3.5 seconds to reflect analysis progress
      timer = setInterval(() => {
        setLoadingStep((prev) => (prev < analysisSteps.length - 1 ? prev + 1 : prev));
      }, 3500);
    } else {
      setLoadingStep(0);
    }
    return () => clearInterval(timer);
  }, [loading]);

  const fetchHistory = async () => {
    try {
      const data = await api.listProjects();
      setProjects(data);
    } catch (err) {
      console.error('Failed to load project history:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idea.trim() || idea.trim().length < 10) {
      setError('Please provide a description of at least 10 characters.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await api.analyzeProject(idea);
      onGenerateSuccess(response.project.id);
    } catch (err: any) {
      const message = err.response?.data?.detail || 'An error occurred during analysis. Please check your LLM configuration and keys.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Input Section */}
      <div className="lg:col-span-2 space-y-8">
        <div className="text-center lg:text-left space-y-4">
          <div className="inline-flex items-center gap-2 bg-devAccent/10 border border-devAccent/30 text-devAccent px-3 py-1.5 rounded-full text-xs font-mono">
            <Sparkles size={14} /> IDEA TO ENGINEERING PLAN
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
            ARQON
          </h1>
          <p className="text-lg text-slate-400 max-w-xl">
            From a rough idea to a plan your team can build. Arqon shapes requirements, architecture, APIs, data, and an ordered delivery roadmap.
          </p>
        </div>

        {error && (
          <div className="p-4 bg-red-950/40 border border-red-800/60 rounded-xl text-sm text-red-300">
            <strong>Error:</strong> {error}
          </div>
        )}

        {loading ? (
          <div className="bg-darkCard border border-darkBorder rounded-2xl p-8 space-y-6 animate-pulse">
            <div className="flex items-center gap-4">
              <div className="w-5 h-5 rounded-full border-2 border-devAccent border-t-transparent animate-spin"></div>
              <h3 className="text-lg font-medium text-slate-200 font-mono">Analyzing your project...</h3>
            </div>
            
            <div className="space-y-3 font-mono text-sm">
              {analysisSteps.map((step, idx) => {
                let statusColor = "text-slate-600";
                let statusIndicator = "○";
                if (idx < loadingStep) {
                  statusColor = "text-devGreen";
                  statusIndicator = "✓";
                } else if (idx === loadingStep) {
                  statusColor = "text-devAccent";
                  statusIndicator = "▶";
                }
                return (
                  <div key={idx} className={`flex items-start gap-3 transition-colors duration-300 ${statusColor}`}>
                    <span>{statusIndicator}</span>
                    <span>{step}</span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-darkCard border border-darkBorder rounded-2xl p-6 md:p-8 space-y-6">
            <div className="space-y-2">
              <label htmlFor="idea" className="block text-sm font-medium text-slate-300">
                Describe your project idea
              </label>
              <textarea
                id="idea"
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                placeholder="Example: Build an online food delivery platform where customers can discover restaurants, order food, track orders, and restaurants can manage menus and incoming orders. Restaurants operate in specific cities..."
                className="w-full min-h-[220px] bg-darkBg border border-darkBorder rounded-xl p-4 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-devAccent focus:ring-1 focus:ring-devAccent transition-all text-sm md:text-base leading-relaxed font-mono"
              />
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <span className="mr-1 text-[10px] font-mono uppercase tracking-wider text-slate-600">Try an idea</span>
                {[
                  'A booking platform for local sports courts with live availability and payments.',
                  'A study planner that turns course deadlines into a weekly schedule.',
                ].map((sample, index) => (
                  <button key={sample} type="button" onClick={() => setIdea(sample)} className="inline-flex items-center gap-1 rounded-full border border-darkBorder px-2.5 py-1.5 text-[10px] text-slate-400 transition hover:border-devAccent/50 hover:text-blue-300">
                    {index === 0 ? 'Court booking' : 'Study planner'} <ArrowUpRight size={11} />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500">{idea.trim().length} / 12,000 characters</span>
              <button
                type="submit"
                disabled={idea.trim().length < 10}
                className="inline-flex items-center gap-2 bg-devAccent hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-45 text-white font-medium px-6 py-2.5 rounded-xl transition-all shadow-lg shadow-devAccent/20 text-sm hover:scale-[1.02]"
              >
                Build my blueprint <Send size={16} />
              </button>
            </div>
          </form>
        )}
      </div>

      {/* History Sidebar */}
      <div className="bg-darkCard border border-darkBorder rounded-2xl p-6 space-y-6 h-fit">
        <div className="flex items-center gap-2 border-b border-darkBorder pb-4">
          <History className="text-devCyan" size={18} />
          <h2 className="text-lg font-semibold text-slate-200">Recent Projects</h2>
        </div>

        {projects.length === 0 ? (
          <div className="text-center py-8 text-slate-500 space-y-2 text-sm font-mono">
            <Clock size={28} className="mx-auto text-slate-600 animate-pulse" />
            <p>No blueprints yet. Your first project starts here.</p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
            {projects.map((proj) => (
              <button
                key={proj.id}
                onClick={() => onSelectProject(proj.id)}
                className="w-full text-left p-3.5 bg-darkBg/50 hover:bg-darkBg hover:border-devAccent/50 border border-darkBorder rounded-xl transition-all space-y-1.5 group"
              >
                <div className="font-semibold text-slate-200 group-hover:text-devAccent transition-colors line-clamp-1">
                  {proj.name}
                </div>
                <div className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {proj.description || 'No description available.'}
                </div>
                <div className="text-[10px] text-slate-500 font-mono pt-1">
                  {new Date(proj.created_at).toLocaleDateString()}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
export default Dashboard;
