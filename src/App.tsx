import React, { useState } from 'react';
import { AppProvider, useApp } from '../frontend/context/AppContext.tsx';
import { Dashboard } from '../frontend/pages/Dashboard.tsx';
import { Campaigns } from '../frontend/pages/Campaigns.tsx';
import { ContentStudio } from '../frontend/pages/ContentStudio.tsx';
import { Leads } from '../frontend/pages/Leads.tsx';
import { ConnectedAccounts } from '../frontend/pages/ConnectedAccounts.tsx';
import { AgentCenter } from '../frontend/pages/AgentCenter.tsx';
import { Analytics } from '../frontend/pages/Analytics.tsx';
import { Billing } from '../frontend/pages/Billing.tsx';
import { Settings } from '../frontend/pages/Settings.tsx';
import { Diagnostics } from '../frontend/pages/Diagnostics.tsx';
import { AdminDashboard } from '../frontend/pages/AdminDashboard.tsx';

import { 
  LayoutDashboard, Megaphone, PenTool, Users, Share2, 
  Sparkles, BarChart3, CreditCard, Sliders, Bell, ListTodo,
  Moon, Sun, Menu, X, LogOut, CheckCircle, AlertOctagon, Info,
  Activity
} from 'lucide-react';

const MainLayout: React.FC = () => {
  const { 
    activeTab, setActiveTab, notifications, clearNotifications, 
    user, organization, toasts, isLoading, language, setLanguage, t 
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNotificationsDropdown, setShowNotificationsDropdown] = useState(false);

  // Navigation Links definition
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'campaigns', label: 'Ad Campaigns', icon: Megaphone },
    { id: 'content', label: 'Content Studio', icon: PenTool },
    { id: 'leads', label: 'Leads Hub', icon: Users },
    { id: 'channels', label: 'Connected Feeds', icon: Share2 },
    { id: 'agent', label: 'AI Agent Command', icon: Sparkles },
    { id: 'analytics', label: 'Analytic Center', icon: BarChart3 },
    { id: 'billing', label: 'SaaS Billing', icon: CreditCard },
    { id: 'settings', label: 'System Settings', icon: Sliders },
    { id: 'diagnostics', label: 'Dev Diagnostics', icon: Activity },
    { id: 'admin', label: 'Admin Dashboard', icon: ListTodo },
  ];

  // Render correct page view
  const renderView = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'campaigns': return <Campaigns />;
      case 'content': return <ContentStudio />;
      case 'leads': return <Leads />;
      case 'channels': return <ConnectedAccounts />;
      case 'agent': return <AgentCenter />;
      case 'analytics': return <Analytics />;
      case 'billing': return <Billing />;
      case 'settings': return <Settings />;
      case 'diagnostics': return <Diagnostics />;
      case 'admin': return <AdminDashboard />;
      default: return <Dashboard />;
    }
  };

  const activeAlerts = notifications.filter(n => !n.read);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans antialiased select-none selection:bg-indigo-500/30 selection:text-white">
      
      {/* Top Header Bar */}
      <header className="sticky top-0 z-50 bg-slate-955/80 backdrop-blur-md border-b border-slate-900 flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 hover:bg-slate-900 rounded-lg lg:hidden"
          >
            {mobileMenuOpen ? <X className="w-5 h-5 text-slate-300" /> : <Menu className="w-5 h-5 text-slate-300" />}
          </button>
          
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-linear-to-r from-indigo-500 to-indigo-600 rounded-lg text-white font-black text-xs font-mono tracking-widest uppercase">
              AMP
            </span>
            <span className="font-extrabold tracking-tight text-white font-mono text-sm hidden sm:inline">
              {t('branding')}
            </span>
          </div>
        </div>

        {/* Action Controls Side */}
        <div className="flex items-center gap-4">
          
          {/* Quick Language Switcher Button Group */}
          <div className="flex bg-slate-900 border border-slate-800 rounded-xl p-0.5" id="language-switcher">
            <button
              id="lang-ar-btn"
              onClick={() => setLanguage('ar')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                language === 'ar' 
                  ? 'bg-indigo-600 text-white shadow-xs' 
                  : 'text-slate-400 hover:text-slate-205'
              }`}
            >
              عربي
            </button>
            <button
              id="lang-en-btn"
              onClick={() => setLanguage('en')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                language === 'en' 
                  ? 'bg-indigo-600 text-white shadow-xs' 
                  : 'text-slate-400 hover:text-slate-205'
              }`}
            >
              EN
            </button>
          </div>
          
          {/* Notification Alert Trigger */}
          <div className="relative">
            <button 
              onClick={() => setShowNotificationsDropdown(!showNotificationsDropdown)}
              className="p-2 hover:bg-slate-950 border border-slate-900 rounded-xl text-slate-400 hover:text-white transition-colors relative"
            >
              <Bell className="w-4 h-4" />
              {activeAlerts.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-indigo-600 text-[9px] font-bold rounded-full flex items-center justify-center text-white font-mono animate-pulse">
                  {activeAlerts.length}
                </span>
              )}
            </button>

            {/* Notifications Dropdown Tray */}
            {showNotificationsDropdown && (
              <div className="absolute right-0 mt-3 w-80 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-4 space-y-4 animate-fade-in text-xs z-[100] ltr:right-0 rtl:left-0 rtl:right-auto">
                <div className="flex justify-between items-center pb-2 border-b border-slate-850">
                  <span className="font-bold text-white uppercase tracking-wider">{t('alertCenter')} ({activeAlerts.length})</span>
                  {activeAlerts.length > 0 && (
                    <button 
                      onClick={() => {
                        clearNotifications();
                        setShowNotificationsDropdown(false);
                      }}
                      className="text-indigo-400 hover:text-indigo-300 font-semibold"
                    >
                      {t('clearAll')}
                    </button>
                  )}
                </div>

                <div className="divide-y divide-slate-850 max-h-56 overflow-y-auto space-y-2">
                  {notifications.length === 0 ? (
                    <div className="p-4 text-center text-slate-500">{t('noAlerts')}</div>
                  ) : (
                    notifications.map((notif) => (
                      <div key={notif.id} className="py-2.5 flex items-start gap-2.5">
                        <span className="mt-0.5 shrink-0 text-indigo-400">
                          {notif.type === 'success' ? <CheckCircle className="w-3.5 h-3.5" /> : <Info className="w-3.5 h-3.5" />}
                        </span>
                        <div>
                          <span className="font-bold text-slate-200 block">{notif.title}</span>
                          <span className="text-[10.5px] text-slate-400 leading-relaxed block mt-0.5">{notif.message}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User profile identifier block */}
          <div className="hidden md:flex items-center gap-3 border-s border-slate-900 ps-4">
            <div className="text-right">
              <span className="text-sm font-bold text-white block">{user?.name || 'Houcine'}</span>
              <span className="text-[10px] text-slate-400 font-medium tracking-wide uppercase font-mono block">
                {organization?.name || 'Zenith Leather LLC'}
              </span>
            </div>
            
            <div className="w-9 h-9 bg-linear-to-tr from-indigo-500 to-indigo-600 rounded-xl flex items-center justify-center font-bold text-white text-sm shadow-md shadow-indigo-600/10 shrink-0">
              {(user?.name || 'H').charAt(0)}
            </div>
          </div>

        </div>
      </header>

      {/* Main Structural Body */}
      <div className="flex-1 flex relative">
        
        {/* Desktop Left Sidebar Panel */}
        <aside className="w-64 border-e border-slate-900 bg-slate-955/60 p-5 shrink-0 hidden lg:flex flex-col justify-between" id="desktop-sidebar">
          <div className="space-y-6">
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block px-3">
              {t('marketingSuite')}
            </span>

            <nav className="space-y-1.5 text-xs text-slate-400">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isSelected = activeTab === item.id || (item.id === 'channels' && activeTab === 'channels');
                return (
                  <button
                    key={item.id}
                    id={`nav-item-${item.id}`}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-bold transition-all text-start ${
                      isSelected
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10'
                        : 'hover:bg-slate-900 hover:text-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{t(item.id)}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Sidebar bottom indicator */}
          <div className="p-3 bg-linear-to-b from-slate-900/40 to-slate-950/40 border border-slate-900 rounded-2xl flex items-center gap-2.5 text-[11px]">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>
            <div className="truncate">
              <span className="text-slate-200 font-bold block truncate">{t('geminiCloudGate')}</span>
              <span className="text-[9.5px] text-slate-500 block truncate">Models: gemini-2.0-flash</span>
            </div>
          </div>
        </aside>

        {/* Mobile menu overlay */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-40 lg:hidden bg-slate-955/95 backdrop-blur-md p-6 space-y-6 flex flex-col justify-between animate-fade-in" id="mobile-sidebar">
            <div className="space-y-6">
              <div className="flex justify-between items-center pb-3 border-b border-slate-900">
                <span className="text-sm font-bold text-white uppercase tracking-wider">{t('branding')}</span>
                <button 
                  id="close-mobile-menu"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 hover:bg-slate-900 rounded-lg"
                >
                  <X className="w-5 h-5 text-slate-200" />
                </button>
              </div>

              <nav className="space-y-2 text-xs">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      id={`mobile-nav-item-${item.id}`}
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg text-sm font-bold transition-all ${
                        activeTab === item.id
                          ? 'bg-indigo-600 text-white'
                          : 'text-slate-300 hover:bg-slate-900'
                      }`}
                    >
                      <Icon className="w-5 h-5 animate-pulse" />
                      <span>{t(item.id)}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Profile info on mobile bottom */}
            <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center font-bold text-white">
                {(user?.name || 'H').charAt(0)}
              </div>
              <div>
                <span className="font-bold text-white block">{user?.name}</span>
                <span className="text-[10.5px] text-slate-400 block">{user?.email}</span>
              </div>
            </div>
          </div>
        )}

        {/* Content Viewstage Area */}
        <main className="flex-1 p-6 md:p-8 lg:p-10 max-h-[calc(100vh-73px)] overflow-y-auto">
          {isLoading && (
            <div className="fixed top-[73px] left-0 right-0 h-0.5 bg-slate-900 z-50 overflow-hidden">
              <div className="h-full bg-indigo-500 animate-[loadingBar_1.8s_ease-in-out_infinite] w-2/5"></div>
            </div>
          )}
          
          <div className="max-w-7xl mx-auto pb-12">
            {renderView()}
          </div>
        </main>

      </div>

      {/* Live Alert Status Notification Toasts Stack */}
      <div className="fixed bottom-6 right-6 z-[200] flex flex-col gap-3">
        {toasts.map((t) => (
          <div 
            key={t.id} 
            className={`p-4 rounded-xl border shadow-xl flex items-center gap-2.5 animate-fade-in text-xs font-semibold ${
              t.type === 'success' 
                ? 'bg-slate-900 border-emerald-500/25 text-emerald-400' 
                : t.type === 'error'
                ? 'bg-slate-900 border-red-500/25 text-red-400'
                : 'bg-slate-900 border-indigo-500/25 text-indigo-400'
            }`}
          >
            {t.type === 'success' ? (
              <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400" />
            ) : t.type === 'error' ? (
              <AlertOctagon className="w-4 h-4 shrink-0 text-red-400" />
            ) : (
              <Info className="w-4 h-4 shrink-0 text-indigo-400" />
            )}
            <span>{t.message}</span>
          </div>
        ))}
      </div>

    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
