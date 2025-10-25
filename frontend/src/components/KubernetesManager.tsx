import React, { useState } from 'react';
import { 
  Container, 
  Box, 
  HardDrive, 
  Network, 
  MoreHorizontal,
  Play,
  Square,
  RotateCcw,
  Terminal,
  CheckCircle,
  AlertTriangle,
  Clock,
  Search,
  Filter
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

// Mock data
const kubernetesStats = {
  deployments: 24,
  pods: 89,
  services: 15,
  persistentVolumes: 12,
  persistentVolumeClaims: 18,
  replicaSets: 24
};

const deployments = [
  {
    id: 1,
    name: 'frontend-app',
    namespace: 'production',
    replicas: '3/3',
    status: 'healthy',
    image: 'frontend:v1.2.3',
    age: '2d'
  },
  {
    id: 2,
    name: 'api-service',
    namespace: 'production',
    replicas: '5/5',
    status: 'healthy',
    image: 'api:v2.1.0',
    age: '1d'
  },
  {
    id: 3,
    name: 'worker-queue',
    namespace: 'production',
    replicas: '2/3',
    status: 'warning',
    image: 'worker:v1.5.2',
    age: '3h'
  },
  {
    id: 4,
    name: 'cache-redis',
    namespace: 'production',
    replicas: '1/1',
    status: 'healthy',
    image: 'redis:6.2',
    age: '5d'
  }
];

const pods = [
  {
    id: 1,
    name: 'frontend-app-7d6b8c9f4-abc12',
    namespace: 'production',
    status: 'Running',
    node: 'worker-node-01',
    cpu: '45m',
    memory: '128Mi',
    age: '2d'
  },
  {
    id: 2,
    name: 'api-service-5f8a9b2c-def34',
    namespace: 'production',
    status: 'Running',
    node: 'worker-node-02',
    cpu: '120m',
    memory: '256Mi',
    age: '1d'
  },
  {
    id: 3,
    name: 'worker-queue-8c4d5e6f-ghi56',
    namespace: 'production',
    status: 'Pending',
    node: '-',
    cpu: '0m',
    memory: '0Mi',
    age: '5m'
  }
];

const getStatusIcon = (status: string) => {
  switch (status.toLowerCase()) {
    case 'healthy':
    case 'running':
      return <CheckCircle className="h-4 w-4 text-green-500" />;
    case 'warning':
    case 'pending':
      return <AlertTriangle className="h-4 w-4 text-orange-500" />;
    default:
      return <Clock className="h-4 w-4 text-gray-500" />;
  }
};

const getStatusBadge = (status: string) => {
  switch (status.toLowerCase()) {
    case 'healthy':
    case 'running':
      return <Badge className="bg-green-100 text-green-700 border-green-200 dark:bg-green-900 dark:text-green-300">{status}</Badge>;
    case 'warning':
    case 'pending':
      return <Badge className="bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900 dark:text-orange-300">{status}</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
};

export function KubernetesManager() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterNamespace, setFilterNamespace] = useState('all');
  const [activeTab, setActiveTab] = useState('deployments');

  const filteredDeployments = deployments.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesNamespace = filterNamespace === 'all' || item.namespace === filterNamespace;
    return matchesSearch && matchesNamespace;
  });

  const filteredPods = pods.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesNamespace = filterNamespace === 'all' || item.namespace === filterNamespace;
    return matchesSearch && matchesNamespace;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-medium bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
            Kubernetes Manager
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage your Kubernetes deployments, pods, and services
          </p>
        </div>
        <Button className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700">
          <Container className="h-4 w-4 mr-2" />
          Deploy Application
        </Button>
      </div>

      {/* Overview Tiles */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100/50 border-blue-200 dark:from-blue-950/50 dark:to-blue-900/30 dark:border-blue-800/50">
          <CardContent className="p-4 text-center">
            <Container className="h-6 w-6 text-blue-500 mx-auto mb-2" />
            <p className="text-2xl font-medium text-blue-900 dark:text-blue-100">{kubernetesStats.deployments}</p>
            <p className="text-xs text-blue-600 dark:text-blue-400">Deployments</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100/50 border-green-200 dark:from-green-950/50 dark:to-green-900/30 dark:border-green-800/50">
          <CardContent className="p-4 text-center">
            <Box className="h-6 w-6 text-green-500 mx-auto mb-2" />
            <p className="text-2xl font-medium text-green-900 dark:text-green-100">{kubernetesStats.pods}</p>
            <p className="text-xs text-green-600 dark:text-green-400">Pods</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100/50 border-purple-200 dark:from-purple-950/50 dark:to-purple-900/30 dark:border-purple-800/50">
          <CardContent className="p-4 text-center">
            <Network className="h-6 w-6 text-purple-500 mx-auto mb-2" />
            <p className="text-2xl font-medium text-purple-900 dark:text-purple-100">{kubernetesStats.services}</p>
            <p className="text-xs text-purple-600 dark:text-purple-400">Services</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-orange-100/50 border-orange-200 dark:from-orange-950/50 dark:to-orange-900/30 dark:border-orange-800/50">
          <CardContent className="p-4 text-center">
            <Box className="h-6 w-6 text-orange-500 mx-auto mb-2" />
            <p className="text-2xl font-medium text-orange-900 dark:text-orange-100">{kubernetesStats.replicaSets}</p>
            <p className="text-xs text-orange-600 dark:text-orange-400">Replica Sets</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-indigo-50 to-indigo-100/50 border-indigo-200 dark:from-indigo-950/50 dark:to-indigo-900/30 dark:border-indigo-800/50">
          <CardContent className="p-4 text-center">
            <HardDrive className="h-6 w-6 text-indigo-500 mx-auto mb-2" />
            <p className="text-2xl font-medium text-indigo-900 dark:text-indigo-100">{kubernetesStats.persistentVolumes}</p>
            <p className="text-xs text-indigo-600 dark:text-indigo-400">PVs</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-pink-50 to-pink-100/50 border-pink-200 dark:from-pink-950/50 dark:to-pink-900/30 dark:border-pink-800/50">
          <CardContent className="p-4 text-center">
            <HardDrive className="h-6 w-6 text-pink-500 mx-auto mb-2" />
            <p className="text-2xl font-medium text-pink-900 dark:text-pink-100">{kubernetesStats.persistentVolumeClaims}</p>
            <p className="text-xs text-pink-600 dark:text-pink-400">PVCs</p>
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
                placeholder="Search resources..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-input-background"
              />
            </div>
            <Select value={filterNamespace} onValueChange={setFilterNamespace}>
              <SelectTrigger className="w-40 bg-input-background">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Namespaces</SelectItem>
                <SelectItem value="production">production</SelectItem>
                <SelectItem value="staging">staging</SelectItem>
                <SelectItem value="development">development</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Resources Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-2 lg:w-auto lg:grid-cols-4 bg-background/50 backdrop-blur border border-border/50">
          <TabsTrigger value="deployments" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            Deployments
          </TabsTrigger>
          <TabsTrigger value="pods" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            Pods
          </TabsTrigger>
          <TabsTrigger value="services" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            Services
          </TabsTrigger>
          <TabsTrigger value="volumes" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            Volumes
          </TabsTrigger>
        </TabsList>

        <TabsContent value="deployments" className="space-y-3">
          {filteredDeployments.map((deployment) => (
            <Card key={deployment.id} className="bg-background/50 backdrop-blur border-border/50 hover:bg-accent/30 transition-colors">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                      <Container className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-medium">{deployment.name}</h3>
                      <p className="text-sm text-muted-foreground">Namespace: {deployment.namespace}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(deployment.status)}
                        {getStatusBadge(deployment.status)}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {deployment.replicas} replicas
                      </p>
                    </div>
                    
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-background/80 backdrop-blur border-border/50">
                        <DropdownMenuItem>
                          <RotateCcw className="h-4 w-4 mr-2" />
                          Restart Deployment
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Terminal className="h-4 w-4 mr-2" />
                          View Logs
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive">
                          <Square className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-border/50">
                  <div>
                    <p className="text-xs text-muted-foreground">Image</p>
                    <p className="text-sm font-medium">{deployment.image}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Age</p>
                    <p className="text-sm font-medium">{deployment.age}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Status</p>
                    <p className="text-sm font-medium">{deployment.status}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="pods" className="space-y-3">
          {filteredPods.map((pod) => (
            <Card key={pod.id} className="bg-background/50 backdrop-blur border-border/50 hover:bg-accent/30 transition-colors">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center">
                      <Box className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-medium">{pod.name}</h3>
                      <p className="text-sm text-muted-foreground">Node: {pod.node}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(pod.status)}
                        {getStatusBadge(pod.status)}
                      </div>
                    </div>
                    
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-background/80 backdrop-blur border-border/50">
                        <DropdownMenuItem>
                          <Terminal className="h-4 w-4 mr-2" />
                          Connect to Pod
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <RotateCcw className="h-4 w-4 mr-2" />
                          Restart Pod
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Terminal className="h-4 w-4 mr-2" />
                          View Logs
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
                
                <div className="grid grid-cols-4 gap-4 mt-4 pt-4 border-t border-border/50">
                  <div>
                    <p className="text-xs text-muted-foreground">CPU</p>
                    <p className="text-sm font-medium">{pod.cpu}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Memory</p>
                    <p className="text-sm font-medium">{pod.memory}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Namespace</p>
                    <p className="text-sm font-medium">{pod.namespace}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Age</p>
                    <p className="text-sm font-medium">{pod.age}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="services" className="space-y-3">
          <Card className="bg-background/50 backdrop-blur border-border/50">
            <CardContent className="p-8 text-center">
              <Network className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-medium mb-2">Services View</h3>
              <p className="text-sm text-muted-foreground">
                Service management interface would be implemented here
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="volumes" className="space-y-3">
          <Card className="bg-background/50 backdrop-blur border-border/50">
            <CardContent className="p-8 text-center">
              <HardDrive className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-medium mb-2">Volume Management</h3>
              <p className="text-sm text-muted-foreground">
                Persistent volume and claim management interface would be implemented here
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}