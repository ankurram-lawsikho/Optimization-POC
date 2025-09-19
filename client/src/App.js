import React from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { BarChart3, Users, Package, Activity, Home } from 'lucide-react';
import Dashboard from './components/Dashboard';
import UsersPage from './components/UsersPage';
import ProductsPage from './components/ProductsPage';
import PerformancePage from './components/PerformancePage';
import './App.css';

const App = () => {
  const location = useLocation();

  const navigation = [
    { path: '/', label: 'Dashboard', icon: Home },
    { path: '/users', label: 'Users', icon: Users },
    { path: '/products', label: 'Products', icon: Package },
    { path: '/performance', label: 'Performance', icon: Activity },
  ];

  return (
    <div className="app">
      <nav className="navbar">
        <div className="container">
          <div className="nav-brand">
            <BarChart3 size={24} />
            <span>Optimization POC</span>
          </div>
          <ul className="nav-links">
            {navigation.map(({ path, label, icon: Icon }) => (
              <li key={path}>
                <Link
                  to={path}
                  className={`nav-link ${location.pathname === path ? 'active' : ''}`}
                >
                  <Icon size={18} />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <main className="main-content">
        <div className="container">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/performance" element={<PerformancePage />} />
          </Routes>
        </div>
      </main>

      <footer className="footer">
        <div className="container">
          <p>&copy; 2024 Optimization POC - Performance Testing & Optimization Strategies</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
