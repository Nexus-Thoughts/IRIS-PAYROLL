
import React, { useState } from 'react';
import { Users, DollarSign, TrendingUp, AlertCircle, X, BookOpen } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { useToast } from './Toast';
import { downloadMockFile, getUserManualHTML } from '../services/dataService';

const CHART_COLORS = { primary: '#2F5BFF', grid: '#1C2442', text: '#9AA4C7' };

const stats = [
  { label: 'Total Payroll', value: '$842M', change: '+1.2%', icon: DollarSign, color: 'text-accent-primary' },
  { label: 'Active Employees', value: '100,000', change: '+450', icon: Users, color: 'text-accent-secondary' },
  { label: 'Compliance Score', value: '99.4%', change: '+0.2%', icon: AlertCircle, color: 'text-accent-analytics' },
  { label: 'Avg Salary', value: '$92,500', change: '+3%', icon: TrendingUp, color: 'text-status-info' },
];

const data = [
  { name: 'Jan', amount: 800 }, { name: 'Feb', amount: 810 }, { name: 'Mar', amount: 805 },
  { name: 'Apr', amount: 825 }, { name: 'May', amount: 830 }, { name: 'Jun', amount: 842 },
  { name: 'Jul', amount: 855 },
];

const Dashboard = () => {
  const { showToast } = useToast();
  const [showAddEmployeeModal, setShowAddEmployeeModal] = useState(false);
  const [newEmployee, setNewEmployee] = useState({ name: '', role: '', department: '', email: '' });

  const handleAction = (action) => {
      if (action === 'Off-Cycle Payroll') {
          showToast('Off-cycle payroll run initiated.', 'info');
      } else if (action === 'Tax Report Download') {
          showToast('Downloading Tax Report...', 'info');
          downloadMockFile('Tax_Report.csv', 'ID,Amount\n1,5000', 'text/csv');
      } else if (action === 'Download Guide') {
          showToast('Downloading Manual...', 'success');
          const htmlContent = getUserManualHTML();
          downloadMockFile('Platform_Guide.doc', htmlContent, 'application/msword');
      }
  };

  const handleSubmitEmployee = (e) => {
      e.preventDefault();
      showToast(`Employee ${newEmployee.name} added.`, 'success');
      setShowAddEmployeeModal(false);
      setNewEmployee({ name: '', role: '', department: '', email: '' });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-2xl font-bold text-text-primary">Executive Overview</h2>
          <p className="text-text-secondary mt-1">Real-time metrics for 100k+ global workforce.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-panel border border-border-default p-5 rounded-xl">
            <div className="flex justify-between items-start mb-4">
              <div className={`p-2 rounded-lg bg-main border border-border-default ${stat.color}`}>
                <stat.icon size={20} />
              </div>
              <span className="text-xs px-2 py-1 rounded-full bg-main text-status-success">{stat.change}</span>
            </div>
            <div className="text-2xl font-bold text-text-primary mb-1">{stat.value}</div>
            <div className="text-xs text-text-muted uppercase tracking-wider font-medium">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-panel border border-border-default p-6 rounded-xl">
          <h3 className="text-lg font-semibold text-text-primary mb-6">Payroll Trend</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={CHART_COLORS.primary} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={CHART_COLORS.primary} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} vertical={false} />
                <XAxis dataKey="name" stroke={CHART_COLORS.text} tickLine={false} axisLine={false} />
                <YAxis stroke={CHART_COLORS.text} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#11172A', borderColor: '#1C2442', color: '#EAF0FF' }} />
                <Area type="monotone" dataKey="amount" stroke={CHART_COLORS.primary} strokeWidth={2} fillOpacity={1} fill="url(#colorAmount)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-panel border border-border-default p-6 rounded-xl flex flex-col">
          <h3 className="text-lg font-semibold text-text-primary mb-4">Quick Actions</h3>
          <div className="space-y-3 flex-1">
            <button onClick={() => handleAction('Off-Cycle Payroll')} className="w-full p-3 rounded-lg bg-main border border-border-default hover:border-accent-primary text-left transition-all">
                <span className="text-sm font-medium text-text-primary">Run Off-Cycle Payroll</span>
            </button>
            <button onClick={() => handleAction('Tax Report Download')} className="w-full p-3 rounded-lg bg-main border border-border-default hover:border-accent-primary text-left transition-all">
                <span className="text-sm font-medium text-text-primary">Download Tax Report</span>
            </button>
             <button onClick={() => setShowAddEmployeeModal(true)} className="w-full p-3 rounded-lg bg-main border border-border-default hover:border-accent-primary text-left transition-all">
                <span className="text-sm font-medium text-text-primary">Add New Employee</span>
            </button>
            <button onClick={() => handleAction('Download Guide')} className="w-full p-3 rounded-lg bg-main border border-border-default hover:border-accent-primary text-left transition-all">
                <span className="text-sm font-medium text-text-primary">Download Guide</span>
            </button>
          </div>
        </div>
      </div>

      {showAddEmployeeModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
              <div className="bg-panel border border-border-default rounded-2xl w-full max-w-md shadow-2xl">
                  <div className="p-6 border-b border-border-default flex justify-between items-center">
                      <h3 className="text-lg font-bold text-text-primary">Onboard Employee</h3>
                      <button onClick={() => setShowAddEmployeeModal(false)} className="text-text-muted"><X size={20}/></button>
                  </div>
                  <form onSubmit={handleSubmitEmployee} className="p-6 space-y-4">
                      <div>
                          <label className="text-xs text-text-muted uppercase font-bold">Full Name</label>
                          <input type="text" required className="w-full mt-1 bg-main border border-border-default rounded-lg p-3 text-text-primary" value={newEmployee.name} onChange={(e) => setNewEmployee({...newEmployee, name: e.target.value})} />
                      </div>
                      <div className="flex gap-3 pt-2">
                          <button type="button" onClick={() => setShowAddEmployeeModal(false)} className="flex-1 py-3 border border-border-default rounded-xl text-text-secondary">Cancel</button>
                          <button type="submit" className="flex-1 py-3 bg-accent-primary text-white rounded-xl">Add</button>
                      </div>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};

export default Dashboard;
