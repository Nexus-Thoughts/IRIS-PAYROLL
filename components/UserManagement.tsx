import React, { useState, useEffect } from 'react';
import { User, SystemUser } from '../types';
import { getSystemUsers, addSystemUser, deleteSystemUser, updateSystemUserStatus } from '../services/dataService';
import { Users, UserPlus, Trash2, Power, Search, CheckCircle, XCircle, Shield, Briefcase } from 'lucide-react';
import { useToast } from './Toast';

interface UserManagementProps {
    currentUser: User;
}

const UserManagement: React.FC<UserManagementProps> = ({ currentUser }) => {
    const [users, setUsers] = useState<SystemUser[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    
    // New User Form State
    const [newUser, setNewUser] = useState({
        name: '',
        username: '',
        email: '',
        department: ''
    });

    const { showToast } = useToast();

    // Determine what role this user can manage
    const targetRole = currentUser.role === 'super_admin' ? 'admin' : 'hr';
    const title = currentUser.role === 'super_admin' ? 'Admin Management' : 'HR Management';

    useEffect(() => {
        loadUsers();
    }, [currentUser.role]);

    const loadUsers = () => {
        setUsers(getSystemUsers(targetRole));
    };

    const handleAddUser = (e: React.FormEvent) => {
        e.preventDefault();
        
        // Basic Validation
        if (!newUser.name || !newUser.username || !newUser.email) {
            showToast("All fields are required.", "error");
            return;
        }
        
        if (users.some(u => u.username === newUser.username)) {
            showToast("Username already exists.", "error");
            return;
        }

        addSystemUser({
            ...newUser,
            role: targetRole,
            addedBy: currentUser.username
        });

        setShowAddModal(false);
        setNewUser({ name: '', username: '', email: '', department: '' });
        showToast(`${targetRole.toUpperCase()} user created successfully.`, "success");
        loadUsers();
    };

    const handleDelete = (id: string) => {
        if (window.confirm('Are you sure you want to remove this user? This action cannot be undone.')) {
            deleteSystemUser(id);
            showToast("User deleted.", "warning");
            loadUsers();
        }
    };

    const handleToggleStatus = (user: SystemUser) => {
        const newStatus = user.status === 'Active' ? 'Inactive' : 'Active';
        updateSystemUserStatus(user.id, newStatus);
        loadUsers();
        showToast(`User ${newStatus === 'Active' ? 'activated' : 'deactivated'}.`, "info");
    };

    const filteredUsers = users.filter(u => 
        u.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        u.email.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-text-primary flex items-center gap-2">
                        {currentUser.role === 'super_admin' ? <Shield size={24} className="text-accent-primary"/> : <Briefcase size={24} className="text-accent-secondary"/>}
                        {title}
                    </h2>
                    <p className="text-text-secondary mt-1">
                        Manage {targetRole === 'admin' ? 'System Administrators' : 'HR Operations Team'}. 
                        Current count: <span className="font-bold text-text-primary">{users.length}</span>
                    </p>
                </div>
                <button 
                    onClick={() => setShowAddModal(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-accent-primary text-white rounded-lg hover:bg-accent-secondary transition-all shadow-lg shadow-accent-primary/20"
                >
                    <UserPlus size={18} /> Add New {targetRole === 'admin' ? 'Admin' : 'HR'}
                </button>
            </div>

            <div className="bg-panel border border-border-default rounded-xl overflow-hidden flex flex-col min-h-[500px]">
                {/* Toolbar */}
                <div className="p-4 border-b border-border-default bg-main/30">
                    <div className="relative max-w-md">
                        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                        <input 
                            type="text" 
                            placeholder="Search by name or email..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-main border border-border-default rounded-lg pl-10 pr-4 py-2 text-sm text-text-primary focus:border-accent-primary outline-none transition-colors"
                        />
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto flex-1">
                    <table className="w-full text-left min-w-[800px]">
                        <thead>
                            <tr className="bg-main/50 text-text-muted text-xs uppercase tracking-wider">
                                <th className="p-4 font-medium">User Details</th>
                                <th className="p-4 font-medium">Role</th>
                                <th className="p-4 font-medium">Department</th>
                                <th className="p-4 font-medium">Joined Date</th>
                                <th className="p-4 font-medium">Status</th>
                                <th className="p-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border-default">
                            {filteredUsers.map((user) => (
                                <tr key={user.id} className="hover:bg-main/50 transition-colors">
                                    <td className="p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-accent-primary/10 flex items-center justify-center text-accent-primary text-xs font-bold">
                                                {user.name.charAt(0)}
                                            </div>
                                            <div>
                                                <div className="font-medium text-text-primary text-sm">{user.name}</div>
                                                <div className="text-xs text-text-muted">{user.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <span className="px-2 py-1 bg-main border border-border-default rounded text-xs font-medium uppercase tracking-wider text-text-secondary">
                                            {user.role}
                                        </span>
                                    </td>
                                    <td className="p-4 text-sm text-text-secondary">{user.department || 'N/A'}</td>
                                    <td className="p-4 text-sm text-text-secondary">{user.joinedDate}</td>
                                    <td className="p-4">
                                        <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium ${
                                            user.status === 'Active' ? 'bg-status-success/10 text-status-success' : 'bg-status-error/10 text-status-error'
                                        }`}>
                                            {user.status === 'Active' ? <CheckCircle size={10}/> : <XCircle size={10}/>}
                                            {user.status}
                                        </span>
                                    </td>
                                    <td className="p-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <button 
                                                onClick={() => handleToggleStatus(user)}
                                                className={`p-1.5 rounded-lg transition-colors ${
                                                    user.status === 'Active' ? 'text-status-warning hover:bg-status-warning/10' : 'text-status-success hover:bg-status-success/10'
                                                }`}
                                                title={user.status === 'Active' ? 'Deactivate' : 'Activate'}
                                            >
                                                <Power size={16} />
                                            </button>
                                            <button 
                                                onClick={() => handleDelete(user.id)}
                                                className="p-1.5 text-text-muted hover:text-status-error hover:bg-status-error/10 rounded-lg transition-colors"
                                                title="Delete User"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filteredUsers.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center text-text-muted">
                                        No users found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add User Modal */}
            {showAddModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in">
                    <div className="bg-panel border border-border-default rounded-2xl w-full max-w-md shadow-2xl animate-in zoom-in-95">
                        <div className="p-6 border-b border-border-default">
                            <h3 className="text-lg font-bold text-text-primary">Add New {targetRole === 'admin' ? 'Admin' : 'HR'}</h3>
                            <p className="text-xs text-text-secondary mt-1">Credentials will be generated automatically.</p>
                        </div>
                        <form onSubmit={handleAddUser} className="p-6 space-y-4">
                            <div>
                                <label className="text-xs text-text-muted uppercase font-bold">Full Name</label>
                                <input 
                                    type="text" 
                                    required
                                    value={newUser.name}
                                    onChange={e => setNewUser({...newUser, name: e.target.value})}
                                    className="w-full mt-1 bg-main border border-border-default rounded-lg p-3 text-text-primary outline-none focus:border-accent-primary" 
                                    placeholder="e.g. John Doe" 
                                />
                            </div>
                            <div>
                                <label className="text-xs text-text-muted uppercase font-bold">Email Address</label>
                                <input 
                                    type="email" 
                                    required
                                    value={newUser.email}
                                    onChange={e => setNewUser({...newUser, email: e.target.value})}
                                    className="w-full mt-1 bg-main border border-border-default rounded-lg p-3 text-text-primary outline-none focus:border-accent-primary" 
                                    placeholder="john@iris.com" 
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs text-text-muted uppercase font-bold">Username</label>
                                    <input 
                                        type="text" 
                                        required
                                        value={newUser.username}
                                        onChange={e => setNewUser({...newUser, username: e.target.value})}
                                        className="w-full mt-1 bg-main border border-border-default rounded-lg p-3 text-text-primary outline-none focus:border-accent-primary" 
                                        placeholder="johnd" 
                                    />
                                </div>
                                <div>
                                    <label className="text-xs text-text-muted uppercase font-bold">Department</label>
                                    <input 
                                        type="text" 
                                        value={newUser.department}
                                        onChange={e => setNewUser({...newUser, department: e.target.value})}
                                        className="w-full mt-1 bg-main border border-border-default rounded-lg p-3 text-text-primary outline-none focus:border-accent-primary" 
                                        placeholder="e.g. IT" 
                                    />
                                </div>
                            </div>
                            
                            <div className="p-3 bg-status-info/10 border border-status-info/20 rounded-lg text-xs text-status-info">
                                <strong>Default Password:</strong> {newUser.username ? `${newUser.username}123` : 'username123'}
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-3 border border-border-default rounded-xl text-text-secondary hover:text-text-primary transition-colors">Cancel</button>
                                <button type="submit" className="flex-1 py-3 bg-accent-primary text-white rounded-xl hover:bg-accent-secondary transition-colors font-medium">Create Account</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserManagement;