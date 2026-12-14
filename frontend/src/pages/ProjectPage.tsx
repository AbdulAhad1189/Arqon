import { useEffect, useState } from 'react';
import { ArrowLeft, Boxes, Braces, Check, CircleHelp, Clipboard, Code2, Compass, Database, Download, FileText, Flag, Layers3, ListChecks, ShieldAlert, Sparkles, Users, type LucideIcon } from 'lucide-react';
import api from '../services/api';
import type { Project, ProjectBlueprint } from '../types/blueprint';

interface Props { projectId: number; onBack: () => void }
type TabId = 'overview' | 'architecture' | 'data' | 'apis' | 'plan' | 'requirements' | 'stack' | 'risks' | 'questions';

const tabs: { id: TabId; label: string; icon: LucideIcon }[] = [
  { id: 'overview', label: 'Overview', icon: Compass },
  { id: 'architecture', label: 'Architecture', icon: Layers3 },
  { id: 'data', label: 'Data model', icon: Database },
  { id: 'apis', label: 'API design', icon: Braces },
  { id: 'plan', label: 'Build plan', icon: ListChecks },
  { id: 'requirements', label: 'Requirements', icon: FileText },
  { id: 'stack', label: 'Technology', icon: Code2 },
  { id: 'risks', label: 'Risks', icon: ShieldAlert },
  { id: 'questions', label: 'Open questions', icon: CircleHelp },
];

const asMarkdown = (bp: ProjectBlueprint) => `# ${bp.project_name}\n\n${bp.description}\n\n## Goals\n${bp.goals.map((x) => `- ${x}`).join('\n')}\n\n## Architecture\n${bp.architecture_summary}\n\n${bp.architecture_components.map((x) => `### ${x.name}\n${x.responsibility} · ${x.technology}`).join('\n\n')}\n\n## Data model\n${bp.data_entities.map((x) => `### ${x.name}\n${x.description}\n${x.fields.map((f) => `- ${f.name} (${f.data_type}${f.required ? ', required' : ''}): ${f.description}`).join('\n')}`).join('\n\n')}\n\n## API endpoints\n${bp.api_endpoints.map((x) => `- **${x.method} ${x.path}** — ${x.summary}\n  - Auth: ${x.authentication}\n  - Response: ${x.response_description}`).join('\n')}\n\n## Implementation plan\n${bp.implementation_tasks.map((x) => `- [ ] **${x.id}: ${x.title}** (${x.estimate}, ${x.priority})\n  ${x.description}\n  Dependencies: ${x.dependencies.join(', ') || 'None'} · Milestone: ${x.milestone}`).join('\n')}\n\n## Milestones\n${bp.milestones.map((x) => `- **${x.name}:** ${x.outcome}`).join('\n')}\n`;

