import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  ShieldCheck, 
  Activity, 
  HardDrive, 
  RefreshCw, 
  AlertTriangle, 
  Search, 
  Database
} from 'lucide-react';

function App() {
  const [logs, setLogs] = useState([]);
  const [filteredLogs, setFilteredLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL'); // ALL, NORMAL, ANOMALY
  const [refreshing, setRefreshing] = useState(false);

  const fetchLogs = async () => {
    setRefreshing(true);
    try {
      const response = await fetch('http://localhost:8000/api/logs');
      if (!response.ok) {
        throw new Error('Failed to fetch system logs');
      }
      const data = await response.json();
      setLogs(data);
      setFilteredLogs(data);
      setError(null);
    } catch (err) {
      console.error(err);
      setError('Cannot connect to anomaly detection API. Make sure the backend is running.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  useEffect(() => {
    let result = logs;
    
    // Apply search filter
    if (searchTerm.trim() !== '') {
      const searchLower = searchTerm.toLowerCase();
      result = result.filter(log => 
        log.user_id.toLowerCase().includes(searchLower) ||
        log.endpoint_ip.toLowerCase().includes(searchLower) ||
        log.action_status.toLowerCase().includes(searchLower)
      );
    }
    
    // Apply status filter
    if (statusFilter === 'ANOMALY') {
      result = result.filter(log => log.is_anomaly);
    } else if (statusFilter === 'NORMAL') {
      result = result.filter(log => !log.is_anomaly);
    }
    
    setFilteredLogs(result);
  }, [searchTerm, statusFilter, logs]);

  const anomaliesCount = logs.filter(log => log.is_anomaly).length;
  const totalLogs = logs.length;
  const normalCount = totalLogs - anomaliesCount;
  
  // Calculate highest data transfer
  const maxTransfer = logs.length > 0 
    ? Math.max(...logs.map(log => log.data_transfer_mb)) 
    : 0;

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleString();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-red-500 selection:text-white">
      {/* Top Navigation */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-red-950/80 border border-red-500/30 rounded-lg text-red-500">
              <Activity className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
                AEGIS <span className="text-[10px] bg-red-500/10 text-red-400 border border-red-500/20 px-2 py-0.5 rounded-full font-mono uppercase tracking-widest">PROTOTYPE</span>
              </h1>
              <p className="text-xs text-slate-400">Cyber Resilience & Anomaly Monitor</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-xs font-mono text-slate-400 border border-slate-800 bg-slate-950 px-3 py-1.5 rounded-lg">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
              <span>ENGINE: ONLINE</span>
            </div>
            <button 
              onClick={fetchLogs} 
              disabled={refreshing}
              className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-lg text-xs font-medium transition-colors border border-slate-700 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`h-3 w-3 ${refreshing ? 'animate-spin' : ''}`} />
              Scan Now
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        
        {/* Warning Banner */}
        {anomaliesCount > 0 && (
          <div className="bg-red-950/60 border-2 border-red-500/50 rounded-xl p-4 flex items-start gap-4 shadow-[0_0_20px_rgba(239,68,68,0.15)]">
            <div className="p-3 bg-red-500 text-white rounded-lg animate-pulse shrink-0">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <h3 className="text-md font-bold text-red-200">CRITICAL ANOMALY ALERT</h3>
              <p className="text-sm text-red-300 mt-1">
                Aegis Anomaly Engine has identified <strong className="underline">{anomaliesCount} behavioral deviations</strong> in the active data streams. Large data transfer volumes or unusual access vectors have been flagged.
              </p>
            </div>
            <div className="text-xs font-mono text-red-400 border border-red-500/20 bg-red-950/80 px-3 py-1 rounded-lg hidden sm:block">
              THREAT LEVEL: HIGH
            </div>
          </div>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: System Status */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 relative overflow-hidden backdrop-blur-sm">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-semibold text-slate-400 tracking-wider uppercase">System Health</p>
                <h3 className={`text-xl font-bold mt-2 ${anomaliesCount > 0 ? 'text-red-400 animate-pulse' : 'text-emerald-400'}`}>
                  {anomaliesCount > 0 ? 'UNDER COMPROMISE' : 'SECURE'}
                </h3>
              </div>
              <div className={`p-2.5 rounded-lg border ${anomaliesCount > 0 ? 'bg-red-950/50 border-red-500/30 text-red-400' : 'bg-emerald-950/50 border-emerald-500/30 text-emerald-400'}`}>
                {anomaliesCount > 0 ? <ShieldAlert className="h-5 w-5" /> : <ShieldCheck className="h-5 w-5" />}
              </div>
            </div>
            <div className="mt-4 text-xs text-slate-400 flex items-center gap-1.5">
              <span className={`h-1.5 w-1.5 rounded-full ${anomaliesCount > 0 ? 'bg-red-500' : 'bg-emerald-500'}`}></span>
              {anomaliesCount > 0 ? 'Action required immediately' : 'Standard behaviors detected'}
            </div>
          </div>

          {/* Card 2: Anomalies */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 relative overflow-hidden backdrop-blur-sm">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-semibold text-slate-400 tracking-wider uppercase">Anomaly Instances</p>
                <h3 className="text-2xl font-bold mt-2 text-white">
                  {anomaliesCount} <span className="text-xs font-normal text-slate-400">({((anomaliesCount / (totalLogs || 1)) * 100).toFixed(1)}%)</span>
                </h3>
              </div>
              <div className="p-2.5 bg-red-950/30 border border-red-500/20 text-red-400 rounded-lg">
                <AlertTriangle className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4 text-xs text-slate-400">
              Isolation Forest thresholding (contamination=0.05)
            </div>
          </div>

          {/* Card 3: Total Logs */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 relative overflow-hidden backdrop-blur-sm">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-semibold text-slate-400 tracking-wider uppercase">Logs Evaluated</p>
                <h3 className="text-2xl font-bold mt-2 text-white">{totalLogs}</h3>
              </div>
              <div className="p-2.5 bg-slate-950 border border-slate-800 text-slate-400 rounded-lg">
                <Database className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4 text-xs text-slate-400">
              Active system audit logs in DB
            </div>
          </div>

          {/* Card 4: Max Data Transfer */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 relative overflow-hidden backdrop-blur-sm">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs font-semibold text-slate-400 tracking-wider uppercase">Max Data Transfer</p>
                <h3 className="text-2xl font-bold mt-2 text-white">
                  {maxTransfer.toLocaleString()} <span className="text-xs font-normal text-slate-400">MB</span>
                </h3>
              </div>
              <div className="p-2.5 bg-slate-950 border border-slate-880 text-slate-400 rounded-lg">
                <HardDrive className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-4 text-xs text-slate-400">
              Highest single transfer event
            </div>
          </div>
        </div>

        {/* Dashboard Table / Controls Container */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl overflow-hidden backdrop-blur-sm">
          
          {/* Filters and Search Header */}
          <div className="p-5 border-b border-slate-800 bg-slate-900/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center space-x-2 text-sm text-slate-200">
              <Activity className="h-4 w-4 text-red-500" />
              <span className="font-semibold">Behavioral Audit Stream</span>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
              {/* Search input */}
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search user, IP, status..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-slate-950 text-slate-100 pl-9 pr-4 py-2 rounded-lg text-sm border border-slate-800 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 w-full sm:w-64 transition-all"
                />
              </div>

              {/* Status Filter Tab Buttons */}
              <div className="flex bg-slate-950 border border-slate-850 p-1 rounded-lg">
                <button
                  onClick={() => setStatusFilter('ALL')}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${statusFilter === 'ALL' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  All ({totalLogs})
                </button>
                <button
                  onClick={() => setStatusFilter('NORMAL')}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${statusFilter === 'NORMAL' ? 'bg-slate-850 text-emerald-400 shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  Normal ({normalCount})
                </button>
                <button
                  onClick={() => setStatusFilter('ANOMALY')}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${statusFilter === 'ANOMALY' ? 'bg-red-950/80 text-red-400 border border-red-900/30 shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  Anomalies ({anomaliesCount})
                </button>
              </div>
            </div>
          </div>

          {/* Error message */}
          {error && (
            <div className="p-6 bg-red-950/20 text-red-400 border-b border-slate-850 flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 text-red-500 shrink-0" />
              <div className="text-sm">
                {error}
                <button onClick={fetchLogs} className="ml-3 underline hover:text-red-300 font-semibold cursor-pointer">Try reconnecting</button>
              </div>
            </div>
          )}

          {/* Table Area */}
          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-12 text-center text-slate-400 flex flex-col items-center justify-center gap-3">
                <RefreshCw className="h-8 w-8 animate-spin text-red-500" />
                <span className="text-sm font-medium">Analyzing logs and executing outlier forest...</span>
              </div>
            ) : filteredLogs.length === 0 ? (
              <div className="p-12 text-center text-slate-400 text-sm">
                No logs match your filter criteria.
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-900/20 text-xs font-mono text-slate-400 uppercase tracking-wider">
                    <th className="py-3 px-5">Timestamp</th>
                    <th className="py-3 px-5">User ID</th>
                    <th className="py-3 px-5">Endpoint IP</th>
                    <th className="py-3 px-5 text-right">Data Transfer</th>
                    <th className="py-3 px-5 text-center">Status</th>
                    <th className="py-3 px-5 text-right">Risk Assessment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850 text-sm">
                  {filteredLogs.map((log) => (
                    <tr 
                      key={log.id} 
                      className={`transition-colors ${
                        log.is_anomaly 
                          ? 'bg-red-950/30 hover:bg-red-950/45 text-red-100 font-medium' 
                          : 'hover:bg-slate-900/40 text-slate-300'
                      }`}
                    >
                      {/* Timestamp */}
                      <td className="py-3.5 px-5 font-mono text-xs">
                        {formatDate(log.timestamp)}
                      </td>
                      
                      {/* User ID */}
                      <td className="py-3.5 px-5">
                        <span className="font-mono text-slate-300 bg-slate-950/80 px-2 py-0.5 rounded border border-slate-800">
                          {log.user_id}
                        </span>
                      </td>
                      
                      {/* Endpoint IP */}
                      <td className="py-3.5 px-5 font-mono text-xs text-slate-400">
                        {log.endpoint_ip}
                      </td>
                      
                      {/* Data Transfer */}
                      <td className="py-3.5 px-5 text-right font-mono">
                        <span className={log.is_anomaly ? 'text-red-400 font-bold' : 'text-slate-200'}>
                          {log.data_transfer_mb.toFixed(2)}
                        </span>{' '}
                        <span className="text-xs text-slate-500">MB</span>
                      </td>
                      
                      {/* Status */}
                      <td className="py-3.5 px-5 text-center">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold font-mono border ${
                          log.action_status === 'SUCCESS' 
                            ? 'bg-emerald-950/60 text-emerald-400 border-emerald-900/30' 
                            : log.action_status === 'BLOCKED'
                            ? 'bg-amber-950/60 text-amber-400 border-amber-900/30'
                            : 'bg-red-950/60 text-red-400 border-red-900/30'
                        }`}>
                          {log.action_status}
                        </span>
                      </td>
                      
                      {/* Risk Assessment */}
                      <td className="py-3.5 px-5 text-right">
                        {log.is_anomaly ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-red-500 text-white text-xs font-bold rounded-lg border border-red-600 shadow-[0_0_10px_rgba(239,68,68,0.3)] animate-pulse">
                            <ShieldAlert className="h-3.5 w-3.5 text-white" />
                            CRITICAL RISK
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-slate-400 text-xs">
                            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                            Normal
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Footer Info */}
          <div className="p-4 border-t border-slate-800 bg-slate-900/30 text-xs text-slate-500 font-mono flex flex-col sm:flex-row justify-between items-center gap-2">
            <span>AEGIS CR-01 • DYNAMIC THREAT SCANNER READY</span>
            <span>ALGORITHM: ISOLATION FOREST (OUTLIER DETECTION)</span>
          </div>

        </div>
        
      </main>
    </div>
  );
}

export default App;
