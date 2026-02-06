import React, { useState, useRef, useEffect } from 'react';
import { 
  LayoutDashboard, Users, CreditCard, ShieldCheck, 
  Settings, LogOut, Bell, TrendingUp, User as UserIcon, Sliders, CheckCircle, AlertTriangle, Info, X, Moon, Sun, Calendar, Menu, ClipboardCheck, CalendarRange, Wallet, Receipt, Clock, UserCog
} from 'lucide-react';
import { ViewState, User } from '../types';
import { HOLIDAYS } from '../services/dataService';

interface LayoutProps {
  currentView: ViewState;
  onNavigate: (view: ViewState) => void;
  children: React.ReactNode;
  user: User;
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ currentView, onNavigate, children, user, onLogout }) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 1, title: 'Payroll Run #NOV-23 Completed', time: '2 hours ago', type: 'success', icon: CheckCircle },
    { id: 2, title: 'Compliance Alert: Tax Slabs', time: '5 hours ago', type: 'warning', icon: AlertTriangle },
    { id: 3, title: 'New Leave Request: Sarah Jenkins', time: '1 day ago', type: 'info', icon: Info },
    { id: 4, title: 'System Maintenance Scheduled', time: '2 days ago', type: 'info', icon: Settings },
  ]);
  const notificationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Theme Toggle Logic
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    // Holiday Notification Check
    const today = new Date();
    const dateStr = today.toISOString().split('T')[0].slice(5); // MM-DD
    if (HOLIDAYS.includes(dateStr)) {
      setNotifications(prev => {
        if (!prev.some(n => n.id === 999)) {
          return [{ id: 999, title: 'Common Holiday: Today is a public holiday.', time: 'Just now', type: 'info', icon: Calendar }, ...prev];
        }
        return prev;
      });
    }

    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };
  
  const superAdminItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'user-management', label: 'Admin Management', icon: UserCog }, // New
    { id: 'employees', label: 'Global Employees', icon: Users },
    { id: 'compliance', label: 'System Compliance', icon: ShieldCheck },
    { id: 'config', label: 'Global Config', icon: Sliders },
  ];

  const adminItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'user-management', label: 'HR Management', icon: UserCog }, // New
    { id: 'employees', label: 'Employees', icon: Users },
    { id: 'calendar', label: 'Workforce Calendar', icon: CalendarRange },
    { id: 'approvals', label: 'Approvals & Claims', icon: ClipboardCheck },
    { id: 'payroll', label: 'Payroll Run', icon: CreditCard },
    { id: 'compliance', label: 'Compliance', icon: ShieldCheck },
    { id: 'forecast', label: 'Forecast', icon: TrendingUp },
    { id: 'config', label: 'Policy Engine', icon: Sliders },
  ];

  const hrItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'employees', label: 'Employees', icon: Users },
    { id: 'calendar', label: 'Workforce Calendar', icon: CalendarRange },
    { id: 'approvals', label: 'Approvals & Claims', icon: ClipboardCheck },
    { id: 'payroll', label: 'Payroll Run', icon: CreditCard },
    { id: 'compliance', label: 'Compliance', icon: ShieldCheck },
    { id: 'forecast', label: 'Forecast', icon: TrendingUp },
  ];

  const employeeItems = [
    { id: 'portal-overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'portal-attendance', label: 'Attendance', icon: Calendar },
    { id: 'portal-salary', label: 'Salary & Prediction', icon: Wallet },
    { id: 'portal-tax', label: 'Tax Planning', icon: ShieldCheck },
    { id: 'portal-expenses', label: 'Expenses', icon: Receipt },
    { id: 'portal-leave', label: 'Leave Management', icon: Clock },
  ];

  let navItems;
  if (user.role === 'super_admin') navItems = superAdminItems;
  else if (user.role === 'admin') navItems = adminItems;
  else if (user.role === 'hr') navItems = hrItems;
  else navItems = employeeItems;

  const NavContent = () => (
    <>
      <div className="p-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-primary to-accent-secondary flex items-center justify-center shadow-[0_0_15px_rgba(47,91,255,0.3)]">
               <span className="text-white font-bold">I</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-text-primary">IRIS</h1>
          </div>
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-4 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = currentView === item.id || (currentView === 'portal' && item.id === 'portal-overview'); // Fallback for initial load
            return (
              <button
                key={item.id}
                onClick={() => {
                    onNavigate(item.id as ViewState);
                    setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                  isActive 
                    ? 'bg-accent-primary text-white shadow-[0_0_15px_rgba(47,91,255,0.3)]' 
                    : 'text-text-secondary hover:bg-main hover:text-text-primary'
                }`}
              >
                <item.icon size={20} className={isActive ? 'text-white' : 'text-text-muted group-hover:text-accent-secondary'} />
                <span className="font-medium text-sm">{item.label}</span>
              </button>
            );
          })}
      </nav>

      <div className="p-4 border-t border-border-default space-y-2 mt-auto">
            <div className="px-4 py-2 mb-2">
                <p className="text-xs text-text-muted">Logged in as</p>
                <p className="text-sm font-medium text-text-primary truncate">{user.name || user.username}</p>
                <p className="text-xs text-accent-secondary uppercase tracking-wider font-bold mt-1">
                    {user.role.replace('_', ' ')}
                </p>
            </div>
            <button 
                onClick={onLogout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-status-error/80 hover:bg-status-error/10 hover:text-status-error transition-colors"
            >
                <LogOut size={20} />
                <span className="font-medium text-sm">Logout</span>
            </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-main flex transition-colors duration-300">
      {/* Desktop Sidebar */}
      <aside className="w-64 bg-panel border-r border-border-default hidden md:flex flex-col fixed h-full z-10 transition-colors duration-300">
        <NavContent />
      </aside>

      {/* Mobile Sidebar */}
      {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
              <div className="w-64 bg-panel border-r border-border-default flex flex-col h-full animate-in slide-in-from-left duration-200 shadow-2xl">
                  <NavContent />
              </div>
              <div 
                className="flex-1 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200"
                onClick={() => setMobileMenuOpen(false)}
              ></div>
          </div>
      )}

      {/* Main Content */}
      <main className="flex-1 md:ml-64 relative min-w-0">
        {/* Header */}
        <header className="h-16 bg-main/80 backdrop-blur-md border-b border-border-default sticky top-0 z-20 px-4 md:px-8 flex justify-between items-center transition-colors duration-300">
            <div className="flex items-center gap-3">
                <button 
                    onClick={() => setMobileMenuOpen(true)}
                    className="md:hidden p-2 text-text-secondary hover:text-text-primary transition-colors"
                >
                    <Menu size={24} />
                </button>
                <h2 className="text-lg font-medium text-text-primary capitalize truncate">
                    {currentView.startsWith('portal-') ? currentView.replace('portal-', '').replace('-', ' ') : currentView.replace('-', ' ')}
                </h2>
            </div>
            
            <div className="flex items-center gap-2 md:gap-4">
                
                {/* Theme Toggle */}
                <button
                    onClick={toggleTheme}
                    className="p-2 text-text-muted hover:text-text-primary transition-colors hover:bg-main rounded-lg border border-transparent hover:border-border-default"
                    title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                >
                    {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                </button>

                <div className="relative" ref={notificationRef}>
                    <button 
                        onClick={() => setShowNotifications(!showNotifications)}
                        className={`relative p-2 transition-colors ${showNotifications ? 'text-accent-primary bg-accent-primary/10 rounded-lg' : 'text-text-muted hover:text-text-primary'}`}
                    >
                        <Bell size={20} />
                        {notifications.some(n => n.id === 999) && (
                            <span className="absolute top-1.5 right-2 w-2 h-2 bg-status-info rounded-full border border-main"></span>
                        )}
                        {!notifications.some(n => n.id === 999) && (
                             <span className="absolute top-1.5 right-2 w-2 h-2 bg-accent-analytics rounded-full border border-main"></span>
                        )}
                    </button>

                    {showNotifications && (
                        <div className="absolute top-full right-0 mt-2 w-80 bg-panel border border-border-default rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 origin-top-right ring-1 ring-border-default z-50">
                            <div className="p-4 border-b border-border-default flex justify-between items-center bg-main/50">
                                <h3 className="font-semibold text-text-primary text-sm">Notifications</h3>
                                <button className="text-xs text-accent-primary hover:underline">Mark all read</button>
                            </div>
                            <div className="max-h-[300px] overflow-y-auto">
                                {notifications.map(notif => (
                                    <div key={notif.id} className="p-4 border-b border-border-default hover:bg-main/50 transition-colors flex gap-3">
                                        <div className={`mt-1 p-1.5 rounded-full h-fit ${
                                            notif.type === 'success' ? 'bg-status-success/10 text-status-success' :
                                            notif.type === 'warning' ? 'bg-status-warning/10 text-status-warning' :
                                            notif.type === 'info' ? 'bg-status-info/10 text-status-info' :
                                            'bg-status-info/10 text-status-info'
                                        }`}>
                                            <notif.icon size={14} />
                                        </div>
                                        <div>
                                            <p className="text-sm text-text-primary font-medium">{notif.title}</p>
                                            <p className="text-xs text-text-muted mt-1">{notif.time}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="p-3 bg-main/50 text-center">
                                <button className="text-xs text-text-secondary hover:text-text-primary">View Activity Log</button>
                            </div>
                        </div>
                    )}
                </div>

                <div className="w-8 h-8 rounded-full bg-accent-secondary/20 border border-accent-secondary/50 overflow-hidden flex items-center justify-center text-accent-secondary font-bold">
                    {user.name ? user.name.charAt(0) : 'U'}
                </div>
            </div>
        </header>

        {/* Content Body */}
        <div className="p-4 md:p-8 pb-24 max-w-[100vw] overflow-x-hidden">
            {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;