import React, { useState, useEffect } from "react";
import {
  Settings,
  Database,
  Container,
  Server,
  Cloud,
  BarChart3,
  HardDrive,
  Plus,
  Edit,
  Trash2,
  TestTube,
  CheckCircle,
  AlertCircle,
  Eye,
  EyeOff,
  Copy,
  Shield,
  Key,
  Globe,
  Link,
  Wifi,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { Switch } from "./ui/switch";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "./ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Separator } from "./ui/separator";

// Helper Components for status UI
const getStatusBadge = (status: string) => {
  switch (status) {
    case "connected":
      return (
        <Badge className="bg-green-100 text-green-700 border-green-200 dark:bg-green-900 dark:text-green-300">
          Connected
        </Badge>
      );
    case "disconnected":
      return (
        <Badge className="bg-red-100 text-red-700 border-red-200 dark:bg-red-900 dark:text-red-300">
          Disconnected
        </Badge>
      );
    case "testing":
      return (
        <Badge className="bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900 dark:text-orange-300">
          Testing...
        </Badge>
      );
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case "connected":
      return <CheckCircle className="h-4 w-4 text-green-500" />;
    case "disconnected":
      return <AlertCircle className="h-4 w-4 text-red-500" />;
    case "testing":
      return <TestTube className="h-4 w-4 text-orange-500" />;
    default:
      return <AlertCircle className="h-4 w-4 text-gray-500" />;
  }
};

const getDatabaseIcon = (type: string) => {
  switch (type) {
    case "postgresql":
      return <Database className="h-8 w-8 text-blue-500" />;
    case "mysql":
      return <Database className="h-8 w-8 text-orange-500" />;
    case "redis":
      return <Database className="h-8 w-8 text-red-500" />;
    default:
      return <Database className="h-8 w-8 text-gray-500" />;
  }
};

// API service calls
const API_BASE = '/api/config/servers';

async function fetchConfigs() {
  const res = await fetch(API_BASE, {
    headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
  });
  if (!res.ok) throw new Error('Failed to fetch configs');
  return res.json();
}

async function createConfig(config: any) {
  const res = await fetch(API_BASE, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    },
    body: JSON.stringify(config),
  });
  if (!res.ok) throw new Error('Failed to create config');
  return res.json();
}

async function updateConfig(id: number, config: any) {
  const res = await fetch(`${API_BASE}/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    },
    body: JSON.stringify(config),
  });
  if (!res.ok) throw new Error('Failed to update config');
  return res.json();
}

async function deleteConfig(id: number) {
  const res = await fetch(`${API_BASE}/${id}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  });
  if (!res.ok) throw new Error('Failed to delete config');
}

async function testConnection(id: number) {
  const res = await fetch(`${API_BASE}/${id}/test`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  });
  if (!res.ok) throw new Error('Failed to test connection');
  return res.json();
}

interface ConfigFormProps {
  type: "database" | "kubernetes" | "docker" | "monitoring";
  config?: any;
  onSave: (config: any) => void;
  onCancel: () => void;
}

