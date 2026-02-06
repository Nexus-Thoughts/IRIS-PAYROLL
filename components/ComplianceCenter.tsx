import React, { useState } from 'react';
import { ShieldCheck, Search, ExternalLink, Loader2, FileText, CheckCircle, History, AlertTriangle, Info } from 'lucide-react';
import { searchRegulations } from '../services/geminiService';
import { MOCK_COMPLIANCE_ALERTS, CHART_COLORS } from '../constants';
import { MOCK_AUDIT_LOGS } from '../services/payrollEngine';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { User } from '../types';
import Tooltip from './Tooltip';

interface ComplianceCenterProps {
    user: User;
}

const dataRadar = [
  { subject: 'Tax Filings', A: 120, fullMark: 150 },
  { subject: 'PF Dept', A: 98, fullMark: 150 },
  { subject: 'SLA Adherence', A: 86, fullMark: 150 },
  { subject: 'Data Integrity', A: 99, fullMark: 150 },
  { subject: 'Audit Trail', A: 85, fullMark: 150 },
  { subject: 'Labour Laws', A: 65, fullMark: 150 },
];

const ComplianceCenter: React.FC<ComplianceCenterProps> = ({ user }) => {
  const [query, setQuery] = useState('');
  const [searchResult, setSearchResult] = useState<{ answer: string, sources: any[] } | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setIsSearching(true);
    setSearchResult(null);
    try {
      const result = await searchRegulations(query);
      setSearchResult(result);
    } catch (e) {
      console.error(e);
      setSearchResult({ answer: "Failed to fetch regulations.", sources: [] });
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-text-primary">Compliance & Risk Radar</h2>
          <p className="text-text-secondary mt-1">Real-time risk assessment and immutable audit trails.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Risk Radar & Audit */}
        <div className="lg:col-span-2 space-y-6">
           
           {/* Risk Radar */}
           <div className="bg-panel border border-border-default rounded-xl p-6 relative overflow-hidden">
                <div className="flex items-center gap-3 mb-4">
                     <AlertTriangle className="text-status-warning" size={20} />
                     <h3 className="text-lg font-semibold text-text-primary">Enterprise Risk Radar</h3>
                     <Tooltip content="Measures compliance across 6 key dimensions. Areas closer to center indicate higher risk.">
                        <Info size={16} className="text-text-muted cursor-help"/>
                     </Tooltip>
                </div>
                <div className="h-[300px] w-full flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={dataRadar}>
                        <PolarGrid stroke={CHART_COLORS.grid} />
                        <PolarAngleAxis dataKey="subject" tick={{ fill: CHART_COLORS.text, fontSize: 10 }} />
                        <PolarRadiusAxis angle={30} domain={[0, 150]} tick={false} axisLine={false} />
                        <Radar
                            name="Compliance"
                            dataKey="A"
                            stroke={CHART_COLORS.accent}
                            strokeWidth={2}
                            fill={CHART_COLORS.accent}
                            fillOpacity={0.4}
                        />
                        </RadarChart>
                    </ResponsiveContainer>
                </div>
                <p className="text-center text-xs text-text-muted mt-2">Low score in 'Labour Laws' indicates potential upcoming changes in policy.</p>
           </div>

           {/* Audit Vault - Admin Only */}
           {user.role === 'admin' ? (
               <div className="bg-panel border border-border-default rounded-xl overflow-hidden animate-in slide-in-from-bottom-2">
                 <div className="p-4 border-b border-border-default flex justify-between items-center bg-main/30">
                    <div className="flex items-center gap-2">
                        <History size={18} className="text-accent-secondary" />
                        <h3 className="font-semibold text-text-primary">Immutable Audit Vault</h3>
                    </div>
                    <Tooltip content="Cryptographically secured audit logs. Cannot be altered.">
                        <span className="text-[10px] uppercase font-mono text-text-muted border border-border-default px-2 py-1 rounded cursor-help">Read-Only</span>
                    </Tooltip>
                 </div>
                 <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm min-w-[600px]">
                        <thead className="text-xs text-text-muted uppercase bg-main/50">
                            <tr>
                                <th className="p-3">Time</th>
                                <th className="p-3">User</th>
                                <th className="p-3">Action</th>
                                <th className="p-3">Hash (SHA-256)</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border-default">
                            {MOCK_AUDIT_LOGS.map(log => (
                                <tr key={log.id} className="hover:bg-main/50 transition-colors">
                                    <td className="p-3 text-text-secondary">{log.timestamp}</td>
                                    <td className="p-3 text-text-primary">{log.user}</td>
                                    <td className="p-3">
                                        <span className="text-text-primary block">{log.action}</span>
                                        <span className="text-xs text-text-muted">{log.details}</span>
                                    </td>
                                    <td className="p-3 font-mono text-xs text-accent-analytics truncate max-w-[100px]">{log.hash}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                 </div>
               </div>
           ) : (
             <div className="bg-panel border border-border-default rounded-xl p-6 text-center opacity-60">
                <div className="inline-flex p-3 bg-main rounded-full text-text-muted mb-3">
                   <ShieldCheck size={24} />
                </div>
                <h3 className="text-text-primary font-medium">Audit Vault Restricted</h3>
                <p className="text-sm text-text-muted mt-1">Only Administrators can view immutable audit logs.</p>
             </div>
           )}
        </div>

        {/* Right Column: AI Research (Existing) */}
        <div className="space-y-6">
           <div className="bg-panel border border-border-default rounded-xl p-6">
              <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-accent-primary/10 rounded-lg text-accent-primary">
                      <ShieldCheck size={24} />
                  </div>
                  <div>
                      <h3 className="text-lg font-semibold text-text-primary">Regulatory Research</h3>
                      <p className="text-xs text-text-muted">Powered by Gemini Grounding</p>
                  </div>
              </div>

              <div className="relative">
                  <input 
                    type="text" 
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    placeholder="Ask about compliance..."
                    className="w-full bg-main border border-border-default rounded-xl pl-4 pr-12 py-3 text-text-primary placeholder-text-muted focus:border-accent-primary outline-none transition-colors"
                  />
                  <button 
                    onClick={handleSearch}
                    disabled={isSearching}
                    className="absolute right-2 top-2 p-1.5 bg-accent-primary text-white rounded-lg hover:bg-accent-secondary disabled:opacity-50 transition-transform hover:scale-105"
                  >
                      {isSearching ? <Loader2 size={20} className="animate-spin" /> : <Search size={20} />}
                  </button>
              </div>

              {searchResult && (
                  <div className="mt-6">
                      <div className="bg-main/50 rounded-xl p-4 border border-border-default animate-in fade-in slide-in-from-top-2">
                          <p className="text-text-secondary text-sm leading-relaxed mb-4">
                              {searchResult.answer}
                          </p>
                      </div>
                  </div>
              )}
           </div>
           
           <div className="bg-panel border border-border-default rounded-xl overflow-hidden">
             <div className="p-4 border-b border-border-default flex justify-between items-center">
                <h3 className="font-semibold text-text-primary">Policy Alerts</h3>
             </div>
             <div className="divide-y divide-border-default">
                {MOCK_COMPLIANCE_ALERTS.map((alert, idx) => (
                    <div key={idx} className="p-4 hover:bg-main/50 transition-colors">
                        <div className="flex justify-between mb-1">
                            <span className="font-medium text-text-primary text-sm">{alert.title}</span>
                            <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${alert.severity === 'high' ? 'bg-status-error/10 text-status-error' : 'bg-status-warning/10 text-status-warning'}`}>
                                {alert.severity}
                            </span>
                        </div>
                        <p className="text-xs text-text-secondary">{alert.description}</p>
                    </div>
                ))}
             </div>
           </div>
        </div>

      </div>
    </div>
  );
};

export default ComplianceCenter;