import React, { useState, useEffect } from 'react';
import { getLeaveRequests, updateLeaveRequestStatus, getExpenseClaims, updateExpenseClaimStatus } from '../services/dataService';
import { LeaveRequest, ExpenseClaim } from '../types';
import { CheckCircle, XCircle, Clock, Calendar, User, Info, Receipt, DollarSign, Wallet } from 'lucide-react';
import { useToast } from './Toast';

const LeaveApprovals: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'leave' | 'expense'>('leave');
    const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
    const [expenseClaims, setExpenseClaims] = useState<ExpenseClaim[]>([]);
    const [filter, setFilter] = useState<'Pending' | 'All'>('Pending');
    const { showToast } = useToast();

    useEffect(() => {
        refreshData();
    }, [activeTab]);

    const refreshData = () => {
        setLeaveRequests(getLeaveRequests());
        setExpenseClaims(getExpenseClaims());
    };

    const handleLeaveAction = (id: string, action: 'Approved' | 'Rejected') => {
        updateLeaveRequestStatus(id, action);
        showToast(`Leave Request ${action}`, action === 'Approved' ? 'success' : 'info');
        refreshData();
    };

    const handleExpenseAction = (id: string, action: 'Approved' | 'Rejected') => {
        updateExpenseClaimStatus(id, action);
        showToast(`Expense Claim ${action}`, action === 'Approved' ? 'success' : 'info');
        refreshData();
    };

    const filteredLeave = filter === 'All' ? leaveRequests : leaveRequests.filter(r => r.status === 'Pending');
    const filteredExpenses = filter === 'All' ? expenseClaims : expenseClaims.filter(e => e.status === 'Pending');

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row justify-between items-end gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-text-primary">Approvals Center</h2>
                    <p className="text-text-secondary mt-1">Manage workforce leave requests and expense reimbursements.</p>
                </div>
                <div className="flex gap-2">
                     {/* Filter Toggles */}
                    <div className="bg-panel border border-border-default rounded-lg p-1 flex">
                        <button 
                            onClick={() => setFilter('Pending')}
                            className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${filter === 'Pending' ? 'bg-main text-text-primary shadow-sm' : 'text-text-secondary hover:text-text-primary'}`}
                        >
                            Pending
                        </button>
                        <button 
                            onClick={() => setFilter('All')}
                            className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${filter === 'All' ? 'bg-main text-text-primary shadow-sm' : 'text-text-secondary hover:text-text-primary'}`}
                        >
                            All History
                        </button>
                    </div>
                </div>
            </div>

            {/* Main Tabs */}
            <div className="flex border-b border-border-default">
                <button 
                    onClick={() => setActiveTab('leave')}
                    className={`px-6 py-3 font-medium text-sm flex items-center gap-2 border-b-2 transition-colors ${activeTab === 'leave' ? 'border-accent-primary text-text-primary' : 'border-transparent text-text-secondary hover:text-text-primary'}`}
                >
                    <Clock size={18} /> Leave Requests
                    {leaveRequests.filter(r => r.status === 'Pending').length > 0 && (
                        <span className="bg-accent-primary text-white text-[10px] px-1.5 py-0.5 rounded-full">{leaveRequests.filter(r => r.status === 'Pending').length}</span>
                    )}
                </button>
                <button 
                    onClick={() => setActiveTab('expense')}
                    className={`px-6 py-3 font-medium text-sm flex items-center gap-2 border-b-2 transition-colors ${activeTab === 'expense' ? 'border-accent-primary text-text-primary' : 'border-transparent text-text-secondary hover:text-text-primary'}`}
                >
                    <Wallet size={18} /> Expense Claims
                    {expenseClaims.filter(e => e.status === 'Pending').length > 0 && (
                        <span className="bg-accent-secondary text-white text-[10px] px-1.5 py-0.5 rounded-full">{expenseClaims.filter(e => e.status === 'Pending').length}</span>
                    )}
                </button>
            </div>

            {/* LEAVE TAB CONTENT */}
            {activeTab === 'leave' && (
                <div className="grid gap-4 animate-in slide-in-from-bottom-2 fade-in">
                    {filteredLeave.length === 0 && (
                        <div className="p-12 text-center bg-panel border border-border-default rounded-xl">
                            <div className="inline-flex p-4 bg-main rounded-full mb-4">
                                <CheckCircle className="text-status-success" size={32} />
                            </div>
                            <h3 className="text-lg font-medium text-text-primary">All Caught Up!</h3>
                            <p className="text-text-muted">No pending leave requests found.</p>
                        </div>
                    )}

                    {filteredLeave.map((req) => (
                        <div key={req.id} className="bg-panel border border-border-default rounded-xl p-5 hover:border-accent-primary/30 transition-colors flex flex-col md:flex-row gap-6">
                            {/* Employee Info */}
                            <div className="md:w-1/4">
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="w-10 h-10 rounded-full bg-accent-primary/10 flex items-center justify-center text-accent-primary font-bold">
                                        {req.employeeName ? req.employeeName.charAt(0) : 'U'}
                                    </div>
                                    <div>
                                        <div className="font-semibold text-text-primary">{req.employeeName}</div>
                                        <div className="text-xs text-text-muted">{req.department}</div>
                                    </div>
                                </div>
                                <div className="text-xs text-text-secondary flex items-center gap-1 mt-2">
                                    <Clock size={12} /> Applied on {req.appliedOn}
                                </div>
                            </div>

                            {/* Leave Details */}
                            <div className="flex-1 border-l border-border-default md:pl-6 border-t md:border-t-0 pt-4 md:pt-0">
                                <div className="flex gap-4 mb-2">
                                    <span className={`px-2 py-1 rounded text-xs font-bold border ${
                                        req.type === 'Sick' ? 'bg-status-error/10 text-status-error border-status-error/20' : 
                                        'bg-status-info/10 text-status-info border-status-info/20'
                                    }`}>{req.type} Leave</span>
                                    <div className="flex items-center gap-2 text-sm font-medium text-text-primary">
                                        <Calendar size={16} className="text-text-muted" />
                                        {req.startDate} <span className="text-text-muted">to</span> {req.endDate}
                                    </div>
                                </div>
                                <p className="text-sm text-text-secondary mt-2 bg-main/50 p-3 rounded-lg border border-border-default">
                                    {req.reason}
                                </p>
                                
                                {/* Payroll Impact Preview */}
                                <div className="mt-3 flex items-center gap-2 text-xs text-status-warning">
                                    <Info size={14} />
                                    <span>Projected Impact: <strong>{req.type === 'Casual' ? 'No Deduction' : '$125 estimated LOP'}</strong></span>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex flex-col gap-2 md:w-40 justify-center">
                                {req.status === 'Pending' ? (
                                    <>
                                        <button 
                                            onClick={() => handleLeaveAction(req.id, 'Approved')}
                                            className="w-full py-2 bg-status-success hover:bg-emerald-600 text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
                                        >
                                            <CheckCircle size={16} /> Approve
                                        </button>
                                        <button 
                                            onClick={() => handleLeaveAction(req.id, 'Rejected')}
                                            className="w-full py-2 bg-main border border-status-error/30 text-status-error hover:bg-status-error/10 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
                                        >
                                            <XCircle size={16} /> Reject
                                        </button>
                                    </>
                                ) : (
                                    <div className={`text-center px-4 py-2 rounded-lg text-sm font-bold border ${
                                        req.status === 'Approved' ? 'bg-status-success/10 text-status-success border-status-success/20' : 'bg-status-error/10 text-status-error border-status-error/20'
                                    }`}>
                                        {req.status}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* EXPENSE TAB CONTENT */}
            {activeTab === 'expense' && (
                <div className="grid gap-4 animate-in slide-in-from-bottom-2 fade-in">
                    {filteredExpenses.length === 0 && (
                        <div className="p-12 text-center bg-panel border border-border-default rounded-xl">
                             <div className="inline-flex p-4 bg-main rounded-full mb-4">
                                <Receipt className="text-accent-secondary" size={32} />
                            </div>
                            <h3 className="text-lg font-medium text-text-primary">No Expense Claims</h3>
                            <p className="text-text-muted">There are no expense claims matching your filter.</p>
                        </div>
                    )}

                     {filteredExpenses.map((claim) => (
                        <div key={claim.id} className="bg-panel border border-border-default rounded-xl p-5 hover:border-accent-secondary/30 transition-colors flex flex-col md:flex-row gap-6">
                            {/* Employee Info */}
                            <div className="md:w-1/4">
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="w-10 h-10 rounded-full bg-accent-secondary/10 flex items-center justify-center text-accent-secondary font-bold">
                                        {claim.employeeName ? claim.employeeName.charAt(0) : 'U'}
                                    </div>
                                    <div>
                                        <div className="font-semibold text-text-primary">{claim.employeeName}</div>
                                        <div className="text-xs text-text-muted">{claim.department}</div>
                                    </div>
                                </div>
                                <div className="text-xs text-text-secondary flex items-center gap-1 mt-2">
                                    <Clock size={12} /> Claimed on {claim.date}
                                </div>
                            </div>

                            {/* Expense Details */}
                            <div className="flex-1 border-l border-border-default md:pl-6 border-t md:border-t-0 pt-4 md:pt-0">
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex gap-4 items-center">
                                         <span className="px-2 py-1 bg-main border border-border-default rounded text-xs font-bold text-text-primary uppercase tracking-wider">
                                            {claim.category}
                                         </span>
                                         <div className="text-lg font-bold text-text-primary flex items-center gap-1">
                                             <DollarSign size={16} className="text-text-muted"/>{claim.amount.toLocaleString()}
                                         </div>
                                    </div>
                                </div>
                                <p className="text-sm text-text-secondary mt-2 bg-main/50 p-3 rounded-lg border border-border-default italic">
                                    "{claim.description}"
                                </p>
                            </div>

                            {/* Actions */}
                            <div className="flex flex-col gap-2 md:w-40 justify-center">
                                {claim.status === 'Pending' ? (
                                    <>
                                        <button 
                                            onClick={() => handleExpenseAction(claim.id, 'Approved')}
                                            className="w-full py-2 bg-status-success hover:bg-emerald-600 text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
                                        >
                                            <CheckCircle size={16} /> Approve
                                        </button>
                                        <button 
                                            onClick={() => handleExpenseAction(claim.id, 'Rejected')}
                                            className="w-full py-2 bg-main border border-status-error/30 text-status-error hover:bg-status-error/10 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
                                        >
                                            <XCircle size={16} /> Reject
                                        </button>
                                    </>
                                ) : (
                                    <div className={`text-center px-4 py-2 rounded-lg text-sm font-bold border ${
                                        claim.status === 'Approved' ? 'bg-status-success/10 text-status-success border-status-success/20' : 'bg-status-error/10 text-status-error border-status-error/20'
                                    }`}>
                                        {claim.status}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default LeaveApprovals;