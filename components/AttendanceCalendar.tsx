import React from 'react';
import { Employee, AttendanceStatus } from '../types';
import { getAttendanceForYear } from '../services/dataService';
import Tooltip from './Tooltip';

interface AttendanceCalendarProps {
  employee: Employee;
}

const AttendanceCalendar: React.FC<AttendanceCalendarProps> = ({ employee }) => {
    const year = 2023;
    const attendance = getAttendanceForYear(employee.index, year);
    const months = [
        "January", "February", "March", "April", "May", "June", 
        "July", "August", "September", "October", "November", "December"
    ];

    const getStatusConfig = (status: AttendanceStatus) => {
        switch(status) {
            case 'Present': return { dot: 'bg-emerald-500', text: 'text-emerald-500', label: 'Present', bg: 'hover:bg-emerald-500/10' };
            case 'Leave': return { dot: 'bg-red-500', text: 'text-red-500', label: 'On Leave', bg: 'hover:bg-red-500/10' };
            case 'Half Day': return { dot: 'bg-yellow-500', text: 'text-yellow-500', label: 'Half Day', bg: 'hover:bg-yellow-500/10' };
            case 'LOP': return { dot: 'bg-violet-500', text: 'text-violet-500', label: 'Loss of Pay', bg: 'hover:bg-violet-500/10' };
            case 'Holiday': return { dot: 'bg-blue-500', text: 'text-blue-500', label: 'Holiday', bg: 'hover:bg-blue-500/10' };
            case 'Weekend': return { dot: 'bg-transparent', text: 'text-text-muted', label: 'Weekend', bg: 'hover:bg-transparent' };
            default: return { dot: 'bg-transparent', text: 'text-text-primary', label: '', bg: 'hover:bg-main' };
        }
    };

    const getDaysInMonth = (monthIndex: number, year: number) => {
        const date = new Date(year, monthIndex, 1);
        const days = [];
        while (date.getMonth() === monthIndex) {
            days.push(new Date(date));
            date.setDate(date.getDate() + 1);
        }
        return days;
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-300">
            {/* Legend */}
            <div className="flex flex-wrap gap-6 p-4 bg-panel border border-border-default rounded-xl justify-center text-xs">
                <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-emerald-500"></div> Present</div>
                <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-red-500"></div> Leave</div>
                <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-yellow-500"></div> Half Day</div>
                <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-violet-500"></div> Loss of Pay</div>
                <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-blue-500"></div> Holiday</div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {months.map((month, idx) => {
                    const days = getDaysInMonth(idx, year);
                    // Determine start day offset
                    const startDay = days[0].getDay(); 
                    // Array of empty slots for alignment
                    const blanks = Array.from({ length: startDay });

                    return (
                        <div key={month} className="bg-panel border border-border-default rounded-xl p-4 shadow-sm hover:border-accent-primary/30 transition-colors">
                            <h4 className="text-sm font-bold text-text-primary mb-4 text-center">{month}</h4>
                            
                            {/* Grid Layout Fix: Consistent Columns */}
                            <div className="grid grid-cols-7 gap-y-2">
                                {/* Headers */}
                                {['S','M','T','W','T','F','S'].map((d, i) => (
                                    <div key={i} className="h-6 flex items-center justify-center">
                                        <span className="text-[10px] text-text-muted font-bold opacity-70">{d}</span>
                                    </div>
                                ))}
                                
                                {/* Blank Days */}
                                {blanks.map((_, i) => <div key={`blank-${i}`} className="h-8"></div>)}
                                
                                {/* Actual Days */}
                                {days.map((date) => {
                                    const dateStr = date.toISOString().split('T')[0];
                                    const status = attendance[dateStr] || 'Present';
                                    const config = getStatusConfig(status);
                                    
                                    // Rich Tooltip Content
                                    const tooltipContent = (
                                        <div className="text-left p-1 min-w-[120px]">
                                            <div className="font-bold text-sm text-text-primary mb-1 border-b border-border-default pb-1">
                                                {date.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'short' })}
                                            </div>
                                            <div className={`text-xs font-semibold flex items-center gap-2 ${config.text} mb-1`}>
                                                <div className={`w-1.5 h-1.5 rounded-full ${config.dot}`}></div>
                                                {config.label}
                                            </div>
                                            {status === 'Present' && (
                                                <div className="text-[10px] text-text-secondary space-y-0.5">
                                                    <div>Check In: 09:02 AM</div>
                                                    <div>Check Out: 06:15 PM</div>
                                                    <div>Duration: 9h 13m</div>
                                                </div>
                                            )}
                                            {status === 'Leave' && (
                                                <div className="text-[10px] text-text-muted mt-1 italic">
                                                    Type: Casual Leave<br/>
                                                    Reason: Personal
                                                </div>
                                            )}
                                            {status === 'Holiday' && (
                                                <div className="text-[10px] text-text-muted mt-1 italic">
                                                    Public Holiday
                                                </div>
                                            )}
                                        </div>
                                    );

                                    return (
                                        <div key={dateStr} className="h-8 w-full flex items-center justify-center">
                                            <Tooltip content={tooltipContent}>
                                                <div 
                                                    className={`w-8 h-8 rounded-full flex flex-col items-center justify-center cursor-pointer transition-all duration-200 group ${config.bg}`}
                                                >
                                                    <span className={`text-xs ${status === 'Weekend' ? 'text-text-muted opacity-50' : 'text-text-primary font-medium'}`}>
                                                        {date.getDate()}
                                                    </span>
                                                    {status !== 'Weekend' && status !== 'Present' && (
                                                        <span className={`w-1 h-1 rounded-full mt-0.5 ${config.dot}`}></span>
                                                    )}
                                                    {/* Optional: Tiny dot for present too if desired, usually clean look is better */}
                                                </div>
                                            </Tooltip>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default AttendanceCalendar;