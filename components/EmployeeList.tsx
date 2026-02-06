import React, { useState, useEffect } from 'react';
import { getEmployeesPage, searchEmployees, deleteEmployee } from '../services/dataService';
import { Employee, User } from '../types';
import { MoreHorizontal, Search, Filter, ChevronLeft, ChevronRight, Users, Eye, Calendar, List, X, Edit2, Trash2 } from 'lucide-react';
import Tooltip from './Tooltip';
import EmployeeDetailModal from './EmployeeDetailModal';
import TeamCalendar from './TeamCalendar';
import { useToast } from './Toast';

interface EmployeeListProps {
    user?: User; // Passed from App to check role
}

const EmployeeList: React.FC<EmployeeListProps> = ({ user }) => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editMode, setEditMode] = useState(false); // Prop for modal
  const { showToast } = useToast();

  const pageSize = 50;
  const totalEmployees = 100000;
  const totalPages = Math.ceil(totalEmployees / pageSize);
  
  // Simulation of scoped access
  const isHrScoped = user?.role === 'hr';
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    loadData();
  }, [page, isHrScoped, searchQuery]);

  const loadData = () => {
    if (searchQuery) {
        setIsSearching(true);
        setTimeout(() => {
            const results = searchEmployees(searchQuery);
            setEmployees(results);
            setIsSearching(false);
        }, 300);
    } else {
        const data = getEmployeesPage(page, pageSize);
        if (isHrScoped) {
            setEmployees(data.filter(e => ['Engineering', 'Product'].includes(e.department)));
        } else {
            setEmployees(data);
        }
    }
  }

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchQuery(e.target.value);
      setPage(1); // Reset to page 1 on search
  };

  const handleClearSearch = () => {
      setSearchQuery('');
      setPage(1);
  };

  const handleNext = () => {
    if (page < totalPages) setPage(p => p + 1);
  };

  const handlePrev = () => {
    if (page > 1) setPage(p => p - 1);
  };

  const handleAddEmployeeSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      setShowAddModal(false);
      showToast("Employee added to the system successfully.", "success");
  };

  const handleDelete = (emp: Employee) => {
      if (window.confirm(`Are you sure you want to remove ${emp.name}? This is a soft delete.`)) {
          deleteEmployee(emp.index);
          showToast(`${emp.name} has been deactivated.`, "warning");
          loadData(); // Refresh list
      }
  };

  const handleEdit = (emp: Employee) => {
      setSelectedEmployee(emp);
      setEditMode(true);
  };

  const handleView = (emp: Employee) => {
      setSelectedEmployee(emp);
      setEditMode(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-2xl font-bold text-text-primary flex items-center gap-3">
              Global Workforce
              {isHrScoped && (
                  <span className="px-3 py-1 bg-accent-secondary/10 border border-accent-secondary/30 text-accent-secondary text-xs rounded-full font-medium flex items-center gap-1">
                      <Eye size={12} /> Scoped Access: Engineering & Product
                  </span>
              )}
          </h2>
          <p className="text-text-secondary mt-1">Directory of {totalEmployees.toLocaleString()} active employees.</p>
        </div>
        <div className="flex flex-wrap gap-3 w-full md:w-auto">
             {/* View Toggle */}
             <div className="flex bg-panel border border-border-default rounded-lg p-1">
                <button 
                    onClick={() => setViewMode('list')}
                    className={`p-2 rounded-md transition-all ${viewMode === 'list' ? 'bg-accent-primary text-white shadow-md' : 'text-text-muted hover:text-text-primary'}`}
                >
                    <List size={18} />
                </button>
                <button 
                    onClick={() => setViewMode('calendar')}
                    className={`p-2 rounded-md transition-all ${viewMode === 'calendar' ? 'bg-accent-primary text-white shadow-md' : 'text-text-muted hover:text-text-primary'}`}
                >
                    <Calendar size={18} />
                </button>
             </div>

             <button className="flex items-center gap-2 px-4 py-2 bg-panel border border-border-default rounded-lg text-text-secondary hover:text-text-primary transition-colors hover:scale-105 active:scale-95">
                <Filter size={16} /> <span className="hidden sm:inline">Filter</span>
             </button>
             <button 
                onClick={() => setShowAddModal(true)}
                className="flex-1 md:flex-none px-4 py-2 bg-accent-primary text-white rounded-lg hover:bg-accent-secondary transition-all shadow-lg hover:scale-105 active:scale-95 text-center"
             >
                Add Employee
             </button>
        </div>
      </div>

      {viewMode === 'calendar' ? (
          <TeamCalendar employees={employees} />
      ) : (
          <div className="bg-panel border border-border-default rounded-xl overflow-hidden flex flex-col min-h-[600px]">
            {/* Toolbar */}
            <div className="p-4 border-b border-border-default bg-main/30 flex flex-col sm:flex-row gap-4 justify-between items-center">
                <div className="relative w-full sm:max-w-md">
                    <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                    <input 
                        type="text" 
                        value={searchQuery}
                        onChange={handleSearchChange}
                        placeholder="Search Name or ID (e.g., EMP-10023)..." 
                        className="w-full bg-main border border-border-default rounded-lg pl-10 pr-10 py-2 text-sm text-text-primary focus:border-accent-primary outline-none transition-colors"
                    />
                    {searchQuery && (
                        <button onClick={handleClearSearch} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary">
                            <X size={14} />
                        </button>
                    )}
                </div>
                <div className="text-xs text-text-muted flex items-center gap-2 w-full sm:w-auto justify-end">
                    {searchQuery ? (
                        <span>Found {employees.length} results</span>
                    ) : (
                        <span>Showing {((page - 1) * pageSize) + 1} - {Math.min(page * pageSize, totalEmployees)} of {totalEmployees.toLocaleString()}</span>
                    )}
                </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto flex-1">
                <table className="w-full text-left min-w-[800px]">
                    <thead>
                        <tr className="bg-main/50 text-text-muted text-xs uppercase tracking-wider sticky top-0 backdrop-blur-md z-10">
                            <th className="p-4 font-medium">Employee</th>
                            <th className="p-4 font-medium">Role</th>
                            <th className="p-4 font-medium">Department</th>
                            <th className="p-4 font-medium">Salary</th>
                            <th className="p-4 font-medium">Status</th>
                            <th className="p-4 font-medium text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border-default">
                        {employees.map((emp) => (
                            <tr key={emp.id} className="hover:bg-main/50 transition-colors group">
                                <td className="p-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-accent-primary/20 flex items-center justify-center text-accent-primary text-xs font-bold">
                                            {emp.name.charAt(0)}
                                        </div>
                                        <div>
                                            <div className="font-medium text-text-primary text-sm">{emp.name}</div>
                                            <div className="text-xs text-text-muted">{emp.id}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="p-4 text-sm text-text-secondary">{emp.role}</td>
                                <td className="p-4 text-sm text-text-secondary">{emp.department}</td>
                                <td className="p-4 text-sm font-medium text-text-primary">${emp.salary.toLocaleString()}</td>
                                <td className="p-4">
                                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                                        emp.status === 'Active' ? 'bg-status-success/10 text-status-success' :
                                        emp.status === 'On Leave' ? 'bg-status-warning/10 text-status-warning' :
                                        'bg-status-error/10 text-status-error'
                                    }`}>
                                        {emp.status}
                                    </span>
                                </td>
                                <td className="p-4 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <Tooltip content="Edit">
                                            <button 
                                                onClick={() => handleEdit(emp)}
                                                className="p-1 text-text-muted hover:text-accent-primary transition-colors"
                                            >
                                                <Edit2 size={16} />
                                            </button>
                                        </Tooltip>
                                        {isAdmin && (
                                            <Tooltip content="Delete">
                                                <button 
                                                    onClick={() => handleDelete(emp)}
                                                    className="p-1 text-text-muted hover:text-status-error transition-colors"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </Tooltip>
                                        )}
                                        <Tooltip content="View Details">
                                            <button 
                                                onClick={() => handleView(emp)}
                                                className="p-1 text-text-muted hover:text-text-primary transition-colors"
                                            >
                                                <MoreHorizontal size={16} />
                                            </button>
                                        </Tooltip>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {employees.length === 0 && (
                            <tr>
                                <td colSpan={6} className="p-12 text-center text-text-muted">
                                    {isSearching ? 'Searching...' : (isHrScoped ? 'No employees found in your assigned departments.' : 'No employees matching your search.')}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {!searchQuery && (
                <div className="p-4 border-t border-border-default bg-main/30 flex justify-between items-center">
                    <button 
                        onClick={handlePrev}
                        disabled={page === 1}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border-default text-sm text-text-secondary hover:text-text-primary hover:border-accent-primary disabled:opacity-50 disabled:hover:border-border-default transition-all"
                    >
                        <ChevronLeft size={16} /> Previous
                    </button>
                    <span className="text-sm text-text-secondary">
                        Page <span className="text-text-primary font-bold">{page}</span> of {totalPages.toLocaleString()}
                    </span>
                    <button 
                        onClick={handleNext}
                        disabled={page === totalPages}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border-default text-sm text-text-secondary hover:text-text-primary hover:border-accent-primary disabled:opacity-50 disabled:hover:border-border-default transition-all"
                    >
                        Next <ChevronRight size={16} />
                    </button>
                </div>
            )}
          </div>
      )}

      {selectedEmployee && (
          <EmployeeDetailModal 
            employee={selectedEmployee} 
            userRole={user?.role}
            isEditing={editMode}
            onClose={() => {
                setSelectedEmployee(null);
                setEditMode(false);
            }} 
          />
      )}

      {/* Add Employee Modal */}
      {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in">
              <div className="bg-panel border border-border-default rounded-2xl w-full max-w-md shadow-2xl animate-in zoom-in-95">
                  <div className="p-6 border-b border-border-default flex justify-between items-center">
                      <h3 className="text-lg font-bold text-text-primary">Add New Employee</h3>
                      <button onClick={() => setShowAddModal(false)} className="text-text-muted hover:text-text-primary"><X size={20}/></button>
                  </div>
                  <form onSubmit={handleAddEmployeeSubmit} className="p-6 space-y-4">
                      <div>
                          <label className="text-xs text-text-muted uppercase font-bold">Full Name</label>
                          <input type="text" required className="w-full mt-1 bg-main border border-border-default rounded-lg p-3 text-text-primary outline-none focus:border-accent-primary" placeholder="e.g. Jane Doe" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                          <div>
                              <label className="text-xs text-text-muted uppercase font-bold">Role</label>
                              <input type="text" required className="w-full mt-1 bg-main border border-border-default rounded-lg p-3 text-text-primary outline-none focus:border-accent-primary" placeholder="e.g. Engineer" />
                          </div>
                          <div>
                              <label className="text-xs text-text-muted uppercase font-bold">Department</label>
                              <select className="w-full mt-1 bg-main border border-border-default rounded-lg p-3 text-text-primary outline-none focus:border-accent-primary">
                                  <option>Engineering</option>
                                  <option>Product</option>
                                  <option>HR</option>
                                  <option>Marketing</option>
                              </select>
                          </div>
                      </div>
                      <div>
                          <label className="text-xs text-text-muted uppercase font-bold">Base Salary (CTC)</label>
                          <input type="number" required className="w-full mt-1 bg-main border border-border-default rounded-lg p-3 text-text-primary outline-none focus:border-accent-primary" placeholder="e.g. 120000" />
                      </div>
                      <div className="flex gap-3 pt-2">
                          <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-3 border border-border-default rounded-xl text-text-secondary hover:text-text-primary transition-colors">Cancel</button>
                          <button type="submit" className="flex-1 py-3 bg-accent-primary text-white rounded-xl hover:bg-accent-secondary transition-colors font-medium">Create Profile</button>
                      </div>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};

export default EmployeeList;