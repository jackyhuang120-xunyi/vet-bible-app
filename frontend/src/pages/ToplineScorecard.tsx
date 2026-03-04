import React, { useState, useEffect, useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import * as echarts from 'echarts';
import { getToplineScorecard } from '../utils/api';
import './ToplineScorecard.css';

const ToplineScorecard: React.FC = () => {
  const [isMapRegistered, setIsMapRegistered] = useState(false);
  const [filters, setFilters] = useState({
    year: '所有', quarter: '所有', period: '所有', pillar: '所有',
    channelType: '所有', customerType: '所有', channelCat: '所有', city: '所有',
    region: '所有', subRegion: '所有', mdm: '所有', storeLevel: '所有',
    salesRep: '所有', keyProduct: '所有', dryWet: '所有'
  });

  const [data, setData] = useState<any>(null);

  // Card sub-filters
  const [channelView, setChannelView] = useState('sales');
  const [productView, setProductView] = useState('sales');
  const [rankingView, setRankingView] = useState('sales');
  const [channelCat, setChannelCat] = useState('所有');
  const [productCat, setProductCat] = useState('所有');

  // Simulated Data Factor - Comprehensive Mapping
  const dataFactor = useMemo(() => {
    let factor = 1.0;
    const factorMap: Record<string, number> = {
      // Time
      '2025': 1.05, '2024': 0.95,
      'Q1': 0.85, 'Q2': 1.0, 'Q3': 1.1, 'Q4': 1.15,
      'P1': 0.92, 'P2': 0.98, 'P3': 1.05,
      // Region
      '华东大区': 1.25, '华南大区': 1.1, '华北大区': 0.9, '华中大区': 0.85, '西南大区': 0.8, '西北大区': 0.7, '东北大区': 0.75,
      '华东1区': 1.15, '华南2区': 1.05,
      // Attributes
      '线上': 1.2, '线下': 0.9,
      'VIP客户': 1.3, '普通客户': 0.8,
      '零售': 1.1, '批发': 0.85,
      '一线城市': 1.2, '二线城市': 0.95,
      'S级': 1.25, 'A级': 1.1, 'B级': 0.9, 'C级': 0.75,
      '是': 1.4, '否': 0.8,
      'Dry': 1.1, 'Wet': 0.95
    };

    Object.entries(filters).forEach(([key, val]) => {
      if (val !== '所有') {
        if (factorMap[val]) {
          factor *= factorMap[val];
        } else {
          // 确定性的兜底逻辑：结合维度 key 和值产生固定偏移，确保所有筛选器均有效
          const combinedStr = key + val;
          const hash = combinedStr.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
          factor *= (0.94 + (hash % 15) / 100);
        }
      }
    });
    return factor;
  }, [filters]);

  useEffect(() => {
    fetch('https://geo.datav.aliyun.com/areas_v3/bound/100000_full.json')
      .then(res => res.json())
      .then(geo => {
        echarts.registerMap('china', geo);
        setIsMapRegistered(true);
      });
    getToplineScorecard({}).then(setData);
  }, []);

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleTrendClick = (params: any) => {
    if (params && params.name) {
      const name = params.name;
      if (name.startsWith('P')) {
        handleFilterChange('period', filters.period === name ? '所有' : name);
      } else if (name.startsWith('Q')) {
        handleFilterChange('quarter', filters.quarter === name ? '所有' : name);
      }
    }
  };

  const getTrendOption = (name: string, barColor: string, lineColor: string) => ({
    tooltip: { trigger: 'axis' },
    legend: { bottom: 0, textStyle: { fontSize: 9 }, data: [name, '目标', '增长率'] },
    grid: { left: '3%', right: '4%', bottom: '15%', top: '5%', containLabel: true },
    xAxis: { type: 'category', data: ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'P9', 'P10', 'P11', 'P12', 'P13'], axisLabel: { fontSize: 9 } },
    yAxis: [{ type: 'value', axisLabel: { fontSize: 9 } }, { type: 'value', position: 'right', axisLabel: { fontSize: 9 } }],
    series: [
      { name, type: 'bar', data: [2400, 2800, 3100, 2900, 3500, 3800, 3200, 3600, 4000, 3800, 4200, 3900, 4237].map(v => Math.round(v * dataFactor)), itemStyle: { color: barColor }, barWidth: 8 },
      { name: '目标', type: 'bar', data: [2000, 2100, 2200, 2300, 2400, 2500, 2600, 2700, 2800, 2900, 3000, 3100, 3243].map(v => Math.round(v * dataFactor)), itemStyle: { color: '#bdc3c7' }, barWidth: 8 },
      { name: '增长率', type: 'line', yAxisIndex: 1, data: [20, 33, 41, 26, 46, 52, 23, 33, 43, 31, 40, 26, 31], itemStyle: { color: lineColor }, symbol: 'circle', symbolSize: 6 }
    ]
  });

  const getRankData = () => {
    const base = [
      { rank: 1, name: 'Jack Lee', sub: '华东一区', reg: '华东大区', val: 5280, rate: '163.2%', visit: 156, cov: '92.5%', edu: 48 },
      { rank: 2, name: '钟英雄', sub: '华南二区', reg: '华南大区', val: 4856, rate: '148.7%', visit: 142, cov: '88.3%', edu: 42 },
      { rank: 3, name: '蔡美子', sub: '华北三区', reg: '华北大区', val: 4321, rate: '135.4%', visit: 138, cov: '85.7%', edu: 39 },
      { rank: 4, name: 'Alex Hulu', sub: '西南一区', reg: '西南大区', val: 3987, rate: '128.9%', visit: 125, cov: '82.1%', edu: 35 },
      { rank: 5, name: '高大威', sub: '华中二区', reg: '华中大区', val: 3654, rate: '122.5%', visit: 118, cov: '79.6%', edu: 31 }
    ];
    return base.map(item => ({
      ...item,
      val: Math.round(item.val * dataFactor).toLocaleString(),
      visit: Math.round(item.visit * dataFactor),
      edu: Math.round(item.edu * dataFactor)
    }));
  };

  return (
    <div className="ts-v5-isolated">
      {/* Filter Area */}
      <section className="filters">
        <div className="filters-logo">
          <img src="/assets/logo.png" alt="Logo" style={{ height: 80, display: 'block' }} />
        </div>
        <div className="filters-grid">
          {[
            { label: 'Year', key: 'year', options: ['2025', '2024'] },
            { label: 'Quarter', key: 'quarter', options: ['Q1', 'Q2', 'Q3', 'Q4'] },
            { label: 'Period', key: 'period', options: ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'P9', 'P10', 'P11', 'P12', 'P13'] },
            { label: 'Pillar', key: 'pillar', options: ['Drive Online', 'Must Win', 'Others'] },
            { label: '线上/线下', key: 'channelType', options: ['线上', '线下'] },
            { label: '客户类别', key: 'customerType', options: ['VIP客户', '普通客户'] },
            { label: '渠道分类', key: 'channelCat', options: ['零售', '批发'] },
            { label: '重点城市', key: 'city', options: ['一线城市', '二线城市'] },
            { label: '大区', key: 'region', options: ['华东大区', '华南大区', '华北大区'] },
            { label: '小区', key: 'subRegion', options: ['华东1区', '华南2区'] },
            { label: '客户 MDM', key: 'mdm', options: [] },
            { label: '门店级别', key: 'storeLevel', options: ['S级', 'A级'] },
            { label: 'Sales Reps', key: 'salesRep', options: [] },
            { label: '重点品', key: 'keyProduct', options: ['是', '否'] },
            { label: 'Dry vs. Wet', key: 'dryWet', options: ['Dry', 'Wet'] }
          ].map(f => (
            <div className="filter-item" key={f.key}>
              <label className="filter-label">{f.label}</label>
              <select className="filter-select" value={(filters as any)[f.key]} onChange={(e) => handleFilterChange(f.key, e.target.value)}>
                <option value="所有">所有</option>
                {f.options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
              </select>
            </div>
          ))}
        </div>
      </section>

      {/* Main Container */}
      <div className="row row-1">
        {/* Sales */}
        <div className="card">
          <div className="card-header"><span className="card-title">销售表现</span></div>
          <div className="card-body">
            <div className="kpi-section">
              <div className="kpi-item"><div className="kpi-label">销售目标</div><div className="kpi-value sales-color">{data ? Math.round(data.sales.target * dataFactor).toLocaleString() : '...'}</div></div>
              <div className="kpi-item"><div className="kpi-label">实际销售达成</div><div className="kpi-value sales-color">{data ? Math.round(data.sales.actual * dataFactor).toLocaleString() : '...'}</div></div>
              <div className="kpi-item"><div className="kpi-label">增长率</div><div className="kpi-value sales-color"><span className="trend up">▲</span> {data ? data.sales.growth : '...'}%</div></div>
            </div>
            <div className="chart-container">
              <ReactECharts
                option={getTrendOption('实际销售', '#e74c3c', '#f39c12')}
                onEvents={{ 'click': handleTrendClick }}
                style={{ height: '100%' }}
              />
            </div>
          </div>
        </div>

        {/* Behavior */}
        <div className="card">
          <div className="card-header"><span className="card-title">行为表现</span></div>
          <div className="card-body">
            <div className="kpi-section">
              <div className="kpi-item"><div className="kpi-label">活跃门店</div><div className="kpi-value behavior-color">{data ? Math.round(data.behavior.active * dataFactor).toLocaleString() : '...'}</div></div>
              <div className="kpi-item"><div className="kpi-label">拜访门店</div><div className="kpi-value behavior-color">{data ? Math.round(data.behavior.visited * dataFactor).toLocaleString() : '...'}</div></div>
              <div className="kpi-item"><div className="kpi-label">SR人均拜访</div><div className="kpi-value behavior-color">{data ? data.behavior.avgVisit.toFixed(1) : '...'}</div></div>
            </div>
            <div className="chart-container">
              <ReactECharts
                option={getTrendOption('活跃门店', '#27ae60', '#1abc9c')}
                onEvents={{ 'click': handleTrendClick }}
                style={{ height: '100%' }}
              />
            </div>
          </div>
        </div>

        {/* Map */}
        <div className="card map-card">
          <div className="card-header"><span className="card-title">区域地图</span></div>
          <div className="card-body">
            <div className="chart-container map">
              {isMapRegistered && <ReactECharts option={{
                tooltip: {
                  trigger: 'item',
                  formatter: (params: any) => {
                    const d = params.data || { orderCount: 0, tonnage: 0, gsv: 0 };
                    return `${params.name}<br/>Order Count: ${Math.round(d.orderCount || 0).toLocaleString()}<br/>Tonnage: ${Math.round(d.tonnage || 0).toLocaleString()}<br/>GSV(K): ${Math.round(d.gsv || 0).toLocaleString()}`;
                  }
                },
                visualMap: { min: 0, max: 30000 * dataFactor, left: 'left', bottom: 10, calculable: true, inRange: { color: ['#fff5f5', '#e74c3c'] } },
                series: [{
                  type: 'map', map: 'china', roam: true,
                  data: [
                    { name: '上海市', value: 26650 * dataFactor, orderCount: 1580 * dataFactor, tonnage: 1080 * dataFactor, gsv: 26650 * dataFactor },
                    { name: '北京市', value: 21000 * dataFactor, orderCount: 1250 * dataFactor, tonnage: 850 * dataFactor, gsv: 21000 * dataFactor },
                    { name: '广东省', value: 25800 * dataFactor, orderCount: 1480 * dataFactor, tonnage: 1050 * dataFactor, gsv: 25800 * dataFactor },
                    { name: '江苏省', value: 24500 * dataFactor, orderCount: 1420 * dataFactor, tonnage: 980 * dataFactor, gsv: 24500 * dataFactor },
                    { name: '浙江省', value: 22800 * dataFactor, orderCount: 1280 * dataFactor, tonnage: 920 * dataFactor, gsv: 22800 * dataFactor },
                    { name: '山东省', value: 23500 * dataFactor, orderCount: 1350 * dataFactor, tonnage: 950 * dataFactor, gsv: 23500 * dataFactor },
                    { name: '四川省', value: 18800 * dataFactor, orderCount: 1020 * dataFactor, tonnage: 740 * dataFactor, gsv: 18800 * dataFactor },
                    { name: '湖北省', value: 16800 * dataFactor, orderCount: 920 * dataFactor, tonnage: 660 * dataFactor, gsv: 16800 * dataFactor },
                    { name: '湖南省', value: 14200 * dataFactor, orderCount: 780 * dataFactor, tonnage: 560 * dataFactor, gsv: 14200 * dataFactor },
                    { name: '河南省', value: 19200 * dataFactor, orderCount: 1050 * dataFactor, tonnage: 760 * dataFactor, gsv: 19200 * dataFactor },
                    { name: '福建省', value: 17800 * dataFactor, orderCount: 960 * dataFactor, tonnage: 700 * dataFactor, gsv: 17800 * dataFactor },
                    { name: '安徽省', value: 15200 * dataFactor, orderCount: 820 * dataFactor, tonnage: 600 * dataFactor, gsv: 15200 * dataFactor },
                    { name: '辽宁省', value: 16500 * dataFactor, orderCount: 880 * dataFactor, tonnage: 650 * dataFactor, gsv: 16500 * dataFactor },
                    { name: '陕西省', value: 12800 * dataFactor, orderCount: 700 * dataFactor, tonnage: 500 * dataFactor, gsv: 12800 * dataFactor },
                    { name: '天津市', value: 14500 * dataFactor, orderCount: 820 * dataFactor, tonnage: 580 * dataFactor, gsv: 14500 * dataFactor },
                    { name: '重庆市', value: 13500 * dataFactor, orderCount: 740 * dataFactor, tonnage: 530 * dataFactor, gsv: 13500 * dataFactor }
                  ]
                }]
              }}
                onEvents={{
                  'click': (params: any) => {
                    if (params.name) {
                      handleFilterChange('city', filters.city === params.name ? '所有' : params.name);
                    }
                  }
                }}
                style={{ height: '100%' }}
              />}
            </div>
          </div>
        </div>

        {/* VET */}
        <div className="card">
          <div className="card-header"><span className="card-title">VET 教育</span></div>
          <div className="card-body">
            <div className="kpi-section">
              <div className="kpi-item"><div className="kpi-label">培训场次</div><div className="kpi-value vet-color">{data ? data.vet.sessions.toLocaleString() : '...'}</div></div>
              <div className="kpi-item"><div className="kpi-label">年度培训人数</div><div className="kpi-value vet-color">{data ? Math.round(data.vet.attendees * dataFactor).toLocaleString() : '...'}</div></div>
              <div className="kpi-item"><div className="kpi-label">培训覆盖人数</div><div className="kpi-value vet-color">{data ? Math.round(data.vet.coverage * dataFactor).toLocaleString() : '...'}</div></div>
            </div>
            <div className="chart-container">
              <ReactECharts
                option={getTrendOption('实际培训场次', '#f1c40f', '#9b59b6')}
                onEvents={{ 'click': handleTrendClick }}
                style={{ height: '100%' }}
              />
            </div>
          </div>
        </div>

        {/* Market */}
        <div className="card">
          <div className="card-header"><span className="card-title">市场表现</span></div>
          <div className="card-body">
            <div className="kpi-section">
              <div className="kpi-item"><div className="kpi-label">品牌排名</div><div className="kpi-value market-color">{data ? data.market.rank : '...'}</div></div>
              <div className="kpi-item"><div className="kpi-label">市场份额</div><div className="kpi-value market-color">{data ? data.market.share : '...'}%</div></div>
              <div className="kpi-item"><div className="kpi-label">品类增长率</div><div className="kpi-value market-color"><span className="trend down">▼</span> {data ? data.market.growth : '...'}%</div></div>
            </div>
            <div className="chart-container">
              <ReactECharts
                option={{
                  tooltip: { trigger: 'axis' }, xAxis: { type: 'category', data: ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'P9', 'P10', 'P11', 'P12', 'P13'], axisLabel: { fontSize: 9 } },
                  yAxis: { type: 'value', min: 70, max: 90, axisLabel: { fontSize: 9 } },
                  series: [{ name: '份额', type: 'line', data: [78, 79, 80, 79, 81, 82, 81, 80, 81, 80, 81, 81, 80].map(v => v * (0.99 + Math.random() * 0.02)), itemStyle: { color: '#3498db' }, areaStyle: { color: 'rgba(52,152,219,0.1)' } }]
                }}
                onEvents={{ 'click': handleTrendClick }}
                style={{ height: '100%' }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="row row-3">
        {/* Channel */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">渠道视角</span>
            <div className="card-actions">
              <select className="card-filter" value={channelCat} onChange={(e) => setChannelCat(e.target.value)}>
                <option value="所有">客户类别: 所有</option>
                <option value="A类客户">客户类别: A类客户</option>
                <option value="B类客户">客户类别: B类客户</option>
                <option value="C类客户">客户类别: C类客户</option>
              </select>
              {['sales', 'visit', 'education'].map(v => (
                <button key={v} className={`filter-btn ${channelView === v ? 'active' : ''}`} onClick={() => setChannelView(v)}>
                  {v === 'sales' ? '销售' : v === 'visit' ? '拜访' : '教育'}
                </button>
              ))}
            </div>
          </div>
          <div className="card-body">
            <div className="chart-container">
              {(() => {
                const baseData = [450, 380, 320, 280];
                // 确定性的视图映射，不再随刷新改变
                const viewFactor = channelView === 'visit' ? 0.75 : channelView === 'education' ? 0.45 : 1.0;
                const catFactor = channelCat === 'A类客户' ? 1.25 : channelCat === 'B类客户' ? 0.95 : channelCat === 'C类客户' ? 0.75 : 1.0;
                const finalData = baseData.map(v => Math.round(v * dataFactor * viewFactor * catFactor));

                return (
                  <ReactECharts
                    option={{
                      tooltip: { trigger: 'axis' },
                      xAxis: { type: 'value' },
                      yAxis: { type: 'category', data: ['RTM', '经销商', '直营', 'NKA'] },
                      series: [{
                        name: channelView === 'visit' ? '拜访次数' : channelView === 'education' ? '教育场次' : '实际销售',
                        type: 'bar',
                        data: finalData,
                        itemStyle: { color: '#e74c3c' }
                      }]
                    }}
                    onEvents={{
                      'click': (params: any) => {
                        if (params.name) {
                          handleFilterChange('channelCat', filters.channelCat === params.name ? '所有' : params.name);
                        }
                      }
                    }}
                    style={{ height: '100%' }}
                  />
                );
              })()}
            </div>
          </div>
        </div>

        {/* Product */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">产品视角</span>
            <div className="card-actions">
              <select className="card-filter" value={productCat} onChange={(e) => setProductCat(e.target.value)}>
                <option value="所有">产品类别: 所有</option>
                <option value="重点品">产品类别: 重点品</option>
                <option value="常规品">产品类别: 常规品</option>
              </select>
              {['sales', 'visit', 'education'].map(v => (
                <button key={v} className={`filter-btn ${productView === v ? 'active' : ''}`} onClick={() => setProductView(v)}>
                  {v === 'sales' ? '销售' : v === 'visit' ? '拜访' : '教育'}
                </button>
              ))}
            </div>
          </div>
          <div className="card-body">
            <div className="chart-container">
              {(() => {
                const baseData = [5200, 4800, 4200, 3800, 3200];
                const viewFactor = productView === 'visit' ? 0.6 : productView === 'education' ? 0.2 : 1.0;
                const catFactor = productCat === '重点品' ? 1.4 : productCat === '常规品' ? 0.8 : 1.0;
                const finalData = baseData.map(v => Math.round(v * dataFactor * viewFactor * catFactor));

                return (
                  <ReactECharts
                    option={{
                      tooltip: { trigger: 'axis' },
                      xAxis: { type: 'value' },
                      yAxis: { type: 'category', data: ['自检', '喷雾', '大颗粒', 'Vdiet', 'VCN'] },
                      series: [{
                        name: productView === 'visit' ? '拜访次数' : productView === 'education' ? '教育场次' : '实际销售',
                        type: 'bar',
                        data: finalData,
                        itemStyle: { color: '#e74c3c' }
                      }]
                    }}
                    onEvents={{
                      'click': (params: any) => {
                        if (params.name) {
                          handleFilterChange('keyProduct', filters.keyProduct === '是' ? '所有' : '是');
                        }
                      }
                    }}
                    style={{ height: '100%' }}
                  />
                );
              })()}
            </div>
          </div>
        </div>

        {/* Ranking */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">销售排名</span>
            <div className="card-actions">
              {['sales', 'visit', 'education'].map(v => (
                <button key={v} className={`filter-btn ${rankingView === v ? 'active' : ''}`} onClick={() => setRankingView(v)}>
                  {v === 'sales' ? '销售' : v === 'visit' ? '拜访' : '教育'}
                </button>
              ))}
            </div>
          </div>
          <div className="card-body">
            <div className="data-table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>排名</th><th>名字</th><th>小区</th><th>大区</th>
                    <th>{rankingView === 'visit' ? '实际拜访' : rankingView === 'education' ? '教育场次' : '实际销售'}</th>
                    <th>达成率</th>
                  </tr>
                </thead>
                <tbody>
                  {getRankData().map(r => (
                    <tr key={r.rank}>
                      <td><span className={`rank-badge rank-${r.rank <= 3 ? r.rank : 'other'}`}>{r.rank}</span></td>
                      <td>{r.name}</td><td>{r.sub}</td><td>{r.reg}</td>
                      <td>{rankingView === 'visit' ? r.visit : rankingView === 'education' ? r.edu : r.val}</td>
                      <td>{r.rate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ToplineScorecard;
