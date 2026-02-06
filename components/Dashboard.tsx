import React, { useState } from 'react';
import { 
  Users, DollarSign, TrendingUp, AlertCircle, Plus, X, BookOpen 
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area 
} from 'recharts';
import { CHART_COLORS } from '../constants';
import { useToast } from './Toast';
import { downloadMockFile, getUserManualHTML } from '../services/dataService';

const stats = [
  { label: 'Total Payroll', value: '$842M', change: '+1.2%', icon: DollarSign, color: 'text-accent-primary' },
  { label: 'Active Employees', value: '100,000', change: '+450', icon: Users, color: 'text-accent-secondary' },
  { label: 'Compliance Score', value: '99.4%', change: '+0.2%', icon: AlertCircle, color: 'text-accent-analytics' },
  { label: 'Avg Salary', value: '$92,500', change: '+3%', icon: TrendingUp, color: 'text-status-info' },
];

const data = [
  { name: 'Jan', amount: 800 },
  { name: 'Feb', amount: 810 },
  { name: 'Mar', amount: 805 },
  { name: 'Apr', amount: 825 },
  { name: 'May', amount: 830 },
  { name: 'Jun', amount: 842 },
  { name: 'Jul', amount: 855 },
];

const Dashboard: React.FC = () => {
  const { showToast } = useToast();
  const [showAddEmployeeModal, setShowAddEmployeeModal] = useState(false);
  const [newEmployee, setNewEmployee] = useState({ name: '', role: '', department: '', email: '' });

  const handleAction = (action: string) => {
      if (action === 'Off-Cycle Payroll') {
          showToast('Off-cycle payroll run initiated for validation.', 'info');
      } else if (action === 'Tax Report Download') {
          showToast('Downloading Tax Report...', 'info');
          downloadMockFile('IRIS_Tax_Report_Nov2023.csv', 'Employee ID,Tax Amount,Status\nEMP-001,5000,Paid\nEMP-002,4500,Paid', 'text/csv');
      } else if (action === 'Download Guide') {
          showToast('Downloading Platform Manual...', 'success');
          const htmlContent = getUserManualHTML();
          downloadMockFile('IRIS_Platform_Guide.doc', htmlContent, 'application/msword');
      }
  };

  const handleSubmitEmployee = (e: React.FormEvent) => {
      e.preventDefault();
      showToast(`Employee ${newEmployee.name} added successfully (Simulated).`, 'success');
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
        <div className="text-sm text-text-muted">Last updated: Just now</div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-panel border border-border-default p-5 rounded-xl hover:border-accent-primary/30 transition-colors">
            <div className="flex justify-between items-start mb-4">
              <div className={`p-2 rounded-lg bg-main border border-border-default ${stat.color}`}>
                <stat.icon size={20} />
              </div>
              <span className={`text-xs px-2 py-1 rounded-full bg-main ${stat.change.startsWith('+') ? 'text-status-success' : 'text-status-warning'}`}>
                {stat.change}
              </span>
            </div>
            <div className="text-2xl font-bold text-text-primary mb-1">{stat.value}</div>
            <div className="text-xs text-text-muted uppercase tracking-wider font-medium">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-panel border border-border-default p-6 rounded-xl">
          <h3 className="text-lg font-semibold text-text-primary mb-6">Payroll Trend (Millions USD)</h3>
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
                <YAxis stroke={CHART_COLORS.text} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}M`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#11172A', borderColor: '#1C2442', color: '#EAF0FF' }}
                  itemStyle={{ color: '#2F5BFF' }}
                  formatter={(value) => [`$${value}M`, 'Payout']}
                />
                <Area type="monotone" dataKey="amount" stroke={CHART_COLORS.primary} strokeWidth={2} fillOpacity={1} fill="url(#colorAmount)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Secondary Card */}
        <div className="bg-panel border border-border-default p-6 rounded-xl flex flex-col">
          <h3 className="text-lg font-semibold text-text-primary mb-4">Quick Actions</h3>
          <div className="space-y-3 flex-1">
            <button 
                onClick={() => handleAction('Off-Cycle Payroll')}
                className="w-full p-3 rounded-lg bg-main border border-border-default hover:border-accent-primary text-left group transition-all"
            >
                <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-text-primary">Run Off-Cycle Payroll</span>
                    <TrendingUp size={16} className="text-text-muted group-hover:text-accent-primary" />
                </div>
            </button>
            <button 
                onClick={() => handleAction('Tax Report Download')}
                className="w-full p-3 rounded-lg bg-main border border-border-default hover:border-accent-primary text-left group transition-all"
            >
                <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-text-primary">Download Tax Report</span>
                    <DollarSign size={16} className="text-text-muted group-hover:text-accent-primary" />
                </div>
            </button>
             <button 
                onClick={() => setShowAddEmployeeModal(true)}
                className="w-full p-3 rounded-lg bg-main border border-border-default hover:border-accent-primary text-left group transition-all"
            >
                <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-text-primary">Add New Employee</span>
                    <Users size={16} className="text-text-muted group-hover:text-accent-primary" />
                </div>
            </button>
            <button 
                onClick={() => handleAction('Download Guide')}
                className="w-full p-3 rounded-lg bg-main border border-border-default hover:border-accent-primary text-left group transition-all"
            >
                <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-text-primary">Download Platform Guide</span>
                    <BookOpen size={16} className="text-text-muted group-hover:text-accent-primary" />
                </div>
            </button>
          </div>
          
          <div className="mt-6 pt-6 border-t border-border-default">
             <div className="bg-accent-analytics/10 border border-accent-analytics/20 p-4 rounded-lg">
                <div className="flex items-center gap-2 mb-2 text-accent-analytics">
                    <AlertCircle size={16} />
                    <span className="text-sm font-bold">System Status</span>
                </div>
                <p className="text-xs text-text-secondary">All systems operational. Next scheduled payroll run in 12 days.</p>
             </div>
          </div>
        </div>
      </div>

      {/* Add Employee Modal */}
      {showAddEmployeeModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in">
              <div className="bg-panel border border-border-default rounded-2xl w-full max-w-md shadow-2xl animate-in zoom-in-95">
                  <div className="p-6 border-b border-border-default flex justify-between items-center">
                      <h3 className="text-lg font-bold text-text-primary">Onboard New Employee</h3>
                      <button onClick={() => setShowAddEmployeeModal(false)} className="text-text-muted hover:text-text-primary"><X size={20}/></button>
                  </div>
                  <form onSubmit={handleSubmitEmployee} className="p-6 space-y-4">
                      <div>
                          <label className="text-xs text-text-muted uppercase font-bold">Full Name</label>
                          <input 
                            type="text" 
                            required
                            className="w-full mt-1 bg-main border border-border-default rounded-lg p-3 text-text-primary outline-none focus:border-accent-primary" 
                            value={newEmployee.name}
                            onChange={(e) => setNewEmployee({...newEmployee, name: e.target.value})}
                          />
                      </div>
                      <div>
                          <label className="text-xs text-text-muted uppercase font-bold">Email Address</label>
                          <input 
                            type="email" 
                            required
                            className="w-full mt-1 bg-main border border-border-default rounded-lg p-3 text-text-primary outline-none focus:border-accent-primary" 
                            value={newEmployee.email}
                            onChange={(e) => setNewEmployee({...newEmployee, email: e.target.value})}
                          />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                          <div>
                              <label className="text-xs text-text-muted uppercase font-bold">Role</label>
                              <input 
                                type="text" 
                                required
                                className="w-full mt-1 bg-main border border-border-default rounded-lg p-3 text-text-primary outline-none focus:border-accent-primary" 
                                value={newEmployee.role}
                                onChange={(e) => setNewEmployee({...newEmployee, role: e.target.value})}
                              />
                          </div>
                          <div>
                              <label className="text-xs text-text-muted uppercase font-bold">Department</label>
                              <select 
                                className="w-full mt-1 bg-main border border-border-default rounded-lg p-3 text-text-primary outline-none focus:border-accent-primary" 
                                value={newEmployee.department}
                                onChange={(e) => setNewEmployee({...newEmployee, department: e.target.value})}
                              >
                                  <option value="">Select...</option>
                                  <option value="Engineering">Engineering</option>
                                  <option value="Product">Product</option>
                                  <option value="HR">HR</option>
                                  <option value="Sales">Sales</option>
                              </select>
                          </div>
                      </div>
                      <div className="flex gap-3 pt-2">
                          <button type="button" onClick={() => setShowAddEmployeeModal(false)} className="flex-1 py-3 border border-border-default rounded-xl text-text-secondary hover:text-text-primary transition-colors">Cancel</button>
                          <button type="submit" className="flex-1 py-3 bg-accent-primary text-white rounded-xl hover:bg-accent-secondary transition-colors font-medium">Add to Directory</button>
                      </div>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};

export default Dashboard;