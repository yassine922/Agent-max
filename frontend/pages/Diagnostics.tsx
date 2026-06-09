import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { 
  Database, Cpu, Server, Activity, RefreshCw, Play, Trash2, 
  Plus, AlertTriangle, CheckCircle, Wifi, Clock, List, FileText, 
  ShieldAlert, Layers, HelpCircle, HardDriveDownload
} from 'lucide-react';

interface DiagnosticsData {
  firebaseConfigured: boolean;
  firebaseConnected: boolean;
  firestoreStatus: string;
  geminiApiStatus: string;
  backendStatus: string;
  latencyMs: number;
  counts: {
    users: number;
    organizations: number;
    accounts: number;
    campaigns: number;
    content_posts: number;
    leads: number;
    agent_tasks: number;
    notifications: number;
    activity_logs?: number;
    error_logs?: number;
  };
  errors: string[];
  environment: {
    NODE_ENV: string;
    PORT: number;
    tempDbActive: boolean;
  };
}

interface TestResults {
  status: string;
  writeLatencyMs: number;
  readLatencyMs: number;
  deleteLatencyMs: number;
  totalLatencyMs: number;
  detail: string;
}

interface ApiTestRoute {
  name: string;
  endpoint: string;
  method: string;
  status?: "pending" | "success" | "failed";
  latency?: number;
  code?: number;
}

