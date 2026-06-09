import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext.tsx';
import { 
  Users, ShieldAlert, Cpu, Terminal, Key, Plus, RefreshCw, 
  Trash2, Landmark, CheckCircle, Database, AlertCircle, AlertTriangle 
} from 'lucide-react';

interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: string;
  organizationId: string;
}

interface OrgRecord {
  id: string;
  name: string;
  tier: string;
}

interface ActivityLog {
  id: string;
  action: string;
  category: string;
  user: string;
  details: string;
  createdAt: string;
}

interface ErrorLog {
  id: string;
  message: string;
  stack?: string;
  source: 'backend' | 'frontend';
  createdAt: string;
}

export const AdminDashboard: React.FC = () => {
  const { showToast } = useApp();
  
  // Tab control inside admin dashboard
  const [subTab, setSubTab] = useState<'users' | 'activity' | 'errors'>('users');
  
  // Data lists state
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [orgs, setOrgs] = useState<OrgRecord[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [errorLogs, setErrorLogs] = useState<ErrorLog[]>([]);
  
  // Loading indicators
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [registering, setRegistering] = useState(false);
  
  // Registration form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Administrator');
  const [orgName, setOrgName] = useState('');
  const [regResult, setRegResult] = useState<any>(null);

  // Fetch core admin directories
  const fetchDirectories = async () => {
    setLoadingUsers(true);
    try {
      const [uRes, oRes] = await Promise.all([
        fetch('/api/admin/users'),
        fetch('/api/admin/organizations')
      ]);
      
      if (uRes.ok && oRes.ok) {
        setUsers(await uRes.json());
        setOrgs(await oRes.json());
      } else {
        showToast("Failed to fetch admin system directories.", "error");
      }
    } catch (e) {
      showToast("Backend directory service offline.", "error");
    } finally {
      setLoadingUsers(false);
    }
  };

  // Fetch logging feeds
  const fetchLogs = async () => {
    setLoadingLogs(true);
    try {
      const [actRes, errRes] = await Promise.all([
        fetch('/api/logs/activity'),
        fetch('/api/logs/error')
      ]);
      
      if (actRes.ok && errRes.ok) {
        setActivityLogs(await actRes.json());
        setErrorLogs(await errRes.json());
      } else {
        showToast("Failed to retrieve platform log feeds.", "error");
      }
    } catch (e) {
      showToast("Logging controller endpoint offline.", "error");
    } finally {
      setLoadingLogs(false);
    }
  };

  useEffect(() => {
    fetchDirectories();
    fetchLogs();
  }, [subTab]);

  // Handle Auth register submission
  const handleRegisterUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) {
      showToast("Please provide all required fields.", "error");
      return;
    }
    
    setRegistering(true);
    setRegResult(null);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role, organizationName: orgName })
      });
      
      const payload = await res.json();
      if (res.ok) {
        showToast("Firebase Auth user registered successfully!", "success");
        setRegResult(payload);
        // Reset form fields
        setName('');
        setEmail('');
        setPassword('');
        setOrgName('');
        // Refresh Lists
        fetchDirectories();
        fetchLogs();
      } else {
        showToast(payload.error || "Firebase authentication creation rejected.", "error");
        // Log this frontend caught exception
        await logFrontendError(`Auth registration UI rejected: ${payload.error || 'Server error'}`);
      }
    } catch (err: any) {
      showToast("Network exception during Firebase Auth.", "error");
      await logFrontendError(`Network exception during registration: ${err.message}`);
    } finally {
      setRegistering(false);
    }
  };

  // Trigger simulated client/frontend error log
  const raiseFrontendErrorMock = async () => {
    try {
      const fakeErrorMsg = `Client UI Exception: ReferenceError: activeCampaignMap is not defined at index.tsx:${Math.floor(Math.random() * 200) + 10}`;
      const res = await fetch('/api/logs/error', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: fakeErrorMsg,
          stack: `at renderView (App.tsx:92)\nat onClick (AdminDashboard.tsx:294)\nat HTMLButtonElement.dispatchEvent`,
          source: 'frontend'
        })
      });
      if (res.ok) {
        showToast("Frontend error report dispatched to logging engine.", "success");
        fetchLogs();
      }
    } catch (e) {
      showToast("Dispatched telemetry report failed.", "error");
    }
  };

  // Internal helper to record frontend error
  const logFrontendError = async (msg: string) => {
    try {
      await fetch('/api/logs/error', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg, source: 'frontend', stack: 'Active UI Stack capture' })
      });
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-8 animate-fade-in text-slate-100">
      
      {/* Title & Stats */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-900 pb-5">
        <div>
          <span className="text-xs font-bold text-indigo-400 font-mono uppercase tracking-wider block">Enterprise Admin Gate</span>
          <h1 className="text-3xl font-black text-white mt-1.5 tracking-tight">Admin System Dashboard</h1>
          <p className="text-sm text-slate-400 mt-1 leading-relaxed">
            Manage users with real Firebase Authentication, verify organizations, and trace real-time system logs.
          </p>
        </div>
        
        <div className="flex gap-3">
          <button
            onClick={() => {
              fetchDirectories();
              fetchLogs();
              showToast("Forced administrative cache refresh complete.", "info");
            }}
            className="flex items-center gap-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300 font-extrabold text-xs px-4 py-2.5 rounded-xl transition-all"
          >
            <RefreshCw className="w-4 h-4 text-indigo-400" />
            Refresh Feeds
          </button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-500 font-extrabold font-mono uppercase tracking-wider block">Verified Users</span>
            <span className="text-2xl font-black text-white mt-1 block font-mono">{users.length}</span>
          </div>
          <div className="p-3 bg-indigo-500/10 rounded-xl">
            <Users className="w-5 h-5 text-indigo-400" />
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-500 font-extrabold font-mono uppercase tracking-wider block">Organizations</span>
            <span className="text-2xl font-black text-white mt-1 block font-mono">{orgs.length}</span>
          </div>
          <div className="p-3 bg-emerald-500/10 rounded-xl">
            <Landmark className="w-5 h-5 text-emerald-400" />
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-500 font-extrabold font-mono uppercase tracking-wider block">Activity Logs</span>
            <span className="text-2xl font-black text-white mt-1 block font-mono">{activityLogs.length}</span>
          </div>
          <div className="p-3 bg-amber-500/10 rounded-xl">
            <Terminal className="w-5 h-5 text-amber-400" />
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-500 font-extrabold font-mono uppercase tracking-wider block">Logged Faults</span>
            <span className="text-2xl font-black text-white mt-1 block font-mono">{errorLogs.length}</span>
          </div>
          <div className="p-3 bg-rose-500/10 rounded-xl">
            <ShieldAlert className="w-5 h-5 text-rose-400" />
          </div>
        </div>
      </div>

      {/* Main Sections Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Creation Auth Workspace */}
        <div className="lg:col-span-5 bg-slate-900/40 border border-slate-900 rounded-2xl p-6 space-y-6">
          <div>
            <span className="text-xs font-bold text-indigo-400 font-mono uppercase tracking-wider">Authentication Core</span>
            <h2 className="text-xl font-bold text-white mt-1">Register Real Firebase Auth User</h2>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Creates a secure profile both inside Firebase Auth system and writes record directly to Firestore users collection in a single transaction.
            </p>
          </div>

          <form onSubmit={handleRegisterUser} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10.5px] uppercase font-mono font-bold text-slate-400">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Jane Doe"
                className="w-full bg-slate-950/70 border border-slate-850 px-3.5 py-2.5 text-xs rounded-xl focus:border-indigo-500 text-slate-200"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10.5px] uppercase font-mono font-bold text-slate-400">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="jane.doe@enterprise.com"
                className="w-full bg-slate-950/70 border border-slate-850 px-3.5 py-2.5 text-xs rounded-xl focus:border-indigo-500 text-slate-200"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10.5px] uppercase font-mono font-bold text-slate-400">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-950/70 border border-slate-850 px-3.5 py-2.5 text-xs rounded-xl focus:border-indigo-500 text-slate-200"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10.5px] uppercase font-mono font-bold text-slate-400">System Role</label>
                <select
                  value={role}
                  onChange={e => setRole(e.target.value)}
                  className="w-full bg-slate-950/70 border border-slate-850 px-3 py-2.5 text-xs rounded-xl focus:border-indigo-500 text-slate-300"
                >
                  <option value="Administrator">Administrator</option>
                  <option value="Marketing Manager">Marketing Manager</option>
                  <option value="Business Analyst">Business Analyst</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10.5px] uppercase font-mono font-bold text-slate-400">Corporate Name</label>
                <input
                  type="text"
                  value={orgName}
                  onChange={e => setOrgName(e.target.value)}
                  placeholder="Zenith Agency"
                  className="w-full bg-slate-950/70 border border-slate-850 px-3.5 py-2.5 text-xs rounded-xl focus:border-indigo-500 text-slate-200"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={registering}
              className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-850 text-white font-extrabold text-xs px-4 py-3 rounded-xl transition-all shadow-lg shadow-indigo-600/10"
            >
              <Key className="w-3.5 h-3.5" />
              {registering ? "Running Firebase Authentication..." : "Generate Authenticated User"}
            </button>
          </form>

          {/* Registration response results card */}
          {regResult && (
            <div className="p-4 bg-slate-950/80 border border-indigo-950 rounded-xl space-y-3 font-mono text-[11px] animate-slide-in">
              <div className="flex items-center gap-1.5 text-emerald-400 font-bold uppercase text-[9.5px]">
                <CheckCircle className="w-4 h-4" />
                Auth User Successfully Created
              </div>
              <div className="space-y-1 text-slate-300 leading-normal">
                <div className="flex justify-between border-b border-indigo-950/50 pb-1">
                  <span className="text-slate-500">UID:</span>
                  <span className="text-slate-200 font-bold text-right break-all max-w-[200px]">{regResult.user.id}</span>
                </div>
                <div className="flex justify-between border-b border-indigo-950/50 pb-1">
                  <span className="text-slate-500">Email:</span>
                  <span className="text-slate-200 font-bold">{regResult.user.email}</span>
                </div>
                <div className="flex justify-between border-b border-indigo-950/50 pb-1">
                  <span className="text-slate-500">Organization Id:</span>
                  <span className="text-slate-200">{regResult.user.organizationId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Status:</span>
                  <span className="text-emerald-400 font-bold">{regResult.creationStatus}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Tabbed Log Terminal and Directories */}
        <div className="lg:col-span-7 flex flex-col space-y-4">
          
          {/* Section Navigation Headers */}
          <div className="flex border-b border-slate-900 pb-0 gap-1.5">
            <button
              onClick={() => setSubTab('users')}
              className={`px-4.5 py-3 text-xs font-bold tracking-tight border-b-2 transition-all ${subTab === 'users' ? 'border-indigo-500 text-white bg-slate-900/30' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
            >
              Directors & Users
            </button>
            <button
              onClick={() => setSubTab('activity')}
              className={`px-4.5 py-3 text-xs font-bold tracking-tight border-b-2 transition-all ${subTab === 'activity' ? 'border-indigo-500 text-white bg-slate-900/30' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
            >
              Activity Audit Registry
            </button>
            <button
              onClick={() => setSubTab('errors')}
              className={`px-4.5 py-3 text-xs font-bold tracking-tight border-b-2 transition-all ${subTab === 'errors' ? 'border-slate-500 text-rose-400 ' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
            >
              System Fault Logging
            </button>
          </div>

          <div className="bg-slate-900/20 border border-slate-900 rounded-2xl p-6 min-h-[460px] flex flex-col">
            
            {/* View Sub-Tab Users & Orgs */}
            {subTab === 'users' && (
              <div className="space-y-6 flex-1 flex flex-col">
                <div>
                  <h3 className="text-base font-bold text-white">Registered Users & Corporations</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    System directory loaded currently from Firestore datasets or live local database contexts.
                  </p>
                </div>

                {loadingUsers ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-slate-500 text-xs py-20">
                    <RefreshCw className="w-6 h-6 animate-spin text-slate-600 mb-2" />
                    Querying system catalog...
                  </div>
                ) : (
                  <div className="space-y-4 flex-1">
                    <div className="space-y-2">
                      <span className="text-[10px] uppercase font-extrabold font-mono tracking-wider text-slate-500 block">User Access Records</span>
                      {users.length === 0 ? (
                        <div className="p-4 bg-slate-950/30 border border-slate-900 rounded-xl text-center text-xs text-slate-500 italic">
                          No users registered in directory database collections.
                        </div>
                      ) : (
                        users.map((u, i) => (
                          <div key={i} className="p-3.5 bg-slate-950/40 border border-slate-900 rounded-xl flex items-center justify-between gap-3 text-xs leading-normal">
                            <div>
                              <span className="font-extrabold text-slate-200 block">{u.name}</span>
                              <span className="text-[10.5px] text-slate-400 font-mono block mt-0.5">{u.email}</span>
                            </div>
                            <div className="text-right">
                              <span className="inline-block px-2 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-950/20 rounded font-mono font-bold text-[9px]">
                                {u.role}
                              </span>
                              <span className="text-[9px] text-slate-500 font-mono block mt-0.5">UID: {u.id.substring(0, 10)}...</span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="space-y-2 pt-4">
                      <span className="text-[10px] uppercase font-extrabold font-mono tracking-wider text-slate-500 block">Tenant Organizations</span>
                      {orgs.length === 0 ? (
                        <div className="p-4 bg-slate-950/30 border border-slate-900 rounded-xl text-center text-xs text-slate-500 italic">
                          No tenant corporations loaded yet.
                        </div>
                      ) : (
                        orgs.map((o, i) => (
                          <div key={i} className="p-3.5 bg-slate-950/40 border border-slate-900 rounded-xl flex items-center justify-between gap-3 text-xs">
                            <span className="font-extrabold text-slate-200">{o.name}</span>
                            <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-950/20 rounded font-mono font-bold text-[9px] uppercase">
                              {o.tier} Tier
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* View Sub-Tab Activity Registry */}
            {subTab === 'activity' && (
              <div className="space-y-5 flex-1 flex flex-col">
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <h3 className="text-base font-bold text-white">Central Operations Audit Log</h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Sequential trace logs storing all critical and authenticated database transactions.
                    </p>
                  </div>
                </div>

                {loadingLogs ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-slate-500 text-xs py-20">
                    <RefreshCw className="w-6 h-6 animate-spin text-slate-600 mb-2" />
                    Connecting audit storage stream...
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col">
                    <div className="flex-1 max-h-[360px] overflow-y-auto space-y-2.5 font-mono text-[10.5px] leading-relaxed pr-1 scrollbar-thin">
                      {activityLogs.length === 0 ? (
                        <div className="p-4 bg-slate-950/30 border border-slate-900 rounded-xl text-center text-slate-500 italic">
                          Audit registry is empty. Trigger active business operations.
                        </div>
                      ) : (
                        activityLogs.map((log) => (
                          <div key={log.id} className="p-3 bg-slate-950/60 border border-slate-900 rounded-xl space-y-1.5">
                            <div className="flex justify-between items-center text-[9.5px]">
                              <span className="text-indigo-400 font-extrabold uppercase bg-indigo-950/20 border border-indigo-950/30 px-1.5 py-0.5 rounded">
                                {log.category} • {log.action}
                              </span>
                              <span className="text-slate-500">{new Date(log.createdAt).toLocaleString()}</span>
                            </div>
                            <p className="text-slate-300 font-semibold">{log.details}</p>
                            <div className="text-[9.5px] text-slate-500">
                              Operator: <span className="text-slate-400 font-bold">{log.user}</span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* View Sub-Tab Fault Logs */}
            {subTab === 'errors' && (
              <div className="space-y-5 flex-1 flex flex-col">
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <h3 className="text-base font-bold text-white">Security & Execution Error Log</h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Catches and lists backend runtime exceptions or front-end client stack trace alerts.
                    </p>
                  </div>

                  <button
                    onClick={raiseFrontendErrorMock}
                    className="flex items-center gap-1 px-3 py-1.5 bg-rose-600 hover:bg-rose-500 transition-colors text-white font-extrabold text-[10px] rounded-lg shrink-0 shadow-lg shadow-rose-600/10"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Simulate UI Failure
                  </button>
                </div>

                {loadingLogs ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-slate-500 text-xs py-20">
                    <RefreshCw className="w-6 h-6 animate-spin text-slate-600 mb-2" />
                    Syncing diagnostic telemetry logs...
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col">
                    <div className="flex-1 max-h-[360px] overflow-y-auto space-y-2.5 font-mono text-[10px] leading-relaxed pr-1 scrollbar-thin">
                      {errorLogs.length === 0 ? (
                        <div className="p-4 bg-slate-950/30 border border-slate-900 rounded-xl text-center text-slate-500 italic">
                          Perfect code health! No exceptions registered on logs.
                        </div>
                      ) : (
                        errorLogs.map((err) => (
                          <div key={err.id} className="p-3 bg-red-950/10 border border-red-950/20 hover:border-red-900/30 rounded-xl space-y-2.5">
                            <div className="flex justify-between items-center text-[9px]">
                              <span className={`px-1.5 py-0.5 rounded font-extrabold uppercase ${err.source === 'backend' ? 'bg-amber-600/15 text-amber-500 border border-amber-950/30' : 'bg-rose-600/15 text-rose-500 border border-rose-950/30'}`}>
                                {err.source} error
                              </span>
                              <span className="text-slate-500">{new Date(err.createdAt).toLocaleString()}</span>
                            </div>
                            
                            <div>
                              <p className="text-rose-400/90 font-bold leading-normal">{err.message}</p>
                              {err.stack && (
                                <pre className="mt-1.5 p-2 bg-slate-955 border border-slate-950 rounded text-[9px] text-slate-500 break-all overflow-x-auto whitespace-pre-wrap leading-tight">
                                  {err.stack}
                                </pre>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

          </div>
        </div>

      </div>

    </div>
  );
};