function ConfigForm({
  type,
  config,
  onSave,
  onCancel,
}: ConfigFormProps) {
  const [formData, setFormData] = useState(config || {});
  const [showPassword, setShowPassword] = useState(false);
  const [isTestingConnection, setIsTestingConnection] = useState(false);

  const handleTestConnection = async () => {
    setIsTestingConnection(true);
    // You can call testConnection API here if you want real test
    // await testConnection(formData.id);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    setIsTestingConnection(false);
  };


  const handleSave = () => {
    if (!formData.host || !formData.port || !formData.username) {
      alert("Host, Port and Username are required.");
      return;
    }
    onSave(formData);
  };

  // Render form parts (database, kubernetes, docker, monitoring)
  const renderDatabaseForm = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Connection Name</Label>
          <Input
            value={formData.name || ""}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                name: e.target.value,
              }))
            }
            placeholder="Production Database"
            className="bg-input-background"
          />
        </div>
        <div className="space-y-2">
          <Label>Database Type</Label>
          <Select
            value={formData.type || ""}
            onValueChange={(value) =>
              setFormData((prev) => ({ ...prev, type: value }))
            }
          >
            <SelectTrigger className="bg-input-background">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="postgresql">PostgreSQL</SelectItem>
              <SelectItem value="mysql">MySQL</SelectItem>
              <SelectItem value="redis">Redis</SelectItem>
              <SelectItem value="mongodb">MongoDB</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Host</Label>
          <Input
            value={formData.host || ""}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                host: e.target.value,
              }))
            }
            placeholder="localhost"
            className="bg-input-background"
          />
        </div>
        <div className="space-y-2">
          <Label>Port</Label>
          <Input
            type="number"
            value={formData.port || ""}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                port: parseInt(e.target.value),
              }))
            }
            placeholder="5432"
            className="bg-input-background"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Database Name <span className="text-gray-500">(Optional)</span></Label>
          <Input
            value={formData.database || ""}
            onChange={(e) => setFormData(prev => ({ ...prev, database: e.target.value }))}
            placeholder="Leave empty to list all databases"
            className="bg-input-background"
          />
        </div>
        <div className="space-y-2">
          <Label>Username</Label>
          <Input
            value={formData.username || ""}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                username: e.target.value,
              }))
            }
            placeholder="postgres"
            className="bg-input-background"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Password</Label>
        <div className="relative">
          <Input
            type={showPassword ? "text" : "password"}
            value={formData.password || ""}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                password: e.target.value,
              }))
            }
            placeholder="••••••••"
            className="bg-input-background pr-10"
          />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="absolute right-2 top-1/2 -translate-y-1/2 h-6 w-6 p-0"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>

      <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
        <div>
          <h4 className="font-medium">SSL Connection</h4>
          <p className="text-sm text-muted-foreground">
            Enable SSL/TLS encryption
          </p>
        </div>
        <Switch
          checked={formData.ssl || false}
          onCheckedChange={(checked) =>
            setFormData((prev) => ({ ...prev, ssl: checked }))
          }
        />
      </div>
    </div>
  );

  // Similar render functions for Kubernetes, Docker, Monitoring omitted for brevity — keep yours

  const renderForm = () => {
    switch (type) {
      case "database":
        return renderDatabaseForm();
      case "kubernetes":
        return renderKubernetesForm();
      case "docker":
        return renderDockerForm();
      case "monitoring":
        return renderMonitoringForm();
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {renderForm()}

      <Separator />

      <div className="flex gap-3">
        <Button
          onClick={handleTestConnection}
          disabled={isTestingConnection}
          variant="outline"
          className="flex-1"
        >
          {isTestingConnection ? (
            <>
              <div className="w-4 h-4 border-2 border-primary/20 border-t-primary rounded-full animate-spin mr-2" />
              Testing Connection...
            </>
          ) : (
            <>
              <TestTube className="h-4 w-4 mr-2" />
              Test Connection
            </>
          )}
        </Button>
        <Button onClick={onCancel} variant="outline" className="flex-1">
          Cancel
        </Button>
        <Button
          onClick={handleSave}
          className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600"
        >
          Save Configuration
        </Button>
      </div>
    </div>
  );
}

