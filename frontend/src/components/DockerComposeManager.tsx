import React, { useState } from 'react';
import { 
  Box, 
  Play, 
  Square, 
  MoreHorizontal,
  ChevronDown,
  ChevronRight,
  Terminal,
  RotateCcw,
  Download,
  Upload,
  Search,
  Filter
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Switch } from './ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './ui/dropdown-menu';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible';

// Mock data
const dockerStacks = [
  {
    id: 1,
    name: 'webapp-stack',
    status: 'running',
    services: 3,
    containers: [
      { name: 'frontend', status: 'running', ports: '3000:3000' },
      { name: 'backend', status: 'running', ports: '8000:8000' },
      { name: 'database', status: 'running', ports: '5432:5432' }
    ],
    path: '/opt/stacks/webapp',
    lastUpdated: '2 hours ago'
  },
  {
    id: 2,
    name: 'monitoring-stack',
    status: 'running',
    services: 4,
    containers: [
      { name: 'prometheus', status: 'running', ports: '9090:9090' },
      { name: 'grafana', status: 'running', ports: '3001:3000' },
      { name: 'alertmanager', status: 'running', ports: '9093:9093' },
      { name: 'node-exporter', status: 'running', ports: '9100:9100' }
    ],
    path: '/opt/stacks/monitoring',
    lastUpdated: '1 day ago'
  },
  {
    id: 3,
    name: 'cache-stack',
    status: 'stopped',
    services: 2,
    containers: [
      { name: 'redis', status: 'stopped', ports: '6379:6379' },
      { name: 'redis-commander', status: 'stopped', ports: '8081:8081' }
    ],
    path: '/opt/stacks/cache',
    lastUpdated: '3 days ago'
  },
  {
    id: 4,
    name: 'development-stack',
    status: 'running',
    services: 5,
    containers: [
      { name: 'api', status: 'running', ports: '8080:8080' },
      { name: 'worker', status: 'running', ports: '-' },
      { name: 'postgres', status: 'running', ports: '5433:5432' },
      { name: 'redis', status: 'running', ports: '6380:6379' },
      { name: 'mailhog', status: 'running', ports: '8025:8025' }
    ],
    path: '/opt/stacks/development',
    lastUpdated: '30 minutes ago'
  }
];