export default function ProjectPage({ projectId, onBack }: Props) {
  const [project, setProject] = useState<Project | null>(null);
  const [blueprint, setBlueprint] = useState<ProjectBlueprint | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true); setError(null);
    api.getProject(projectId).then((result) => {
      if (!cancelled) { setProject(result.project); setBlueprint(result.blueprint); }
    }).catch((err: unknown) => {
      if (!cancelled) {
        const response = (err as { response?: { data?: { detail?: string } } }).response;
        setError(response?.data?.detail || 'Could not load this project blueprint.');
      }
    }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [projectId]);

  const exportBlueprint = () => {
    if (!blueprint) return;
    const blob = new Blob([asMarkdown(blueprint)], { type: 'text/markdown;charset=utf-8' });
    const href = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = href; anchor.download = `${blueprint.project_name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-blueprint.md`;
    anchor.click(); URL.revokeObjectURL(href);
  };

  const copyPlan = async () => {
    if (!blueprint) return;
    await navigator.clipboard.writeText(asMarkdown(blueprint));
    setCopied(true); window.setTimeout(() => setCopied(false), 1800);
  };

  if (loading) return <div className="mx-auto max-w-7xl px-5 py-24 text-center"><div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-devAccent border-t-transparent" /><p className="mt-4 font-mono text-sm text-slate-400">Loading blueprint...</p></div>;
  if (error || !project || !blueprint) return <div className="mx-auto max-w-3xl px-5 py-20 text-center"><div className="rounded-2xl border border-red-900 bg-red-950/40 p-5 text-red-200">{error || 'Blueprint not found.'}</div><button onClick={onBack} className="mt-6 inline-flex items-center gap-2 text-sm text-devAccent"><ArrowLeft size={16} /> Back to projects</button></div>;

  const badge = (text: string, color = 'blue') => {
    const colors: Record<string, string> = { blue: 'border-blue-400/20 bg-blue-400/10 text-blue-300', green: 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300', amber: 'border-amber-400/20 bg-amber-400/10 text-amber-300', red: 'border-red-400/20 bg-red-400/10 text-red-300' };
    return <span className={`rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${colors[color] || colors.blue}`}>{text}</span>;
  };
  const heading = (eyebrow: string, title: string, copy?: string) => <div className="mb-6"><p className="font-mono text-[10px] font-bold uppercase tracking-[.2em] text-devCyan">{eyebrow}</p><h2 className="mt-2 text-2xl font-bold tracking-tight text-white">{title}</h2>{copy && <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">{copy}</p>}</div>;
  const empty = (text: string) => <div className="rounded-xl border border-dashed border-darkBorder p-8 text-center text-sm text-slate-500">{text}</div>;
  const card = 'rounded-2xl border border-darkBorder bg-darkBg/65 p-5';

  return <div className="mx-auto max-w-7xl px-5 py-8 md:px-8">
    <div className="mb-7 flex flex-col justify-between gap-5 border-b border-darkBorder pb-7 md:flex-row md:items-end">
      <div><button onClick={onBack} className="mb-4 inline-flex items-center gap-2 text-xs text-slate-400 transition hover:text-white"><ArrowLeft size={14} /> All projects</button>
        <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[.2em] text-devCyan"><Sparkles size={13} /> Software blueprint <span className="text-slate-600">/</span> #{project.id}</div>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-white md:text-4xl">{blueprint.project_name}</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400">{blueprint.description}</p>
      </div>
      <div className="flex shrink-0 gap-2"><button onClick={copyPlan} className="inline-flex items-center gap-2 rounded-xl border border-darkBorder px-3.5 py-2.5 text-xs text-slate-300 transition hover:border-slate-500 hover:text-white">{copied ? <Check size={15} /> : <Clipboard size={15} />}{copied ? 'Copied' : 'Copy plan'}</button><button onClick={exportBlueprint} className="inline-flex items-center gap-2 rounded-xl bg-devAccent px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-500"><Download size={15} /> Export .md</button></div>
    </div>

    <div className="grid items-start gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
      <nav className="flex gap-2 overflow-x-auto pb-2 lg:sticky lg:top-24 lg:flex-col lg:overflow-visible lg:rounded-2xl lg:border lg:border-darkBorder lg:bg-darkCard lg:p-2 lg:pb-2">
        <p className="hidden px-3 pb-2 pt-1 font-mono text-[9px] font-bold uppercase tracking-[.2em] text-slate-600 lg:block">Blueprint sections</p>
        {tabs.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => setActiveTab(id)} className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs transition ${activeTab === id ? 'bg-devAccent/15 text-blue-300 ring-1 ring-inset ring-blue-400/20' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}><Icon size={15} /><span>{label}</span></button>)}
        <div className="hidden border-t border-darkBorder px-3 pt-3 font-mono text-[10px] text-slate-600 lg:block">Saved {new Date(project.created_at).toLocaleDateString()}</div>
      </nav>

      <section className="min-h-[520px] rounded-2xl border border-darkBorder bg-darkCard p-5 md:p-8">
        {activeTab === 'overview' && <>{heading('Project brief', 'A clear starting point', 'The product goals and decisions that shape this build.')}
          <div className="grid gap-3 sm:grid-cols-3"><div className={card}><p className="text-[10px] uppercase tracking-widest text-slate-500">Core features</p><p className="mt-2 text-2xl font-semibold">{blueprint.features.length}</p></div><div className={card}><p className="text-[10px] uppercase tracking-widest text-slate-500">Build tasks</p><p className="mt-2 text-2xl font-semibold">{blueprint.implementation_tasks.length}</p></div><div className={card}><p className="text-[10px] uppercase tracking-widest text-slate-500">Milestones</p><p className="mt-2 text-2xl font-semibold">{blueprint.milestones.length}</p></div></div>
          <div className="mt-6 grid gap-6 md:grid-cols-2"><div><h3 className="mb-3 flex items-center gap-2 text-sm font-semibold"><Flag size={15} className="text-devAccent" /> Outcomes</h3><ul className="space-y-3">{blueprint.goals.map((x, i) => <li key={i} className="flex gap-3 text-sm leading-6 text-slate-300"><span className="mt-0.5 text-devAccent">0{i + 1}</span>{x}</li>)}</ul></div><div><h3 className="mb-3 flex items-center gap-2 text-sm font-semibold"><Users size={15} className="text-devCyan" /> People using it</h3><div className="space-y-2">{blueprint.users.map((u) => <div key={u.name} className={`${card} p-3`}><p className="text-sm font-medium text-white">{u.name}</p><p className="mt-1 text-xs leading-5 text-slate-400">{u.description}</p></div>)}</div></div></div>
          <div className="mt-7"><h3 className="mb-3 text-sm font-semibold">Key features</h3><div className="grid gap-3 md:grid-cols-2">{blueprint.features.map((f) => <div key={f.name} className={card}><div className="flex items-start justify-between gap-3"><h4 className="text-sm font-semibold">{f.name}</h4>{badge(f.priority, f.priority.toLowerCase() === 'high' ? 'amber' : 'blue')}</div><p className="mt-2 text-xs leading-5 text-slate-400">{f.description}</p></div>)}</div></div>
          </>}

        {activeTab === 'architecture' && <>{heading('System design', 'Architecture', blueprint.architecture_summary)}{blueprint.architecture_components.length ? <><div className="mb-5 grid gap-3 md:grid-cols-2">{blueprint.architecture_components.map((c) => <div key={c.name} className={card}><div className="flex items-center gap-2 text-devCyan"><Boxes size={16} /><h3 className="text-sm font-semibold text-white">{c.name}</h3></div><p className="mt-3 text-sm leading-6 text-slate-400">{c.responsibility}</p><div className="mt-4 border-t border-darkBorder pt-3 font-mono text-xs text-blue-300">{c.technology}</div></div>)}</div><div className={`${card} overflow-hidden`}><p className="mb-4 text-[10px] font-bold uppercase tracking-widest text-slate-500">Request flow</p><div className="flex flex-wrap items-center justify-center gap-2 text-xs">{blueprint.architecture_components.map((c, i) => <div key={c.name} className="flex items-center gap-2"><span className="rounded-lg border border-darkBorder bg-darkCard px-3 py-2 text-slate-200">{c.name}</span>{i < blueprint.architecture_components.length - 1 && <span className="text-devAccent">→</span>}</div>)}</div></div></> : empty('No architecture components were provided for this blueprint.')}</>}

        {activeTab === 'data' && <>{heading('Persistence design', 'Data model', 'Core entities and fields to guide the database schema.')}{blueprint.data_entities.length ? <div className="space-y-4">{blueprint.data_entities.map((e) => <div key={e.name} className={`${card} overflow-hidden p-0`}><div className="border-b border-darkBorder px-5 py-4"><h3 className="font-semibold text-white">{e.name}</h3><p className="mt-1 text-xs text-slate-400">{e.description}</p></div><div className="divide-y divide-darkBorder">{e.fields.map((f) => <div key={f.name} className="grid grid-cols-[1fr_auto] gap-4 px-5 py-3 sm:grid-cols-[1fr_120px_1fr_auto] sm:items-center"><span className="font-mono text-xs text-blue-200">{f.name}</span><span className="font-mono text-[10px] text-devCyan">{f.data_type}</span><span className="hidden text-xs text-slate-400 sm:block">{f.description}</span>{f.required ? badge('required', 'green') : badge('optional')}</div>)}</div>{e.relationships.length > 0 && <div className="border-t border-darkBorder bg-white/[.02] px-5 py-3 text-xs text-slate-400"><span className="mr-2 text-slate-600">RELATIONSHIPS</span>{e.relationships.join(' · ')}</div>}</div>)}</div> : empty('No data entities were provided for this blueprint.')}</>}

        {activeTab === 'apis' && <>{heading('Service contract', 'API design', 'Suggested endpoints, access rules, and request/response shapes.')}{blueprint.api_endpoints.length ? <div className="space-y-3">{blueprint.api_endpoints.map((e) => <div key={`${e.method}-${e.path}`} className={card}><div className="flex flex-wrap items-center gap-2"><span className={`rounded-md px-2 py-1 font-mono text-[10px] font-bold ${e.method.toUpperCase() === 'GET' ? 'bg-emerald-400/10 text-emerald-300' : e.method.toUpperCase() === 'DELETE' ? 'bg-red-400/10 text-red-300' : 'bg-blue-400/10 text-blue-300'}`}>{e.method}</span><code className="text-xs text-white">{e.path}</code><span className="ml-auto">{badge(e.authentication, 'amber')}</span></div><p className="mt-3 text-sm font-medium text-slate-200">{e.summary}</p><p className="mt-1 text-xs leading-5 text-slate-400">{e.response_description}</p>{e.request_fields.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{e.request_fields.map((f) => <code key={f} className="rounded-md border border-darkBorder px-2 py-1 text-[10px] text-slate-400">{f}</code>)}</div>}</div>)}</div> : empty('No API endpoints were provided for this blueprint.')}</>}

        {activeTab === 'plan' && <>{heading('From plan to product', 'Implementation plan', 'Tasks are grouped by delivery milestone. Resolve dependencies before starting blocked work.')}
          <div className="mb-7 space-y-3">{blueprint.milestones.map((m, i) => <div key={m.name} className={`${card} relative pl-14`}><span className="absolute left-5 top-5 flex h-7 w-7 items-center justify-center rounded-full bg-devAccent/15 font-mono text-xs text-blue-300">{String(i + 1).padStart(2, '0')}</span><h3 className="text-sm font-semibold text-white">{m.name}</h3><p className="mt-1 text-xs leading-5 text-slate-400">{m.outcome}</p><div className="mt-3 flex flex-wrap gap-1.5">{m.tasks.map((id) => <code key={id} className="rounded-md border border-darkBorder px-2 py-1 text-[10px] text-slate-400">{id}</code>)}</div></div>)}</div>
          <div className="space-y-3">{blueprint.implementation_tasks.map((t) => <article key={t.id} className={card}><div className="flex flex-wrap items-center gap-2"><code className="text-[10px] text-devCyan">{t.id}</code>{badge(t.priority, t.priority.toLowerCase() === 'high' ? 'amber' : 'blue')}<span className="ml-auto font-mono text-[10px] text-slate-500">{t.estimate}</span></div><h3 className="mt-3 text-sm font-semibold text-white">{t.title}</h3><p className="mt-1 text-xs leading-5 text-slate-400">{t.description}</p><div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-darkBorder pt-3 text-[10px] text-slate-500"><span><span className="text-slate-600">MILESTONE</span> · {t.milestone}</span><span><span className="text-slate-600">DEPENDS ON</span> · {t.dependencies.join(', ') || 'Nothing'}</span></div></article>)}</div>{blueprint.implementation_tasks.length === 0 && empty('No implementation tasks were provided for this blueprint.')}</>}

        {activeTab === 'requirements' && <>{heading('Product scope', 'Requirements', 'Functional behavior and quality constraints that define completion.')}{[['Functional', blueprint.functional_requirements], ['Non-functional', blueprint.non_functional_requirements]].map(([name, rows]) => <div key={name as string} className="mb-7"><h3 className="mb-3 text-sm font-semibold text-white">{name as string}</h3><div className="space-y-2">{(rows as ProjectBlueprint['functional_requirements']).map((r) => <div key={r.id} className={card}><div className="flex flex-wrap items-center gap-2"><code className="text-[10px] text-devCyan">{r.id}</code><h4 className="text-sm font-medium text-white">{r.title}</h4><span className="ml-auto">{badge(r.priority, r.priority.toLowerCase() === 'high' ? 'amber' : 'blue')}</span></div><p className="mt-2 text-xs leading-5 text-slate-400">{r.description}</p></div>)}</div></div>)}</>}

        {activeTab === 'stack' && <>{heading('Tooling choices', 'Recommended technology', 'Suggested technologies based on the project requirements.')}{(Object.entries(blueprint.recommended_stack) as [string, string[]][]).map(([group, items]) => <div key={group} className={`${card} mb-3`}><h3 className="mb-3 text-[10px] font-bold uppercase tracking-widest text-slate-500">{group}</h3><div className="flex flex-wrap gap-2">{items.map((item: string) => <span key={item} className="rounded-lg border border-darkBorder bg-darkCard px-3 py-2 font-mono text-xs text-slate-200">{item}</span>)}</div></div>)}</>}

        {activeTab === 'risks' && <>{heading('Things to manage', 'Technical risks', 'Known risks to consider while planning and building.')}{blueprint.risks.length ? <div className="space-y-3">{blueprint.risks.map((r) => <div key={r.title} className={card}><div className="flex items-center justify-between gap-3"><h3 className="text-sm font-semibold text-white">{r.title}</h3>{badge(r.severity, r.severity.toLowerCase() === 'high' ? 'red' : 'amber')}</div><p className="mt-2 text-xs leading-5 text-slate-400">{r.description}</p></div>)}</div> : empty('No risks were identified.')}</>}

        {activeTab === 'questions' && <>{heading('Before implementation', 'Questions to resolve', 'Clarify these points with stakeholders before locking scope.')}{blueprint.open_questions.length ? <div className="space-y-3">{blueprint.open_questions.map((q, i) => <div key={i} className={`${card} flex gap-3`}><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-devCyan/10 font-mono text-xs text-devCyan">?</span><p className="text-sm leading-6 text-slate-300">{q}</p></div>)}</div> : empty('No open questions. The idea has enough detail to begin planning.')}</>}
      </section>
    </div>
  </div>;
}
