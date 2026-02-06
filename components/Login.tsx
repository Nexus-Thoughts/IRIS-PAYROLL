import React, { useState } from 'react';
import { authenticateUser } from '../services/dataService';
import { User } from '../types';
import { Lock, User as UserIcon, ArrowRight, AlertCircle, ShieldCheck } from 'lucide-react';

interface LoginProps {
  onLogin: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const result = authenticateUser(username, password);
    if (result.success && result.role) {
      onLogin({
        username,
        role: result.role,
        employeeId: result.employeeId,
        name: result.name
      });
    } else {
      setError('Invalid credentials.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-main relative overflow-hidden">
        {/* Background Effects */}
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-accent-primary/10 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-accent-secondary/10 rounded-full blur-[100px] pointer-events-none"></div>

        <div className="w-full max-w-md p-8 bg-panel/80 backdrop-blur-xl border border-border-default rounded-2xl shadow-2xl relative z-10 animate-in fade-in zoom-in-95 duration-500">
            <div className="text-center mb-8">
                <div className="w-16 h-16 bg-gradient-to-br from-accent-primary to-accent-secondary rounded-xl flex items-center justify-center mx-auto mb-4 shadow-[0_0_20px_rgba(47,91,255,0.3)]">
                    <span className="text-white text-3xl font-bold">I</span>
                </div>
                <h1 className="text-3xl font-bold text-text-primary tracking-tight">IRIS Portal</h1>
                <p className="text-text-secondary mt-2 text-sm">Enterprise Payroll & Compliance System</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
                {error && (
                    <div className="p-3 bg-status-error/10 border border-status-error/20 rounded-lg flex items-center gap-2 text-status-error text-sm">
                        <AlertCircle size={16} />
                        {error}
                    </div>
                )}
                
                <div className="space-y-1">
                    <label className="text-xs font-medium text-text-muted uppercase ml-1">Username</label>
                    <div className="relative group">
                        <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-accent-primary transition-colors" size={18} />
                        <input 
                            type="text" 
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full bg-main border border-border-default rounded-xl py-3 pl-10 pr-4 text-text-primary outline-none focus:border-accent-primary transition-colors"
                            placeholder="Enter username"
                        />
                    </div>
                </div>

                <div className="space-y-1">
                    <label className="text-xs font-medium text-text-muted uppercase ml-1">Password</label>
                    <div className="relative group">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-accent-primary transition-colors" size={18} />
                        <input 
                            type="password" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-main border border-border-default rounded-xl py-3 pl-10 pr-4 text-text-primary outline-none focus:border-accent-primary transition-colors"
                            placeholder="••••••••"
                        />
                    </div>
                </div>

                <button 
                    type="submit" 
                    className="w-full bg-accent-primary hover:bg-accent-secondary text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-accent-primary/25 flex items-center justify-center gap-2 mt-4 hover:scale-[1.02]"
                >
                    Sign In <ArrowRight size={18} />
                </button>
            </form>

            <div className="mt-8 pt-6 border-t border-border-default text-center">
                <p className="text-xs text-text-muted mb-2">Secure Enterprise Login</p>
                <div className="flex justify-center gap-4 text-xs text-text-secondary">
                    <span className="flex items-center gap-1"><ShieldCheck size={12}/> SSO Enabled</span>
                    <span className="flex items-center gap-1"><Lock size={12}/> 256-bit Encryption</span>
                </div>
            </div>
            
             <div className="mt-4 bg-main/50 p-3 rounded-lg border border-border-default text-xs text-text-muted text-center space-y-1">
                <p><strong>Super Admin:</strong> super / super123</p>
                <p><strong>Admin:</strong> admin / admin123</p>
                <p><strong>HR:</strong> hr / hr123</p>
                <p><strong>Employee:</strong> sarah / password</p>
            </div>
        </div>
    </div>
  );
};

export default Login;