export function ServerConfiguration() {
  // State and data
  const [activeTab, setActiveTab] = useState("databases");
  const [configs, setConfigs] = useState<any[]>([]);
  const [showConfigForm, setShowConfigForm] = useState<{
    type: string;
    config?: any;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadConfigs();
  }, []);

  async function loadConfigs() {
    setLoading(true);
    try {
      const data = await fetchConfigs();
      setConfigs(data);
    } catch {
      setError("Failed to load configurations");
    }
    setLoading(false);
  }

  const handleAddConfig = (type: string) => {
    setShowConfigForm({ type });
  };

  const handleEditConfig = (type: string, config: any) => {
    setShowConfigForm({ type, config });
  };

  const handleSaveConfig = async (config: any) => {
    setLoading(true);
    try {
      if (config.id) {
        await updateConfig(config.id, config);
      } else {
        await createConfig(config);
      }
      await loadConfigs();
      setShowConfigForm(null);
    } catch {
      setError("Failed to save configuration");
    }
    setLoading(false);
  };

  const handleDeleteConfig = async (type: string, id: number) => {
    setLoading(true);
    try {
      await deleteConfig(id);
      await loadConfigs();
    } catch {
      setError("Failed to delete configuration");
    }
    setLoading(false);
  };

  const handleTestConnection = async (type: string, id: number) => {
    try {
      const result = await testConnection(id);
      alert(result.message || "Connection test passed");
    } catch {
      alert("Connection test failed");
    }
  };

  // Filter configs by type for each tab
  const filterConfigsByType = (type: string) =>
    configs.filter((c) => {
      if (type === "databases") return ["postgresql", "mysql", "redis", "mongodb"].includes(c.type);
      if (type === "kubernetes") return c.type === "kubernetes";
      if (type === "docker") return c.type === "docker";
      if (type === "monitoring") return c.type === "prometheus" || c.type === "grafana" || c.type === "elasticsearch" || c.type === "jaeger";
      return false;
    });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-medium bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
            Backend Configurations
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage database connections, clusters, and external service integrations
          </p>
        </div>
        <Badge className="bg-red-100 text-red-700 border-red-200 dark:bg-red-900 dark:text-red-300">
          <Shield className="h-3 w-3 mr-1" />
          Admin Only
        </Badge>
      </div>

      {/* Configuration Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 bg-background/50 backdrop-blur border border-border/50">
          <TabsTrigger value="databases" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <Database className="h-4 w-4 mr-2" />
            Databases
          </TabsTrigger>
          <TabsTrigger value="kubernetes" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <Container className="h-4 w-4 mr-2" />
            Kubernetes
          </TabsTrigger>
          <TabsTrigger value="docker" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <Server className="h-4 w-4 mr-2" />
            Docker
          </TabsTrigger>
          <TabsTrigger value="monitoring" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
            <BarChart3 className="h-4 w-4 mr-2" />
            Monitoring
          </TabsTrigger>
        </TabsList>

        {/* Database Configurations */}
        <TabsContent value="databases" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-medium">Database Connections</h2>
            <Button onClick={() => handleAddConfig("database")} className="bg-gradient-to-r from-blue-500 to-blue-600">
              <Plus className="h-4 w-4 mr-2" />
              Add Database
            </Button>
          </div>

          <div className="grid gap-4">
            {filterConfigsByType("databases").map((config) => (
              <Card key={config.id} className="bg-background/50 backdrop-blur border-border/50">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                        {getDatabaseIcon(config.type)}
                      </div>
                      <div>
                        <h3 className="font-medium">{config.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {config.host}:{config.port} • {config.database}
                        </p>
                        <p className="text-xs text-muted-foreground">Last tested: {config.lastTested}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="flex items-center gap-2">
                          {getStatusIcon(config.status)}
                          {getStatusBadge(config.status)}
                        </div>
                      </div>

                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleTestConnection("database", config.id)}
                          className="h-8 w-8 p-0"
                        >
                          <TestTube className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEditConfig("database", config)}
                          className="h-8 w-8 p-0"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDeleteConfig("database", config.id)}
                          className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Now similarly for Kubernetes, Docker, Monitoring tabs.
            Just replace databaseConfigs with filterConfigsByType("kubernetes") etc,
            And adjust styling/icons as needed.
        */}

        {/* Kubernetes Configurations */}
        <TabsContent value="kubernetes" className="space-y-4">
          {/* Similar markup, mapping filterConfigsByType("kubernetes") */}
          {/* Use appropriate icons and actions */}
        </TabsContent>

        {/* Docker Configurations */}
        <TabsContent value="docker" className="space-y-4">
          {/* Similar markup, mapping filterConfigsByType("docker") */}
          {/* Use appropriate icons and actions */}
        </TabsContent>

        {/* Monitoring Configurations */}
        <TabsContent value="monitoring" className="space-y-4">
          {/* Similar markup, mapping filterConfigsByType("monitoring") */}
          {/* Use appropriate icons and actions */}
        </TabsContent>
      </Tabs>

      {/* Configuration Form Dialog */}
      <Dialog open={!!showConfigForm} onOpenChange={() => setShowConfigForm(null)}>
        <DialogContent className="max-w-2xl bg-background/95 backdrop-blur border-border/50">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {showConfigForm?.type === "database" && <Database className="h-5 w-5 text-blue-500" />}
              {showConfigForm?.type === "kubernetes" && <Container className="h-5 w-5 text-green-500" />}
              {showConfigForm?.type === "docker" && <Server className="h-5 w-5 text-purple-500" />}
              {showConfigForm?.type === "monitoring" && <BarChart3 className="h-5 w-5 text-orange-500" />}
              {showConfigForm?.config ? "Edit" : "Add"} {showConfigForm?.type} Configuration
            </DialogTitle>
          </DialogHeader>

          {showConfigForm && (
            <ConfigForm
              type={showConfigForm.type as any}
              config={showConfigForm.config}
              onSave={handleSaveConfig}
              onCancel={() => setShowConfigForm(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
