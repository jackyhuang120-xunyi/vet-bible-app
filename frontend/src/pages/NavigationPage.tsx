import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './NavigationPage.css';

const NavigationPage: React.FC = () => {
  const navigate = useNavigate();
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatDate = (date: Date) => {
    return date.toISOString().split('T')[0];
  };

  const formatTime = (date: Date) => {
    const days = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    return `${days[date.getDay()]} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  };

  return (
    <div className="nav-page">
      <header className="nav-header">
        <div className="nav-logo-section">
          <img src="/assets/logo-full.png" alt="Logo" className="nav-logo-img" />
          <div className="nav-logo-text">
            <h1>迅易科技</h1>
            <p>XUNYI TECHNOLOGY</p>
          </div>
        </div>
        <div className="nav-time-section">
          <div className="nav-date">{formatDate(time)}</div>
          <div className="nav-time">{formatTime(time)}</div>
        </div>
      </header>

      <div className="global-nameplate">VET BIBLE</div>

      <main className="nav-main">
        <div className="nav-stage">
          {/* Central Hub */}
          <div className="nav-center-hub" onClick={() => navigate('/topline')}>
            <div className="nav-node-icon">
              <img src="/assets/核心总表.png" alt="核心总表" className="nav-node-img" />
            </div>
            <div className="nav-hub-label">顶部总览</div>
          </div>

          {/* Connectors */}
          <div className="nav-connector tl-line"></div>
          <div className="nav-connector tr-line"></div>
          <div className="nav-connector bl-line"></div>
          <div className="nav-connector br-line"></div>

          {/* Nodes */}
          <div className="nav-node tl" onClick={() => navigate('/sales-performance')}>
            <div className="nav-node-icon">
              <img src="/assets/销售表现.png" alt="销售表现" className="nav-node-img" />
            </div>
            <div className="nav-node-label">销售表现</div>
          </div>

          <div className="nav-node tr" onClick={() => navigate('/vet-education')}>
            <div className="nav-node-icon">
              <img src="/assets/教育课程.png" alt="教育课程" className="nav-node-img" />
            </div>
            <div className="nav-node-label">VET教育</div>
          </div>

          <div className="nav-node bl" onClick={() => navigate('/sales-execution')}>
            <div className="nav-node-icon">
              <img src="/assets/销售执行.png" alt="销售执行" className="nav-node-img" />
            </div>
            <div className="nav-node-label">销售执行</div>
          </div>

          <div className="nav-node br" onClick={() => navigate('/market-performance')}>
            <div className="nav-node-icon">
              <img src="/assets/市场表现.png" alt="市场表现" className="nav-node-img" />
            </div>
            <div className="nav-node-label">市场表现</div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default NavigationPage;
