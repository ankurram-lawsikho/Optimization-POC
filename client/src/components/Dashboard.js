import React from 'react';
import { useQuery } from 'react-query';
import { Users, Package, Activity, TrendingUp, Clock, Database } from 'lucide-react';
import { userApi, productApi, systemApi } from '../services/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';

const Dashboard = () => {
  // Fetch dashboard data
  const { data: userStats, isLoading: userStatsLoading } = useQuery(
    'userStats',
    () => userApi.getUserStats().then(res => res.data),
    { refetchInterval: 30000 }
  );

  const { data: productStats, isLoading: productStatsLoading } = useQuery(
    'productStats',
    () => productApi.getProductStats().then(res => res.data),
    { refetchInterval: 30000 }
  );

  const { data: systemMetrics, isLoading: metricsLoading } = useQuery(
    'systemMetrics',
    () => systemApi.getMetrics().then(res => res.data),
    { refetchInterval: 10000 }
  );

  const isLoading = userStatsLoading || productStatsLoading || metricsLoading;

  // Mock performance data for charts
  const performanceData = [
    { time: '00:00', requests: 120, latency: 45, errors: 2 },
    { time: '04:00', requests: 80, latency: 52, errors: 1 },
    { time: '08:00', requests: 300, latency: 38, errors: 0 },
    { time: '12:00', requests: 450, latency: 42, errors: 3 },
    { time: '16:00', requests: 380, latency: 48, errors: 1 },
    { time: '20:00', requests: 280, latency: 35, errors: 0 },
  ];

  const categoryData = productStats?.categoryStats?.slice(0, 5) || [];
  const countryData = userStats?.countryStats?.slice(0, 5) || [];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  if (isLoading) {
    return (
      <div className="loading">
        <Activity className="animate-spin" size={24} />
        Loading dashboard...
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">
          Performance Dashboard
          <span className="optimization-badge success">
            <TrendingUp size={14} />
            Optimized
          </span>
        </h1>
        <p className="page-subtitle">
          Real-time monitoring of system performance and optimization metrics
        </p>
      </div>

      {/* Key Metrics */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{userStats?.totalUsers || 0}</div>
          <div className="stat-label">
            <Users size={16} />
            Total Users
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{productStats?.totalProducts || 0}</div>
          <div className="stat-label">
            <Package size={16} />
            Total Products
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-value">
            {systemMetrics ? `${systemMetrics.system.memory.heapUsed.toFixed(1)}MB` : '0MB'}
          </div>
          <div className="stat-label">
            <Database size={16} />
            Memory Usage
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-value">
            {systemMetrics ? `${Math.floor(systemMetrics.system.uptime / 3600)}h` : '0h'}
          </div>
          <div className="stat-label">
            <Clock size={16} />
            Uptime
          </div>
        </div>
      </div>

      {/* Performance Charts */}
      <div className="grid grid-2">
        <div className="card">
          <h3>Request Performance</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="requests" stroke="#8884d8" strokeWidth={2} />
              <Line type="monotone" dataKey="latency" stroke="#82ca9d" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3>Product Categories</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="count"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* System Metrics */}
      <div className="grid grid-2">
        <div className="card">
          <h3>System Performance</h3>
          <div className="grid grid-2">
            <div>
              <h4>Memory Usage</h4>
              <div className="mb-2">
                <div className="d-flex justify-content-between">
                  <span>Heap Used:</span>
                  <span>{systemMetrics?.system.memory.heapUsed.toFixed(1)}MB</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span>Heap Total:</span>
                  <span>{systemMetrics?.system.memory.heapTotal.toFixed(1)}MB</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span>RSS:</span>
                  <span>{systemMetrics?.system.memory.rss.toFixed(1)}MB</span>
                </div>
              </div>
            </div>
            <div>
              <h4>Cache Performance</h4>
              <div className="mb-2">
                <div className="d-flex justify-content-between">
                  <span>Cache Hits:</span>
                  <span>{systemMetrics?.cache.hits || 0}</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span>Cache Misses:</span>
                  <span>{systemMetrics?.cache.misses || 0}</span>
                </div>
                <div className="d-flex justify-content-between">
                  <span>Hit Rate:</span>
                  <span>
                    {systemMetrics?.cache.hits && systemMetrics?.cache.misses
                      ? `${((systemMetrics.cache.hits / (systemMetrics.cache.hits + systemMetrics.cache.misses)) * 100).toFixed(1)}%`
                      : '0%'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="card">
          <h3>User Distribution by Country</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={countryData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="country" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Optimization Status */}
      <div className="card">
        <h3>Optimization Status</h3>
        <div className="grid grid-4">
          <div className="text-center">
            <div className="optimization-badge success">
              <Database size={16} />
              Database Indexing
            </div>
            <p className="mt-2">Active</p>
          </div>
          <div className="text-center">
            <div className="optimization-badge success">
              <Activity size={16} />
              Connection Pooling
            </div>
            <p className="mt-2">Active</p>
          </div>
          <div className="text-center">
            <div className="optimization-badge success">
              <TrendingUp size={16} />
              Caching
            </div>
            <p className="mt-2">Active</p>
          </div>
          <div className="text-center">
            <div className="optimization-badge success">
              <Users size={16} />
              Clustering
            </div>
            <p className="mt-2">Active</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
