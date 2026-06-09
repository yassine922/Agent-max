import React, { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { OnboardingTour } from '../components/OnboardingTour.tsx';
import { 
  LayoutDashboard, Megaphone, Users, Sparkles, TrendingUp, 
  ArrowRight, CheckSquare, Plus, AlertCircle, Play, Sliders
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { 
    analyticsSummary, campaigns, leads, agentTasks, 
    setActiveTab, approveAndRunAgentTask, darkMode, t, user 
  } = useApp();

  const [quickTopic, setQuickTopic] = useState('');

  const activeCamps = campaigns.filter(c => c.status === 'active').slice(0, 2);
  const hotLeads = leads.filter(l => l.score >= 80).slice(0, 3);
  const pendingAgentTasks = agentTasks.filter(t => t.status === 'pending_approval').slice(0, 2);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Title Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/10 rounded-2xl shadow-xl shadow-indigo-950/20">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            {t('welcomeHeader', { name: user?.name || 'Houcine' })}
          </h1>
          <p className="text-slate-300 text-sm mt-1">
            {t('welcomeSub')}
          </p>
        </div>
        <button 
          onClick={() => setActiveTab('agent')}
          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-505 text-white rounded-lg text-sm font-medium transition-all shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/35 flex items-center gap-1.5 self-start md:self-center shrink-0"
        >
          <Sparkles className="w-4 h-4 text-indigo-200" />
          <span>{t('askAgent')}</span>
        </button>
      </div>

      {/* Interactive Hub & Platform Onboarding Wizard */}
      <OnboardingTour />

      {/* Grid of Key Performance Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Metric 1 */}
        <div className="bg-slate-900/60 backdrop-blur-xs border border-slate-800/80 p-5 rounded-2xl flex flex-col justify-between hover:border-indigo-500/30 transition-all hover:scale-[1.01] duration-250 h-36">
          <div className="flex justify-between items-start">
            <span className="text-xs text-slate-400 font-semibold tracking-wide uppercase">{t('adSpendEfficiency')}</span>
            <span className="p-1 px-2 bg-emerald-500/10 text-emerald-400 rounded-lg text-[10px] font-bold">{t('vsLastWeek')}</span>
          </div>
          <div className="mt-2">
            <span className="text-2xl font-black text-white font-mono">${analyticsSummary?.totalSpent.toLocaleString() || '4,250'}</span>
            <div className="flex items-center gap-2 mt-2">
              <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div className="bg-emerald-500 h-full w-[66%]"></div>
              </div>
              <span className="text-[9px] text-slate-500 font-semibold font-mono shrink-0">66% {t('spent')}</span>
            </div>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-slate-900/60 backdrop-blur-xs border border-slate-800/80 p-5 rounded-2xl flex flex-col justify-between hover:border-indigo-500/30 transition-all hover:scale-[1.01] duration-250 h-36">
          <div className="flex justify-between items-start">
            <span className="text-xs text-slate-400 font-semibold tracking-wide uppercase">{t('ctr')}</span>
            <span className="p-1 px-2 bg-indigo-500/10 text-indigo-400 rounded-lg text-[10px] font-bold">{t('avgCtr')}</span>
          </div>
          <div className="mt-2">
            <span className="text-2xl font-black text-white font-mono">4.2%</span>
            <p className="text-[10px] text-slate-400 flex items-center gap-1 mt-2.5 font-mono">
              <TrendingUp className="w-3.5 h-3.5 text-indigo-400" /> {t('optGain')}
            </p>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-slate-900/60 backdrop-blur-xs border border-slate-800/80 p-5 rounded-2xl flex flex-col justify-between hover:border-indigo-500/30 transition-all hover:scale-[1.01] duration-250 h-36">
          <div className="flex justify-between items-start">
            <span className="text-xs text-slate-400 font-semibold tracking-wide uppercase">{t('totalConversions')}</span>
            <span className="p-1 px-2 bg-pink-500/10 text-pink-400 rounded-lg text-[10px] font-bold">CPA: ${analyticsSummary?.averageCpa || '12.20'}</span>
          </div>
          <div className="mt-2 text-start">
            <span className="text-2xl font-black text-white font-mono">{analyticsSummary?.totalConversions || '543'}</span>
            <div className="flex gap-1 mt-3 h-1.5 items-end">
              <div className="h-2/5 w-[12%] bg-pink-500/50 rounded-xs"></div>
              <div className="h-3/5 w-[12%] bg-pink-500/65 rounded-xs"></div>
              <div className="h-1/5 w-[12%] bg-pink-500/40 rounded-xs"></div>
              <div className="h-4/5 w-[12%] bg-pink-500/80 rounded-xs"></div>
              <div className="h-3/5 w-[12%] bg-pink-500/60 rounded-xs"></div>
              <div className="h-full w-[12%] bg-pink-500 rounded-xs"></div>
            </div>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-slate-900/60 backdrop-blur-xs border border-slate-800/80 p-5 rounded-2xl flex flex-col justify-between hover:border-indigo-500/30 transition-all hover:scale-[1.01] duration-250 h-36">
          <div className="flex justify-between items-start">
            <span className="text-xs text-slate-400 font-semibold tracking-wide uppercase">{t('leadsCaptured')}</span>
            <span className="p-1 px-2 bg-yellow-500/10 text-yellow-400 rounded-lg text-[10px] font-bold">{t('activePipeline')}</span>
          </div>
          <div className="mt-2">
            <span className="text-2xl font-black text-white font-mono">{analyticsSummary?.totalLeads || '17'}</span>
            <p className="text-[10px] text-slate-400 mt-2.5 font-mono">
              {t('avgScore')}: <span className="text-yellow-400 font-bold">81/100</span> ({t('highIntent')})
            </p>
          </div>
        </div>
      </div>

      {/* Two Columns Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Column - Active Campaigns & Tasks */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Active Campaigns Block */}
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Megaphone className="w-5 h-5 text-indigo-400" />
                <span>{t('runningCampaigns')}</span>
              </h2>
              <button 
                onClick={() => setActiveTab('campaigns')}
                className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-semibold group"
              >
                <span>{t('manageAll')}</span>
                <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
              </button>
            </div>
            
            <div className="mt-5 space-y-4">
              {activeCamps.length === 0 ? (
                <div className="p-8 text-center text-slate-500 border border-dashed border-slate-800 rounded-xl">
                  {t('noActiveCamps')}
                </div>
              ) : (
                activeCamps.map((camp) => (
                  <div key={camp.id} className="p-4 bg-slate-950/60 border border-slate-800/80 rounded-xl hover:border-slate-700/80 transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">{camp.name}</span>
                        <span className="px-2 py-0.5 text-[9px] uppercase font-bold rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                          {camp.platform}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 truncate max-w-sm md:max-w-md">
                        {camp.aiOptimizationNotes}
                      </p>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4 w-full md:w-auto text-center md:text-right border-t md:border-t-0 border-slate-800/50 pt-3 md:pt-0">
                      <div>
                        <span className="text-[9px] text-slate-500 block uppercase font-mono tracking-wider">{t('clicks')}</span>
                        <span className="text-xs font-bold text-white font-mono">{camp.clicks.toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-500 block uppercase font-mono tracking-wider">{t('conv')}</span>
                        <span className="text-xs font-bold text-emerald-400 font-mono">{camp.conversions}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-500 block uppercase font-mono tracking-wider">{t('spent')}</span>
                        <span className="text-xs font-bold text-white font-mono">${camp.spent}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* AI Task Center Prompt Panel */}
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 shadow-xs">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400 animate-pulse" />
              <span>{t('agent').includes('أ') ? 'كتابة محتوى سريع بالذكاء الاصطناعي' : 'Prompt AI Content Agent'}</span>
            </h2>
            <p className="text-slate-400 text-xs mt-1">
              {t('agent').includes('أ') 
                ? 'هل تحتاج إلى أفكار على الفور؟ أرسل موضوعاً بذرة وساهم في صياغة منشور مخصص.' 
                : 'Need ideas right away? Submit a marketing subject seed and get custom posts written.'}
            </p>
            <div className="mt-4 flex gap-2">
              <input 
                type="text" 
                placeholder={t('agent').includes('أ') ? 'مثال: أحذية رياضية صديقة للبيئة بتصاميم فاخرة...' : 'e.g. Eco-friendly sneakers with luxury designs...'}
                value={quickTopic}
                onChange={(e) => setQuickTopic(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs w-full text-white placeholder:text-slate-600 focus:outline-hidden focus:border-indigo-500"
              />
              <button 
                onClick={() => {
                  if(quickTopic.trim()) {
                    setActiveTab('content');
                  }
                }}
                className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg px-4 py-2 text-xs font-medium shrink-0 flex items-center gap-1 transition-colors"
              >
                <span>{t('agent').includes('أ') ? 'كتابة المنشور' : 'Write Post'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar Column - Pending Tasks & Hot Leads */}
        <div className="space-y-8">
          
          {/* Agent Action Required Box */}
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 shadow-xs">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Sliders className="w-4.5 h-4.5 text-yellow-400" />
              <span>{t('pendingAgentTasks')}</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {t('agent').includes('أ') ? 'تنفذ الإجراءات المعتمدة على الفور.' : 'Approved actions execute instantly.'}
            </p>
            
            <div className="mt-4 space-y-3">
              {pendingAgentTasks.length === 0 ? (
                <div className="p-5 border border-dashed border-slate-800 rounded-xl text-center">
                  <span className="text-xs text-slate-450 font-medium">{t('noTasksPending')}</span>
                </div>
              ) : (
                pendingAgentTasks.map((task) => (
                  <div key={task.id} className="p-3 bg-slate-950 border border-slate-850 rounded-xl space-y-2">
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-xs font-bold text-slate-200 truncate max-w-[130px]">{task.title}</span>
                      <span className="px-1.5 py-0.5 text-[8px] uppercase tracking-wider font-extrabold rounded-md bg-yellow-500/10 text-yellow-405 shrink-0">
                        {task.type}
                      </span>
                    </div>
                    <p className="text-[10.5px] text-slate-400 line-clamp-2 leading-relaxed">
                      {task.description}
                    </p>
                    <button 
                      onClick={() => approveAndRunAgentTask(task.id)}
                      className="w-full mt-2.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-xs text-white rounded-lg font-bold flex items-center justify-center gap-1.5 transition-all shadow-xs"
                    >
                      <Play className="w-2.5 h-2.5 fill-white text-white shrink-0" /> {t('approveRun')}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* High Score Leads Box */}
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 shadow-xs">
            <div className="flex justify-between items-center">
              <h2 className="text-base font-bold text-white flex items-center gap-1.5">
                <Users className="w-4.5 h-4.5 text-indigo-400" />
                <span>{t('recentLeads')}</span>
              </h2>
              <button 
                onClick={() => setActiveTab('leads')}
                className="text-xs text-indigo-450 hover:text-indigo-350 font-bold transition-colors"
              >
                {t('manageAll')}
              </button>
            </div>
            <p className="text-xs text-slate-550 mt-1">{t('recentLeadsSub')}</p>
            
            <div className="mt-4 space-y-3">
              {hotLeads.length === 0 ? (
                <div className="p-4 text-center text-slate-500 text-xs">{t('agent').includes('أ') ? 'لا يوجد عملاء جدد معلقين.' : 'No hot leads pending.'}</div>
              ) : (
                hotLeads.map((lead) => (
                  <div key={lead.id} className="p-3 bg-slate-950/40 border border-slate-850 rounded-xl flex items-center justify-between gap-3 hover:border-slate-700/60 transition-colors">
                    <div className="truncate">
                      <span className="text-xs font-bold text-slate-200 block truncate">{lead.name}</span>
                      <span className="text-[10px] text-slate-450 truncate block mt-0.5">{lead.email}</span>
                    </div>
                    
                    <div className="shrink-0 flex items-center gap-1 bg-yellow-500/10 px-2.5 py-1 rounded-md border border-yellow-500/20">
                      <span className="text-xs font-black text-yellow-405 font-mono">{lead.score}</span>
                      <span className="text-[7px] text-slate-500 font-extrabold uppercase tracking-widest">{t('leadScore')}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
