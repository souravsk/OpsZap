// PostgresManager.tsx
import React, { useState, useEffect } from 'react';
import {
  Database, Search, Download, Play, 
  ChevronRight, AlertCircle, CheckCircle,
} from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';

interface Config {
  id: number;
  name: string;
  type: string;
}

interface DatabaseInfo {
  name: string;
  owner?: string;
  encoding?: string;
  size?: string;
}

interface QueryResult {
  status: 'success' | 'error' | 'warning';
  rowsReturned?: number;
  executionTime?: string;
  columns?: string[];
  rows?: any[][];
  message?: string;
  error?: string;
}

export function PostgresManager() {
  const [configs, setConfigs] = useState<Config[]>([]);
  const [availableDbs, setAvailableDbs] = useState<DatabaseInfo[]>([]);
  const [selectedConfig, setSelectedConfig] = useState<Config | null>(null);
  const [selectedDatabase, setSelectedDatabase] = useState<DatabaseInfo | null>(null);
  const [sqlQuery, setSqlQuery] = useState('');
  const [queryResults, setQueryResults] = useState<QueryResult | null>(null);
  const [isQueryRunning, setIsQueryRunning] = useState(false);
  const [queryError, setQueryError] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Utility to get JWT token from localStorage
const getAuthHeaders = (): HeadersInit => {
  const token = localStorage.getItem('token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};


  // Fetch configs on mount
  useEffect(() => {
    fetch('/api/config/servers', {
      headers: { ...getAuthHeaders() },
    })
      .then(res => {
        if (res.status === 401) throw new Error('Unauthorized');
        return res.json();
      })
      .then(data => setConfigs(data.filter((c: Config) => c.type === 'postgres')))
      .catch(err => {
        console.error(err);
        alert('Failed to load configs. Please login again.');
      });
  }, []);

  // Fetch databases list when config selected
  useEffect(() => {
    if (selectedConfig) {
      fetch(`/api/postgres/${selectedConfig.id}/databases`, {
        headers: { ...getAuthHeaders() },
      })
        .then(res => {
          if (res.status === 401) throw new Error('Unauthorized');
          return res.json();
        })
        .then(data => setAvailableDbs(data))
        .catch(err => {
          console.error(err);
          alert('Failed to load databases. Please login again.');
          setAvailableDbs([]);
        });
    } else {
      setAvailableDbs([]);
    }
    setSelectedDatabase(null);
  }, [selectedConfig]);

  // Execute SQL Query
  const executeQuery = async () => {
    if (!sqlQuery.trim() || !selectedConfig || !selectedDatabase) return;
    setIsQueryRunning(true);
    setQueryError(null);
    setQueryResults(null);

    try {
      const res = await fetch('/api/postgres/query', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          ...getAuthHeaders(),
        },
        body: JSON.stringify({
          config_id: selectedConfig.id,
          database: selectedDatabase.name,
          query: sqlQuery
        }),
      });
      const data: QueryResult = await res.json();
      if (data.error) {
        setQueryError(data);
      } else {
        setQueryResults(data);
      }
    } catch (err) {
      setQueryError({ error: 'Network or server error' });
    } finally {
      setIsQueryRunning(false);
    }
  };

  // Export DB dump
  const exportDatabase = () => {
    if (!selectedConfig || !selectedDatabase) return;
    const url = `/api/postgres/${selectedConfig.id}/${selectedDatabase.name}/export`;
    // Open export URL in new tab/window
    window.open(url, '_blank');
  };

  // Filter DB list by search text
  const filteredDbs = availableDbs.filter(db =>
    db.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="h-full flex bg-background">
      <div className="w-1/4 bg-background border-r">
        {/* Sidebar */}
        <div className="p-6 border-b">
          <h1 className="text-2xl font-medium">PostgreSQL</h1>
          <p className="text-sm text-muted-foreground">Database Manager</p>
        </div>
        <div className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search configs..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="pl-10 rounded-lg"
            />
          </div>
        </div>
        <div className="px-4 pb-4 overflow-y-auto">
          {configs.map(cfg => (
            <Card
              key={cfg.id}
              className={`cursor-pointer p-4 mb-2 ${selectedConfig?.id === cfg.id ? 'bg-accent/20' : ''}`}
              onClick={() => setSelectedConfig(cfg)}
            >
              <CardContent>
                <div className="flex justify-between items-center">
                  <span className="font-medium">{cfg.name}</span>
                  {selectedConfig?.id === cfg.id && <ChevronRight />}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {selectedConfig && (
          <>
            <div className="px-4 border-t py-2 font-semibold">Databases</div>
            <div className="px-4 pb-4 overflow-y-auto">
              {filteredDbs.map(db => (
                <Card
                  key={db.name}
                  className={`cursor-pointer p-4 mb-2 ${selectedDatabase?.name === db.name ? 'bg-accent/20' : ''}`}
                  onClick={() => setSelectedDatabase(db)}
                >
                  <CardContent>
                    <div className="flex justify-between">
                      <span className="font-medium">{db.name}</span>
                      <ChevronRight />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}
      </div>

      <div className="flex-1 flex flex-col">
        {selectedDatabase ? (
          <>
            <div className="p-6 border-b flex justify-between">
              <div><h2 className="text-xl font-medium">{selectedDatabase.name}</h2></div>
              <div className="space-x-3">
                <Button onClick={exportDatabase} variant="outline" size="sm">
                  <Download /> Download
                </Button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              <Card>
                <CardContent className="p-4">
                  <h3 className="font-medium mb-2">SQL Query Editor</h3>
                  <Textarea
                    value={sqlQuery}
                    onChange={e => setSqlQuery(e.target.value)}
                    placeholder="Write your query here..."
                    className="font-mono"
                  />
                  <div className="mt-2 flex justify-end">
                    <Button
                      onClick={executeQuery}
                      disabled={isQueryRunning || !sqlQuery.trim()}
                    >
                      {isQueryRunning ? 'Running...' : 'Run'}
                      <Play />
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {(queryResults || queryError) && (
                <Card>
                  <CardContent className="p-4 space-y-4">
                    <h3 className="font-medium">Results</h3>
                    {isQueryRunning && <div>Loading...</div>}
                    {queryError && <div className="text-red-600">{queryError.error || queryError.message}</div>}
                    {queryResults && queryResults.rows && queryResults.rows.length > 0 ? (
                      <>
                        <div className="text-sm text-muted-foreground mb-2">
                          Rows: {queryResults.rowsReturned} | Time: {queryResults.executionTime}
                        </div>
                        <div className="overflow-x-auto">
                          <table className="w-full table-auto border">
                            <thead className="bg-muted-200">
                              <tr>
                                {queryResults.columns!.map((col, idx) => (
                                  <th key={idx} className="px-4 py-2">{col}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {queryResults.rows!.map((row, rIdx) => (
                                <tr key={rIdx} className={rIdx % 2 === 0 ? "" : "bg-muted-100"}>
                                  {row.map((cell, cIdx) => (
                                    <td key={cIdx} className="px-4 py-2">{cell}</td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </>
                    ) : (
                      <div>No data returned.</div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <Database className="mx-auto text-muted-foreground" />
              <h3 className="text-lg font-medium mt-2">Select a database</h3>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