const getStatusBadge = (status: string) => {
  switch (status.toLowerCase()) {
    case 'running':
      return <Badge className="bg-green-100 text-green-700 border-green-200 dark:bg-green-900 dark:text-green-300">Running</Badge>;
    case 'stopped':
      return <Badge className="bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-900 dark:text-gray-300">Stopped</Badge>;
    case 'error':
      return <Badge className="bg-red-100 text-red-700 border-red-200 dark:bg-red-900 dark:text-red-300">Error</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
};

const getStackColor = (status: string) => {
  switch (status.toLowerCase()) {
    case 'running':
      return 'from-green-500 to-green-600';
    case 'stopped':
      return 'from-gray-400 to-gray-500';
    case 'error':
      return 'from-red-500 to-red-600';
    default:
      return 'from-blue-500 to-blue-600';
  }
};

export function DockerComposeManager() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [expandedStacks, setExpandedStacks] = useState<Set<number>>(new Set([1]));

  const toggleStack = (stackId: number) => {
    setExpandedStacks(prev => {
      const newSet = new Set(prev);
      if (newSet.has(stackId)) {
        newSet.delete(stackId);
      } else {
        newSet.add(stackId);
      }
      return newSet;
    });
  };

  const filteredStacks = dockerStacks.filter(stack => {
    const matchesSearch = stack.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === 'all' || stack.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const handleStackToggle = (stackId: number, currentStatus: string) => {
    // Mock toggle functionality
    console.log(`${currentStatus === 'running' ? 'Stopping' : 'Starting'} stack ${stackId}`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-medium bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
            Docker Compose Manager
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage your Docker Compose stacks and containers
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="border-border/50">
            <Upload className="h-4 w-4 mr-2" />
            Import Stack
          </Button>
          <Button className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700">
            <Box className="h-4 w-4 mr-2" />
            Create Stack
          </Button>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100/50 border-blue-200 dark:from-blue-950/50 dark:to-blue-900/30 dark:border-blue-800/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 dark:text-blue-400">Total Stacks</p>
                <p className="text-2xl font-medium text-blue-900 dark:text-blue-100">{dockerStacks.length}</p>
              </div>
              <Box className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100/50 border-green-200 dark:from-green-950/50 dark:to-green-900/30 dark:border-green-800/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 dark:text-green-400">Running</p>
                <p className="text-2xl font-medium text-green-900 dark:text-green-100">
                  {dockerStacks.filter(s => s.status === 'running').length}
                </p>
              </div>
              <Play className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-gray-50 to-gray-100/50 border-gray-200 dark:from-gray-950/50 dark:to-gray-900/30 dark:border-gray-800/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Stopped</p>
                <p className="text-2xl font-medium text-gray-900 dark:text-gray-100">
                  {dockerStacks.filter(s => s.status === 'stopped').length}
                </p>
              </div>
              <Square className="h-8 w-8 text-gray-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100/50 border-purple-200 dark:from-purple-950/50 dark:to-purple-900/30 dark:border-purple-800/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 dark:text-purple-400">Total Containers</p>
                <p className="text-2xl font-medium text-purple-900 dark:text-purple-100">
                  {dockerStacks.reduce((sum, stack) => sum + stack.containers.length, 0)}
                </p>
              </div>
              <Terminal className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card className="bg-background/50 backdrop-blur border-border/50">
        <CardContent className="p-4">
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search stacks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-input-background"
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-40 bg-input-background">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="running">Running</SelectItem>
                <SelectItem value="stopped">Stopped</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Stack List */}
      <div className="space-y-4">
        {filteredStacks.map((stack) => (
          <Card key={stack.id} className="bg-background/50 backdrop-blur border-border/50 overflow-hidden">
            <CardContent className="p-0">
              <div className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`h-12 w-12 bg-gradient-to-br ${getStackColor(stack.status)} rounded-xl flex items-center justify-center`}>
                      <Box className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-medium">{stack.name}</h3>
                      <p className="text-sm text-muted-foreground">{stack.path}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      {getStatusBadge(stack.status)}
                      <p className="text-xs text-muted-foreground mt-1">
                        {stack.services} services
                      </p>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={stack.status === 'running'}
                        onCheckedChange={() => handleStackToggle(stack.id, stack.status)}
                        className="data-[state=checked]:bg-green-500"
                      />
                      
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-background/80 backdrop-blur border-border/50">
                          <DropdownMenuItem>
                            <RotateCcw className="h-4 w-4 mr-2" />
                            Restart Stack
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Download className="h-4 w-4 mr-2" />
                            Export Config
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Terminal className="h-4 w-4 mr-2" />
                            View Logs
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                      
                      <Collapsible open={expandedStacks.has(stack.id)} onOpenChange={() => toggleStack(stack.id)}>
                        <CollapsibleTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            {expandedStacks.has(stack.id) ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                          </Button>
                        </CollapsibleTrigger>
                      </Collapsible>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-border/50">
                  <div>
                    <p className="text-xs text-muted-foreground">Services</p>
                    <p className="text-sm font-medium">{stack.services}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Containers</p>
                    <p className="text-sm font-medium">{stack.containers.length}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Last Updated</p>
                    <p className="text-sm font-medium">{stack.lastUpdated}</p>
                  </div>
                </div>
              </div>

              <Collapsible open={expandedStacks.has(stack.id)} onOpenChange={() => toggleStack(stack.id)}>
                <CollapsibleContent>
                  <div className="px-6 pb-6 pt-0">
                    <div className="bg-muted/30 rounded-lg p-4 space-y-3">
                      <h4 className="text-sm font-medium text-muted-foreground mb-3">Containers</h4>
                      {stack.containers.map((container, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-background rounded-lg border border-border/30">
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-8 bg-gradient-to-br from-blue-400 to-blue-500 rounded-lg flex items-center justify-center">
                              <Terminal className="h-4 w-4 text-white" />
                            </div>
                            <div>
                              <p className="text-sm font-medium">{container.name}</p>
                              <p className="text-xs text-muted-foreground">
                                Ports: {container.ports}
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            {getStatusBadge(container.status)}
                            <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                              <Terminal className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CollapsibleContent>
              </Collapsible>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}