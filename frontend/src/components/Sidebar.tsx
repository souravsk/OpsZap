import React from 'react';
import { 
  Activity, 
  Database, 
  Container, 
  Box, 
  BarChart3, 
  Users, 
  LogOut, 
  Menu,
  Moon,
  Sun,
  Monitor,
  Settings
} from 'lucide-react';
import { Button } from './ui/button';
import { useTheme } from './ThemeProvider';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';

interface SidebarProps {
  currentView: string;
  onViewChange: (view: string) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onLogout: () => void;
}

// Mock current user - in real app this would come from Supabase auth
const currentUser = {
  role: 'admin' // Change to 'developer' or 'viewer' to test role-based access
};

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: Activity, adminOnly: false },
  { id: 'postgres', label: 'Postgres Manager', icon: Database, adminOnly: false },
  { id: 'kubernetes', label: 'Kubernetes Manager', icon: Container, adminOnly: false },
  { id: 'docker', label: 'Docker Compose', icon: Box, adminOnly: false },
  { id: 'monitoring', label: 'Monitoring', icon: BarChart3, adminOnly: false },
  { id: 'server-config', label: 'Server Config', icon: Settings, adminOnly: true },
  { id: 'users', label: 'User Management', icon: Users, adminOnly: false },
];

export function Sidebar({ 
  currentView, 
  onViewChange, 
  collapsed, 
  onToggleCollapse, 
  onLogout 
}: SidebarProps) {
  const { theme, setTheme } = useTheme();

  const getThemeIcon = () => {
    switch (theme) {
      case 'light':
        return Sun;
      case 'dark':
        return Moon;
      default:
        return Monitor;
    }
  };

  const cycleTheme = () => {
    const themes: Array<'light' | 'dark' | 'system'> = ['light', 'dark', 'system'];
    const currentIndex = themes.indexOf(theme);
    const nextIndex = (currentIndex + 1) % themes.length;
    setTheme(themes[nextIndex]);
  };

  const ThemeIcon = getThemeIcon();

  // Filter menu items based on user role
  const visibleMenuItems = menuItems.filter(item => 
    !item.adminOnly || currentUser.role === 'admin'
  );

  return (
    <TooltipProvider>
      <div className={`fixed left-0 top-0 h-full bg-background/80 backdrop-blur-xl border-r border-border/50 transition-all duration-300 z-40 ${
        collapsed ? 'w-16' : 'w-64'
      }`}>
        {/* Header */}
        <div className="p-4 border-b border-border/50">
          <div className="flex items-center justify-between">
            {!collapsed && (
              <h1 className="text-lg font-medium bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                Server Manager
              </h1>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={onToggleCollapse}
              className="p-2 hover:bg-accent/50 transition-colors"
            >
              <Menu className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-3 space-y-1">
          {visibleMenuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            
            const button = (
              <Button
                key={item.id}
                variant={isActive ? "default" : "ghost"}
                className={`w-full justify-start transition-all duration-200 group ${
                  collapsed ? 'px-3' : 'px-4'
                } ${
                  isActive 
                    ? 'bg-primary text-primary-foreground shadow-lg' 
                    : 'hover:bg-accent/50 hover:translate-x-1'
                }`}
                onClick={() => onViewChange(item.id)}
              >
                <Icon className={`h-4 w-4 ${collapsed ? '' : 'mr-3'} transition-transform group-hover:scale-110`} />
                {!collapsed && <span>{item.label}</span>}
                {!collapsed && item.adminOnly && (
                  <span className="ml-auto text-xs bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300 px-1.5 py-0.5 rounded">
                    Admin
                  </span>
                )}
              </Button>
            );

            if (collapsed) {
              return (
                <Tooltip key={item.id}>
                  <TooltipTrigger asChild>
                    {button}
                  </TooltipTrigger>
                  <TooltipContent side="right">
                    {item.label} {item.adminOnly && '(Admin Only)'}
                  </TooltipContent>
                </Tooltip>
              );
            }

            return button;
          })}
        </nav>

        {/* Footer */}
        <div className="absolute bottom-0 left-0 right-0 p-3 space-y-1 border-t border-border/50">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                className={`w-full justify-start hover:bg-accent/50 transition-all duration-200 ${
                  collapsed ? 'px-3' : 'px-4'
                }`}
                onClick={cycleTheme}
              >
                <ThemeIcon className={`h-4 w-4 ${collapsed ? '' : 'mr-3'}`} />
                {!collapsed && <span>Theme</span>}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">
              Switch theme ({theme})
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                className={`w-full justify-start hover:bg-destructive/10 hover:text-destructive transition-all duration-200 ${
                  collapsed ? 'px-3' : 'px-4'
                }`}
                onClick={onLogout}
              >
                <LogOut className={`h-4 w-4 ${collapsed ? '' : 'mr-3'}`} />
                {!collapsed && <span>Logout</span>}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">
              Logout
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
    </TooltipProvider>
  );
}