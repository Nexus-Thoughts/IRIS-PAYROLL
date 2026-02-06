import React, { useEffect, useState } from 'react';
import { User, Payslip, Employee, LeaveRequest, TaxDeclaration, ExpenseClaim } from '../types';
import { generateEmployee, generatePayslips, getAttendanceForYear, createLeaveRequest, getLeaveRequestsForEmployee } from '../services/dataService';
import { calculateSalary, DEFAULT_POLICY } from '../services/payrollEngine';
import { Download, FileText, User as UserIcon, Calendar, Info, X, Briefcase, DollarSign, Clock, Plus, CheckCircle, TrendingUp, ShieldCheck, Wallet, Receipt, AlertCircle, PieChart, Cake, Sparkles, FilePlus, Gift, BookOpen } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { CHART_COLORS } from '../constants';
import Tooltip from './Tooltip';
import AttendanceCalendar from './AttendanceCalendar';
import { useToast } from './Toast';
import { downloadMockFile } from '../services/dataService';

interface EmployeePortalProps {
  user: User;
  activeTab?: string;
}

const EmployeePortal: React.FC<EmployeePortalProps> = ({ user, activeTab = 'overview' }) => {
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [payslips, setPayslips] = useState<Payslip[]>([]);
  const [selectedSlip, setSelectedSlip] = useState<Payslip | null>(null);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [showPolicyModal, setShowPolicyModal] = useState(false); // Added for Policy Modal
  const [investmentAmount, setInvestmentAmount] = useState<number>(0);
  const [isBirthday, setIsBirthday] = useState(false);
  const { showToast } = useToast();

  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);

  const [expenseClaims, setExpenseClaims] = useState<ExpenseClaim[]>([
      { id: 'EXP-001', category: 'Internet', amount: 45, date: '2023-10-30', status: 'Approved', description: 'Monthly Broadband Bill' },
      { id: 'EXP-002', category: 'Travel', amount: 120, date: '2023-10-15', status: 'Pending', description: 'Client Visit Uber' },
      { id: 'EXP-003', category: 'Meal', amount: 25, date: '2023-10-05', status: 'Rejected', description: 'Late night dinner' }
  ]);

  const [newExpense, setNewExpense] = useState({ category: 'Meal', amount: '', description: '' });
  
  // New Leave Form State
  const [leaveForm, setLeaveForm] = useState({
      type: 'Privilege',
      startDate: '',
      endDate: '',
      reason: ''
  });

  useEffect(() => {
    if (user.employeeId !== undefined) {
      const emp = generateEmployee(user.employeeId);
      setEmployee(emp);
      // Generate historical payslips for the timeline
      const history = generatePayslips(emp);
      setPayslips(history); 
      // Fetch leaves
      setLeaveRequests(getLeaveRequestsForEmployee(emp.id));

      // Check Birthday Logic - Robust Check
      const today = new Date();
      const dob = new Date(emp.dob);
      const isToday = today.getMonth() === dob.getMonth() && today.getDate() === dob.getDate();
      
      if (isToday) {
        setIsBirthday(true);
      }
    }
  }, [user]);

  const handleApplyLeave = (e: React.FormEvent) => {
      e.preventDefault();
      if (!employee) return;

      const newLeave: LeaveRequest = {
          id: `LR-${Date.now()}`,
          employeeId: employee.id,
          employeeName: employee.name,
          department: employee.department,
          type: leaveForm.type as any,
          startDate: leaveForm.startDate,
          endDate: leaveForm.endDate,
          reason: leaveForm.reason,
          status: 'Pending',
          appliedOn: new Date().toISOString().split('T')[0]
      };
      
      createLeaveRequest(newLeave);
      setLeaveRequests(getLeaveRequestsForEmployee(employee.id)); // Refresh
      
      setShowLeaveModal(false);
      showToast("Leave request submitted to HR & Admin successfully.", "success");
      setLeaveForm({ type: 'Privilege', startDate: '', endDate: '', reason: '' });
  };

  const handleSubmitExpense = (e: React.FormEvent) => {
      e.preventDefault();
      const claim: ExpenseClaim = {
          id: `EXP-${Date.now()}`,
          category: newExpense.category as any,
          amount: parseFloat(newExpense.amount),
          date: new Date().toISOString().split('T')[0],
          status: 'Pending',
          description: newExpense.description
      };
      setExpenseClaims([claim, ...expenseClaims]);
      setShowExpenseModal(false);
      setNewExpense({ category: 'Meal', amount: '', description: '' });
      showToast("Expense claim submitted for approval.", "success");
  };

  const handleTaxDeclaration = () => {
      showToast(`Tax Declaration of $${investmentAmount.toLocaleString()} saved.`, "success");
  }

  const handleDownload = (docName: string) => {
      showToast(`Downloading ${docName}...`, "info");
      downloadMockFile(`${docName.replace(/\s+/g, '_')}_2023.pdf`, `Content for ${docName}`, 'application/pdf');
  }

  if (!employee) return <div className="flex items-center justify-center h-screen"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent-primary"></div></div>;

  // Derived Calculations
  const latestSlip = payslips[0] || { 
      id: 'default', 
      month: '', 
      year: 0, 
      basic: 0, 
      hra: 0, 
      allowances: 0, 
      gross: 0, 
      pf: 0, 
      tax: 0, 
      net: 0, 
      generatedDate: '' 
  };
  const dailyRate = Math.round(latestSlip.gross / 30);
  const nextPayEstimate = latestSlip.net + 0; // In real app, minus unpaid leaves + pending approved claims
  const ytdEarnings = payslips.reduce((acc, curr) => acc + curr.gross, 0);
  const ytdTax = payslips.reduce((acc, curr) => acc + curr.tax, 0);
  
  // LOP Calculation for Salary Prediction
  const year = 2023;
  const attendanceRecord = getAttendanceForYear(employee.index, year);
  // Filter for current month (November for demo purposes, or current actual month)
  const currentMonth = "11"; 
  const lopCount = Object.entries(attendanceRecord).filter(([date, status]) => 
      date.startsWith(`${year}-${currentMonth}`) && status === 'LOP'
  ).length;
  
  const lopDeduction = lopCount * dailyRate;
  const predictedNet = latestSlip.net - lopDeduction;

  // Timeline Data
  const timelineData = payslips.slice(0, 6).reverse().map(p => ({
      name: p.month.substring(0, 3),
      Gross: p.gross,
      Net: p.net,
      Deductions: p.gross - p.net
  }));

  return (
    <div className="space-y-8 animate-in fade-in duration-500 relative pb-20 md:pb-0">
      
      {/* Birthday Banner */}
      {isBirthday && (
          <div className="bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 rounded-xl p-6 text-white flex items-center justify-between shadow-2xl animate-in slide-in-from-top-4 relative overflow-hidden ring-4 ring-pink-500/20">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-yellow-400/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
              
              <div className="flex items-center gap-6 relative z-10">
                  <div className="p-4 bg-white/20 rounded-full animate-bounce shadow-inner backdrop-blur-sm">
                      <Cake size={32} className="text-yellow-200" />
                  </div>
                  <div>
                      <h2 className="text-2xl font-bold flex items-center gap-2 mb-1">
                         Happy Birthday, {employee.name.split(' ')[0]}! <Gift size={20} className="text-yellow-200 animate-pulse"/>
                      </h2>
                      <p className="text-white/90 font-medium">From all of us at IRIS, have a spectacular day! 🎉</p>
                  </div>
              </div>
              <button 
                onClick={() => setIsBirthday(false)}
                className="p-2 hover:bg-white/20 rounded-full transition-colors relative z-10"
              >
                  <X size={24} />
              </button>
          </div>
      )}

      {/* Profile Header */}
      <div className="bg-panel border border-border-default rounded-2xl p-6 relative overflow-hidden shadow-lg flex flex-col md:flex-row gap-6 items-center">
         <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-accent-primary/5 rounded-full blur-[80px] pointer-events-none"></div>
         
         <div className="w-20 h-20 rounded-full bg-gradient-to-br from-accent-primary to-accent-secondary flex items-center justify-center text-2xl font-bold text-white shadow-lg shadow-accent-primary/30 z-10 shrink-0">
             {employee.name.charAt(0)}
         </div>
         <div className="flex-1 text-center md:text-left z-10">
             <h1 className="text-2xl font-bold text-text-primary">{employee.name}</h1>
             <p className="text-text-secondary">{employee.role} &bull; {employee.department}</p>
             <div className="flex flex-wrap gap-3 mt-3 justify-center md:justify-start">
                 <span className="px-3 py-1 bg-main border border-border-default rounded-full text-xs text-text-muted flex items-center gap-2">
                     <UserIcon size={12} /> {employee.id}
                 </span>
                 <span className="px-3 py-1 bg-main border border-border-default rounded-full text-xs text-text-muted flex items-center gap-2">
                     <Calendar size={12} /> Joined: {employee.joinDate}
                 </span>
             </div>
         </div>
         <div className="flex gap-4 z-10">
             <div className="text-center md:text-right hidden md:block">
                 <div className="text-xs text-text-muted uppercase">Next Pay Date</div>
                 <div className="text-xl font-bold text-text-primary">Nov 30, 2023</div>
             </div>
         </div>
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && (
          <div className="space-y-6 animate-in slide-in-from-bottom-2 fade-in duration-300">
              {/* Forecast & Insights */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Net Pay Forecast */}
                  <div className="md:col-span-1 bg-gradient-to-br from-panel to-main border border-border-default rounded-xl p-6 relative overflow-hidden group hover:border-accent-primary/50 transition-colors">
                        <div className="flex items-start justify-between mb-4">
                            <div>
                                <h3 className="text-text-secondary text-sm font-medium">Estimated Net Pay</h3>
                                <p className="text-xs text-text-muted">For November 2023</p>
                            </div>
                            <div className="p-2 bg-accent-primary/10 rounded-lg text-accent-primary">
                                <DollarSign size={20} />
                            </div>
                        </div>
                        <div className="text-3xl font-bold text-text-primary mb-2">
                            ${predictedNet.toLocaleString()}
                        </div>
                        <div className="space-y-2 mt-4">
                            <div className="flex justify-between text-xs">
                                <span className="text-text-secondary">Base Net Salary</span>
                                <span className="text-text-primary">${latestSlip.net.toLocaleString()}</span>
                            </div>
                             {lopCount > 0 && (
                                <div className="flex justify-between text-xs">
                                    <span className="text-text-secondary">LOP Deduction ({lopCount} days)</span>
                                    <span className="text-status-error">-${lopDeduction.toLocaleString()}</span>
                                </div>
                            )}
                        </div>
                        <Tooltip content={<div>This is an AI-driven estimate based on your current attendance and approved claims. Final amount may vary.</div>}>
                             <div className="absolute bottom-4 right-4 text-text-muted cursor-help"><Info size={14}/></div>
                        </Tooltip>
                  </div>

                  {/* Quick Insights */}
                  <div className="md:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-4">
                      <div className="bg-panel border border-border-default p-4 rounded-xl">
                          <div className="text-xs text-text-muted uppercase mb-1">YTD Earnings</div>
                          <div className="text-xl font-bold text-text-primary">${ytdEarnings.toLocaleString()}</div>
                          <div className="text-xs text-status-success mt-1 flex items-center gap-1"><TrendingUp size={10}/> +12% vs last year</div>
                      </div>
                      <div className="bg-panel border border-border-default p-4 rounded-xl">
                          <div className="text-xs text-text-muted uppercase mb-1">YTD Tax Paid</div>
                          <div className="text-xl font-bold text-status-warning">${ytdTax.toLocaleString()}</div>
                          <div className="text-xs text-text-secondary mt-1">100% Compliance</div>
                      </div>
                      <div className="bg-panel border border-border-default p-4 rounded-xl">
                          <div className="text-xs text-text-muted uppercase mb-1">Highest Pay</div>
                          <div className="text-xl font-bold text-accent-analytics">${Math.max(...payslips.map(p => p.net), 0).toLocaleString()}</div>
                          <div className="text-xs text-text-secondary mt-1">October 2023</div>
                      </div>
                  </div>
              </div>

              {/* Quick Actions for Employee */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <button 
                      onClick={() => setShowLeaveModal(true)}
                      className="p-4 bg-panel border border-border-default rounded-xl flex flex-col items-center justify-center gap-3 hover:border-accent-primary hover:bg-accent-primary/5 transition-all group shadow-sm hover:shadow-md"
                  >
                      <div className="p-3 bg-accent-primary/10 text-accent-primary rounded-full group-hover:scale-110 transition-transform">
                          <Clock size={20} />
                      </div>
                      <span className="text-sm font-medium text-text-primary">Apply Leave</span>
                  </button>
                  <button 
                      onClick={() => setShowExpenseModal(true)}
                      className="p-4 bg-panel border border-border-default rounded-xl flex flex-col items-center justify-center gap-3 hover:border-accent-secondary hover:bg-accent-secondary/5 transition-all group shadow-sm hover:shadow-md"
                  >
                      <div className="p-3 bg-accent-secondary/10 text-accent-secondary rounded-full group-hover:scale-110 transition-transform">
                          <Receipt size={20} />
                      </div>
                      <span className="text-sm font-medium text-text-primary">File Claim</span>
                  </button>
                  <button 
                      onClick={() => handleDownload('Latest Payslip')}
                      className="p-4 bg-panel border border-border-default rounded-xl flex flex-col items-center justify-center gap-3 hover:border-accent-analytics hover:bg-accent-analytics/5 transition-all group shadow-sm hover:shadow-md"
                  >
                      <div className="p-3 bg-accent-analytics/10 text-accent-analytics rounded-full group-hover:scale-110 transition-transform">
                          <FileText size={20} />
                      </div>
                      <span className="text-sm font-medium text-text-primary">Payslip</span>
                  </button>
                  <button 
                      // Note: Navigation currently handled via sidebar, this could jump to tab
                      className="p-4 bg-panel border border-border-default rounded-xl flex flex-col items-center justify-center gap-3 hover:border-status-info hover:bg-status-info/5 transition-all group shadow-sm hover:shadow-md"
                  >
                      <div className="p-3 bg-status-info/10 text-status-info rounded-full group-hover:scale-110 transition-transform">
                          <FilePlus size={20} />
                      </div>
                      <span className="text-sm font-medium text-text-primary">Tax Plan</span>
                  </button>
              </div>

              {/* Earnings Timeline */}
              <div className="bg-panel border border-border-default p-6 rounded-xl">
                  <div className="flex justify-between items-center mb-6">
                      <h3 className="text-lg font-semibold text-text-primary">Personal Earnings Timeline</h3>
                      <div className="flex gap-2 text-xs">
                          <span className="flex items-center gap-1 text-text-secondary"><span className="w-2 h-2 rounded-full bg-accent-primary"></span> Gross</span>
                          <span className="flex items-center gap-1 text-text-secondary"><span className="w-2 h-2 rounded-full bg-accent-analytics"></span> Net Pay</span>
                      </div>
                  </div>
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={timelineData}>
                            <defs>
                                <linearGradient id="colorGross" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={CHART_COLORS.primary} stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor={CHART_COLORS.primary} stopOpacity={0}/>
                                </linearGradient>
                                <linearGradient id="colorNet" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={CHART_COLORS.accent} stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor={CHART_COLORS.accent} stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.grid} vertical={false} />
                            <XAxis dataKey="name" stroke={CHART_COLORS.text} tickLine={false} axisLine={false} />
                            <YAxis stroke={CHART_COLORS.text} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v/1000}k`} />
                            <RechartsTooltip 
                                contentStyle={{ backgroundColor: '#11172A', borderColor: '#1C2442', color: '#EAF0FF' }}
                            />
                            <Area type="monotone" dataKey="Gross" stroke={CHART_COLORS.primary} fillOpacity={1} fill="url(#colorGross)" />
                            <Area type="monotone" dataKey="Net" stroke={CHART_COLORS.accent} fillOpacity={1} fill="url(#colorNet)" />
                        </AreaChart>
                    </ResponsiveContainer>
                  </div>
              </div>
          </div>
      )}

      {/* ATTENDANCE TAB */}
      {activeTab === 'attendance' && (
          <div className="space-y-6 animate-in slide-in-from-bottom-2 fade-in duration-300">
               <div className="bg-panel border border-border-default rounded-xl p-4 md:p-6">
                   <h3 className="text-lg font-semibold text-text-primary mb-4">Work History & Attendance</h3>
                   <AttendanceCalendar employee={employee} />
               </div>
          </div>
      )}

      {/* SALARY TAB */}
      {activeTab === 'salary' && (
          // ... (Rest of salary tab code remains the same as previous)
          <div className="space-y-6 animate-in slide-in-from-bottom-2 fade-in duration-300">
              {/* ... Same content ... */}
               <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                   
                   {/* Salary Prediction Card */}
                   <div className="lg:col-span-3 bg-gradient-to-r from-panel to-main border border-border-default p-6 rounded-xl">
                       <div className="flex items-start justify-between">
                           <div>
                               <h3 className="text-lg font-semibold text-text-primary mb-1">Salary Prediction (Nov 2023)</h3>
                               <p className="text-sm text-text-secondary">Projected net pay after Loss of Pay (LOP) deductions.</p>
                           </div>
                           <div className="p-3 bg-accent-analytics/10 rounded-xl">
                               <Wallet className="text-accent-analytics" size={24} />
                           </div>
                       </div>
                       
                       <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                           <div className="p-4 bg-main rounded-lg border border-border-default">
                               <div className="text-xs text-text-muted uppercase">Base Net Pay</div>
                               <div className="text-xl font-bold text-text-primary">${latestSlip.net.toLocaleString()}</div>
                           </div>
                           <div className="p-4 bg-status-error/5 rounded-lg border border-status-error/20">
                               <div className="text-xs text-text-muted uppercase flex items-center gap-2">
                                   LOP Deduction <span className="px-1.5 py-0.5 bg-status-error/20 text-status-error rounded text-[10px] font-bold">{lopCount} Days</span>
                               </div>
                               <div className="text-xl font-bold text-status-error">-${lopDeduction.toLocaleString()}</div>
                               <div className="text-xs text-status-error/80 mt-1">@ ${dailyRate.toLocaleString()}/day</div>
                           </div>
                           <div className="p-4 bg-accent-primary/5 rounded-lg border border-accent-primary/20">
                               <div className="text-xs text-text-muted uppercase">Projected Take Home</div>
                               <div className="text-xl font-bold text-accent-primary">${predictedNet.toLocaleString()}</div>
                           </div>
                       </div>
                   </div>

                   {/* Salary Breakdown Dashboard */}
                   <div className="lg:col-span-2 bg-panel border border-border-default p-6 rounded-xl">
                       <h3 className="text-lg font-semibold text-text-primary mb-4">Annual Structure</h3>
                       <div className="space-y-6">
                           <div>
                               <div className="flex justify-between text-sm mb-2">
                                   <span className="text-text-secondary">Fixed Pay (Basic + HRA)</span>
                                   <span className="font-bold text-text-primary">${(latestSlip.basic + latestSlip.hra).toLocaleString()}</span>
                               </div>
                               <div className="w-full bg-main h-2 rounded-full overflow-hidden">
                                   <div className="h-full bg-accent-primary" style={{ width: '70%' }}></div>
                               </div>
                           </div>
                           <div>
                               <div className="flex justify-between text-sm mb-2">
                                   <span className="text-text-secondary">Allowances & Benefits</span>
                                   <span className="font-bold text-text-primary">${latestSlip.allowances.toLocaleString()}</span>
                               </div>
                               <div className="w-full bg-main h-2 rounded-full overflow-hidden">
                                   <div className="h-full bg-accent-analytics" style={{ width: '20%' }}></div>
                               </div>
                           </div>
                           <div>
                               <div className="flex justify-between text-sm mb-2">
                                   <span className="text-text-secondary">Retirals (PF/Gratuity)</span>
                                   <span className="font-bold text-text-primary">${latestSlip.pf.toLocaleString()}</span>
                               </div>
                               <div className="w-full bg-main h-2 rounded-full overflow-hidden">
                                   <div className="h-full bg-status-warning" style={{ width: '10%' }}></div>
                               </div>
                           </div>
                       </div>
                   </div>

                   {/* Income Proof Vault */}
                   <div className="bg-panel border border-border-default p-6 rounded-xl">
                       <h3 className="font-semibold text-text-primary mb-4">Income Proof Vault</h3>
                       <div className="space-y-3">
                           {[
                               { label: 'Form 16 (2022-23)', icon: FileText },
                               { label: 'Latest Salary Slip', icon: FileText },
                               { label: 'Employment Certificate', icon: Briefcase },
                               { label: 'Annual CTC Structure', icon: PieChart },
                           ].map((doc, idx) => (
                               <button 
                                key={idx} 
                                onClick={() => handleDownload(doc.label)}
                                className="w-full flex items-center justify-between p-3 bg-main border border-border-default rounded-lg hover:border-accent-primary transition-colors group"
                               >
                                   <div className="flex items-center gap-3">
                                       <div className="p-2 bg-panel rounded text-text-muted group-hover:text-accent-primary transition-colors">
                                            <doc.icon size={16} />
                                       </div>
                                       <span className="text-sm text-text-secondary group-hover:text-text-primary">{doc.label}</span>
                                   </div>
                                   <Download size={16} className="text-text-muted group-hover:text-accent-primary" />
                               </button>
                           ))}
                       </div>
                   </div>
               </div>

               {/* Payslips Table */}
               <div className="bg-panel border border-border-default rounded-xl overflow-hidden overflow-x-auto">
                    <div className="p-4 border-b border-border-default">
                        <h3 className="font-semibold text-text-primary">Payslip History</h3>
                    </div>
                    <table className="w-full text-left min-w-[600px]">
                        <thead>
                            <tr className="bg-main/50 text-text-muted text-xs uppercase tracking-wider">
                                <th className="p-4 font-medium">Period</th>
                                <th className="p-4 font-medium">Earnings</th>
                                <th className="p-4 font-medium">Deductions</th>
                                <th className="p-4 font-medium">Net Pay</th>
                                <th className="p-4 font-medium text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border-default">
                            {payslips.map((slip) => (
                                <tr key={slip.id} className="hover:bg-main/50 transition-colors cursor-pointer" onClick={() => setSelectedSlip(slip)}>
                                    <td className="p-4">
                                        <span className="font-medium text-text-primary block">{slip.month} {slip.year}</span>
                                        <span className="text-xs text-text-muted">Processed {slip.generatedDate}</span>
                                    </td>
                                    <td className="p-4 text-sm text-text-secondary">${slip.gross.toLocaleString()}</td>
                                    <td className="p-4 text-sm text-status-error">-${(slip.pf + slip.tax).toLocaleString()}</td>
                                    <td className="p-4 text-sm font-bold text-status-success">${slip.net.toLocaleString()}</td>
                                    <td className="p-4 text-right">
                                        <button className="p-2 bg-main border border-border-default rounded-lg hover:border-accent-primary text-text-secondary hover:text-accent-primary transition-all">
                                            <Info size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
          </div>
      )}

      {/* TAX TAB */}
      {activeTab === 'tax' && (
          // ... (Rest of tax tab code)
          <div className="space-y-6 animate-in slide-in-from-bottom-2 fade-in duration-300">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Tax Saving Planner */}
                  <div className="bg-panel border border-border-default p-6 rounded-xl">
                      <div className="flex items-center gap-2 mb-6">
                           <ShieldCheck className="text-accent-primary" size={20} />
                           <h3 className="text-lg font-semibold text-text-primary">Tax Saving Planner</h3>
                      </div>
                      
                      <div className="space-y-6">
                          <div>
                              <div className="flex justify-between mb-2">
                                  <label className="text-sm text-text-secondary">Declare Investments (80C, etc.)</label>
                                  <span className="font-bold text-text-primary">${investmentAmount.toLocaleString()}</span>
                              </div>
                              <input 
                                type="range" 
                                min="0" 
                                max="150000" 
                                step="5000" 
                                value={investmentAmount}
                                onChange={(e) => setInvestmentAmount(parseInt(e.target.value))}
                                className="w-full h-2 bg-main rounded-lg appearance-none cursor-pointer accent-accent-primary"
                              />
                              <div className="flex justify-between text-xs text-text-muted mt-1">
                                  <span>$0</span>
                                  <span>Max $150k</span>
                              </div>
                          </div>

                          <div className="p-4 bg-accent-primary/10 border border-accent-primary/20 rounded-xl">
                              <div className="flex justify-between items-center">
                                  <div>
                                      <p className="text-xs text-accent-primary uppercase font-bold">Potential Tax Saved</p>
                                      <h4 className="text-2xl font-bold text-text-primary mt-1">${(investmentAmount * 0.3).toLocaleString()}</h4>
                                  </div>
                                  <button 
                                    onClick={handleTaxDeclaration}
                                    className="px-4 py-2 bg-accent-primary text-white text-sm font-medium rounded-lg hover:bg-accent-secondary transition-colors"
                                  >
                                      Submit Declaration
                                  </button>
                              </div>
                          </div>
                      </div>
                  </div>

                  {/* Compliance Explainer */}
                  <div className="bg-panel border border-border-default p-6 rounded-xl">
                      <div className="flex items-center gap-2 mb-6">
                           <Info className="text-accent-analytics" size={20} />
                           <h3 className="text-lg font-semibold text-text-primary">Provident Fund Overview</h3>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                           <div className="p-4 bg-main rounded-xl border border-border-default">
                               <span className="text-xs text-text-muted">Your Contribution</span>
                               <div className="text-lg font-bold text-text-primary mt-1">${(latestSlip.pf * 12).toLocaleString()}</div>
                           </div>
                           <div className="p-4 bg-main rounded-xl border border-border-default">
                               <span className="text-xs text-text-muted">Employer Match</span>
                               <div className="text-lg font-bold text-text-primary mt-1">${(latestSlip.pf * 12).toLocaleString()}</div>
                           </div>
                      </div>
                      <div className="mt-4 p-4 bg-gradient-to-r from-panel to-main border border-border-default rounded-xl">
                          <span className="text-xs text-text-muted">Total Accumulated Balance</span>
                          <div className="text-2xl font-bold text-accent-analytics mt-1">${(latestSlip.pf * 48).toLocaleString()}</div>
                          <p className="text-xs text-text-secondary mt-1">Projected with interest @ 8.1%</p>
                      </div>
                  </div>
              </div>
          </div>
      )}

      {/* EXPENSES & LEAVE TABS (Rest of Code) */}
      {/* ... keeping the rest of the file logic for expenses/leave/modal as is ... */}
      {activeTab === 'expenses' && (
          <div className="space-y-6 animate-in slide-in-from-bottom-2 fade-in duration-300">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-panel border border-border-default p-6 rounded-xl">
                      <h3 className="text-text-secondary text-sm font-medium mb-1">Total Claimed</h3>
                      <div className="text-3xl font-bold text-text-primary">${expenseClaims.reduce((a,c) => a + c.amount, 0)}</div>
                  </div>
                  <div className="bg-panel border border-border-default p-6 rounded-xl">
                      <h3 className="text-text-secondary text-sm font-medium mb-1">Approved (YTD)</h3>
                      <div className="text-3xl font-bold text-status-success">${expenseClaims.filter(c => c.status === 'Approved').reduce((a,c) => a + c.amount, 0)}</div>
                  </div>
                  <div className="bg-panel border border-border-default p-6 rounded-xl flex items-center justify-center">
                      <button 
                        onClick={() => setShowExpenseModal(true)}
                        className="flex items-center gap-2 px-6 py-3 bg-accent-primary text-white rounded-xl hover:bg-accent-secondary transition-all hover:scale-105 shadow-lg shadow-accent-primary/20"
                      >
                          <Plus size={18} /> New Claim
                      </button>
                  </div>
              </div>

              <div className="bg-panel border border-border-default rounded-xl overflow-hidden overflow-x-auto">
                  <div className="p-4 border-b border-border-default">
                      <h3 className="font-semibold text-text-primary">Recent Claims</h3>
                  </div>
                  <table className="w-full text-left min-w-[600px]">
                      <thead>
                          <tr className="bg-main/50 text-text-muted text-xs uppercase tracking-wider">
                              <th className="p-4 font-medium">Date</th>
                              <th className="p-4 font-medium">Category</th>
                              <th className="p-4 font-medium">Description</th>
                              <th className="p-4 font-medium">Amount</th>
                              <th className="p-4 font-medium">Status</th>
                          </tr>
                      </thead>
                      <tbody className="divide-y divide-border-default">
                          {expenseClaims.map((claim) => (
                              <tr key={claim.id} className="hover:bg-main/50">
                                  <td className="p-4 text-sm text-text-secondary">{claim.date}</td>
                                  <td className="p-4">
                                      <span className="px-2 py-1 bg-main border border-border-default rounded text-xs font-medium text-text-primary">{claim.category}</span>
                                  </td>
                                  <td className="p-4 text-sm text-text-secondary">{claim.description}</td>
                                  <td className="p-4 text-sm font-bold text-text-primary">${claim.amount}</td>
                                  <td className="p-4">
                                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                                           claim.status === 'Approved' ? 'bg-status-success/10 text-status-success' : 
                                           claim.status === 'Pending' ? 'bg-status-warning/10 text-status-warning' : 
                                           'bg-status-error/10 text-status-error'
                                       }`}>
                                           {claim.status}
                                       </span>
                                  </td>
                              </tr>
                          ))}
                      </tbody>
                  </table>
              </div>
          </div>
      )}

      {activeTab === 'leave' && (
           <div className="animate-in slide-in-from-bottom-2 fade-in duration-300">
               <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                   {[
                       { label: 'Privilege Leave', balance: 18, total: 24, color: 'text-accent-primary', value: 18 * dailyRate },
                       { label: 'Sick Leave', balance: 5, total: 12, color: 'text-status-error', value: 5 * dailyRate },
                       { label: 'Casual Leave', balance: 4, total: 10, color: 'text-status-warning', value: 4 * dailyRate }
                   ].map((type) => (
                       <div key={type.label} className="bg-panel border border-border-default p-6 rounded-xl relative group hover:border-accent-primary/30 transition-all">
                           <h3 className="text-sm font-medium text-text-muted uppercase mb-2">{type.label}</h3>
                           <div className={`text-4xl font-bold ${type.color} mb-1`}>{type.balance}</div>
                           <div className="text-xs text-text-secondary">Available out of {type.total}</div>
                           
                           {/* Leave Value Tooltip */}
                           <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity bg-main px-2 py-1 rounded text-xs text-text-primary border border-border-default">
                               Value: ${type.value.toLocaleString()}
                           </div>
                       </div>
                   ))}
               </div>

               {/* Leave-to-Pay Impact */}
               <div className="mb-8 p-4 bg-status-warning/5 border border-status-warning/20 rounded-xl flex items-center justify-between">
                   <div className="flex items-center gap-3">
                       <AlertCircle className="text-status-warning" size={20} />
                       <div>
                           <h4 className="text-sm font-bold text-text-primary">Loss of Pay Calculator</h4>
                           <p className="text-xs text-text-secondary">Unpaid leaves cost approx <span className="text-status-warning font-bold">${dailyRate}/day</span> based on current gross.</p>
                       </div>
                   </div>
                   <button 
                        onClick={() => setShowPolicyModal(true)}
                        className="px-4 py-2 bg-main border border-border-default rounded-lg text-xs font-medium text-text-secondary hover:text-text-primary"
                   >
                       View Policy
                   </button>
               </div>

               <div className="flex justify-between items-center mb-4">
                   <h3 className="text-lg font-semibold text-text-primary">Request History</h3>
                   <button 
                    onClick={() => setShowLeaveModal(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-accent-primary hover:bg-accent-secondary text-white rounded-lg transition-all text-sm font-medium hover:scale-105"
                   >
                       <Plus size={16} /> Apply Leave
                   </button>
               </div>

               <div className="bg-panel border border-border-default rounded-xl overflow-hidden overflow-x-auto">
                   <table className="w-full text-left min-w-[600px]">
                       <thead className="bg-main/50 text-text-muted text-xs uppercase">
                           <tr>
                               <th className="p-4">Type</th>
                               <th className="p-4">Duration</th>
                               <th className="p-4">Reason</th>
                               <th className="p-4">Status</th>
                           </tr>
                       </thead>
                       <tbody className="divide-y divide-border-default">
                           {leaveRequests.map((req) => (
                               <tr key={req.id} className="hover:bg-main/50">
                                   <td className="p-4 text-sm text-text-primary">{req.type}</td>
                                   <td className="p-4 text-sm text-text-secondary">{req.startDate} to {req.endDate}</td>
                                   <td className="p-4 text-sm text-text-secondary">{req.reason}</td>
                                   <td className="p-4">
                                       <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                                           req.status === 'Approved' ? 'bg-status-success/10 text-status-success' : 
                                           req.status === 'Pending' ? 'bg-status-warning/10 text-status-warning' : 
                                           'bg-status-error/10 text-status-error'
                                       }`}>
                                           {req.status}
                                       </span>
                                   </td>
                               </tr>
                           ))}
                       </tbody>
                   </table>
               </div>
           </div>
      )}

      {/* Explainable Payslip Modal - ENHANCED */}
      {selectedSlip && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
              <div className="bg-panel border border-border-default rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl animate-in zoom-in-95 duration-200">
                  <div className="p-6 border-b border-border-default flex justify-between items-center sticky top-0 bg-panel z-10">
                      <div>
                          <h3 className="text-xl font-bold text-text-primary flex items-center gap-2">
                              Explainable Payslip <Sparkles size={16} className="text-accent-primary"/>
                          </h3>
                          <p className="text-sm text-text-secondary">{selectedSlip.month} {selectedSlip.year}</p>
                      </div>
                      <button onClick={() => setSelectedSlip(null)} className="text-text-muted hover:text-text-primary transition-colors"><X size={24}/></button>
                  </div>
                  
                  <div className="p-6 space-y-6">
                      {/* AI Insight Box */}
                      <div className="bg-gradient-to-r from-accent-primary/10 to-transparent border-l-4 border-accent-primary p-4 rounded-r-lg">
                          <h4 className="text-sm font-bold text-accent-primary mb-1 flex items-center gap-2">
                              AI Salary Insight
                          </h4>
                          <p className="text-sm text-text-secondary leading-relaxed">
                              This month, your net pay is <strong>${selectedSlip.net.toLocaleString()}</strong>. 
                              Your earnings were stable with full Basic and HRA utilization. 
                              Deductions include a standard <strong>12% PF contribution</strong> (${selectedSlip.pf}) and 
                              estimated tax of <strong>${selectedSlip.tax}</strong> based on the new tax regime logic.
                          </p>
                      </div>

                      <div className="p-4 bg-accent-primary/5 border border-accent-primary/20 rounded-xl text-center">
                          <span className="text-xs text-text-muted uppercase font-bold tracking-wider">Total Net Pay</span>
                          <div className="text-4xl font-bold text-text-primary mt-1">${selectedSlip.net.toLocaleString()}</div>
                          <div className="text-xs text-text-secondary mt-1">Disbursed on {selectedSlip.generatedDate}</div>
                      </div>

                      <div className="space-y-3">
                          <h4 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-2">Detailed Breakdown</h4>
                          {selectedSlip.breakdown ? (
                             Object.entries(selectedSlip.breakdown).map(([key, item]) => {
                                const data = item as { formula: string; explanation: string; value: number };
                                return (
                                <div key={key} className="bg-main/50 rounded-xl p-4 border border-border-default hover:border-accent-primary/30 transition-colors">
                                    <div className="flex justify-between items-start mb-2">
                                        <span className="font-semibold text-text-primary capitalize flex items-center gap-2">
                                            {key}
                                            {['tax', 'pf'].includes(key) && <span className="text-[10px] bg-status-error/10 text-status-error px-1.5 rounded">Deduction</span>}
                                        </span>
                                        <span className={`font-mono ${['tax', 'pf'].includes(key) ? 'text-status-error' : 'text-status-success'}`}>
                                            {['tax', 'pf'].includes(key) ? '-' : ''}${data.value.toLocaleString()}
                                        </span>
                                    </div>
                                    <div className="text-sm text-text-secondary mb-2">{data.explanation}</div>
                                    <Tooltip content={
                                        <div className="space-y-1">
                                            <div><strong>Policy Rule:</strong> {data.formula}</div>
                                            <div className="text-accent-secondary">Evaluated via Payroll Engine</div>
                                        </div>
                                    }>
                                        <div className="bg-[#0d1117] p-2 rounded border border-border-default font-mono text-xs text-accent-analytics flex items-center gap-2 cursor-help w-fit opacity-80 hover:opacity-100 transition-opacity">
                                            <Info size={12} />
                                            Formula: {data.formula}
                                        </div>
                                    </Tooltip>
                                </div>
                          )})
                        ) : (
                            <div className="text-text-muted text-sm italic p-4 text-center">Breakdown data not available for this period.</div>
                        )}
                      </div>
                  </div>
              </div>
          </div>
      )}

      {/* Leave Request Modal */}
      {showLeaveModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
              <div className="bg-panel border border-border-default rounded-2xl w-full max-w-md shadow-2xl animate-in zoom-in-95">
                  <div className="p-6 border-b border-border-default">
                      <h3 className="text-lg font-bold text-text-primary">New Leave Request</h3>
                  </div>
                  <form onSubmit={handleApplyLeave} className="p-6 space-y-4">
                      {/* ... same form content ... */}
                      {/* Abbreviated for brevity as logic didn't change, just ensuring modal shows/hides properly */}
                       <div>
                          <label className="text-xs text-text-muted uppercase font-bold">Leave Type</label>
                          <select 
                            className="w-full mt-1 bg-main border border-border-default rounded-lg p-3 text-text-primary outline-none focus:border-accent-primary"
                            value={leaveForm.type}
                            onChange={(e) => setLeaveForm({...leaveForm, type: e.target.value})}
                          >
                              <option value="Privilege">Privilege Leave</option>
                              <option value="Sick">Sick Leave</option>
                              <option value="Casual">Casual Leave</option>
                          </select>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                          <div>
                              <label className="text-xs text-text-muted uppercase font-bold">Start Date</label>
                              <input 
                                type="date" 
                                className="w-full mt-1 bg-main border border-border-default rounded-lg p-3 text-text-primary outline-none focus:border-accent-primary" 
                                value={leaveForm.startDate}
                                onChange={(e) => setLeaveForm({...leaveForm, startDate: e.target.value})}
                                required
                              />
                          </div>
                          <div>
                              <label className="text-xs text-text-muted uppercase font-bold">End Date</label>
                              <input 
                                type="date" 
                                className="w-full mt-1 bg-main border border-border-default rounded-lg p-3 text-text-primary outline-none focus:border-accent-primary" 
                                value={leaveForm.endDate}
                                onChange={(e) => setLeaveForm({...leaveForm, endDate: e.target.value})}
                                required
                              />
                          </div>
                      </div>
                      <div>
                          <label className="text-xs text-text-muted uppercase font-bold">Reason</label>
                          <textarea 
                            className="w-full mt-1 bg-main border border-border-default rounded-lg p-3 text-text-primary outline-none focus:border-accent-primary h-24" 
                            placeholder="Brief description..."
                            value={leaveForm.reason}
                            onChange={(e) => setLeaveForm({...leaveForm, reason: e.target.value})}
                            required
                          ></textarea>
                      </div>
                      <div className="flex gap-3 pt-2">
                          <button type="button" onClick={() => setShowLeaveModal(false)} className="flex-1 py-3 border border-border-default rounded-xl text-text-secondary hover:text-text-primary transition-colors">Cancel</button>
                          <button type="submit" className="flex-1 py-3 bg-accent-primary text-white rounded-xl hover:bg-accent-secondary transition-colors font-medium">Submit Request</button>
                      </div>
                  </form>
              </div>
          </div>
      )}

      {/* Expense Claim Modal */}
      {showExpenseModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
              <div className="bg-panel border border-border-default rounded-2xl w-full max-w-md shadow-2xl animate-in zoom-in-95">
                  <div className="p-6 border-b border-border-default">
                      <h3 className="text-lg font-bold text-text-primary">New Expense Claim</h3>
                  </div>
                  <form onSubmit={handleSubmitExpense} className="p-6 space-y-4">
                      {/* ... same expense form ... */}
                       <div>
                          <label className="text-xs text-text-muted uppercase font-bold">Category</label>
                          <select 
                            value={newExpense.category}
                            onChange={e => setNewExpense({...newExpense, category: e.target.value})}
                            className="w-full mt-1 bg-main border border-border-default rounded-lg p-3 text-text-primary outline-none focus:border-accent-primary"
                          >
                              <option>Meal</option>
                              <option>Travel</option>
                              <option>Internet</option>
                              <option>Equipment</option>
                          </select>
                      </div>
                      <div>
                          <label className="text-xs text-text-muted uppercase font-bold">Amount ($)</label>
                          <input 
                            type="number"
                            value={newExpense.amount}
                            onChange={e => setNewExpense({...newExpense, amount: e.target.value})}
                            required
                            className="w-full mt-1 bg-main border border-border-default rounded-lg p-3 text-text-primary outline-none focus:border-accent-primary" 
                          />
                      </div>
                      <div>
                          <label className="text-xs text-text-muted uppercase font-bold">Description</label>
                          <textarea 
                            value={newExpense.description}
                            onChange={e => setNewExpense({...newExpense, description: e.target.value})}
                            required
                            className="w-full mt-1 bg-main border border-border-default rounded-lg p-3 text-text-primary outline-none focus:border-accent-primary h-24" placeholder="Description of expense..."
                          ></textarea>
                      </div>
                      <div className="flex gap-3 pt-2">
                          <button type="button" onClick={() => setShowExpenseModal(false)} className="flex-1 py-3 border border-border-default rounded-xl text-text-secondary hover:text-text-primary transition-colors">Cancel</button>
                          <button type="submit" className="flex-1 py-3 bg-accent-primary text-white rounded-xl hover:bg-accent-secondary transition-colors font-medium">Submit Claim</button>
                      </div>
                  </form>
              </div>
          </div>
      )}

       {/* Policy Modal */}
      {showPolicyModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
              <div className="bg-panel border border-border-default rounded-2xl w-full max-w-lg shadow-2xl animate-in zoom-in-95">
                   <div className="p-6 border-b border-border-default flex justify-between items-center">
                      <div className="flex items-center gap-2">
                          <BookOpen className="text-accent-primary" size={24} />
                          <h3 className="text-lg font-bold text-text-primary">Leave & Pay Policy</h3>
                      </div>
                      <button onClick={() => setShowPolicyModal(false)} className="text-text-muted hover:text-text-primary"><X size={20}/></button>
                  </div>
                  <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
                      <div>
                          <h4 className="font-bold text-text-primary mb-1">Loss of Pay (LOP)</h4>
                          <p className="text-sm text-text-secondary">
                              Any leave taken beyond the allocated quota for Privilege, Sick, or Casual leave types will be treated as Loss of Pay (LOP). 
                              Calculated as: <code>(Monthly Gross / 30) * LOP Days</code>.
                          </p>
                      </div>
                      <div>
                          <h4 className="font-bold text-text-primary mb-1">Leave Encashment</h4>
                          <p className="text-sm text-text-secondary">
                              Privilege leaves can be carried forward up to a maximum of 45 days. Encashment is available upon separation or at the end of the financial year for balances exceeding 30 days.
                          </p>
                      </div>
                      <div>
                          <h4 className="font-bold text-text-primary mb-1">Approval Workflow</h4>
                          <p className="text-sm text-text-secondary">
                              Leaves exceeding 3 consecutive days require manager approval. Sick leaves exceeding 2 days may require a medical certificate.
                          </p>
                      </div>
                  </div>
                  <div className="p-6 border-t border-border-default bg-main/30">
                      <button onClick={() => setShowPolicyModal(false)} className="w-full py-2 bg-accent-primary text-white rounded-lg hover:bg-accent-secondary">Close Policy</button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

// Simple Icon for Tab
const LayoutDashboardIcon = ({ size }: { size: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/></svg>
);

export default EmployeePortal;