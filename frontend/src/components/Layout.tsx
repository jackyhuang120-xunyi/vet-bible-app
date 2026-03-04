import React from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import './Layout.css';

const tabs = [
  { name: '顶部总览', path: '/topline' },
  { name: '销售表现', path: '/sales-performance' },
  { name: '销售执行', path: '/sales-execution' },
  { name: 'VET教育', path: '/vet-education' },
  { name: '市场表现', path: '/market-performance' },
];

const Layout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col">
      <header className="header">
        <div className="header-left">
          <div className="logo-section" onClick={() => navigate('/')} style={{cursor: 'pointer'}}>
            <div className="logo-title">VET BIBLE</div>
            <div className="logo-subtitle">迅易科技 (XUNYI TECHNOLOGY)</div>
          </div>
          <nav className="nav-tabs">
            {tabs.map((tab) => (
              <div
                key={tab.path}
                className={`nav-tab ${location.pathname === tab.path ? 'active' : ''}`}
                onClick={() => navigate(tab.path)}
              >
                {tab.name}
              </div>
            ))}
          </nav>
        </div>
        <div className="header-right">
          <span className="date-update">Date Update: 2025-10-30</span>
          <div className="icon-btn">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#666" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
          </div>
        </div>
      </header>
      <main className="flex-grow">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
