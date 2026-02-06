import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { TrendingUp, Activity, AlertTriangle, Sparkles, Loader2, ArrowRight, HelpCircle } from 'lucide-react';
import { generatePayrollForecast } from '../services/geminiService';
import { MOCK_HISTORICAL_DATA, CHART_COLORS } from '../constants';
import { ForecastResult } from '../types';
import Tooltip from './Tooltip';
import { downloadMockFile } from '../services/dataService';
import { useToast } from './Toast';

const PayrollForecast: React.FC = () => {
  const [data, setData] = useState<any[]>([]);
  const [result, setResult] = useState<ForecastResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { showToast } = useToast();

  const runForecast = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      const forecastResult = await generatePayrollForecast(MOCK_HISTORICAL_DATA);
      setResult(forecastResult);
      
      // Merge historical and forecast data for the chart
      // Add 'isProjected: false' to historical
      const historical = MOCK_HISTORICAL_DATA.map(d => ({
        ...d,
        isProjected: false,
        lowerBound: d.amount,
        upperBound: d.amount
      }));
      
      const merged = [...historical, ...forecastResult.timeline];
      setData(merged);

    } catch (err) {
      console.error(err);
      setError('Failed to generate forecast. Please check API Key and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Run on mount
  useEffect(() => {
    runForecast();
  }, []);

  const handleDownloadReport = () => {
      showToast('Downloading Variance Report...', 'info');
      downloadMockFile('Payroll_Variance_Report_Forecast.pdf', 'Mock PDF Content for Variance Report', 'application/pdf');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
             <Sparkles className="w-5 h-5 text-accent-primary" />
             <span className="text-sm font-medium text-accent-primary uppercase tracking-wider">Gemini Thinking Engine</span>
          </div>
          <h2 className="text-2xl font-bold text-text-primary">AI Payroll Forecasting</h2>
          <p className="text-text-secondary mt-1">Predictive analysis of future payroll costs based on historical trends and anomalies.</p>
        </div>
        <button 
            onClick={runForecast} 
            disabled={isLoading}
            className="flex items-center gap-2 bg-accent-primary hover:bg-accent-secondary text-white px-4 py-2 rounded-lg transition-all disabled:opacity-50 hover:scale-105 active:scale-95 shadow-lg shadow-accent-primary/20 w-full sm:w-auto justify-center"
        >
            {isLoading ? <Loader2 size={18} className="animate-spin"/> : <Activity size={18} />}
            Regenerate Forecast
        </button>
      </div>

      {error && (
        <div className="p-4 bg-status-error/10 border border-status-error/20 rounded-xl text-status-error flex items-center gap-2 animate-in slide-in-from-top-2">
            <AlertTriangle size={18} />
            {error}
        </div>
      )}

      {isLoading && !data.length ? (
        <div className="h-96 flex flex-col items-center justify-center bg-panel border border-border-default rounded-xl">
             <Loader2 size={48} className="text-accent-primary animate-spin mb-4" />
             <p className="text-text-secondary">Analyzing 12 months of historical data...</p>
             <p className="text-xs text-text-muted mt-2">Gemini is identifying seasonal trends and anomalies</p>
        </div>
      ) : (
        <>
            {/* KPI Cards */}
            {result && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in slide-in-from-bottom-2 fade-in duration-300">
                    <Tooltip content="Estimated total payroll cost for the upcoming 6-month period.">
                        <div className="bg-panel border border-border-default p-6 rounded-xl relative overflow-hidden group hover:border-accent-primary/30 transition-colors cursor-default">
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                <TrendingUp size={64} className="text-accent-analytics" />
                            </div>
                            <h3 className="text-text-secondary text-sm font-medium flex items-center gap-2">
                                Projected 6-Month Spend <HelpCircle size={12} className="text-text-muted"/>
                            </h3>
                            <div className="text-2xl font-bold text-text-primary mt-2">
                                ${(result.totalProjectedSpend).toLocaleString()}
                            </div>
                            <div className="mt-2 text-xs text-accent-analytics flex items-center gap-1">
                                <TrendingUp size={12} />
                                +{result.projectedGrowth}% growth predicted
                            </div>
                        </div>
                    </Tooltip>

                    <Tooltip content="AI Confidence level based on historical data consistency.">
                        <div className="bg-panel border border-border-default p-6 rounded-xl relative overflow-hidden group hover:border-accent-primary/30 transition-colors cursor-default">
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                <Activity size={64} className="text-accent-primary" />
                            </div>
                            <h3 className="text-text-secondary text-sm font-medium flex items-center gap-2">
                                Forecast Confidence <HelpCircle size={12} className="text-text-muted"/>
                            </h3>
                            <div className="text-2xl font-bold text-text-primary mt-2">
                                {result.riskScore < 30 ? 'High' : result.riskScore < 70 ? 'Medium' : 'Low'}
                            </div>
                            <div className="mt-2 w-full bg-main h-1.5 rounded-full overflow-hidden">
                                <div 
                                    className="h-full bg-accent-primary" 
                                    style={{ width: `${100 - result.riskScore}%` }}
                                ></div>
                            </div>
                            <div className="mt-2 text-xs text-text-muted">
                                Based on stability of historical data
                            </div>
                        </div>
                    </Tooltip>

                    <Tooltip content="Measures data volatility. 0 means very stable, 100 means highly unpredictable.">
                        <div className="bg-panel border border-border-default p-6 rounded-xl group hover:border-accent-primary/30 transition-colors cursor-default">
                            <h3 className="text-text-secondary text-sm font-medium mb-4 flex items-center gap-2">
                                Risk Assessment <HelpCircle size={12} className="text-text-muted"/>
                            </h3>
                            <div className="flex items-center gap-3">
                                <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg border-4 ${
                                    result.riskScore > 50 ? 'border-status-warning text-status-warning' : 'border-status-success text-status-success'
                                }`}>
                                    {result.riskScore}
                                </div>
                                <div>
                                    <div className="text-text-primary font-medium">Volatility Index</div>
                                    <div className="text-xs text-text-muted">0 = Stable, 100 = Volatile</div>
                                </div>
                            </div>
                        </div>
                    </Tooltip>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in slide-in-from-bottom-4 fade-in duration-500">
                {/* Main Chart */}
                <div className="lg:col-span-2 bg-panel border border-border-default p-6 rounded-xl">
                    <h3 className="text-lg font-semibold text-text-primary mb-6">Cash Flow Projection</h3>
                    <div className="h-[350px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorHistorical" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor={CHART_COLORS.primary} stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor={CHART_COLORS.primary} stopOpacity={0}/>
                                    </linearGradient>
                                    <linearGradient id="colorProjected" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor={CHART_COLORS.accent} stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor={CHART_COLORS.accent} stopOpacity={0}/>
                                    </linearGradient>
                                    <pattern id="patternProjected" patternUnits="userSpaceOnUse" width="4" height="4">
                                        <path d="M 0,4 l 4,-4 M -1,1 l 2,-2 M 3,5 l 2,-2" stroke={CHART_COLORS.accent} strokeWidth="1"/>
                                    </pattern>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} vertical={false} />
                                <XAxis dataKey="month" stroke={CHART_COLORS.text} tickLine={false} axisLine={false} tick={{fontSize: 12}} />
                                <YAxis 
                                    stroke={CHART_COLORS.text} 
                                    tickLine={false} 
                                    axisLine={false} 
                                    tickFormatter={(value) => `$${value/1000}k`} 
                                    domain={['auto', 'auto']}
                                />
                                <RechartsTooltip 
                                    contentStyle={{ backgroundColor: '#11172A', borderColor: '#1C2442', color: '#EAF0FF' }}
                                    formatter={(value: number) => [`$${value.toLocaleString()}`, 'Amount']}
                                />
                                <ReferenceLine x="Oct 2023" stroke="#6B7394" strokeDasharray="3 3" label={{ position: 'top',  value: 'Now', fill: '#6B7394', fontSize: 12 }} />
                                
                                <Area 
                                    type="monotone" 
                                    dataKey="amount" 
                                    stroke={CHART_COLORS.primary} 
                                    fill="url(#colorHistorical)" 
                                    strokeWidth={2}
                                />
                                {/* Overlay for projected part visualization trick - usually requires splitting data, here simplistic */}
                                {result && (
                                     <Area 
                                        type="monotone" 
                                        dataKey="upperBound" 
                                        stroke="none"
                                        fill={CHART_COLORS.accent} 
                                        fillOpacity={0.1}
                                    />
                                )}
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* AI Insights Panel */}
                <div className="bg-gradient-to-br from-panel to-main border border-border-default rounded-xl p-6">
                    <div className="flex items-center gap-2 mb-4">
                        <Sparkles size={18} className="text-accent-secondary" />
                        <h3 className="font-semibold text-text-primary">AI Anomalies & Insights</h3>
                    </div>
                    
                    <div className="space-y-4">
                        {result?.insights.map((insight, idx) => (
                            <div key={idx} className="p-3 bg-main/60 border border-border-default rounded-lg text-sm text-text-secondary hover:border-accent-secondary/50 transition-colors animate-in fade-in slide-in-from-right-2" style={{animationDelay: `${idx * 100}ms`}}>
                                <p className="leading-relaxed">{insight}</p>
                            </div>
                        ))}
                        
                        {!result && (
                            <div className="text-text-muted text-sm text-center py-10">
                                Generating insights...
                            </div>
                        )}
                    </div>

                    {result && (
                         <div className="mt-6 pt-6 border-t border-border-default">
                            <h4 className="text-xs font-semibold text-text-muted uppercase mb-3">Next Steps</h4>
                            <button 
                                onClick={handleDownloadReport}
                                className="w-full py-2 text-sm text-accent-primary hover:text-white border border-accent-primary hover:bg-accent-primary rounded-lg transition-colors hover:scale-[1.02] active:scale-[0.98]"
                            >
                                Download Variance Report
                            </button>
                         </div>
                    )}
                </div>
            </div>
        </>
      )}
    </div>
  );
};

export default PayrollForecast;