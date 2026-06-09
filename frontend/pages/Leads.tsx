import React, { useState } from 'react';
import { useApp, Lead } from '../context/AppContext.tsx';
import { 
  Users, Mail, Phone, Tag, Award, Edit3, MessageSquare, 
  Trash2, Plus, Sparkles, AlertCircle, RefreshCw, ChevronRight, Check
} from 'lucide-react';

export const Leads: React.FC = () => {
  const { leads, updateLeadStatus, updateLeadNotes, addNewLead, showToast, isLoading } = useApp();

  // Selected lead detailed inspection drawer state
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [pendingNotes, setPendingNotes] = useState('');

  // Add lead modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [source, setSource] = useState('IG Summer Campaign');
  const [notesStr, setNotesStr] = useState('');

  const handleSelectLead = (lead: Lead) => {
    setSelectedLead(lead);
    setPendingNotes(lead.notes || '');
  };

  const handleUpdateNotes = async () => {
    if (!selectedLead) return;
    await updateLeadNotes(selectedLead.id, pendingNotes);
    setSelectedLead(prev => prev ? { ...prev, notes: pendingNotes } : null);
  };

  const handleInsertLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;

    const score = Math.floor(Math.random() * 30) + 65; // random 65-95 high score
    const success = await addNewLead({
      name,
      email,
      phone,
      source,
      score,
      notes: notesStr,
      aiResponseSuggestion: `Hi ${name}! Thanks for checking out our page. We noticed your interest in ${source}. Let's setup a convenient demo to see how Zenith products optimize operations.`
    });

    if (success) {
      setName('');
      setEmail('');
      setPhone('');
      setSource('IG Summer Campaign');
      setNotesStr('');
      setShowAddModal(false);
    }
  };

  const scoreColor = (score: number) => {
    if (score >= 85) return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
    if (score >= 70) return 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20';
    return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
  };

  return (
    <div className="space-y-8 animate-fade-in text-xs sm:text-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-400" />
            <span>Interactive Leads Hub</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Analyze prospects collected from digital campaign forms and view custom AI-generated communication templates.
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(!showAddModal)}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold shadow-lg shadow-indigo-600/10 flex items-center gap-1.5 transition-all self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Add Manual Lead</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Leads tabular list (Col-8/12) */}
        <div className="lg:col-span-8 space-y-6">
          
          {showAddModal && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 animate-fade-in text-xs">
              <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                <h3 className="font-bold text-white uppercase tracking-wider">Manual Lead Entry</h3>
                <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">Cancel</button>
              </div>

              <form onSubmit={handleInsertLead} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Contact Name</label>
                  <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rachel Green"
                    className="bg-slate-950 border border-slate-850 rounded-lg p-2.5 w-full text-white text-xs focus:ring-1 focus:ring-indigo-500"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Email Address</label>
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="rachel@ralphlauren.com"
                    className="bg-slate-950 border border-slate-850 rounded-lg p-2.5 w-full text-white text-xs"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Phone Number</label>
                  <input 
                    type="text" 
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 754-1234"
                    className="bg-slate-950 border border-slate-850 rounded-lg p-2.5 w-full text-white text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Ad Source / Campaign</label>
                  <input 
                    type="text" 
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                    placeholder="Facebook Leather Bags Form"
                    className="bg-slate-950 border border-slate-850 rounded-lg p-2.5 w-full text-white text-xs"
                  />
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase font-mono">Prospect Notes</label>
                  <textarea 
                    rows={2}
                    value={notesStr}
                    onChange={(e) => setNotesStr(e.target.value)}
                    placeholder="Detail specific interest features..."
                    className="bg-slate-950 border border-slate-850 rounded-lg p-2.5 w-full text-white text-xs"
                  />
                </div>

                <button 
                  type="submit" 
                  className="sm:col-span-2 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg text-xs"
                >
                  Create Lead Profile
                </button>
              </form>
            </div>
          )}

          {/* Tabular Listing Pane */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="p-5 border-b border-slate-850">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">Active Contact Accounts</h2>
            </div>

            <div className="divide-y divide-slate-850 max-h-[500px] overflow-y-auto">
              {leads.length === 0 ? (
                <div className="p-12 text-center text-slate-400">
                  No leads recorded. Deploy campaigns to gather queries.
                </div>
              ) : (
                leads.map((lead) => (
                  <div 
                    key={lead.id}
                    onClick={() => handleSelectLead(lead)}
                    className={`p-4 flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-950/20 transition-all ${
                      selectedLead?.id === lead.id ? 'bg-indigo-500/5 border-l-2 border-indigo-500 pl-3' : ''
                    }`}
                  >
                    <div className="truncate space-y-1">
                      <span className="font-bold text-white block text-sm">{lead.name}</span>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-400 text-xs font-medium">
                        <span className="flex items-center gap-1">
                          <Mail className="w-3" />
                          {lead.email}
                        </span>
                        <span className="bg-slate-950 px-1.5 py-0.5 rounded-sm border border-slate-800 text-[10px]">
                          source: {lead.source}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {/* AI Score pill */}
                      <div className={`px-2 py-1 rounded-md border text-xs font-extrabold flex items-center gap-1 ${scoreColor(lead.score)}`}>
                        <Award className="w-3.5 h-3.5" />
                        <span>{lead.score}</span>
                      </div>

                      {/* Status category indicator */}
                      <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold tracking-wider ${
                        lead.status === 'new' 
                          ? 'bg-blue-500/10 text-blue-400' 
                          : lead.status === 'contacted'
                          ? 'bg-purple-500/10 text-purple-400'
                          : lead.status === 'negotiating'
                          ? 'bg-yellow-500/10 text-yellow-400'
                          : lead.status === 'won'
                          ? 'bg-emerald-500/10 text-emerald-400'
                          : 'bg-slate-800 text-slate-400'
                      }`}>
                        {lead.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        {/* Right Side: Contact Inspector panel (Col-4/12) */}
        <div className="lg:col-span-4">
          {selectedLead ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 animate-fade-in text-xs">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Prospect Inspector</span>
                <h3 className="text-base font-bold text-white mt-1">{selectedLead.name}</h3>
                <span className="text-slate-400 block pb-3 border-b border-slate-850">{selectedLead.email}</span>
              </div>

              {/* Status Selectors */}
              <div className="space-y-2">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Lead status</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['new', 'contacted', 'negotiating', 'won', 'lost'] as const).map((st) => (
                    <button
                      key={st}
                      onClick={() => {
                        updateLeadStatus(selectedLead.id, st);
                        setSelectedLead(prev => prev ? { ...prev, status: st } : null);
                      }}
                      className={`py-1 rounded text-[10px] uppercase font-bold border transition-colors ${
                        selectedLead.status === st
                          ? 'bg-indigo-600 border-indigo-500 text-white'
                          : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-white'
                      }`}
                    >
                      {st === 'negotiating' ? 'neg' : st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Notes management box */}
              <div className="space-y-2">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Negotiation Log / Notes</span>
                <textarea
                  rows={4}
                  value={pendingNotes}
                  onChange={(e) => setPendingNotes(e.target.value)}
                  className="bg-slate-950 border border-slate-850 rounded-lg p-2 text-xs w-full text-white placeholder:text-slate-700"
                  placeholder="Record call feedback, meeting milestones, and action routes..."
                />
                <button
                  onClick={handleUpdateNotes}
                  className="w-full bg-slate-800 hover:bg-slate-750 text-white rounded text-xs py-1.5 font-semibold transition-colors"
                >
                  Save Internal Notes
                </button>
              </div>

              {/* Gemini Suggested response chatbot */}
              {selectedLead.aiResponseSuggestion && (
                <div className="bg-indigo-950/20 border border-indigo-500/25 p-4 rounded-xl space-y-3 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-2 bg-indigo-500/10 rounded-bl-lg">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                  </div>
                  
                  <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider block">Suggested AI Response</span>
                  <p className="text-slate-300 italic leading-relaxed text-[11.5px]">
                    "{selectedLead.aiResponseSuggestion}"
                  </p>
                  
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(selectedLead.aiResponseSuggestion || '');
                      showToast("AI response suggestion copied to clipboard!", "success");
                    }}
                    className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                  >
                    <span>Copy Text</span>
                    <ChevronRight className="w-3" />
                  </button>
                </div>
              )}

            </div>
          ) : (
            <div className="p-12 border border-dashed border-slate-800 rounded-2xl text-center text-slate-400 text-xs">
              Select a contact account card from the hub to check details, write notes, and copy smart AI-generated draft responses.
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
