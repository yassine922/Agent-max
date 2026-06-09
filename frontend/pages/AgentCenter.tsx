import React, { useState } from 'react';
import { useApp, AgentTask } from '../context/AppContext.tsx';
import { 
  Sparkles, Sliders, Play, CheckCircle2, AlertOctagon, 
  Plus, Terminal, RefreshCw, ChevronRight, FileText, Calendar, Check
} from 'lucide-react';

export const AgentCenter: React.FC = () => {
  const { agentTasks, createNewAgentTask, approveAndRunAgentTask, showToast, isLoading } = useApp();

  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('audit');

  const [selectedTask, setSelectedTask] = useState<AgentTask | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    const success = await createNewAgentTask({
      title,
      description,
      type
    });

    if (success) {
      setTitle('');
      setDescription('');
      setShowAddForm(false);
    }
  };

  const getTaskIcon = (tType: string) => {
    switch (tType) {
      case 'audit': return <Terminal className="w-4 h-4 text-purple-400" />;
      case 'optimization': return <Sliders className="w-4 h-4 text-emerald-400" />;
      case 'reporting': return <FileText className="w-4 h-4 text-yellow-400" />;
      default: return <Sparkles className="w-4 h-4 text-indigo-400" />;
    }
  };

  return (
    <div className="space-y-8 animate-fade-in text-xs sm:text-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <span>Autonomous Agent Command Center</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Program persistent AI agents to audit conversions, verify layout SEO parameters, or compile marketing briefs.
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold shadow-lg shadow-indigo-600/10 flex items-center gap-1.5 transition-all self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Queue New Agent</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Tasks library (Col-7/12) */}
        <div className="lg:col-span-7 space-y-6">
          
          {showAddForm && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 animate-fade-in text-xs">
              <div className="flex justify-between items-center pb-2 border-b border-slate-850">
                <h3 className="font-bold text-white uppercase tracking-wider">Queue Autonomous Instruction</h3>
                <button onClick={() => setShowAddForm(false)} className="text-slate-400 hover:text-white">Cancel</button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Agent Objective / Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Audit CTR of organic leather collection"
                    className="bg-slate-950 border border-slate-850 rounded-lg p-2.5 w-full text-white text-xs"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Analysis Style</label>
                    <select
                      value={type}
                      onChange={(e) => setType(e.target.value)}
                      className="bg-slate-950 border border-slate-850 rounded-lg p-2.5 w-full text-white focus:outline-hidden text-xs"
                    >
                      <option value="audit">Safety & CTR Audit</option>
                      <option value="optimization">Bidding Optimization</option>
                      <option value="generation">Creative Content Generation</option>
                      <option value="reporting">ROI Reporting Synthesis</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Execution Schedule</span>
                    <div className="p-2 bg-slate-950 rounded-lg text-slate-400 font-mono text-[10.5px] border border-slate-850 text-center">
                      On-Demand Synchronous
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Detailed Objective instructions</label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="e.g. Synthesize the budget allocation on Facebook to see if custom bid levels are yielding sub-optimal conversions. Provide 3 direct recommendations."
                    className="bg-slate-950 border border-slate-850 rounded-lg p-2.5 w-full text-white text-xs placeholder:text-slate-700"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg py-2 text-xs font-semibold"
                >
                  Confirm Instruction Queue
                </button>
              </form>
            </div>
          )}

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">Agents Execution Registry</h2>

            <div className="space-y-4 max-h-[500px] overflow-y-auto">
              {agentTasks.map((task) => (
                <div 
                  key={task.id}
                  onClick={() => setSelectedTask(task)}
                  className={`p-4 bg-slate-950 border border-slate-850/80 rounded-xl cursor-pointer hover:border-slate-700 transition-all ${
                    selectedTask?.id === task.id ? 'border-2 border-indigo-500 bg-indigo-500/5' : ''
                  }`}
                >
                  <div className="flex justify-between items-start gap-4">
                    <div className="space-y-1.5 truncate">
                      <div className="flex items-center gap-2">
                        {getTaskIcon(task.type)}
                        <span className="font-bold text-white text-sm truncate">{task.title}</span>
                      </div>
                      <p className="text-xs text-slate-400 truncate max-w-sm sm:max-w-md">{task.description}</p>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className={`px-2 py-0.5 text-[9px] uppercase font-bold rounded-sm tracking-wider ${
                        task.status === 'completed' 
                          ? 'bg-emerald-500/10 text-emerald-400' 
                          : task.status === 'failed'
                          ? 'bg-red-500/10 text-red-400'
                          : 'bg-yellow-500/10 text-yellow-400'
                      }`}>
                        {task.status}
                      </span>
                    </div>
                  </div>

                  {task.status === 'pending_approval' && (
                    <div className="mt-3 pt-3 border-t border-slate-900 flex justify-end">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          approveAndRunAgentTask(task.id);
                        }}
                        disabled={isLoading}
                        className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg transition-all flex items-center gap-1 shadow-md shadow-indigo-600/15"
                      >
                        {isLoading ? <RefreshCw className="w-3 animate-spin" /> : <Play className="w-3 h-3 fill-white" />}
                        <span>Approve & Execute</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Side: Task analysis logs & report (Col-5/12) */}
        <div className="lg:col-span-5">
          {selectedTask ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 animate-fade-in text-xs">
              <div>
                <span className="text-[10px] items-center gap-1 py-0.5 uppercase tracking-wider font-mono text-slate-400  p-1 bg-slate-950 rounded">
                  TASK-ID: #{selectedTask.id.slice(0, 8)}
                </span>
                <h3 className="text-base font-bold text-white mt-3">{selectedTask.title}</h3>
                <span className="text-slate-400 block mt-1 leading-relaxed">{selectedTask.description}</span>
              </div>

              {selectedTask.status === 'completed' && selectedTask.resultReport ? (
                <div className="space-y-4 border-t border-slate-850 pt-4 animate-fade-in">
                  <div>
                    <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest block">AI Diagnostic Report</span>
                    <p className="text-slate-300 italic leading-relaxed text-[11.5px] mt-1 whitespace-pre-wrap">
                      "{selectedTask.resultReport}"
                    </p>
                  </div>

                  {selectedTask.actionItems && selectedTask.actionItems.length > 0 && (
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest block">Core Action Items</span>
                      <div className="space-y-2 text-[11px] text-slate-300">
                        {selectedTask.actionItems.map((item, idx) => (
                          <div key={idx} className="flex items-start gap-2 bg-slate-950 p-2.5 rounded-lg border border-slate-900">
                            <Check className="text-emerald-400 w-3.5 h-3.5 shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : selectedTask.status === 'pending_approval' ? (
                <div className="p-8 border border-dashed border-slate-800 rounded-xl text-center text-slate-400 space-y-2">
                  <Sliders className="w-5 h-5 text-yellow-400 mx-auto animate-pulse" />
                  <p>This instruction remains pending. Authorize permission below headers to launch computation and populate reports.</p>
                </div>
              ) : (
                <div className="p-8 border border-dashed border-slate-800 rounded-xl text-center text-slate-400 space-y-2">
                  <RefreshCw className="w-5 h-5 text-indigo-400 mx-auto animate-spin" />
                  <p>Agent is currently running diagnostic threads across analytics nodes. Please wait...</p>
                </div>
              )}

            </div>
          ) : (
            <div className="p-12 border border-dashed border-slate-800 rounded-2xl text-center text-slate-400 text-xs">
              Select an agent execution block from the list on the left to read detailed diagnosis logs and trace custom suggestions from Gemini models.
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
