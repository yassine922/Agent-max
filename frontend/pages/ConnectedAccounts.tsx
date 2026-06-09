import React, { useState } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { 
  Share2, Plus, RefreshCw, Layers, CheckCircle2, AlertTriangle, 
  Trash2, Globe, Sparkles, LogIn, ChevronRight, Play, Check,
  Facebook, Instagram, HelpCircle, Info, ExternalLink
} from 'lucide-react';

export const ConnectedAccounts: React.FC = () => {
  const { accounts, connectNewAccount, toggleSocialConnection, showToast, isLoading, language } = useApp();

  // Create mock account connection states
  const [showForm, setShowForm] = useState(false);
  const [platform, setPlatform] = useState('facebook');
  const [username, setUsername] = useState('');

  // OAuth interactive simulation states
  const [isLinking, setIsLinking] = useState(false);

  const handleLinkNew = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;

    setIsLinking(true);
    // Simulate realistic OAuth pop-up wait time
    setTimeout(async () => {
      const ok = await connectNewAccount(platform, username);
      setIsLinking(false);
      if (ok) {
        setUsername('');
        setShowForm(false);
      }
    }, 1500);
  };

  const getPlatformIcon = (plat: string) => {
    switch (plat) {
      case 'facebook':
        return <span className="p-2.5 bg-blue-600/10 text-blue-400 rounded-xl font-bold flex items-center justify-center"><Facebook className="w-5 h-5" /></span>;
      case 'instagram':
        return <span className="p-2.5 bg-pink-600/10 text-pink-400 rounded-xl font-bold flex items-center justify-center"><Instagram className="w-5 h-5" /></span>;
      default:
        return <span className="p-2.5 bg-emerald-600/10 text-emerald-400 rounded-xl font-bold font-mono text-xs">G_Ad</span>;
    }
  };

  const getPlatformName = (plat: string) => {
    switch (plat) {
      case 'facebook': return 'Facebook Page Network';
      case 'instagram': return 'Instagram Business Feed';
      default: return 'Google Ads Portal';
    }
  };

  return (
    <div className="space-y-8 animate-fade-in text-xs sm:text-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Share2 className="w-5 h-5 text-indigo-400" />
            <span>{language === 'ar' ? 'الربط البرمجي والقنوات المتصلة' : 'Connected Channels & API Hub'}</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {language === 'ar'
              ? 'تتبع وإدارة حسابات وقنوات التسويق الخاصة بفيسبوك وإنستغرام والمصادقة على ربطها.'
              : 'Securely map and monitor advertising assets. Toggle integrations or configure API hooks.'}
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold shadow-lg shadow-indigo-600/10 flex items-center gap-1.5 transition-all self-start cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{language === 'ar' ? 'ربط حساب جديد' : 'Integrate Asset'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Connection status panels (Col-7/12) */}
        <div className="lg:col-span-7 space-y-6">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider">
            {language === 'ar' ? 'قنوات الربط المؤسسي النشطة' : 'Configured Corporate API Integrations'}
          </h2>

          <div className="space-y-4">
            {accounts.map((acc) => (
              <div key={acc.id} className="p-5 bg-slate-900 border border-slate-800 rounded-2xl hover:border-slate-750 transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-center gap-4">
                  {getPlatformIcon(acc.platform)}
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white text-sm">{getPlatformName(acc.platform)}</span>
                      <span className="text-slate-500 text-xs">@{acc.username}</span>
                    </div>
                    {acc.status === 'connected' ? (
                      <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-400 font-mono">
                        {acc.metrics.followers !== undefined && (
                          <span>followers: <strong className="text-white">{acc.metrics.followers.toLocaleString()}</strong></span>
                        )}
                        {acc.metrics.reach !== undefined && (
                          <span>reach: <strong className="text-white">{acc.metrics.reach.toLocaleString()}</strong></span>
                        )}
                        {acc.metrics.ctr !== undefined && (
                          <span>ctr: <strong className="text-indigo-400">{acc.metrics.ctr}%</strong></span>
                        )}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 mt-1 italic">Synchronization suspended temporarily.</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0 w-full sm:w-auto justify-end border-t sm:border-0 border-slate-800/85 pt-3 sm:pt-0">
                  <span className={`px-2 py-0.5 text-[9px] uppercase font-bold rounded-sm ${
                    acc.status === 'connected' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-850 text-slate-400'
                  }`}>
                    ● {acc.status}
                  </span>
                  
                  <button
                    onClick={() => toggleSocialConnection(acc.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                      acc.status === 'connected'
                        ? 'bg-slate-950 border-slate-800 text-slate-350 hover:bg-slate-850'
                        : 'bg-indigo-600 border-indigo-500 text-white hover:bg-indigo-500'
                    }`}
                  >
                    {acc.status === 'connected' ? (language === 'ar' ? 'فصل' : 'Disconnect') : (language === 'ar' ? 'ربط' : 'Connect')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Integration form and mock instructions (Col-5/12) */}
        <div className="lg:col-span-5 space-y-6 text-xs font-sans">
          {showForm && (
            <div className="bg-slate-900 border border-indigo-500/15 rounded-2xl p-6 space-y-5 animate-fade-in relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3 bg-indigo-500/10 rounded-bl-xl border-b border-l border-slate-800">
                <Globe className="w-4 h-4 text-indigo-400" />
              </div>

              <div>
                <h3 className="font-bold text-white uppercase tracking-wider">{language === 'ar' ? 'ربط قناة تسويقية جديدة' : 'Map New Business Asset'}</h3>
                <p className="text-slate-400 text-xs mt-1">
                  {language === 'ar' 
                    ? 'تهيئة تسلسل استدعاء واجهات البرمجة الآمنة وربط معرّف فيسبوك وإنستغرام بحسابك.' 
                    : 'Configure automated OAuth callback sequences mapping handles to your main account.'}
                </p>
              </div>

              <form onSubmit={handleLinkNew} className="space-y-4 text-xs">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">{language === 'ar' ? 'منصة الربط المستهدفة' : 'Provider Application'}</label>
                  <select
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value)}
                    className="bg-slate-950 border border-slate-850 rounded-lg p-2.5 w-full text-white text-xs focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="facebook">Facebook Developer Page Feed</option>
                    <option value="instagram">Instagram Meta Business Suite</option>
                    <option value="google_ads">Google AdWords Account Panel</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">
                    {platform === 'facebook' 
                      ? (language === 'ar' ? 'معرّف الصفحة أو اسم مستخدم فيسبوك (Facebook Page ID/Username)' : 'Facebook Page ID or Username')
                      : platform === 'instagram'
                      ? (language === 'ar' ? 'اسم مستخدم حساب إنستغرام للأعمال (Instagram Business Handle)' : 'Instagram Business Handle')
                      : (language === 'ar' ? 'معرّف حساب جوجل الإعلاني (Google Ads ID)' : 'Google Ads ID')
                    }
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={
                      platform === 'facebook' ? 'e.g. zenith_bags_facebook' :
                      platform === 'instagram' ? '@zenith_bags_official' : '123-456-7890'
                    }
                    className="bg-slate-950 border border-slate-850 rounded-lg p-2.5 w-full text-white text-xs"
                    required
                  />
                </div>

                {isLinking ? (
                  <div className="p-3 bg-slate-950/80 border border-slate-850 rounded-xl text-center space-y-2">
                    <RefreshCw className="w-4 h-4 text-indigo-400 animate-spin mx-auto" />
                    <span className="text-[10px] text-slate-400 block font-mono">Initializing OAuth Handshake Token...</span>
                  </div>
                ) : (
                  <button
                    type="submit"
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg py-2.5 text-xs font-semibold flex items-center justify-center gap-1 transition-all cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>
                      {language === 'ar' ? 'تخويل وبدء الربط الفوري' : 'Authorize with Sandbox Callback'}
                    </span>
                  </button>
                )}
              </form>
            </div>
          )}

          {/* Facebook Connection Step-by-Step Educational Panel */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-slate-850">
              <span className="p-1.5 bg-blue-500/10 rounded-lg text-blue-400">
                <Facebook className="w-4 h-4" />
              </span>
              <div className="space-y-0.5 text-left rtl:text-right">
                <h3 className="font-bold text-white text-xs uppercase tracking-wider">
                  {language === 'ar' ? 'دليل ربط حساب فيسبوك خطوة بخطوة 🔌' : 'Facebook Page Sync Guide 🔌'}
                </h3>
                <p className="text-[10px] text-slate-500 text-left rtl:text-right">
                  {language === 'ar' ? 'تعلم بالتفصيل كيف يعمل تفعيل قنواتك لإجابة التعليقات تلقائياً' : 'Learn how to synchronize page API permissions with Zenith'}
                </p>
              </div>
            </div>

            <div className="space-y-4 text-xs font-sans text-left rtl:text-right">
              {/* Step 1 */}
              <div className="flex gap-3">
                <span className="w-5 h-5 rounded-full bg-indigo-500/10 text-indigo-400 font-bold border border-indigo-500/20 flex items-center justify-center text-[10px] shrink-0">1</span>
                <div className="space-y-1">
                  <h4 className="font-bold text-slate-200">
                    {language === 'ar' ? 'تسجيل الدخول في مركز المطورين' : 'Register on Meta Developers Portal'}
                  </h4>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    {language === 'ar' 
                      ? 'توجه إلى developers.facebook.com ببيانات حسابك الإدارية المنشئ للصفحة.' 
                      : 'Navigate to developers.facebook.com and register using your business manager accounts.'}
                  </p>
                </div>
              </div>

              {/* Step 2 */}
              <div className="flex gap-3">
                <span className="w-5 h-5 rounded-full bg-indigo-500/10 text-indigo-400 font-bold border border-indigo-500/20 flex items-center justify-center text-[10px] shrink-0">2</span>
                <div className="space-y-1">
                  <h4 className="font-bold text-slate-200">
                    {language === 'ar' ? 'إنشاء تطبيق وتحديد صلاحيات التسويق' : 'Configure Marketing API Scopes'}
                  </h4>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    {language === 'ar' 
                      ? 'اختر "إنشاء تطبيق جديد" من نوع بيزنس (Business App)، ثم فعّل إعدادات "Marketing API" و "Page Public Content Access" لقراءة وخضوع المنشورات للتفاعل التلقائي.' 
                      : 'Create a new Meta Business App and select Marketing API + Page Content Access scopes inside permissions dashboard.'}
                  </p>
                </div>
              </div>

              {/* Step 3 */}
              <div className="flex gap-3">
                <span className="w-5 h-5 rounded-full bg-indigo-500/10 text-indigo-400 font-bold border border-indigo-500/20 flex items-center justify-center text-[10px] shrink-0">3</span>
                <div className="space-y-1">
                  <h4 className="font-bold text-slate-200">
                    {language === 'ar' ? 'إدخال معرّف الصفحة وطلب رمز التحقق' : 'Enter Credentials & Trigger Authentication'}
                  </h4>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    {language === 'ar' 
                      ? 'اضغط زر "Integrate Asset" بالأعلى، أدخل اسم المستخدم للصفحة (أو الـ Page ID الخاص بها) واضغط "تخويل الربط" ليقوم وكيلنا الذكي بالباقي.' 
                      : 'Click "Integrate Asset" above, supply your Page ID or handle, and click Authorize to seamlessly launch our background web scraping feed.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-3 bg-blue-950/20 border border-blue-900/40 rounded-xl flex items-start gap-2 text-left rtl:text-right">
              <Info className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
              <p className="text-[10.5px] text-slate-300 leading-normal">
                {language === 'ar'
                  ? 'بمجرد الربط الفوري، سيتم تشغيل كاشط فيسبوك الذكي للبدء بفرز العملاء وتتبع اهتماماتهم في لوحة التحكم (Dashboard) وبث التقارير.'
                  : 'Once integrated, Zenith automatically deploys hourly listening webhooks to process comment threads, rate interest intent, and update leads pipeline.'}
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
