import React from 'react';
import { Employee } from '../types';
import { Calendar, User } from 'lucide-react';

interface TeamCalendarProps {
  employees: Employee[];
}

const TeamCalendar: React.FC<TeamCalendarProps> = ({ employees }) => {
    // Generate dummy calendar data
    const days = Array.from({ length: 30 }, (_, i) => i + 1);
    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    // Deterministic random generator for visual consistency
    const getLeavesForDay = (day: number) => {
        if (day % 7 === 0 || day % 7 === 1) return []; // Weekend roughly
        const count = (day * 13) % 4; // 0 to 3 people
        const leaves = [];
        for(let i=0; i<count; i++) {
            leaves.push(employees[i % employees.length]);
        }
        return leaves;
    };

    return (
        <div className="bg-panel border border-border-default rounded-xl overflow-hidden animate-in fade-in duration-300">
            <div className="p-6 border-b border-border-default flex justify-between items-center bg-main/30">
                <h3 className="text-lg font-semibold text-text-primary flex items-center gap-2">
                    <Calendar size={20} className="text-accent-primary"/> 
                    Team Schedule (November 2023)
                </h3>
                <div className="flex gap-4 text-xs">
                    <div className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-status-success"></div> Working
                    </div>
                    <div className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-status-warning"></div> On Leave
                    </div>
                    <div className="flex items-center gap-1">
                        <div className="w-2 h-2 rounded-full bg-border-default"></div> Weekend
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-7 border-b border-border-default bg-main/50">
                {weekDays.map(d => (
                    <div key={d} className="p-3 text-center text-xs font-bold text-text-muted uppercase tracking-wider">
                        {d}
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-7 auto-rows-fr">
                {days.map((day) => {
                    const leaves = getLeavesForDay(day);
                    const isWeekend = day % 7 === 0 || day % 7 === 1; // Simplified weekend logic
                    
                    return (
                        <div key={day} className={`min-h-[100px] border-r border-b border-border-default p-2 ${isWeekend ? 'bg-main/30' : 'bg-panel'}`}>
                            <div className={`text-xs font-medium mb-2 ${isWeekend ? 'text-text-muted' : 'text-text-primary'}`}>{day}</div>
                            
                            <div className="space-y-1">
                                {leaves.map((emp, idx) => (
                                    <div key={idx} className="flex items-center gap-1.5 p-1 bg-status-warning/10 rounded border border-status-warning/20">
                                        <div className="w-4 h-4 rounded-full bg-status-warning/20 flex items-center justify-center text-[8px] font-bold text-status-warning">
                                            {emp.name.charAt(0)}
                                        </div>
                                        <span className="text-[10px] text-text-secondary truncate">{emp.name.split(' ')[0]}</span>
                                    </div>
                                ))}
                                {leaves.length === 0 && !isWeekend && (
                                     <div className="flex items-center gap-1 p-1">
                                        <div className="w-1.5 h-1.5 rounded-full bg-status-success"></div>
                                        <span className="text-[10px] text-text-muted">All Active</span>
                                     </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default TeamCalendar;