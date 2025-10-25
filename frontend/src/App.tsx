import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { PostgresManager } from './components/PostgresManager';
import { KubernetesManager } from './components/KubernetesManager';
import { DockerComposeManager } from './components/DockerComposeManager';
import { Monitoring } from './components/Monitoring';
import { UserManagement } from './components/UserManagement';
import { ServerConfiguration } from './components/ServerConfiguration';
import { LoginScreen } from './components/LoginScreen';
import { ThemeProvider } from './components/ThemeProvider';

export default function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    // Check if user is already authenticated (simulate)
    const authStatus = localStorage.getItem('isAuthenticated');
    if (authStatus === 'true') {
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = () => {
    setIsAuthenticated(true);
    localStorage.setItem('isAuthenticated', 'true');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('isAuthenticated');
    setCurrentView('dashboard');
  };

  if (!isAuthenticated) {
    return (
      <ThemeProvider>
        <LoginScreen onLogin={handleLogin} />
      </ThemeProvider>
    );
  }

  const renderCurrentView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'postgres':
        return <PostgresManager />;
      case 'kubernetes':
        return <KubernetesManager />;
      case 'docker':
        return <DockerComposeManager />;
      case 'monitoring':
        return <Monitoring />;
      case 'server-config':
        return <ServerConfiguration />;
      case 'users':
        return <UserManagement />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <ThemeProvider>
      <div className="flex h-screen bg-gradient-to-br from-background via-background to-muted/30">
        <Sidebar
          currentView={currentView}
          onViewChange={setCurrentView}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
          onLogout={handleLogout}
        />
        <main className={`flex-1 overflow-hidden transition-all duration-300 ${
          sidebarCollapsed ? 'ml-16' : 'ml-64'
        }`}>
          <div className="h-full p-6 overflow-auto">
            <div className="max-w-7xl mx-auto">
              {renderCurrentView()}
            </div>
          </div>
        </main>
      </div>
    </ThemeProvider>
  );
}