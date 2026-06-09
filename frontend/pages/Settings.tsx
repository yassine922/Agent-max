import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { Sliders, KeyRound, Globe, User, Database } from 'lucide-react';

export const Settings: React.FC = () => {
  const { 
    user, organization, updateProfile, showToast, refreshAllData, 
    language, setLanguage, t 
  } = useApp();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [orgName, setOrgName] = useState('');

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
    if (organization) {
      setOrgName(organization.name);
    }
  }, [user, organization]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await updateProfile(name, email, orgName);
    if (success) {
      showToast(language === 'ar' ? 'تم تحديث البيانات بنجاح!' : 'Organization properties re-saved securely!', 'success');
      await refreshAllData();
    }
  };

  return (
    <div className="space-y-8 animate-fade-in text-xs sm:text-sm">
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Sliders className="w-5 h-5 text-indigo-400" />
          <span>{t('systemSettingsAdmin')}</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          {t('settingsSub')}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Administrative properties (Col-7/12) */}
        <div className="lg:col-span-7">
          <form onSubmit={handleSaveProfile} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5 text-xs">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-slate-850">
              <User className="w-4 h-4 text-indigo-400" />
              <span>{t('identityProfile')}</span>
            </h2>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">{t('adminName')}</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Houcine"
                  className="bg-slate-950 border border-slate-850 rounded-lg p-2.5 w-full text-white text-xs"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">{t('primaryEmail')}</label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="houcinebelhoul5@gmail.com"
                  className="bg-slate-950 border border-slate-850 rounded-lg p-2.5 w-full text-white text-xs"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">{t('brandName')}</label>
                <input 
                  type="text" 
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  placeholder="Zenith Leather LLC"
                  className="bg-slate-950 border border-slate-850 rounded-lg p-2.5 w-full text-white text-xs"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold shadow-lg shadow-indigo-600/15 transition-all"
            >
              {t('updateCreds')}
            </button>
          </form>
        </div>

        {/* Right Side: Security, API Keys, details (Col-5/12) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Language Preference Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 text-xs">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-slate-850">
              <Globe className="w-4 h-4 text-indigo-400" />
              <span>{t('languageSettings')}</span>
            </h2>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              {t('languageSettingsSub')}
            </p>

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`flex-1 py-2 rounded-lg font-bold border transition-all text-center text-xs ${
                  language === 'en'
                    ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/15 hover:bg-indigo-505'
                    : 'bg-slate-950 text-slate-400 border-slate-850 hover:text-white'
                }`}
              >
                English (US)
              </button>
              <button
                type="button"
                onClick={() => setLanguage('ar')}
                className={`flex-1 py-2 rounded-lg font-bold border transition-all text-center text-xs ${
                  language === 'ar'
                    ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/15 hover:bg-indigo-550'
                    : 'bg-slate-950 text-slate-400 border-slate-850 hover:text-white'
                }`}
              >
                العربية (Arabic)
              </button>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-xs space-y-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-slate-850">
              <KeyRound className="w-4 h-4 text-indigo-400" />
              <span>{t('sandboxKeys')}</span>
            </h2>

            <div className="space-y-3">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">{t('geminiConn')}</span>
                <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-850 text-slate-300 font-mono text-[10px] flex justify-between items-center bg-slate-950">
                  <span>GEMINI_API_KEY</span>
                  <span className="text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded-sm">{t('activeLinked')}</span>
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">{t('envStatus')}</span>
                <div className="p-2.5 bg-slate-955 rounded-lg border border-slate-850 text-slate-300 font-mono text-[10px] flex justify-between items-center bg-slate-950">
                  <span>NODE_ENV</span>
                  <span className="capitalize text-indigo-400 font-bold">{t('devVite')}</span>
                </div>
              </div>
            </div>

            <p className="text-[10px] text-slate-500 leading-relaxed">
              {t('secNote')}
            </p>
          </div>

          {/* Database layout spec summary */}
          <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 space-y-3 text-xs">
            <Database className="w-5 h-5 text-indigo-400" />
            <span className="text-white font-bold block">{t('engineSpecs')}</span>
            <p className="text-slate-400 leading-relaxed text-[11px]">
              {t('engineSpecsSub')}
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};