export const Diagnostics: React.FC = () => {
  const { showToast, refreshAllData } = useApp();
  const [data, setData] = useState<DiagnosticsData | null>(null);
  const [loading, setLoading] = useState(false);
  const [testingDb, setTestingDb] = useState(false);
  const [dbTestResult, setDbTestResult] = useState<TestResults | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [wiping, setWiping] = useState(false);
  
  // Endpoint test state
  const [apiRoutes, setApiRoutes] = useState<ApiTestRoute[]>([
    { name: "User Settings Profile", endpoint: "/api/settings/profile", method: "GET" },
    { name: "Connected Accounts", endpoint: "/api/accounts", method: "GET" },
    { name: "Active Ad Campaigns", endpoint: "/api/campaigns", method: "GET" },
    { name: "Content Studio Posts", endpoint: "/api/content", method: "GET" },
    { name: "Scored Leads Hub", endpoint: "/api/leads", method: "GET" },
    { name: "AI Agent Tasks", endpoint: "/api/agent/tasks", method: "GET" },
    { name: "Systems Notifications", endpoint: "/api/notifications", method: "GET" },
    { name: "Activity Audit Logs", endpoint: "/api/logs/activity", method: "GET" },
    { name: "System Error Logs", endpoint: "/api/logs/error", method: "GET" },
    { name: "Admin Users Directory", endpoint: "/api/admin/users", method: "GET" },
    { name: "Admin Corp Directory", endpoint: "/api/admin/organizations", method: "GET" }
  ]);
  const [testingApis, setTestingApis] = useState(false);

  // Fetch stats function
  const fetchDiagnostics = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/diagnostics');
      if (res.ok) {
        const payload = await res.json();
        setData(payload);
      } else {
        showToast("Failed to fetch developers diagnostics telemetry.", "error");
      }
    } catch (e) {
      showToast("Diagnostics API endpoint of line.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDiagnostics();
  }, []);

  // Trigger Firestore check read/write sequence
  const executeFirestoreTest = async () => {
    setTestingDb(true);
    setDbTestResult(null);
    const start = Date.now();
    try {
      const res = await fetch('/api/diagnostics/test-firestore', { method: 'POST' });
      if (res.ok) {
        const payload: TestResults = await res.json();
        setDbTestResult(payload);
        if (payload.status.includes("success")) {
          showToast("Firestore response loop check passed successfully!", "success");
        } else {
          showToast(`Firestore performance test failed.`, "error");
        }
      } else {
        showToast("Failed to call Firestore test endpoint.", "error");
      }
    } catch (e) {
      showToast("Network error executing Firestore diagnostics.", "error");
    } finally {
      setTestingDb(false);
    }
  };

  // Test all registered REST endpoints
  const executeApiEndpointsTest = async () => {
    setTestingApis(true);
    
    // Set all to pending
    setApiRoutes(prev => prev.map(r => ({ ...r, status: "pending", latency: undefined, code: undefined })));
    
    const updatedRoutes = [...apiRoutes];
    for (let i = 0; i < updatedRoutes.length; i++) {
      const r = updatedRoutes[i];
      const start = Date.now();
      try {
        const res = await fetch(r.endpoint, { method: r.method });
        const latency = Date.now() - start;
        updatedRoutes[i] = {
          ...r,
          status: res.ok ? "success" : "failed",
          latency,
          code: res.status
        };
        // Update live state for responsive UI
        setApiRoutes([...updatedRoutes]);
      } catch (err) {
        updatedRoutes[i] = {
          ...r,
          status: "failed",
          latency: Date.now() - start,
          code: 500
        };
        setApiRoutes([...updatedRoutes]);
      }
    }
    showToast("REST api verification checks completed.", "success");
    setTestingApis(false);
  };

  // Create Seed Mock Data
  const triggerSeedData = async () => {
    setSeeding(true);
    try {
      const res = await fetch('/api/diagnostics/seed', { method: 'POST' });
      if (res.ok) {
        const result = await res.json();
        showToast(result.message || "Seeding complete!", "success");
        await fetchDiagnostics(); // refresh counts
        await refreshAllData(); // reload general context
      } else {
        showToast("Failed to write mock metrics.", "error");
      }
    } catch (e) {
      showToast("Connection index error seeding data.", "error");
    } finally {
      setSeeding(false);
    }
  };

  // Wipe Seed Data
  const triggerWipeData = async () => {
    if (!window.confirm("Are you sure you want to delete all sandbox campaigns, content posts, customer leads, custom tasks, and active logs?")) {
      return;
    }
    setWiping(true);
    try {
      const res = await fetch('/api/diagnostics/seed', { method: 'DELETE' });
      if (res.ok) {
        const result = await res.json();
        showToast(result.message || "Wipe complete!", "success");
        await fetchDiagnostics(); // refresh counts
        await refreshAllData(); // clear general context
      } else {
        showToast("Database wipe operation denied.", "error");
      }
    } catch (e) {
      showToast("Connection index error on wipe.", "error");
    } finally {
      setWiping(false);
    }
  };

  // Color flags helpers
  const getStatusBadge = (status: string, configured: boolean = true) => {
    if (!configured) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 text-[10.5px] font-mono">
          <Trash2 className="w-3 h-3" /> Not Found
        </span>
      );
    }
    switch (status?.toLowerCase()) {
      case 'connected':
      case 'configured':
      case 'active':
      case 'success':
      case 'simulated_success':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10.5px] font-mono">
            <CheckCircle className="w-3 h-3" /> Operational
          </span>
        );
      case 'disconnected':
      case 'temp_active':
      case 'not_configured':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10.5px] font-mono">
            <AlertTriangle className="w-3 h-3" /> Sandboxed Fallback
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20 text-[10.5px] font-mono">
            <ShieldAlert className="w-3 h-3" /> Connection Error
          </span>
        );
    }
  };

  return (
    <div className="space-y-8" id="developer-diagnostics-container">
      
      {/* Head section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-900 pb-6">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white font-mono flex items-center gap-2.5">
            <Server className="w-6 h-6 text-indigo-500" />
            Developer Diagnostics
          </h1>
          <p className="text-slate-400 text-xs mt-1 leading-relaxed">
            Verify real-time system connections, audit live Firestore data records, run query speed traces, and mock sandbox resources.
          </p>
        </div>
        
        <button 
          onClick={fetchDiagnostics}
          disabled={loading}
          className="flex items-center gap-2 font-bold text-xs bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300 hover:text-white px-4 py-2.5 rounded-xl transition-all disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-indigo-400' : ''}`} />
          Reload Telemetry
        </button>
      </div>

      {/* Main Connection Indicators (Status Bento Boxes) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Firebase Core */}
        <div className="p-5 bg-slate-900/60 border border-slate-900 rounded-2xl flex flex-col justify-between h-36">
          <div className="flex justify-between items-start">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider font-mono">Firebase Layer</span>
            <Database className="w-5 h-5 text-indigo-500" />
          </div>
          <div>
            <span className="text-sm font-bold text-slate-200 block">Configuration JSON</span>
            <div className="mt-2.5">
              {getStatusBadge(data?.firebaseConnected ? 'connected' : 'disconnected', data?.firebaseConfigured)}
            </div>
          </div>
        </div>

        {/* Firestore Database */}
        <div className="p-5 bg-slate-900/60 border border-slate-900 rounded-2xl flex flex-col justify-between h-36">
          <div className="flex justify-between items-start">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider font-mono">Cloud Firestore</span>
            <Layers className="w-5 h-5 text-purple-500" />
          </div>
          <div>
            <span className="text-sm font-bold text-slate-200 block">Persistent Database</span>
            <div className="mt-2.5">
              {getStatusBadge(data?.firestoreStatus || 'disconnected')}
            </div>
          </div>
        </div>

        {/* Gemini SDK */}
        <div className="p-5 bg-slate-900/60 border border-slate-900 rounded-2xl flex flex-col justify-between h-36">
          <div className="flex justify-between items-start">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider font-mono">Gemini AI Models</span>
            <Cpu className="w-5 h-5 text-pink-500" />
          </div>
          <div>
            <span className="text-sm font-bold text-slate-200 block">gemini-3.5-flash API</span>
            <div className="mt-2.5">
              {getStatusBadge(data?.geminiApiStatus || 'not_configured')}
            </div>
          </div>
        </div>

        {/* Backend App Node */}
        <div className="p-5 bg-slate-900/60 border border-slate-900 rounded-2xl flex flex-col justify-between h-36">
          <div className="flex justify-between items-start">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider font-mono">App Latency</span>
            <Activity className="w-5 h-5 text-emerald-500" />
          </div>
          <div>
            <span className="text-sm font-bold text-slate-200 block">API REST Response</span>
            <div className="mt-2.5 flex items-center gap-1.5 text-slate-300 font-mono text-sm font-bold">
              <Clock className="w-4 h-4 text-emerald-400" />
              {data ? `${data.latencyMs} ms` : 'Evaluating...'}
            </div>
          </div>
        </div>
      </div>

      {/* Database Inventory Counter & Operations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Collection Metrics */}
        <div className="lg:col-span-5 bg-slate-900/40 border border-slate-900 rounded-2xl p-6 space-y-5">
          <div>
            <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider block font-mono">Collections Inventory</span>
            <h2 className="text-lg font-bold text-white mt-1 leading-normal">Active Collection Counts</h2>
          </div>

          <div className="space-y-2.5">
            {data ? (
              Object.entries(data.counts).map(([col, count]) => (
                <div key={col} className="flex justify-between items-center py-2 px-3 bg-slate-950/50 border border-slate-900 rounded-xl">
                  <span className="text-xs font-mono font-bold text-slate-300 flex items-center gap-2">
                    <List className="w-3.5 h-3.5 text-slate-500" />
                    {col}
                  </span>
                  <span className="text-xs font-mono bg-slate-900 border border-slate-850 px-2.5 py-1 text-indigo-400 rounded-lg font-extrabold">
                    {count} {count === 1 ? 'record' : 'records'}
                  </span>
                </div>
              ))
            ) : (
              <div className="spy-1.5 text-center text-slate-500 text-xs py-10">
                <RefreshCw className="w-5 h-5 animate-spin mx-auto text-slate-600 mb-2" />
                Retrieving counts from server...
              </div>
            )}
          </div>
        </div>

        {/* Diagnostic Actions Arena */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Firestore Roundtrip latency check tool */}
          <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 space-y-5">
            <div>
              <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider block font-mono">Performance Tracing</span>
              <h2 className="text-lg font-bold text-white mt-1">Firestore Direct Query Self-Test</h2>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Execute a sandboxed write, read, and delete operation against Firestore storage, detailing individual latency profiles.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={executeFirestoreTest}
                disabled={testingDb}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-750 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl transition-all shadow-lg shadow-indigo-600/10"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                {testingDb ? "Benchmarking Cycles..." : "Run Firestore Self-Test"}
              </button>
            </div>

            {dbTestResult && (
              <div className="p-4 bg-slate-950/60 border border-indigo-950 rounded-xl space-y-3 animate-fade-in text-xs font-mono">
                <div className="flex justify-between items-center pb-2 border-b border-indigo-950">
                  <span className="text-indigo-400 font-bold uppercase text-[10px]">Benchmark Results</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${dbTestResult.status.includes('success') ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                    {dbTestResult.status.toUpperCase()}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-slate-300">
                  <div className="p-2 bg-slate-900 border border-slate-850 rounded-lg">
                    <span className="text-[10px] text-slate-500 block">Document Write</span>
                    <span className="text-sm font-extrabold text-white">{dbTestResult.writeLatencyMs}ms</span>
                  </div>
                  <div className="p-2 bg-slate-900 border border-slate-850 rounded-lg">
                    <span className="text-[10px] text-slate-500 block">Range Queries</span>
                    <span className="text-sm font-extrabold text-white">{dbTestResult.readLatencyMs}ms</span>
                  </div>
                  <div className="p-2 bg-slate-900 border border-slate-850 rounded-lg">
                    <span className="text-[10px] text-slate-500 block">Document Wipe</span>
                    <span className="text-sm font-extrabold text-white">{dbTestResult.deleteLatencyMs}ms</span>
                  </div>
                </div>

                <div className="flex justify-between items-center text-slate-400 text-[11px] pt-1 leading-normal">
                  <span>Cumulative latency duration:</span>
                  <span className="font-extrabold text-indigo-400">{dbTestResult.totalLatencyMs} ms</span>
                </div>
                <div className="text-[10px] text-slate-500 italic mt-1 leading-relaxed">
                  Log: {dbTestResult.detail}
                </div>
              </div>
            )}
          </div>

          {/* Seed Data Provisioning Center */}
          <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 space-y-5">
            <div>
              <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider block font-mono">Sandbox Sandbox</span>
              <h2 className="text-lg font-bold text-white mt-1">Seed Mock Data Manager</h2>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Generate or clear high-quality test data records across database collections. Ideal to quickly fill dashboard statistics, mock feeds, leads checklists, and AI pipeline charts for a live app simulation.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={triggerSeedData}
                disabled={seeding || wiping}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl transition-all shadow-lg shadow-emerald-600/10"
              >
                <Plus className="w-3.5 h-3.5" />
                {seeding ? "Generating Mock Records..." : "Provision Mock Seeds"}
              </button>

              <button
                onClick={triggerWipeData}
                disabled={seeding || wiping}
                className="flex items-center gap-2 bg-slate-900 hover:bg-red-950/20 hover:text-red-400 border border-slate-800 hover:border-red-900/30 text-slate-300 font-extrabold text-xs px-4 py-2.5 rounded-xl transition-all"
              >
                <Trash2 className="w-3.5 h-3.5 text-slate-400" />
                {wiping ? "Wiping Database..." : "Wipe Mock Records"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* REST API verification arena */}
      <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider block font-mono">Services Compliance</span>
            <h2 className="text-lg font-bold text-white mt-1">REST API Route Verification Checks</h2>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Verify response codes and response latency of our platform core backend directories from your current browser environment.
            </p>
          </div>
          
          <button
            onClick={executeApiEndpointsTest}
            disabled={testingApis}
            className="flex items-center gap-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300 font-extrabold text-xs px-4.5 py-2.5 rounded-xl self-start transition-all"
          >
            <Activity className="w-4 h-4 text-indigo-400" />
            {testingApis ? "Auditing API Suite..." : "Audit REST Endpoints"}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {apiRoutes.map((route, idx) => (
            <div key={idx} className="p-3.5 bg-slate-950/40 border border-slate-900 rounded-xl flex items-center justify-between gap-2 text-xs font-mono">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-500 block uppercase font-bold">{route.name}</span>
                <span className="text-[10.5px] text-slate-300 font-semibold block">{route.endpoint}</span>
              </div>
              <div className="text-right space-y-1">
                {route.status ? (
                  <>
                    <span className={`inline-block px-1.5 py-0.5 rounded text-[9.5px] font-bold ${route.status === 'success' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                      {route.code ? `HTTP ${route.code}` : route.status.toUpperCase()}
                    </span>
                    <span className="text-[9.5px] text-slate-500 block">{route.latency} ms</span>
                  </>
                ) : (
                  <span className="text-slate-500 italic text-[11px]">Unverified</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Configuration Logs & Diagnostic Advice Section */}
      <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 space-y-5">
        <div>
          <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider block font-mono">Logs & Guidance</span>
          <h2 className="text-lg font-bold text-white mt-1">Integration Status & External Configurations</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed">
          
          {/* Active Runtime Alarms */}
          <div className="p-4 bg-slate-950/60 border border-slate-900 rounded-xl space-y-3">
            <span className="text-xs font-extrabold text-slate-300 uppercase tracking-wide flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-yellow-500" />
              Active System Advice
            </span>

            <div className="space-y-2 text-slate-400 font-mono text-[11px]">
              {data && data.errors.length > 0 ? (
                data.errors.map((err, i) => (
                  <div key={i} className="flex gap-2 text-yellow-400/90 leading-tight">
                    <span className="text-slate-500 font-extrabold shrink-0">•</span>
                    <span>{err}</span>
                  </div>
                ))
              ) : (
                <div className="text-emerald-400 flex items-center gap-1.5 font-bold">
                  <CheckCircle className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                  Prerequisites verified. No diagnostic anomalies reported.
                </div>
              )}
            </div>
          </div>

          {/* Setup requirements recommendations */}
          <div className="p-4 bg-slate-950/60 border border-slate-900 rounded-xl space-y-3 text-slate-400">
            <span className="text-xs font-extrabold text-slate-300 uppercase tracking-wide flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-indigo-400" />
              Key Platform Integrations
            </span>

            <div className="space-y-3 text-[11.5px] leading-relaxed">
              <div>
                <span className="font-extrabold text-slate-200 block">1. Social & Ad channels setup</span>
                <p className="mt-0.5">
                  Meta, Instagram, and Google Ads feeds operate inside structured sandbox memory maps. Connecting a real account requires active developer tokens and client authentication scopes.
                </p>
              </div>
              
              <div>
                <span className="font-extrabold text-slate-200 block">2. Firebase / Google Cloud Console</span>
                <p className="mt-0.5">
                  Firebase rules are configured to protect customer profiles. To access Gmail notifications or calendar integrations, developers must configure oauth credentials inside Settings panels.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};
