import React, { useState } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import EmployeeList from './components/EmployeeList';
import PayrollRun from './components/PayrollRun';
import ComplianceCenter from './components/ComplianceCenter';
import PayrollForecast from './components/PayrollForecast';
import EmployeePortal from './components/EmployeePortal';
import PayrollConfig from './components/PayrollConfig';
import LeaveApprovals from './components/LeaveApprovals';
import WorkforceCalendar from './components/WorkforceCalendar';
import UserManagement from './components/UserManagement';
import AIChat from './components/AIChat';
import Login from './components/Login';
import { ViewState, User } from './types';
import { ToastProvider } from './components/Toast';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    if (user.role === 'employee') {
      setCurrentView('portal-overview');
    } else {
      setCurrentView('dashboard');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentView('dashboard');
  };

  const renderView = () => {
    if (!currentUser) return null;

    if (currentUser.role === 'employee') {
        const activeTab = currentView.startsWith('portal-') ? currentView.replace('portal-', '') : 'overview';
        return <EmployeePortal user={currentUser} activeTab={activeTab} />;
    }

    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'employees':
        return <EmployeeList user={currentUser} />;
      case 'user-management':
        return <UserManagement currentUser={currentUser} />;
      case 'calendar':
        return <WorkforceCalendar />;
      case 'approvals':
        return <LeaveApprovals />;
      case 'payroll':
        return <PayrollRun user={currentUser} />;
      case 'compliance':
        return <ComplianceCenter user={currentUser} />;
      case 'forecast':
        return <PayrollForecast />;
      case 'config':
        return <PayrollConfig user={currentUser} />;
      default:
        return <Dashboard />;
    }
  };

  if (!currentUser) {
    return (
      <ToastProvider>
        <Login onLogin={handleLogin} />
      </ToastProvider>
    );
  }

  return (
    <ToastProvider>
      <Layout 
        currentView={currentView} 
        onNavigate={setCurrentView} 
        user={currentUser}
        onLogout={handleLogout}
      >
        {renderView()}
      </Layout>
      <AIChat />
    </ToastProvider>
  );
};

export default App;