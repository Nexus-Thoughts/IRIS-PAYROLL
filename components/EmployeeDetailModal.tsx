import React, { useState, useEffect } from 'react';
import { Employee, User } from '../types';
import { updateEmployee } from '../services/dataService';
import { X, Mail, Calendar, DollarSign, Briefcase, MapPin, Phone, Shield, User as UserIcon, Clock, Save } from 'lucide-react';
import AttendanceCalendar from './AttendanceCalendar';
import { useToast } from './Toast';

interface EmployeeDetailModalProps {
  employee: Employee;
  onClose: () => void;
  userRole?: string;
  isEditing?: boolean;
}

const EmployeeDetailModal: React.FC<EmployeeDetailModalProps> = ({ employee: initialEmp, onClose, userRole, isEditing: initialEditing = false }) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'attendance'>('profile');
  const [isEditing, setIsEditing] = useState(initialEditing);
  const [formData, setFormData] = useState<Employee>(initialEmp);
  const { showToast } = useToast();

  useEffect(() => {
      setFormData(initialEmp);
      setIsEditing(initialEditing);
  }, [initialEmp, initialEditing]);

  const handleSave = () => {
      updateEmployee(formData);
      showToast("Employee details updated successfully.", "success");
      setIsEditing(false);
  };

  const isAdmin = userRole === 'admin';
  const isHR = userRole === 'hr';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-main border border-border-default rounded-2xl w-full max-w-4xl max-h-[90vh] shadow-2xl relative animate-in zoom-in-95 duration-200 overflow-hidden flex flex-col">
        
        {/* Header Background */}
        <div className="h-28 bg-gradient-to-r from-accent-primary to-accent-secondary relative shrink-0">
           <button 
                onClick={onClose}
                className="absolute top-4 right-4 p-2 bg-black/20 hover:bg-black/40 text-white rounded-full transition-colors backdrop-blur-md z-10"
            >
                <X size={20} />
            </button>
        </div>

        {/* Header Content */}
        <div className="px-8 pb-0 relative shrink-0">
            <div className="flex flex-col md:flex-row gap-6 items-end -mt-10 mb-6">
                <div className="w-20 h-20 rounded-2xl bg-panel border-4 border-panel shadow-xl flex items-center justify-center text-3xl font-bold text-text-primary">
                    <div className="w-full h-full bg-accent-primary/20 flex items-center justify-center rounded-xl">
                        {formData.name.charAt(0)}
                    </div>
                </div>
                <div className="flex-1 mb-1">
                    <h2 className="text-2xl font-bold text-text-primary">{formData.name}</h2>
                    <p className="text-text-secondary flex items-center gap-2 text-sm">
                        {formData.role} 
                        <span className="w-1 h-1 bg-text-muted rounded-full"></span> 
                        {formData.department}
                    </p>
                </div>
                <div className="mb-1 flex gap-2">
                     <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                        formData.status === 'Active' ? 'bg-status-success/10 text-status-success border-status-success/20' : 
                        formData.status === 'On Leave' ? 'bg-status-warning/10 text-status-warning border-status-warning/20' : 
                        'bg-status-error/10 text-status-error border-status-error/20'
                    }`}>
                        {formData.status}
                    </span>
                </div>
            </div>

            {/* Tabs & Edit Toggle */}
            <div className="flex justify-between items-center border-b border-border-default pr-4">
                <div className="flex">
                    <button 
                        onClick={() => setActiveTab('profile')}
                        className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'profile' ? 'border-accent-primary text-text-primary' : 'border-transparent text-text-secondary hover:text-text-primary'}`}
                    >
                        <UserIcon size={16} /> Profile
                    </button>
                    <button 
                        onClick={() => setActiveTab('attendance')}
                        className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'attendance' ? 'border-accent-primary text-text-primary' : 'border-transparent text-text-secondary hover:text-text-primary'}`}
                    >
                        <Clock size={16} /> Annual Attendance
                    </button>
                </div>
                
                {(isAdmin || isHR) && activeTab === 'profile' && !isEditing && (
                    <button onClick={() => setIsEditing(true)} className="text-xs text-accent-primary hover:underline">Edit Profile</button>
                )}
            </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-8">
            {activeTab === 'profile' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in slide-in-from-bottom-2 duration-300">
                    {/* Details Column */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-bold text-text-muted uppercase tracking-wider mb-2">Contact & Work</h3>
                        
                        <div className="flex items-center gap-3 text-sm p-3 bg-panel rounded-lg border border-border-default">
                            <Mail size={16} className="text-text-secondary shrink-0" />
                            {isEditing ? (
                                <input 
                                    className="bg-main border border-border-default rounded px-2 py-1 w-full" 
                                    value={formData.email} 
                                    onChange={e => setFormData({...formData, email: e.target.value})}
                                />
                            ) : (
                                <span className="text-text-primary">{formData.email}</span>
                            )}
                        </div>
                        
                        <div className="flex items-center gap-3 text-sm p-3 bg-panel rounded-lg border border-border-default">
                            <Briefcase size={16} className="text-text-secondary shrink-0" />
                            {isEditing ? (
                                <div className="flex gap-2 w-full">
                                    <input 
                                        className="bg-main border border-border-default rounded px-2 py-1 w-1/2" 
                                        value={formData.role} 
                                        onChange={e => setFormData({...formData, role: e.target.value})}
                                    />
                                    <input 
                                        className="bg-main border border-border-default rounded px-2 py-1 w-1/2" 
                                        value={formData.department} 
                                        onChange={e => setFormData({...formData, department: e.target.value})}
                                    />
                                </div>
                            ) : (
                                <span className="text-text-primary">{formData.role} in {formData.department}</span>
                            )}
                        </div>

                        <div className="flex items-center gap-3 text-sm p-3 bg-panel rounded-lg border border-border-default">
                            <Calendar size={16} className="text-text-secondary shrink-0" />
                            <span className="text-text-primary">Joined: {formData.joinDate}</span>
                        </div>

                        <div className="flex items-center gap-3 text-sm p-3 bg-panel rounded-lg border border-border-default">
                            <MapPin size={16} className="text-text-secondary shrink-0" />
                            <span className="text-text-primary">Bangalore HQ</span>
                        </div>
                    </div>

                    {/* Financials Column */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-bold text-text-muted uppercase tracking-wider mb-2">Compensation & Status</h3>
                        
                        <div className="p-4 bg-gradient-to-br from-panel to-main border border-border-default rounded-xl">
                            <div className="text-xs text-text-secondary mb-1">Annual CTC</div>
                            <div className="text-2xl font-bold text-text-primary flex items-center gap-1">
                                {isEditing && isAdmin ? (
                                    <input 
                                        type="number"
                                        className="bg-main border border-border-default rounded px-2 py-1" 
                                        value={formData.salary} 
                                        onChange={e => setFormData({...formData, salary: parseInt(e.target.value)})}
                                    />
                                ) : (
                                    `$${formData.salary.toLocaleString()}`
                                )}
                            </div>
                            {!isAdmin && isEditing && <p className="text-xs text-text-muted mt-1">(Only Admin can edit salary)</p>}
                        </div>

                        {isEditing && isAdmin && (
                             <div className="p-3 bg-panel rounded-xl border border-border-default">
                                <label className="text-xs text-text-muted block mb-1">Employment Status</label>
                                <select 
                                    className="w-full bg-main border border-border-default rounded px-2 py-1"
                                    value={formData.status}
                                    onChange={e => setFormData({...formData, status: e.target.value as any})}
                                >
                                    <option value="Active">Active</option>
                                    <option value="On Leave">On Leave</option>
                                    <option value="Terminated">Terminated</option>
                                </select>
                             </div>
                        )}

                        <div className="grid grid-cols-2 gap-3">
                            <div className="p-3 bg-panel rounded-xl border border-border-default text-center">
                                <div className="text-xs text-text-muted">Leaves Bal</div>
                                <div className="text-lg font-bold text-accent-primary">12</div>
                            </div>
                            <div className="p-3 bg-panel rounded-xl border border-border-default text-center">
                                <div className="text-xs text-text-muted">Attendance</div>
                                <div className="text-lg font-bold text-status-success">98%</div>
                            </div>
                        </div>

                        {isEditing && (
                            <div className="flex gap-3 mt-4">
                                <button onClick={() => setIsEditing(false)} className="flex-1 py-2 border border-border-default rounded-lg text-text-secondary hover:text-text-primary">Cancel</button>
                                <button onClick={handleSave} className="flex-1 py-2 bg-accent-primary text-white rounded-lg hover:bg-accent-secondary flex items-center justify-center gap-2">
                                    <Save size={16}/> Save Changes
                                </button>
                            </div>
                        )}
                        
                        {!isEditing && (
                            <button className="w-full py-2 bg-main border border-border-default hover:border-accent-primary text-text-secondary hover:text-text-primary rounded-lg transition-colors text-sm font-medium">
                                View Full Payslip History
                            </button>
                        )}
                    </div>
                </div>
            ) : (
                <AttendanceCalendar employee={formData} />
            )}
        </div>
      </div>
    </div>
  );
};

export default EmployeeDetailModal;