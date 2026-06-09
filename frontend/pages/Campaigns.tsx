import React, { useState } from 'react';
import { useApp, Campaign, AdCreative } from '../context/AppContext.tsx';
import { 
  Megaphone, Plus, Sparkles, AlertCircle, Calendar, RefreshCw, Check, CheckCircle2,
  Bot, ToggleLeft, ToggleRight, Layers, Sliders, Info, Eye, Image, ChevronDown, ChevronUp
} from 'lucide-react';

export const Campaigns: React.FC = () => {
  const { 
    campaigns, 
    createNewCampaign, 
    generateAICampaign, 
    approveCampaign, 
    toggleAutopilot,
    addAdCreative,
    approveAdCreative,
    isLoading, 
    language 
  } = useApp();

  // Create Campaign Modal state
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [platform, setPlatform] = useState<'facebook' | 'instagram' | 'google_ads' | 'multi'>('facebook');
  const [budget, setBudget] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [notes, setNotes] = useState('');

  // AI Creator Panel state
  const [aiBrief, setAiBrief] = useState('');
  const [aiBudget, setAiBudget] = useState('');

  // Advanced Ads Studio sub-states
  const [expandedCampId, setExpandedCampId] = useState<string | null>(null);
  const [showAddCreativeForm, setShowAddCreativeForm] = useState(false);
  const [creativeHeadline, setCreativeHeadline] = useState('');
  const [creativeDesc, setCreativeDesc] = useState('');
  const [creativeCta, setCreativeCta] = useState('SHOP_NOW');
  const [creativeImg, setCreativeImg] = useState('');

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !budget) return;

    const success = await createNewCampaign({
      name,
      platform,
      budget: Number(budget),
      startDate,
      endDate,
      aiOptimizationNotes: notes || (language === 'ar' ? 'نموذج الذكاء الاصطناعي قام بضبط خطة الاستهداف الأساسية.' : "System configured standard audience benchmarks.")
    });

    if (success) {
      setName('');
      setBudget('');
      setStartDate('');
      setEndDate('');
      setNotes('');
      setShowForm(false);
    }
  };

  const handleAIGeneration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiBrief || !aiBudget) return;

    const success = await generateAICampaign(aiBrief, Number(aiBudget));
    if (success) {
      setAiBrief('');
      setAiBudget('');
    }
  };

  return (
    <div className="space-y-8 animate-fade-in text-xs sm:text-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-indigo-400" />
            <span>
              {language === 'ar' ? 'مستودع ومركز إطلاق الحملات الإعلانية' : 'Campaigns Deployment Center'}
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {language === 'ar'
              ? 'صمم حملات ممولة متميزة، تحقق من أداء المزايدة الرقمية، أو اطلب من Gemini تشكيل استراتيجية شاملة.'
              : 'Deploy standard ad sets, verify conversion trends, or prompt Gemini to architect digital strategies.'}
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold shadow-lg shadow-indigo-600/10 flex items-center gap-1.5 transition-all self-start cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{language === 'ar' ? 'طلب حملة جديدة' : 'Propose Campaign'}</span>
        </button>
      </div>

      {/* Campaign Generator Box */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Campaign Creator Forms */}
        <div className="lg:col-span-1 space-y-6 text-left rtl:text-right">
          
          {/* AI Generator Campaign brief Form */}
          <div className="bg-linear-to-b from-indigo-950/20 to-slate-900 border border-indigo-500/20 rounded-2xl p-6 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-3 bg-indigo-500/10 rounded-bl-xl border-l border-b border-indigo-500/20">
              <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
            </div>
            
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span>{language === 'ar' ? 'مهندس الاستراتيجية بالذكاء الاصطناعي' : 'AI Strategy Developer'}</span>
            </h2>
            <p className="text-slate-400 text-xs mt-1">
              {language === 'ar'
                ? 'أدخل مميزات سلعك وحدد ميزانيتك ليتولى نموذج Gemini رسم أبعاد الاستهداف الرقمي والكلمات الدلالية في مسودة فورية تتطلب موافقتك.'
                : 'Provide product attributes and budget to trigger Gemini to draft demographic targeting structures, keywords, and allocation ratios.'}
            </p>

            <form onSubmit={handleAIGeneration} className="mt-5 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                  {language === 'ar' ? 'ملخص أو طبيعة السلعة المستهدفة' : 'Campaign Brief'}
                </label>
                <textarea 
                  rows={4}
                  placeholder={
                    language === 'ar'
                      ? 'مثال: توسيع قاعدة مبيعات حقائب جلدية فاخرة تستهدف النساء بين عمار ٢٥ إلى ٤٥ عاماً في المدن الكبرى.'
                      : "e.g. Scaling organic retail conversions of bespoke leather bags targeting professional females aged 25-40."
                  }
                  value={aiBrief}
                  onChange={(e) => setAiBrief(e.target.value)}
                  className="bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-xs w-full text-white placeholder:text-slate-600 focus:outline-hidden focus:border-indigo-500 text-left rtl:text-right"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                  {language === 'ar' ? 'ميزانية الحملة المقترحة ($)' : 'Total Campaign Budget ($)'}
                </label>
                <input 
                  type="number" 
                  placeholder="e.g. 5000"
                  value={aiBudget}
                  onChange={(e) => setAiBudget(e.target.value)}
                  className="bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-xs w-full text-white placeholder:text-slate-600 focus:outline-hidden focus:border-indigo-500 text-left rtl:text-right"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-lg py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-md shadow-indigo-600/10 disabled:opacity-50 cursor-pointer"
              >
                {isLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-indigo-200" />}
                <span>
                  {language === 'ar' ? 'صياغة مسودة الحملة الذكية' : 'Draft AI Campaign Setup'}
                </span>
              </button>
            </form>
          </div>

          {/* Manual Campaign Creation Panel */}
          {showForm && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 animate-fade-in text-left rtl:text-right">
              <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  {language === 'ar' ? 'الإعداد اليدوي السريع' : 'Manual Setup'}
                </h3>
                <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-white text-xs cursor-pointer">
                  {language === 'ar' ? 'إلغاء' : 'Cancel'}
                </button>
              </div>

              <form onSubmit={handleCreateCampaign} className="space-y-4 text-xs">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">
                    {language === 'ar' ? 'اسم أو عنوان الحملة' : 'Campaign Title'}
                  </label>
                  <input 
                    type="text" 
                    placeholder={language === 'ar' ? 'مثال: عرض الصيف الترويجي للحقائب' : "e.g., Summer Clearance Carousel"}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-xs w-full text-white placeholder:text-slate-600 focus:outline-hidden focus:border-indigo-500 text-left rtl:text-right"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">
                      {language === 'ar' ? 'منصة البث' : 'Platform'}
                    </label>
                    <select 
                      value={platform}
                      onChange={(e: any) => setPlatform(e.target.value)}
                      className="bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-xs w-full text-white focus:outline-hidden focus:border-indigo-500"
                    >
                      <option value="facebook">Facebook</option>
                      <option value="instagram">Instagram</option>
                      <option value="google_ads">Google Ads</option>
                      <option value="multi">{language === 'ar' ? 'جميع القنوات' : 'All Channels'}</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">
                      {language === 'ar' ? 'الميزانية ($)' : 'Budget ($)'}
                    </label>
                    <input 
                      type="number" 
                      placeholder="350"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      className="bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-xs w-full text-white focus:outline-hidden focus:border-indigo-500 text-left rtl:text-right"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">
                      {language === 'ar' ? 'تاريخ البدء' : 'Start Date'}
                    </label>
                    <input 
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-xs w-full text-white focus:outline-hidden focus:border-indigo-500 text-left rtl:text-right"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">
                      {language === 'ar' ? 'تاريخ الانتهاء' : 'End Date'}
                    </label>
                    <input 
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-xs w-full text-white focus:outline-hidden focus:border-indigo-500 text-left rtl:text-right"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400">
                    {language === 'ar' ? 'متطلبات وإرشادات الاستهداف' : 'Optimization Guidelines'}
                  </label>
                  <textarea 
                    rows={2}
                    placeholder={
                      language === 'ar' 
                        ? 'إرشادات الاستهداف الذكي والمزايدات لتصميم الإعلانات المخصصة...' 
                        : "Optimization instructions or bidding guidelines..."
                    }
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-xs w-full text-white placeholder:text-slate-600 focus:outline-hidden focus:border-indigo-500 text-left rtl:text-right"
                  />
                </div>

                <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 flex gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <p className="text-[10px] text-amber-300 leading-normal">
                    {language === 'ar'
                      ? 'سيتم تسجيل هذه الحملة كمسودة معلقة. ستحتاج إلى الضغط على "الموافقة والبدء الفعلي" قبل نشر المقترحات رسمياً.'
                      : 'This campaign will be recorded as pending final approval. You must manually unlock and approve it to trigger publication.'}
                  </p>
                </div>

                <button
                  type="submit"
                  className="w-full bg-slate-800 hover:bg-slate-700 text-white rounded-lg py-2.5 text-xs font-semibold transition-all mt-2 cursor-pointer"
                >
                  {language === 'ar' ? 'تأكيد التسجيل بانتظار الموافقة' : 'Save Campaign Request'}
                </button>
              </form>
            </div>
          )}

        </div>

        {/* Right Side: Campaigns Lists cards */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider text-left rtl:text-right">
            {language === 'ar' ? 'سجل تتبع ومراجعة الحملات النشطة والمعلقة' : 'Active & Draft Campaigns Registry'}
          </h2>
          
          <div className="space-y-4">
            {campaigns.length === 0 ? (
              <div className="p-12 border border-dashed border-slate-800 rounded-2xl text-center">
                <p className="text-sm text-slate-400">
                  {language === 'ar' 
                    ? 'لم يتم تسجيل أو اقتراح أي مسودات حملات حتى الآن. جرب مهندس الاستراتيجية الذكي في القائمة الجانبية.' 
                    : 'No campaigns launched yet. Use AI Strategy Architect to start.'}
                </p>
              </div>
            ) : (
              campaigns.map((camp) => (
                <div key={camp.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-slate-750 transition-all space-y-4 text-left rtl:text-right">
                  
                  {/* Card Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-850">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-white">{camp.name}</h3>
                        <span className="px-2 py-0.5 text-[9px] uppercase tracking-wider font-bold rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/25">
                          {camp.platform}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 mt-1.5 text-[10px] text-slate-400 font-mono">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3" />
                          {camp.startDate} to {camp.endDate}
                        </span>
                      </div>
                    </div>
                    
                    <span className={`px-2.5 py-0.75 text-[9px] font-bold uppercase rounded-md tracking-wider border self-start sm:self-center ${
                      camp.status === 'active' 
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                        : (camp.status === 'pending_approval' || camp.status === 'draft')
                        ? 'bg-amber-500/15 text-amber-400 border-amber-500/30' 
                        : 'bg-slate-800 text-slate-400 border-slate-700/50'
                    }`}>
                      ● {camp.status === 'pending_approval' ? (language === 'ar' ? 'بانتظار الموافقة النهائية' : 'pending final approval') : camp.status}
                    </span>
                  </div>

                  {/* Core Metrics */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-1 text-center sm:text-left rtl:sm:text-right h-auto">
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">
                        {language === 'ar' ? 'الميزانية المعتمدة' : 'Budget Allocated'}
                      </span>
                      <span className="text-sm font-bold text-white block font-mono">${camp.budget}</span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">
                        {language === 'ar' ? 'الظهور والمشاهدات' : 'Impressions'}
                      </span>
                      <span className="text-sm font-bold text-slate-300 block font-mono">
                        {camp.status === 'pending_approval' ? '0' : camp.impressions.toLocaleString()}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">
                        {language === 'ar' ? 'عدد النقرات الفعالة' : 'Clicks Rate'}
                      </span>
                      <span className="text-sm font-bold text-slate-300 block font-mono">
                        {camp.status === 'pending_approval' ? '0' : camp.clicks.toLocaleString()}
                      </span>
                    </div>
                    <div className="space-y-1 col-span-1">
                      <span className="text-[10px] text-slate-400 uppercase tracking-wider font-mono">
                        {language === 'ar' ? 'التحويلات الناجحة' : 'Conversions'}
                      </span>
                      <span className="text-sm font-bold text-emerald-400 block font-mono">
                        {camp.status === 'pending_approval' ? '0' : camp.conversions}
                      </span>
                    </div>
                  </div>

                  {/* Client Final Approval CTA Widget */}
                  {(camp.status === 'pending_approval' || camp.status === 'draft') && (
                    <div className="p-4 bg-amber-500/5 border border-amber-500/15 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div className="flex items-start gap-2.5">
                        <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-xs font-bold text-amber-400 block uppercase tracking-wider">
                            {language === 'ar' ? 'يتطلب موافقة نهائية منك لتشغيل الحملة 📢' : 'Awaiting Final Client Approval 📢'}
                          </span>
                          <p className="text-xs text-slate-350 leading-relaxed mt-1">
                            {language === 'ar' 
                              ? 'صيغت مواصفات الإعلانات هذه كمقترح. لن تبدأ المنصة المزايدة المالية حتى تصادق عليها.' 
                              : 'This campaign is drafted and locked. No budget will serve until you click Approve.'}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => approveCampaign(camp.id)}
                        className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg text-xs font-bold transition-all shadow-lg hover:scale-105 shrink-0 w-full sm:w-auto cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <Check className="w-4 h-4 stroke-[3.5px]" />
                        <span>{language === 'ar' ? 'الموافقة وتشغيل الإعلان فورا' : 'Approve & Deploy'}</span>
                      </button>
                    </div>
                  )}

                  {/* AI optimization commentary indicators */}
                  {camp.aiOptimizationNotes && (
                    <div className="p-3 bg-slate-950 border border-slate-850/60 rounded-xl flex items-start gap-2.5">
                      <Sparkles className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-[10px] font-bold text-indigo-400 uppercase block tracking-wider">
                          {language === 'ar' ? 'رؤى وتفاصيل الاستهداف الذكية AI' : 'AI Copilot Insights'}
                        </span>
                        <p className="text-xs text-slate-300 mt-1 italic tracking-wide">
                          "{camp.aiOptimizationNotes}"
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Autopilot and Advanced Ads Control bar */}
                  <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-slate-950/60 border border-slate-850/50">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${camp.autopilot ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800 text-slate-400'}`}>
                        <Bot className={`w-5 h-5 ${camp.autopilot ? 'animate-pulse' : ''}`} />
                      </div>
                      <div>
                        <span className="text-xs font-bold text-white block uppercase tracking-wider flex items-center gap-1.5">
                          <span>{language === 'ar' ? 'التحسين التلقائي الذاتي (Autopilot)' : 'Autopilot AI Optimization'}</span>
                          {camp.autopilot && (
                            <span className="inline-flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
                          )}
                        </span>
                        <p className="text-[11px] text-slate-400 mt-0.5 font-sans">
                          {camp.autopilot
                            ? (language === 'ar' ? 'وضع التلقائي نشط: يقوم نظام الذكاء الاصطناعي بإعادة توجيه الميزانية دورياً لأعلى المنشورات جذباً CTR.' : 'Active: Zenith system constantly shifts budget and bid parameters to optimize live CTR.')
                            : (language === 'ar' ? 'غير نشط: المزايدة ثابتة ويتحكم بها يدويا بالكامل.' : 'Inactive: Fixed budget distribution. Human configuration only.')}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {/* Autopilot Toggle Button (زر التلقائي) */}
                      <button
                        onClick={() => toggleAutopilot(camp.id)}
                        className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                          camp.autopilot 
                            ? 'bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30 border border-emerald-500/40 shadow-sm' 
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-750 border border-slate-700'
                        }`}
                      >
                        {camp.autopilot ? <ToggleRight className="w-5 h-5 stroke-[2.5px]" /> : <ToggleLeft className="w-5 h-5" />}
                        <span>{camp.autopilot ? (language === 'ar' ? 'تلقائي نشط' : 'Autopilot ON') : (language === 'ar' ? 'تشغيل التلقائي' : 'Enable Autopilot')}</span>
                      </button>

                      {/* Expand Creatives button */}
                      <button
                        onClick={() => {
                          setExpandedCampId(expandedCampId === camp.id ? null : camp.id);
                          setShowAddCreativeForm(false);
                        }}
                        className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 border border-slate-750 cursor-pointer"
                      >
                        <Layers className="w-4 h-4 text-indigo-400" />
                        <span>
                          {language === 'ar' ? 'الأدوس المتطور' : 'Advanced Ads Studio'}
                        </span>
                        <span className="bg-slate-900 text-indigo-300 text-[10px] px-1.5 py-0.5 rounded-full font-bold ml-1">
                          {camp.adCreatives?.length || 0}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Expanded Advanced Ads Studio Section */}
                  {expandedCampId === camp.id && (
                    <div className="p-5 bg-slate-950/40 border border-slate-850 rounded-xl space-y-6 animate-fade-in text-left rtl:text-right">
                      <div className="flex justify-between items-center pb-3 border-b border-slate-850">
                        <div>
                          <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                            <Sliders className="w-4 h-4 text-indigo-400" />
                            <span>{language === 'ar' ? 'الأدوس المتطور وإصدارات A/B الذكية' : 'Advanced Ads & A/B Creative Variants'}</span>
                          </h4>
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            {language === 'ar' 
                              ? 'صياغة منشورات ترويجية إبداعية متعددة بصور مختلفة ليتولى نظام التلقائي قياس أداؤها واستهداف الجمهور الأفضل.' 
                              : 'Design distinct media variants with custom titles & call-to-actions to feed our Autopilot model.'}
                          </p>
                        </div>
                        <button 
                          onClick={() => {
                            setShowAddCreativeForm(!showAddCreativeForm);
                            setCreativeHeadline('');
                            setCreativeDesc('');
                            setCreativeCta('SHOP_NOW');
                            setCreativeImg('');
                          }}
                          className="px-3 py-1 bg-indigo-600/20 text-indigo-300 hover:bg-indigo-600/35 text-[10px] uppercase tracking-wide font-bold rounded-md border border-indigo-500/30 transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{language === 'ar' ? 'إضافة إعلان متطور' : 'Create Advanced Ad'}</span>
                        </button>
                      </div>

                      {/* Form to add a new Advanced Ad Creative */}
                      {showAddCreativeForm && (
                        <form 
                          onSubmit={async (e) => {
                            e.preventDefault();
                            if (!creativeHeadline || !creativeDesc) return;
                            const success = await addAdCreative(camp.id, {
                              headline: creativeHeadline,
                              description: creativeDesc,
                              imageUrl: creativeImg || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=600&h=400&fit=crop',
                              callToAction: creativeCta
                            });
                            if (success) {
                              setShowAddCreativeForm(false);
                            }
                          }}
                          className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-4 text-xs animate-fade-in"
                        >
                          <div className="text-xs font-bold text-slate-300 uppercase tracking-wider border-b border-slate-800 pb-1.5">
                            {language === 'ar' ? 'نموذج محتوى الإعلان المتطور الجديد' : 'New Premium Ad Setup Form'}
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-4">
                              <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{language === 'ar' ? 'العنوان الجذاب الرئيسي' : 'Ad Headline / Catchy Title'}</label>
                                <input 
                                  type="text"
                                  placeholder={language === 'ar' ? 'مثال: خصم خاص ٤٠٪ على السترات الإيكولوجية!' : 'e.g. 40% Off Handcrafted Woolen Apparel!'}
                                  value={creativeHeadline}
                                  onChange={(e) => setCreativeHeadline(e.target.value)}
                                  className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 w-full text-white placeholder:text-slate-600 focus:outline-hidden text-left rtl:text-right"
                                  required
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">{language === 'ar' ? 'الوصف الإعلاني الرئيسي' : 'Primary Ad Copy Text'}</label>
                                <textarea 
                                  rows={3}
                                  placeholder={language === 'ar' ? 'وصف تسويقي لشد الانتباه وحث الزبون على الضغط...' : 'Provide optimized copywriting to trigger clicks...'}
                                  value={creativeDesc}
                                  onChange={(e) => setCreativeDesc(e.target.value)}
                                  className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 w-full text-white placeholder:text-slate-600 focus:outline-hidden text-left rtl:text-right"
                                  required
                                />
                              </div>
                            </div>

                            <div className="space-y-4">
                              <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">{language === 'ar' ? 'الرمز التفاعلي CTA' : 'Call To Action Preset'}</label>
                                  <select 
                                    value={creativeCta}
                                    onChange={(e) => setCreativeCta(e.target.value)}
                                    className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 w-full text-white text-xs focus:outline-hidden"
                                  >
                                    <option value="SHOP_NOW">{language === 'ar' ? 'تسوق الآن (Shop Now)' : 'SHOP_NOW'}</option>
                                    <option value="LEARN_MORE">{language === 'ar' ? 'اعرف المزيد (Learn More)' : 'LEARN_MORE'}</option>
                                    <option value="SIGN_UP">{language === 'ar' ? 'سجل الآن (Sign Up)' : 'SIGN_UP'}</option>
                                    <option value="BOOK_NOW">{language === 'ar' ? 'احجز الآن (Book Now)' : 'BOOK_NOW'}</option>
                                  </select>
                                </div>

                                <div className="space-y-1">
                                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">{language === 'ar' ? 'رابط شعار الصورة' : 'Selected Visual Preset'}</label>
                                  <select 
                                    value={creativeImg}
                                    onChange={(e) => setCreativeImg(e.target.value)}
                                    className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 w-full text-white text-xs focus:outline-hidden"
                                  >
                                    <option value="">{language === 'ar' ? 'صورة افتراضية' : 'Default Studio Art'}</option>
                                    <option value="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&h=400&fit=crop">{language === 'ar' ? 'صنع حقائب فاخرة' : 'Bespoke Manufacture'}</option>
                                    <option value="https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=600&h=400&fit=crop">{language === 'ar' ? 'عرض السلع الصيفية' : 'Summer Knits'}</option>
                                    <option value="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600&h=400&fit=crop">{language === 'ar' ? 'تسوق أزياء أنيقة' : 'Elegance Shop'}</option>
                                  </select>
                                </div>
                              </div>

                              <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 flex gap-2">
                                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                                <p className="text-[10px] text-amber-300 leading-normal">
                                  {language === 'ar'
                                    ? 'سيتم حفظ الإعلان الجديد كفئة "غير معتمدة معلقة". ستتطلب موافقتك النهائية قبل أن ينشط في المزايدة المالية.'
                                    : 'Your ad will be created in a locked pending state. You must manually grant final approval below to start bidding.'}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-800">
                            <button 
                              type="button" 
                              onClick={() => setShowAddCreativeForm(false)}
                              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-750 text-slate-300 text-[11px] font-bold rounded-lg transition-all cursor-pointer"
                            >
                              {language === 'ar' ? 'تراجع' : 'Discard'}
                            </button>
                            <button 
                              type="submit"
                              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold rounded-lg transition-all cursor-pointer flex items-center gap-1.5"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>{language === 'ar' ? 'تأكيد وصياغة مسودة الإعلان' : 'Draft Advanced Ad'}</span>
                            </button>
                          </div>
                        </form>
                      )}

                      {/* List of existing creatives inside this campaign */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {(!camp.adCreatives || camp.adCreatives.length === 0) ? (
                          <div className="col-span-1 md:col-span-2 py-8 text-center text-slate-500 italic text-xs">
                            {language === 'ar' ? 'لم تضف مسودات إعلانية متطورة لهذه الحملة بعد.' : 'No advanced ad creatives added to this campaign yet.'}
                          </div>
                        ) : (
                          camp.adCreatives.map((creative) => (
                            <div 
                              key={creative.id} 
                              className={`border rounded-xl p-4 bg-slate-900 flex flex-col justify-between hover:border-slate-755 transition-all relative overflow-hidden ${
                                creative.status === 'pending_approval' ? 'border-amber-500/35 shadow-md shadow-amber-500/5' : 'border-slate-800'
                              }`}
                            >
                              {/* Pending Badge / Status */}
                              <div className="absolute top-2 right-2 flex items-center gap-1.5 z-10">
                                <span className={`px-2 py-0.5 text-[8px] font-bold uppercase rounded-md border tracking-wider ${
                                  creative.status === 'active' 
                                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                                    : 'bg-amber-500/10 text-amber-400 border-amber-500/20 animate-pulse'
                                }`}>
                                  {creative.status === 'pending_approval' ? (language === 'ar' ? 'بانتظار الموافقة الأخيرة' : 'pending approval') : (language === 'ar' ? 'نشط ومباشر' : 'live')}
                                </span>
                              </div>

                              <div>
                                {/* Image Preview */}
                                {creative.imageUrl && (
                                  <div className="w-full h-24 rounded-lg overflow-hidden border border-slate-800 bg-slate-950 mb-3 relative">
                                    <img 
                                      src={creative.imageUrl} 
                                      alt={creative.headline} 
                                      className="w-full h-full object-cover opacity-80" 
                                      referrerPolicy="no-referrer"
                                    />
                                    <div className="absolute inset-0 bg-linear-to-t from-slate-950 to-transparent opacity-60"></div>
                                  </div>
                                )}

                                {/* Title & Description */}
                                <div className="space-y-1.5">
                                  <h5 className="text-xs font-bold text-white pr-20 rtl:pl-20 truncate">{creative.headline}</h5>
                                  <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">{creative.description}</p>
                                </div>

                                {/* CTA Simulation Badge */}
                                <div className="mt-3 flex items-center gap-2">
                                  <span className="text-[10px] font-bold text-slate-500 uppercase">{language === 'ar' ? 'الرمز التفاعلي:' : 'Call-To-Action:'}</span>
                                  <span className="px-2 py-0.5 bg-slate-800 text-slate-300 font-mono text-[9px] rounded-sm uppercase tracking-wide border border-slate-700">
                                    {creative.callToAction}
                                  </span>
                                </div>
                              </div>

                              {/* Performance Analytics CTR / Final approval */}
                              <div className="mt-4 pt-3 border-t border-slate-800/80 space-y-3">
                                <div className="flex justify-between items-center text-[10px]">
                                  <span className="text-slate-400 font-mono">{language === 'ar' ? 'مؤشر النقر الفعلي CTR' : 'Advanced Performance (CTR)'}</span>
                                  <span className="text-white font-bold font-mono">
                                    {creative.status === 'pending_approval' ? '0.0%' : `${creative.ctr}%`}
                                  </span>
                                </div>
                                
                                {/* CTR bar */}
                                {creative.status !== 'pending_approval' && (
                                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                    <div 
                                      className="h-full bg-linear-to-r from-indigo-500 to-indigo-400 rounded-full" 
                                      style={{ width: `${Math.min(creative.ctr * 15, 100)}%` }}
                                    ></div>
                                  </div>
                                )}

                                {/* Final Approval Widget for Creative (الموافقة الأخيرة) */}
                                {creative.status === 'pending_approval' && (
                                  <div className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/10 space-y-2">
                                    <p className="text-[9px] text-amber-300 leading-normal">
                                      {language === 'ar' 
                                        ? 'محتوى معلق. يتطلب موافقتك الصريحة والنهائية قبل الصرف والمزايدة.' 
                                        : 'Creative locked in draft. Final approval required to start ad sets.'}
                                    </p>
                                    <button
                                      onClick={() => approveAdCreative(camp.id, creative.id)}
                                      className="w-full py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-md text-[10px] font-bold transition-all uppercase tracking-wider cursor-pointer flex items-center justify-center gap-1.5"
                                    >
                                      <Check className="w-3.5 h-3.5 stroke-[2.5px]" />
                                      <span>{language === 'ar' ? 'الموافقة والإطلاق النهائي' : 'Grant Final Approval'}</span>
                                    </button>
                                  </div>
                                )}
                              </div>

                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}

                </div>
              ))
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
