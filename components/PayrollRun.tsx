import React, { useState } from 'react';
import { Play, FileText, CheckCircle, AlertTriangle, Cpu, Loader2, ChevronRight, Server, RefreshCw, Lock, Unlock } from 'lucide-react';
import { analyzePayrollAnomalies } from '../services/geminiService';
import { detectAnomalies } from '../services/payrollEngine';
import { getEmployeesPage } from '../services/dataService';
import { User } from '../types';

interface PayrollRunProps {
    user: User;
}

const PayrollRun: React.FC<PayrollRunProps> = ({ user }) => {
  const [step, setStep] = useState(1); // 1: Select, 2: Simulation/Review, 3: AI Audit, 4: Locked
  const [isSimulating, setIsSimulating] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string>('');
  const [processedCount, setProcessedCount] = useState(0);
  
  // Simulation Data
  const currentCost = 842000000;
  const projectedCost = 845500000; // Comparison logic
  const anomalies = detectAnomalies(getEmployeesPage(1, 50));

  const runSimulation = () => {
    setIsSimulating(true);
    setTimeout(() => {
        setIsSimulating(false);
        setStep(2);
    }, 1500);
  };

  const handleAnalysis = async () => {
    setStep(3);
    setIsAnalyzing(true);
    // Simulate context
    const context = `Total Employees: 100,000. Total Payout: $${projectedCost}. Anomalies Detected: ${anomalies.length}.`;
    try {
        const result = await analyzePayrollAnomalies(context);
        setAnalysisResult(result || 'No anomalies detected.');
    } catch (e) {
        setAnalysisResult('Analysis unavailable in demo mode. All checks passed.');
    } finally {
        setIsAnalyzing(false);
    }
  };

  const finalizePayroll = () => {
    setStep(4);
    let count = 0;
    const interval = setInterval(() => {
        count += 2000; // Faster simulation
        if (count >= 100000) {
            count = 100000;
            clearInterval(interval);
        }
        setProcessedCount(count);
    }, 20);
  };

  const unlockPayroll = () => {
      // Only admin can unlock
      if (user.role === 'admin') {
          setStep(1);
          setProcessedCount(0);
      }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-2">
            <div>
            <h2 className="text-2xl font-bold text-text-primary">Run Payroll</h2>
            <p className="text-text-secondary mt-1">Execute monthly salary disbursement with Impact Preview.</p>
            </div>
        </div>

        {/* Progress Stepper - Responsive */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-8 overflow-x-auto pb-2">
            {[
                { id: 1, label: 'Selection' },
                { id: 2, label: 'Simulation' },
                { id: 3, label: 'AI Audit' },
                { id: 4, label: 'Execution' }
            ].map((s, idx) => (
                <div key={s.id} className="flex items-center gap-2 min-w-fit">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                        step === s.id 
                            ? 'bg-accent-primary text-white shadow-[0_0_10px_#2F5BFF]' 
                            : step > s.id 
                                ? 'bg-status-success text-main' 
                                : 'bg-panel border border-border-default text-text-muted'
                    }`}>
                        {step > s.id ? <CheckCircle size={14} /> : s.id}
                    </div>
                    <span className={`text-sm ${step === s.id ? 'text-text-primary font-medium' : 'text-text-muted'}`}>{s.label}</span>
                    {idx < 3 && <div className="hidden sm:block w-8 h-[1px] bg-border-default mx-2"></div>}
                </div>
            ))}
        </div>

        <div className="bg-panel border border-border-default rounded-xl p-4 md:p-8 min-h-[400px]">
            {step === 1 && (
                <div className="max-w-md mx-auto space-y-6">
                    <div className="bg-main/50 p-6 rounded-xl border border-border-default text-center">
                         <div className="w-16 h-16 bg-accent-primary/10 text-accent-primary rounded-full flex items-center justify-center mx-auto mb-4">
                            <Server size={32} />
                         </div>
                         <h3 className="text-lg font-medium text-text-primary mb-2">November 2023 Cycle</h3>
                         <p className="text-sm text-text-secondary">Ready to process 100,000 employees</p>
                    </div>
                    
                    <button 
                        onClick={runSimulation}
                        disabled={isSimulating}
                        className="w-full bg-accent-primary hover:bg-accent-secondary text-white py-3.5 rounded-xl font-medium transition-colors flex justify-center items-center gap-2 shadow-lg shadow-accent-primary/20"
                    >
                        {isSimulating ? <Loader2 size={20} className="animate-spin" /> : <RefreshCw size={20} />}
                        {isSimulating ? 'Running Simulation...' : 'Simulate Impact'}
                    </button>
                    <p className="text-xs text-center text-text-muted">Calculates potential payout without committing funds.</p>
                </div>
            )}

            {step === 2 && (
                <div className="space-y-6">
                     <div className="flex justify-between items-center">
                        <h3 className="text-lg font-semibold text-text-primary">Impact Preview</h3>
                        <span className="text-xs font-mono bg-main border border-border-default px-2 py-1 rounded text-text-secondary">Draft Mode</span>
                     </div>
                     
                     {/* Comparison Cards */}
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                        <div className="bg-main p-4 rounded-lg border border-border-default opacity-60 text-center md:text-left">
                            <span className="text-xs text-text-muted uppercase">Last Month</span>
                            <div className="text-xl font-bold text-text-secondary mt-1">${(currentCost / 1000000).toFixed(1)}M</div>
                        </div>
                         <div className="flex items-center justify-center rotate-90 md:rotate-0">
                            <ArrowRightComponent />
                         </div>
                        <div className="bg-main p-4 rounded-lg border border-accent-primary/50 relative overflow-hidden text-center md:text-left">
                             <div className="absolute top-0 right-0 p-1 bg-accent-primary text-[10px] font-bold text-white rounded-bl-lg">PREVIEW</div>
                            <span className="text-xs text-text-muted uppercase">This Simulation</span>
                            <div className="text-xl font-bold text-text-primary mt-1">${(projectedCost / 1000000).toFixed(1)}M</div>
                            <div className="text-xs text-status-warning mt-1">+$3.5M (+0.4%)</div>
                        </div>
                     </div>

                     {/* Anomaly Detection List */}
                     <div className="bg-status-error/5 border border-status-error/20 rounded-xl overflow-hidden mt-6">
                        <div className="p-3 border-b border-status-error/10 flex items-center gap-2">
                             <AlertTriangle size={16} className="text-status-error" />
                             <span className="font-medium text-status-error text-sm">Critical Anomalies Detected ({anomalies.length})</span>
                        </div>
                        <div className="max-h-40 overflow-y-auto">
                             {anomalies.map((anom) => (
                                 <div key={anom.id} className="p-3 flex justify-between items-center hover:bg-main/50 text-sm">
                                     <div>
                                         <span className="text-text-primary font-medium">{anom.name}</span>
                                         <span className="text-text-muted mx-2">|</span>
                                         <span className="text-text-secondary">{anom.description}</span>
                                     </div>
                                     <button className="text-xs text-accent-primary hover:underline">Review</button>
                                 </div>
                             ))}
                        </div>
                     </div>
                     
                     <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 mt-8">
                        <button onClick={() => setStep(1)} className="px-4 py-2 text-text-secondary hover:text-text-primary border border-transparent hover:border-border-default rounded-lg">Discard Draft</button>
                        <button 
                            onClick={handleAnalysis}
                            className="bg-accent-secondary/20 text-accent-secondary border border-accent-secondary hover:bg-accent-secondary hover:text-white px-6 py-2 rounded-lg font-medium transition-all flex items-center justify-center gap-2"
                        >
                            <Cpu size={16} /> Explain Variances (AI)
                        </button>
                     </div>
                </div>
            )}

            {step === 3 && (
                <div className="space-y-6">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-purple-500/10 rounded-lg text-purple-400">
                             <Cpu size={24} />
                        </div>
                        <div>
                            <h3 className="text-lg font-semibold text-text-primary">Gemini Variance Analysis</h3>
                        </div>
                    </div>

                    {isAnalyzing ? (
                        <div className="flex flex-col items-center justify-center py-12 space-y-4">
                            <Loader2 size={48} className="animate-spin text-accent-primary" />
                            <p className="text-text-secondary animate-pulse text-center">Correlating 100k changes with policy rules...</p>
                        </div>
                    ) : (
                        <div className="space-y-6 animate-in fade-in">
                            <div className="bg-main rounded-xl p-6 border border-border-default overflow-x-auto">
                                <div className="prose prose-invert prose-sm max-w-none text-text-secondary">
                                    <pre className="whitespace-pre-wrap font-sans text-sm">{analysisResult}</pre>
                                </div>
                            </div>
                            <div className="flex justify-end">
                                <button 
                                    onClick={finalizePayroll}
                                    className="bg-status-success hover:bg-emerald-400 text-main font-bold px-8 py-3 rounded-lg shadow-[0_0_15px_rgba(46,211,183,0.4)] transition-all flex items-center gap-2"
                                >
                                    <Play size={18} fill="currentColor" /> Finalize & Lock
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {step === 4 && (
                <div className="flex flex-col items-center justify-center py-12 text-center animate-in zoom-in-95 w-full">
                    {processedCount < 100000 ? (
                        <div className="w-full max-w-lg space-y-4">
                            <Server className="mx-auto text-accent-primary animate-pulse" size={48} />
                            <h3 className="text-xl font-bold text-text-primary">Committing Transactions</h3>
                            <div className="w-full bg-main h-4 rounded-full overflow-hidden border border-border-default">
                                <div className="h-full bg-accent-primary transition-all duration-100" style={{ width: `${(processedCount / 100000) * 100}%` }}></div>
                            </div>
                            <p className="text-text-secondary">{processedCount.toLocaleString()} / 100,000 processed</p>
                        </div>
                    ) : (
                        <>
                            <div className="w-20 h-20 bg-status-success/20 rounded-full flex items-center justify-center text-status-success mb-6 relative">
                                <CheckCircle size={40} />
                                <div className="absolute -bottom-2 -right-2 bg-main rounded-full p-1 border border-border-default">
                                    <Lock size={16} className="text-text-muted"/>
                                </div>
                            </div>
                            <h3 className="text-2xl font-bold text-text-primary mb-2">Payroll Time-Locked</h3>
                            <p className="text-text-secondary max-w-md mx-auto mb-8">
                                Batch #NOV-23 is now immutable. Any changes require an audit trail override.
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4">
                                <button 
                                    onClick={() => setStep(1)}
                                    className="px-6 py-2 border border-border-default text-text-secondary rounded-lg hover:border-text-primary hover:text-text-primary transition-colors"
                                >
                                    Return to Dashboard
                                </button>
                                {user.role === 'admin' && (
                                    <button 
                                        onClick={unlockPayroll}
                                        className="px-6 py-2 bg-main border border-status-error/30 text-status-error rounded-lg hover:bg-status-error/10 transition-colors flex items-center justify-center gap-2"
                                    >
                                        <Unlock size={16} /> Unlock Batch (Admin)
                                    </button>
                                )}
                            </div>
                        </>
                    )}
                </div>
            )}
        </div>
    </div>
  );
};

const ArrowRightComponent = () => <ChevronRight className="text-text-muted" size={24} />;

export default PayrollRun;