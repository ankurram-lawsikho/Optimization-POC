import React, { useState, useEffect } from 'react';
import { useQuery } from 'react-query';
import { 
  Activity, 
  Zap, 
  Database, 
  Clock, 
  TrendingUp, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  Play,
  Pause,
  RefreshCw
} from 'lucide-react';
import { systemApi } from '../services/api';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';

const PerformancePage = () => {
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [performanceHistory, setPerformanceHistory] = useState([]);
  const [testResults, setTestResults] = useState([]);

  // Initialize with some sample data for charts
  useEffect(() => {
    const now = new Date();
    const sampleData = [
      { 
        timestamp: new Date(now.getTime() - 4 * 60000).toLocaleTimeString(), 
        memory: 45, 
        cacheHits: 120, 
        cacheMisses: 15, 
        uptime: 3600 
      },
      { 
        timestamp: new Date(now.getTime() - 3 * 60000).toLocaleTimeString(), 
        memory: 48, 
        cacheHits: 135, 
        cacheMisses: 12, 
        uptime: 3660 
      },
      { 
        timestamp: new Date(now.getTime() - 2 * 60000).toLocaleTimeString(), 
        memory: 52, 
        cacheHits: 150, 
        cacheMisses: 18, 
        uptime: 3720 
      },
      { 
        timestamp: new Date(now.getTime() - 1 * 60000).toLocaleTimeString(), 
        memory: 49, 
        cacheHits: 140, 
        cacheMisses: 10, 
        uptime: 3780 
      },
      { 
        timestamp: now.toLocaleTimeString(), 
        memory: 51, 
        cacheHits: 160, 
        cacheMisses: 14, 
        uptime: 3840 
      }
    ];
    setPerformanceHistory(sampleData);
  }, []);

  // Fetch system metrics
  const { data: systemMetrics, isLoading, refetch } = useQuery(
    'systemMetrics',
    () => systemApi.getMetrics().then(res => res.data),
    { 
      refetchInterval: isMonitoring ? 2000 : false,
      refetchOnWindowFocus: false
    }
  );

  // Update performance history
  useEffect(() => {
    if (systemMetrics && isMonitoring) {
      const timestamp = new Date().toLocaleTimeString();
      const newEntry = {
        timestamp,
        memory: Math.round(systemMetrics.system.memory.heapUsed / 1024 / 1024), // Convert to MB
        cacheHits: systemMetrics.cache.hits,
        cacheMisses: systemMetrics.cache.misses,
        uptime: systemMetrics.system.uptime
      };
      
      setPerformanceHistory(prev => {
        const updated = [...prev, newEntry];
        return updated.slice(-20); // Keep only last 20 entries
      });
    }
  }, [systemMetrics, isMonitoring]);

  // Mock performance test results
  const runPerformanceTest = async () => {
    setIsMonitoring(true);
    
    // Simulate test results
    const mockResults = [
      {
        endpoint: 'GET /api/users',
        avgLatency: 45,
        requestsPerSecond: 120,
        errorRate: 0.5,
        status: 'success'
      },
      {
        endpoint: 'GET /api/products',
        avgLatency: 38,
        requestsPerSecond: 150,
        errorRate: 0.2,
        status: 'success'
      },
      {
        endpoint: 'GET /api/users/stats',
        avgLatency: 120,
        requestsPerSecond: 80,
        errorRate: 1.2,
        status: 'warning'
      },
      {
        endpoint: 'POST /api/users',
        avgLatency: 85,
        requestsPerSecond: 90,
        errorRate: 2.1,
        status: 'warning'
      }
    ];
    
    setTestResults(mockResults);
    setIsMonitoring(false);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'success':
        return <CheckCircle size={16} className="text-success" />;
      case 'warning':
        return <AlertTriangle size={16} className="text-warning" />;
      case 'error':
        return <XCircle size={16} className="text-danger" />;
      default:
        return <Activity size={16} />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'success':
        return '#28a745';
      case 'warning':
        return '#ffc107';
      case 'error':
        return '#dc3545';
      default:
        return '#6c757d';
    }
  };

  if (isLoading && !systemMetrics) {
    return (
      <div className="loading">
        <Activity className="animate-spin" size={24} />
        Loading performance metrics...
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">
          Performance Monitoring
          <span className={`optimization-badge ${isMonitoring ? 'warning' : 'success'}`}>
            <Activity size={14} />
            {isMonitoring ? 'Monitoring' : 'Ready'}
          </span>
        </h1>
        <p className="page-subtitle">
          Real-time system performance monitoring and optimization analysis
        </p>
      </div>

      {/* Control Panel */}
      <div className="card">
        <div className="d-flex justify-content-between align-items-center">
          <h3>Performance Controls</h3>
          <div className="d-flex gap-2">
            <button
              className={`btn ${isMonitoring ? 'btn-warning' : 'btn-success'}`}
              onClick={() => setIsMonitoring(!isMonitoring)}
              disabled={isLoading}
            >
              {isMonitoring ? <Pause size={16} /> : <Play size={16} />}
              {isMonitoring ? 'Stop Monitoring' : 'Start Monitoring'}
            </button>
            <button
              className="btn btn-primary"
              onClick={runPerformanceTest}
              disabled={isMonitoring}
            >
              <Zap size={16} />
              Run Performance Test
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => refetch()}
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* System Metrics */}
      {systemMetrics && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">
              {systemMetrics.system.memory.heapUsed.toFixed(1)}MB
            </div>
            <div className="stat-label">
              <Database size={16} />
              Memory Usage
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-value">
              {systemMetrics.cache.hits + systemMetrics.cache.misses > 0
                ? `${((systemMetrics.cache.hits / (systemMetrics.cache.hits + systemMetrics.cache.misses)) * 100).toFixed(1)}%`
                : '0%'}
            </div>
            <div className="stat-label">
              <TrendingUp size={16} />
              Cache Hit Rate
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-value">
              {Math.floor(systemMetrics.system.uptime / 3600)}h
            </div>
            <div className="stat-label">
              <Clock size={16} />
              Uptime
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-value">
              {systemMetrics.system.cpu.cores}
            </div>
            <div className="stat-label">
              <Activity size={16} />
              CPU Cores
            </div>
          </div>
        </div>
      )}

      {/* Performance Charts */}
      <div className="grid grid-2">
        <div className="card">
          <h3>Memory Usage Over Time (MB)</h3>
          {performanceHistory.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={performanceHistory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="timestamp" />
                <YAxis />
                <Tooltip 
                  formatter={(value, name) => [
                    name === 'memory' ? `${value} MB` : value, 
                    name === 'memory' ? 'Memory Usage' : name
                  ]}
                />
                <Area type="monotone" dataKey="memory" stroke="#8884d8" fill="#8884d8" fillOpacity={0.3} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center p-4">
              <Activity size={48} className="text-muted mb-2" />
              <p className="text-muted">No performance data available. Start monitoring to see charts.</p>
            </div>
          )}
        </div>

        <div className="card">
          <h3>Cache Performance</h3>
          {performanceHistory.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={performanceHistory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="timestamp" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="cacheHits" stroke="#82ca9d" strokeWidth={2} name="Cache Hits" />
                <Line type="monotone" dataKey="cacheMisses" stroke="#ff7300" strokeWidth={2} name="Cache Misses" />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center p-4">
              <Database size={48} className="text-muted mb-2" />
              <p className="text-muted">No cache data available. Start monitoring to see charts.</p>
            </div>
          )}
        </div>
      </div>

      {/* Performance Test Results */}
      {testResults.length > 0 && (
        <div className="card">
          <h3>Performance Test Results</h3>
          <div className="table">
            <thead>
              <tr>
                <th>Endpoint</th>
                <th>Avg Latency (ms)</th>
                <th>Requests/sec</th>
                <th>Error Rate (%)</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {testResults.map((result, index) => (
                <tr key={index}>
                  <td>
                    <code>{result.endpoint}</code>
                  </td>
                  <td>{result.avgLatency}</td>
                  <td>{result.requestsPerSecond}</td>
                  <td>{result.errorRate}</td>
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      {getStatusIcon(result.status)}
                      <span style={{ color: getStatusColor(result.status) }}>
                        {result.status.charAt(0).toUpperCase() + result.status.slice(1)}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </div>
        </div>
      )}

      {/* Optimization Recommendations */}
      <div className="card">
        <h3>Optimization Recommendations</h3>
        <div className="grid grid-2">
          <div>
            <h4>✅ Implemented Optimizations</h4>
            <ul className="optimization-list">
              <li>
                <CheckCircle size={16} className="text-success" />
                Database indexing on frequently queried columns
              </li>
              <li>
                <CheckCircle size={16} className="text-success" />
                Connection pooling with optimized pool size
              </li>
              <li>
                <CheckCircle size={16} className="text-success" />
                In-memory caching with TTL strategy
              </li>
              <li>
                <CheckCircle size={16} className="text-success" />
                Cluster mode with worker processes
              </li>
              <li>
                <CheckCircle size={16} className="text-success" />
                Response compression and rate limiting
              </li>
            </ul>
          </div>
          <div>
            <h4>🚀 Additional Recommendations</h4>
            <ul className="optimization-list">
              <li>
                <TrendingUp size={16} className="text-primary" />
                Implement Redis for distributed caching
              </li>
              <li>
                <TrendingUp size={16} className="text-primary" />
                Add database query optimization
              </li>
              <li>
                <TrendingUp size={16} className="text-primary" />
                Implement CDN for static assets
              </li>
              <li>
                <TrendingUp size={16} className="text-primary" />
                Add database read replicas
              </li>
              <li>
                <TrendingUp size={16} className="text-primary" />
                Implement microservices architecture
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* System Information */}
      {systemMetrics && (
        <div className="card">
          <h3>System Information</h3>
          <div className="grid grid-3">
            <div>
              <h4>Memory Details</h4>
              <div className="system-info">
                <div className="d-flex justify-content-between">
                  <span>Heap Used:</span>
                  <span>{systemMetrics.system.memory.heapUsed.toFixed(1)}MB</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span>Heap Total:</span>
                  <span>{systemMetrics.system.memory.heapTotal.toFixed(1)}MB</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span>RSS:</span>
                  <span>{systemMetrics.system.memory.rss.toFixed(1)}MB</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span>External:</span>
                  <span>{systemMetrics.system.memory.external.toFixed(1)}MB</span>
                </div>
              </div>
            </div>
            <div>
              <h4>Cache Details</h4>
              <div className="system-info">
                <div className="d-flex justify-content-between">
                  <span>Cache Keys:</span>
                  <span>{systemMetrics.cache.keys}</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span>Cache Hits:</span>
                  <span>{systemMetrics.cache.hits}</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span>Cache Misses:</span>
                  <span>{systemMetrics.cache.misses}</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span>Cache Size:</span>
                  <span>{systemMetrics.cache.ksize}KB</span>
                </div>
              </div>
            </div>
            <div>
              <h4>System Details</h4>
              <div className="system-info">
                <div className="d-flex justify-content-between">
                  <span>Platform:</span>
                  <span>{systemMetrics.system.platform}</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span>Node Version:</span>
                  <span>{systemMetrics.system.nodeVersion}</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span>Process ID:</span>
                  <span>{systemMetrics.system.pid}</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span>CPU Model:</span>
                  <span>{systemMetrics.system.cpu.model}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PerformancePage;
