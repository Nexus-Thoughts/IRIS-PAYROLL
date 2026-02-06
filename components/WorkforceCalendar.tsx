import React, { useState, useEffect } from 'react';
import { getWorkforceSchedule, assignSchedule, generateEmployee, searchEmployees } from '../services/dataService';
import { DailySchedule, ShiftType, AttendanceStatus, Employee } from '../types';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock, User, Briefcase, MapPin, Plus, Filter, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { useToast } from './Toast';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const WorkforceCalendar: React.FC = () => {
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [scheduleData, setScheduleData] = useState<DailySchedule[]>([]);
    const [selectedSlot, setSelectedSlot] = useState<DailySchedule | null>(null);
    const [filterCategory, setFilterCategory] = useState<'All' | 'Present' | 'Leave' | 'LOP'>('All');
    const [showAddModal, setShowAddModal] = useState(false);
    
    // Add Schedule Form State
    const [newScheduleEmpId, setNewScheduleEmpId] = useState('');
    const [newScheduleStatus, setNewScheduleStatus] = useState<AttendanceStatus>('Present');
    const [newScheduleShift, setNewScheduleShift] = useState<ShiftType>('Morning (9-6)');

    const { showToast } = useToast();

    // Load data when date changes
    useEffect(() => {
        const dateStr = selectedDate.toISOString().split('T')[0];
        setScheduleData(getWorkforceSchedule(dateStr));
    }, [selectedDate]);

    const handlePrevDay = () => {
        const newDate = new Date(selectedDate);
        newDate.setDate(selectedDate.getDate() - 1);
        setSelectedDate(newDate);
    };

    const handleNextDay = () => {
        const newDate = new Date(selectedDate);
        newDate.setDate(selectedDate.getDate() + 1);
        setSelectedDate(newDate);
    };

    const handleUpdateSchedule = (newStatus: AttendanceStatus, newShift: ShiftType) => {
        if (!selectedSlot) return;
        
        const updated = { ...selectedSlot, status: newStatus, shift: newShift };
        assignSchedule(updated);
        
        // Update local state
        setScheduleData(prev => prev.map(s => s.employeeId === updated.employeeId ? updated : s));
        setSelectedSlot(null);
        showToast("Schedule updated successfully.", "success");
    };

    const handleAddSchedule = () => {
        if (!newScheduleEmpId) {
            showToast("Please enter an Employee ID", "error");
            return;
        }

        // Basic check if employee exists (simulated)
        const results = searchEmployees(newScheduleEmpId);
        if (results.length === 0 && !newScheduleEmpId.startsWith('EMP-')) { 
             // Allow flexible adding for demo if ID format matches but not found in mock search limit
        }

        const dateStr = selectedDate.toISOString().split('T')[0];
        const newSchedule: DailySchedule = {
            date: dateStr,
            employeeId: newScheduleEmpId.toUpperCase(),
            status: newScheduleStatus,
            shift: newScheduleShift
        };

        assignSchedule(newSchedule);
        setScheduleData(prev => [...prev.filter(s => s.employeeId !== newSchedule.employeeId), newSchedule]);
        setShowAddModal(false);
        setNewScheduleEmpId('');
        showToast("Employee added to schedule.", "success");
    };

    const getStatusColor = (status: AttendanceStatus) => {
        switch(status) {
            case 'Present': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
            case 'Leave': return 'bg-red-500/10 text-red-500 border-red-500/20';
            case 'WFH': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
            case 'LOP': return 'bg-violet-500/10 text-violet-500 border-violet-500/20';
            case 'Absent': return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
            case 'Weekend': return 'bg-slate-700/10 text-slate-500 border-slate-500/20';
            default: return 'bg-panel border-border-default text-text-muted';
        }
    };

    // Calculate Counts
    const presentCount = scheduleData.filter(s => s.status === 'Present' || s.status === 'WFH').length;
    const leaveCount = scheduleData.filter(s => s.status === 'Leave').length;
    const lopCount = scheduleData.filter(s => s.status === 'LOP' || s.status === 'Absent').length;

    const filteredData = filterCategory === 'All' 
        ? scheduleData 
        : scheduleData.filter(s => {
            if (filterCategory === 'Present') return s.status === 'Present' || s.status === 'WFH';
            if (filterCategory === 'Leave') return s.status === 'Leave';
            if (filterCategory === 'LOP') return s.status === 'LOP' || s.status === 'Absent';
            return true;
        });

    return (
        <div className="space-y-6 animate-in fade-in duration-500 relative">
            <div className="flex flex-col md:flex-row justify-between items-end gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-text-primary">Workforce Calendar</h2>
                    <p className="text-text-secondary mt-1">Operational view of daily attendance and shift assignments.</p>
                </div>
                <div className="flex items-center gap-4 bg-panel border border-border-default rounded-xl p-2">
                    <button onClick={handlePrevDay} className="p-2 hover:bg-main rounded-lg text-text-secondary transition-colors"><ChevronLeft size={20}/></button>
                    <div className="flex items-center gap-2 px-2">
                        <CalendarIcon size={18} className="text-accent-primary" />
                        <span className="font-bold text-text-primary w-32 text-center">{selectedDate.toDateString()}</span>
                    </div>
                    <button onClick={handleNextDay} className="p-2 hover:bg-main rounded-lg text-text-secondary transition-colors"><ChevronRight size={20}/></button>
                </div>
            </div>

            {/* Summary Cards with Filter Action */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div 
                    onClick={() => setFilterCategory('Present')}
                    className={`bg-panel border p-4 rounded-xl cursor-pointer transition-all hover:shadow-md ${filterCategory === 'Present' ? 'border-emerald-500 ring-1 ring-emerald-500' : 'border-border-default hover:border-emerald-500/50'}`}
                >
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-text-secondary">Total Present</span>
                        <CheckCircle size={18} className="text-emerald-500"/>
                    </div>
                    <div className="text-2xl font-bold text-text-primary">{presentCount}</div>
                </div>

                <div 
                    onClick={() => setFilterCategory('Leave')}
                    className={`bg-panel border p-4 rounded-xl cursor-pointer transition-all hover:shadow-md ${filterCategory === 'Leave' ? 'border-red-500 ring-1 ring-red-500' : 'border-border-default hover:border-red-500/50'}`}
                >
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-text-secondary">On Leave</span>
                        <XCircle size={18} className="text-red-500"/>
                    </div>
                    <div className="text-2xl font-bold text-text-primary">{leaveCount}</div>
                </div>

                <div 
                    onClick={() => setFilterCategory('LOP')}
                    className={`bg-panel border p-4 rounded-xl cursor-pointer transition-all hover:shadow-md ${filterCategory === 'LOP' ? 'border-violet-500 ring-1 ring-violet-500' : 'border-border-default hover:border-violet-500/50'}`}
                >
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-text-secondary">Loss of Pay (LOP)</span>
                        <AlertCircle size={18} className="text-violet-500"/>
                    </div>
                    <div className="text-2xl font-bold text-text-primary">{lopCount}</div>
                </div>
            </div>

            {/* List Header Actions */}
            <div className="flex justify-between items-center">
                 <div className="flex items-center gap-2">
                    {filterCategory !== 'All' && (
                        <button onClick={() => setFilterCategory('All')} className="text-xs text-text-muted hover:text-text-primary flex items-center gap-1 bg-panel border border-border-default px-2 py-1 rounded-lg">
                            <Filter size={12}/> Clear Filter ({filterCategory})
                        </button>
                    )}
                 </div>
                 <button 
                    onClick={() => setShowAddModal(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-accent-primary text-white text-sm font-medium rounded-lg hover:bg-accent-secondary transition-all shadow-lg shadow-accent-primary/20"
                 >
                     <Plus size={16} /> Add to Schedule
                 </button>
            </div>

            <div className="bg-panel border border-border-default rounded-xl overflow-hidden">
                <div className="grid grid-cols-12 bg-main/50 border-b border-border-default p-4 text-xs font-bold text-text-muted uppercase tracking-wider">
                    <div className="col-span-4">Employee</div>
                    <div className="col-span-3">Status</div>
                    <div className="col-span-3">Shift</div>
                    <div className="col-span-2 text-right">Action</div>
                </div>
                
                <div className="divide-y divide-border-default max-h-[500px] overflow-y-auto">
                    {filteredData.map((schedule) => {
                        const emp = generateEmployee(parseInt(schedule.employeeId.split('-')[1]) - 100000); // Hacky ID resolve or fallback
                        const displayEmp = emp.id.includes('EMP-') ? emp : { name: 'Unknown User', role: 'N/A', id: schedule.employeeId }; // Fallback
                        
                        return (
                            <div key={schedule.employeeId} className="grid grid-cols-12 p-4 items-center hover:bg-main/30 transition-colors">
                                <div className="col-span-4 flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-accent-secondary/20 flex items-center justify-center text-accent-secondary text-xs font-bold">
                                        {displayEmp.name ? displayEmp.name.charAt(0) : 'U'}
                                    </div>
                                    <div>
                                        <div className="font-medium text-text-primary text-sm">{displayEmp.name || schedule.employeeId}</div>
                                        <div className="text-xs text-text-muted">{displayEmp.role || schedule.employeeId}</div>
                                    </div>
                                </div>
                                <div className="col-span-3">
                                    <span className={`px-2 py-1 rounded text-xs font-bold border ${getStatusColor(schedule.status)}`}>
                                        {schedule.status}
                                    </span>
                                </div>
                                <div className="col-span-3">
                                    <div className="flex items-center gap-2 text-sm text-text-secondary">
                                        <Clock size={14} className="text-text-muted"/>
                                        {schedule.shift}
                                    </div>
                                </div>
                                <div className="col-span-2 text-right">
                                    <button 
                                        onClick={() => setSelectedSlot(schedule)}
                                        className="text-xs text-accent-primary hover:underline font-medium"
                                    >
                                        Edit
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                    {filteredData.length === 0 && (
                        <div className="p-8 text-center text-text-muted text-sm">
                            No employees found in this category for {selectedDate.toDateString()}.
                        </div>
                    )}
                </div>
            </div>

            {/* Edit Modal */}
            {selectedSlot && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in">
                    <div className="bg-panel border border-border-default rounded-2xl w-full max-w-md p-6 shadow-2xl animate-in zoom-in-95">
                        <h3 className="text-lg font-bold text-text-primary mb-4">Edit Schedule</h3>
                        
                        <div className="space-y-4">
                            <div>
                                <label className="text-xs font-bold text-text-muted uppercase">Status</label>
                                <select 
                                    className="w-full mt-1 bg-main border border-border-default rounded-lg p-3 text-text-primary outline-none focus:border-accent-primary"
                                    value={selectedSlot.status}
                                    onChange={(e) => setSelectedSlot({...selectedSlot, status: e.target.value as any})}
                                >
                                    <option value="Present">Present</option>
                                    <option value="WFH">WFH</option>
                                    <option value="Leave">On Leave</option>
                                    <option value="LOP">Loss of Pay</option>
                                    <option value="Absent">Absent</option>
                                </select>
                            </div>
                            
                            <div>
                                <label className="text-xs font-bold text-text-muted uppercase">Shift</label>
                                <select 
                                    className="w-full mt-1 bg-main border border-border-default rounded-lg p-3 text-text-primary outline-none focus:border-accent-primary"
                                    value={selectedSlot.shift}
                                    onChange={(e) => setSelectedSlot({...selectedSlot, shift: e.target.value as any})}
                                >
                                    <option value="Morning (9-6)">Morning (9-6)</option>
                                    <option value="Evening (2-11)">Evening (2-11)</option>
                                    <option value="Night (10-7)">Night (10-7)</option>
                                    <option value="Custom">Custom</option>
                                </select>
                            </div>
                        </div>

                        <div className="flex gap-3 mt-6">
                            <button 
                                onClick={() => setSelectedSlot(null)}
                                className="flex-1 py-2 border border-border-default rounded-lg text-text-secondary hover:text-text-primary"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={() => handleUpdateSchedule(selectedSlot.status, selectedSlot.shift)}
                                className="flex-1 py-2 bg-accent-primary text-white rounded-lg hover:bg-accent-secondary"
                            >
                                Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Add Schedule Modal */}
            {showAddModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in">
                    <div className="bg-panel border border-border-default rounded-2xl w-full max-w-md p-6 shadow-2xl animate-in zoom-in-95">
                        <h3 className="text-lg font-bold text-text-primary mb-4">Add Employee to Schedule</h3>
                        
                        <div className="space-y-4">
                             <div>
                                <label className="text-xs font-bold text-text-muted uppercase">Employee ID</label>
                                <input 
                                    type="text" 
                                    placeholder="e.g. EMP-100020"
                                    className="w-full mt-1 bg-main border border-border-default rounded-lg p-3 text-text-primary outline-none focus:border-accent-primary"
                                    value={newScheduleEmpId}
                                    onChange={(e) => setNewScheduleEmpId(e.target.value)}
                                />
                            </div>

                            <div>
                                <label className="text-xs font-bold text-text-muted uppercase">Status</label>
                                <select 
                                    className="w-full mt-1 bg-main border border-border-default rounded-lg p-3 text-text-primary outline-none focus:border-accent-primary"
                                    value={newScheduleStatus}
                                    onChange={(e) => setNewScheduleStatus(e.target.value as any)}
                                >
                                    <option value="Present">Present</option>
                                    <option value="WFH">WFH</option>
                                    <option value="Leave">On Leave</option>
                                    <option value="LOP">Loss of Pay</option>
                                </select>
                            </div>
                            
                            <div>
                                <label className="text-xs font-bold text-text-muted uppercase">Shift</label>
                                <select 
                                    className="w-full mt-1 bg-main border border-border-default rounded-lg p-3 text-text-primary outline-none focus:border-accent-primary"
                                    value={newScheduleShift}
                                    onChange={(e) => setNewScheduleShift(e.target.value as any)}
                                >
                                    <option value="Morning (9-6)">Morning (9-6)</option>
                                    <option value="Evening (2-11)">Evening (2-11)</option>
                                    <option value="Night (10-7)">Night (10-7)</option>
                                </select>
                            </div>
                        </div>

                        <div className="flex gap-3 mt-6">
                            <button 
                                onClick={() => setShowAddModal(false)}
                                className="flex-1 py-2 border border-border-default rounded-lg text-text-secondary hover:text-text-primary"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={handleAddSchedule}
                                className="flex-1 py-2 bg-accent-primary text-white rounded-lg hover:bg-accent-secondary"
                            >
                                Add Person
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default WorkforceCalendar;