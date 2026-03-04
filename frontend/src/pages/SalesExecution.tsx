import React, { useState, useEffect, useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import * as echarts from 'echarts';
import { getSalesExecution } from '../utils/api';
import './SalesExecution.css';

const SalesExecution: React.FC = () => {
  const [isMapRegistered, setIsMapRegistered] = useState(false);
  const [data, setData] = useState<any>(null);

  // Global Filters
  const [filters, setFilters] = useState({
    year: '2025', quarter: '所有', period: '所有', pillar: '所有',
    channelType: '所有', customerType: '所有', channelCat: '所有', city: '所有',
    region: '所有', subRegion: '所有', mdm: '所有', storeLevel: '所有',
    salesRep: '所有', keyProduct: '所有', dryWet: '所有'
  });

  // Card Toggles
  const [mapType, setMapType] = useState('active'); // active, cover
  const [channelDim, setChannelDim] = useState('cover'); // cover, ach, active
  const [channelSubFilter, setChannelSubFilter] = useState('所有');
  const [tableDim, setTableDim] = useState('level'); // level, customer

  // Simulated Data Factor based on filters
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

    Object.values(filters).forEach(val => {
      if (val !== '所有') {
        if (factorMap[val]) {
          factor *= factorMap[val];
        } else {
          const hash = val.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
          factor *= (0.95 + (hash % 10) / 100);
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
    getSalesExecution({}).then(setData);
  }, []);

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  // Helper for Chart Options
  const getGaugeOption = (value: number, color: string) => ({
    series: [{
      type: 'gauge', radius: '100%', center: ['50%', '50%'], startAngle: 90, endAngle: -270,
      progress: { show: true, width: 12, itemStyle: { color } },
      axisLine: { lineStyle: { width: 12, color: [[1, '#f0f0f0']] } },
      pointer: { show: false }, axisTick: { show: false }, splitLine: { show: false }, axisLabel: { show: false },
      detail: { formatter: '{value}%', fontSize: 18, fontWeight: 'bold', color: '#333', offsetCenter: [0, 0] },
      data: [{ value: (value * dataFactor).toFixed(1) }]
    }]
  });

  const getTrendOption = (title: string, barColor: string, lineColor: string) => ({
    tooltip: { trigger: 'axis' },
    legend: { show: true, top: 0, textStyle: { fontSize: 9 } },
    grid: { top: 35, bottom: 25, left: 40, right: 40 },
    xAxis: { type: 'category', data: ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'P9', 'P10', 'P11', 'P12', 'P13'], axisLabel: { fontSize: 9 } },
    yAxis: [{ type: 'value', axisLabel: { fontSize: 9 } }, { type: 'value', position: 'right', axisLabel: { fontSize: 9 } }],
    series: [
      { name: '总服务店数', type: 'bar', data: [500, 520, 540, 530, 560, 580, 570, 600, 620, 610, 630, 640, 650].map(v => Math.round(v * dataFactor)), itemStyle: { color: '#bdc3c7' }, barWidth: 8 },
      { name: '实际拜访', type: 'bar', data: [350, 360, 380, 370, 400, 420, 410, 430, 450, 440, 460, 470, 480].map(v => Math.round(v * dataFactor)), itemStyle: { color: barColor }, barWidth: 8 },
      { name: '覆盖率', type: 'line', yAxisIndex: 1, data: [70, 71, 72, 71, 73, 74, 72, 74, 75, 74, 76, 77, 78], itemStyle: { color: lineColor } }
    ]
  });

  const handleTrendClick = (params: any) => {
    if (params.name && params.name.startsWith('P')) {
      const newPeriod = filters.period === params.name ? '所有' : params.name;
      handleFilterChange('period', newPeriod);
    }
  };

  const getMapData = () => {
    const provinces = [
      { name: '北京市', val: 2100 }, { name: '上海市', val: 2600 }, { name: '广东省', val: 4500 },
      { name: '江苏省', val: 3800 }, { name: '浙江省', val: 3200 }, { name: '山东省', val: 3000 },
      { name: '四川省', val: 2500 }, { name: '湖北省', val: 2200 }
    ];
    return provinces.map(p => {
      const totalStores = Math.round(p.val * 1.5 * dataFactor);
      const activeStores = Math.round(p.val * dataFactor);
      const activeRate = ((activeStores / totalStores) * 100).toFixed(1);
      return {
        ...p,
        value: mapType === 'active' ? activeStores : totalStores,
        totalStores,
        activeStores,
        activeRate
      };
    });
  };

  return (
    <div className="se-v5-isolated">
      {/* Filters Section */}
      <section className="filters">
        <div className="filters-logo">
          <img src="/assets/logo.png" alt="Logo" style={{ height: 80 }} />
        </div>
        <div className="filters-grid-wrapper">
          <div className="filters-grid">
            {[
              { label: 'Year', key: 'year', opts: ['2025', '2024'] },
              { label: 'Quarter', key: 'quarter', opts: ['Q1', 'Q2', 'Q3', 'Q4'] },
              { label: 'Period', key: 'period', opts: ['P1', 'P2', 'P3'] },
              { label: 'Pillar', key: 'pillar', opts: [] },
              { label: '线上/线下', key: 'channelType', opts: ['线上', '线下'] },
              { label: '客户类别', key: 'customerType', opts: ['VIP客户', '普通客户'] },
              { label: '渠道分类', key: 'channelCat', opts: ['零售', '批发'] },
              { label: '重点城市', key: 'city', opts: ['一线城市', '二线城市'] }
            ].map(f => (
              <div className="filter-item" key={f.key}>
                <label className="filter-label">{f.label}</label>
                <select className="filter-select" value={(filters as any)[f.key]} onChange={(e) => handleFilterChange(f.key, e.target.value)}>
                  <option value="所有">所有</option>
                  {f.opts.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
            ))}
          </div>
          <div className="filters-grid">
            {[
              { label: '大区', key: 'region', opts: ['华东大区', '华南大区', '华北大区', '华中大区', '西南大区', '西北大区', '东北大区'] },
              { label: '小区', key: 'subRegion', opts: ['华东1区', '华南2区'] },
              { label: '客户 MDM', key: 'mdm', opts: [] },
              { label: '门店级别', key: 'storeLevel', opts: ['S级', 'A级', 'B级', 'C级'] },
              { label: 'Sales Reps', key: 'salesRep', opts: [] },
              { label: '重点品', key: 'keyProduct', opts: ['是', '否'] },
              { label: 'Dry vs. Wet', key: 'dryWet', opts: ['Dry', 'Wet'] }
            ].map(f => (
              <div className="filter-item" key={f.key}>
                <label className="filter-label">{f.label}</label>
                <select className="filter-select" value={(filters as any)[f.key]} onChange={(e) => handleFilterChange(f.key, e.target.value)}>
                  <option value="所有">所有</option>
                  {f.opts.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Row: KPIs + Map */}
      <section className="row row-grid-main">
        {/* Coverage Card */}
        <div className="card">
          <div className="card-header"><span className="card-title">拜访门店覆盖</span></div>
          <div className="card-body">
            <div className="kpi-row">
              <div className="kpi-side">
                <div className="kpi-block"><div className="kpi-label">总服务门店数</div><div className="kpi-value red-theme">{data ? data.coverage.total_service.toLocaleString() : (81254 * dataFactor).toLocaleString()}</div></div>
                <div className="kpi-block"><div className="kpi-label">总拜访门店数</div><div className="kpi-value red-theme">{data ? data.coverage.total_visit.toLocaleString() : (36562 * dataFactor).toLocaleString()}</div></div>
              </div>
              <div className="gauge-container"><ReactECharts option={getGaugeOption(data ? data.coverage.rate : 64.2, '#e74c3c')} style={{ height: '100%' }} /></div>
              <div className="kpi-side">
                <div className="kpi-block">
                  <div className="kpi-label">总活跃店数</div><div className="kpi-value red-theme">{data ? data.coverage.active_stores.toLocaleString() : (14254 * dataFactor).toLocaleString()}</div>
                  <div className="trend-up">▲22.3% vs LP</div>
                </div>
                <div className="kpi-block">
                  <div className="kpi-label">门店活跃率</div><div className="kpi-value red-theme">{data ? (data.coverage.active_rate).toFixed(1) : (75.6 * dataFactor).toFixed(1)}%</div>
                  <div className="trend-up">▲66.7% vs LP</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Trend 1 */}
        <div className="card">
          <div className="card-header"><span className="card-title">覆盖趋势</span></div>
          <div className="card-body"><div className="trend-mini-chart"><ReactECharts option={getTrendOption('覆盖趋势', '#e74c3c', '#ff4d4f')} onEvents={{ 'click': handleTrendClick }} style={{ height: '100%' }} /></div></div>
        </div>

        {/* Map Card */}
        <div className="card map-card">
          <div className="card-header">
            <span className="card-title">区域地图</span>
            <div className="card-actions">
              <button className={`filter-btn ${mapType === 'active' ? 'active' : ''}`} onClick={() => setMapType('active')}>门店活跃</button>
              <button className={`filter-btn ${mapType === 'cover' ? 'active' : ''}`} onClick={() => setMapType('cover')}>门店覆盖</button>
            </div>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            <div className="map-container">
              {isMapRegistered && <ReactECharts option={{
                tooltip: {
                  trigger: 'item',
                  formatter: (params: any) => {
                    const d = params.data;
                    if (!d) return params.name;
                    return `<b>${params.name}</b><br/>
                            总服务店数: ${d.totalStores?.toLocaleString() || 0}<br/>
                            活跃门店数: ${d.activeStores?.toLocaleString() || 0}<br/>
                            活跃率: ${d.activeRate || 0}%`;
                  }
                },
                visualMap: {
                  min: 0, max: Math.round(5000 * dataFactor), left: 'left', bottom: 10, calculable: true,
                  inRange: { color: mapType === 'active' ? ['#fff5f5', '#e74c3c'] : ['#ebf8ff', '#3182ce'] }
                },
                series: [{ name: '地图', type: 'map', map: 'china', data: getMapData(), roam: true }]
              }}
                onEvents={{
                  'click': (params: any) => {
                    if (params.name) {
                      const newCity = filters.city === params.name ? '所有' : params.name;
                      handleFilterChange('city', newCity);
                    }
                  }
                }}
                style={{ height: '100%' }} />}
            </div>
          </div>
        </div>

        {/* Achievement Card */}
        <div className="card">
          <div className="card-header"><span className="card-title">拜访次数达成</span></div>
          <div className="card-body">
            <div className="kpi-row">
              <div className="kpi-side">
                <div className="kpi-block"><div className="kpi-label">目标拜访次数</div><div className="kpi-value orange-theme">{data ? data.visit.target.toLocaleString() : (65321 * dataFactor).toLocaleString()}</div></div>
                <div className="kpi-block"><div className="kpi-label">实际拜访次数</div><div className="kpi-value orange-theme">{data ? data.visit.actual.toLocaleString() : (26457 * dataFactor).toLocaleString()}</div></div>
              </div>
              <div className="gauge-container"><ReactECharts option={getGaugeOption(data ? data.visit.rate : 87.8, '#f39c12')} style={{ height: '100%' }} /></div>
              <div className="kpi-side">
                <div className="kpi-block">
                  <div className="kpi-label">SR人数</div><div className="kpi-value orange-theme">{data ? data.visit.sr_count.toLocaleString() : (22549 * dataFactor).toLocaleString()}</div>
                  <div className="trend-up">▲32.5% vs LP</div>
                </div>
                <div className="kpi-block">
                  <div className="kpi-label">SR人均拜访</div><div className="kpi-value orange-theme">{data ? Math.round(data.visit.avg_visit).toLocaleString() : (1938 * dataFactor).toLocaleString()}</div>
                  <div className="trend-down">▼10.45% vs LP</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Trend 2 */}
        <div className="card">
          <div className="card-header"><span className="card-title">达成趋势</span></div>
          <div className="card-body"><div className="trend-mini-chart"><ReactECharts option={getTrendOption('达成趋势', '#f39c12', '#fadb14')} onEvents={{ 'click': handleTrendClick }} style={{ height: '100%' }} /></div></div>
        </div>
      </section>

      {/* Row: Display Gauges */}
      <section className="row">
        <div className="card">
          <div className="card-header"><span className="card-title">门店陈列</span></div>
          <div className="card-body">
            <div className="display-gauges-grid">
              {['桌垫', '能量展板', '货架标卡', '手边图', '产品书', '促销物料'].map((label, i) => (
                <div className="display-gauge-item" key={label}>
                  <div className="display-gauge-label">{label}</div>
                  <div className="display-gauge-chart">
                    <ReactECharts option={{
                      series: [{
                        type: 'gauge', startAngle: 180, endAngle: 0, radius: '100%', center: ['50%', '85%'],
                        progress: { show: true, width: 8, itemStyle: { color: '#27ae60' } },
                        axisLine: { lineStyle: { width: 8, color: [[1, '#f0f0f0']] } },
                        pointer: { show: false }, axisTick: { show: false }, splitLine: { show: false }, axisLabel: { show: false },
                        detail: { formatter: '{value}%', fontSize: 13, fontWeight: 'bold', color: '#333', offsetCenter: [0, '-10%'] },
                        data: [{ value: ((data ? data.display[i] : [52.6, 61.9, 85.3, 66.5, 71.4, 85.7][i]) * dataFactor).toFixed(1) }]
                      }]
                    }} style={{ height: '100%' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Row: Channel + Visit Category */}
      <section className="row">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <div className="card">
            <div className="card-header">
              <span className="card-title">渠道视角</span>
              <div className="card-actions">
                <select className="card-filter" value={channelSubFilter} onChange={(e) => setChannelSubFilter(e.target.value)}>
                  <option value="所有">客户类别: 所有</option>
                  <option value="VIP客户">VIP客户</option>
                  <option value="普通客户">普通客户</option>
                </select>
                <div className="card-actions">
                  {['cover', 'ach', 'active'].map(v => (
                    <button key={v} className={`filter-btn ${channelDim === v ? 'active' : ''}`} onClick={() => setChannelDim(v)}>
                      {v === 'cover' ? '拜访覆盖' : v === 'ach' ? '拜访达成' : '店铺活跃'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="card-body">
              <div style={{ height: 220 }}>
                {(() => {
                  const subFactor = channelSubFilter === 'VIP客户' ? 1.2 : channelSubFilter === '普通客户' ? 0.8 : 1.0;
                  const dimFactor = channelDim === 'ach' ? 0.9 : channelDim === 'active' ? 0.7 : 1.0;
                  const baseData = [
                    { name: 'RTM', val: 62 },
                    { name: '经销商', val: 66 },
                    { name: '直营', val: 36 },
                    { name: 'NKA新零售', val: 64 }
                  ];

                  return (
                    <ReactECharts option={{
                      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
                      legend: { data: ['达成', 'To-go'], top: 0, textStyle: { fontSize: 9 } },
                      grid: { left: '3%', right: '12%', bottom: '3%', top: '15%', containLabel: true },
                      xAxis: { type: 'value', max: 100, axisLabel: { formatter: '{value}%', fontSize: 9 } },
                      yAxis: { type: 'category', data: baseData.map(d => d.name), axisLabel: { fontSize: 10 } },
                      series: [
                        {
                          name: '达成', type: 'bar', stack: 'total',
                          data: baseData.map(d => (Math.min(100, d.val * dataFactor * subFactor * dimFactor)).toFixed(1)),
                          itemStyle: { color: '#e74c3c' }, barWidth: 15
                        },
                        {
                          name: 'To-go', type: 'bar', stack: 'total',
                          data: baseData.map(d => (Math.max(0, 100 - (d.val * dataFactor * subFactor * dimFactor))).toFixed(1)),
                          itemStyle: { color: '#bdc3c7' }, barWidth: 15
                        }
                      ]
                    }}
                      onEvents={{
                        'click': (params: any) => {
                          if (params.name) {
                            // 将点击的渠道名称同步到全局筛选
                            const newType = filters.channelType === params.name ? '所有' : params.name;
                            handleFilterChange('channelType', newType);
                          }
                        }
                      }}
                      style={{ height: '100%' }} />
                  );
                })()}
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header"><span className="card-title">拜访分类</span></div>
            <div className="card-body">
              <div style={{ height: 220 }}>
                <ReactECharts option={{
                  tooltip: { trigger: 'axis' },
                  grid: { left: '3%', right: '10%', bottom: '3%', top: '15%', containLabel: true },
                  xAxis: { type: 'category', data: ['SR拜访', 'DSR拜访', '协访'], axisLabel: { fontSize: 10 } },
                  yAxis: { type: 'value', axisLabel: { fontSize: 9 } },
                  series: [{
                    name: '数量', type: 'bar', data: [23567, 41789, 55788].map(v => Math.round(v * dataFactor)),
                    itemStyle: { color: '#e74c3c' }, barWidth: 40,
                    label: { show: true, position: 'top', formatter: (p: any) => p.value.toLocaleString() }
                  }]
                }}
                  onEvents={{
                    'click': (params: any) => {
                      if (params.name) {
                        // 拜访分类点击联动 (此处模拟联动到 Reps 或 类别，为了演示效果联动到 salesRep)
                        const newRep = filters.salesRep === params.name ? '所有' : params.name;
                        handleFilterChange('salesRep', newRep);
                      }
                    }
                  }}
                  style={{ height: '100%' }} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Row: Detailed Table */}
      <section className="row">
        <div className="card">
          <div className="card-header">
            <span className="card-title">拜访详细表</span>
            <div className="card-actions">
              <button className={`filter-btn ${tableDim === 'customer' ? 'active' : ''}`} onClick={() => setTableDim('customer')}>客户类别</button>
              <button className={`filter-btn ${tableDim === 'level' ? 'active' : ''}`} onClick={() => setTableDim('level')}>门店级别</button>
            </div>
          </div>
          <div className="card-body">
            <div className="data-table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th rowSpan={2}>名称</th>
                    <th colSpan={5}>当P表现</th><th colSpan={2}>当Q表现</th><th colSpan={5}>拜访</th>
                  </tr>
                  <tr>
                    <th>服务店数</th><th>拜访店数</th><th>覆盖率</th><th>活跃店数</th><th>活跃率</th>
                    <th>Q活跃</th><th>Q覆盖</th><th>目标次数</th><th>实际次数</th><th>达成%</th><th>SR人数</th><th>人均</th>
                  </tr>
                </thead>
                <tbody>
                  {(tableDim === 'level'
                    ? ['S级门店', 'A级门店', 'B级门店', 'C级门店']
                    : ['VIP客户', '核心客户', '普通客户', '零售商']
                  ).map((name, idx) => {
                    // 使用确定性的维度因子，取代 Math.random()
                    const dimBaseFactor = tableDim === 'level' ? 1.1 : 0.9;
                    const rowFactor = (1 - (idx * 0.15)) * dimBaseFactor;

                    return (
                      <tr key={name}>
                        <td>{name}</td>
                        <td>{Math.round(3125 * dataFactor * rowFactor).toLocaleString()}</td>
                        <td>{Math.round(2050 * dataFactor * rowFactor).toLocaleString()}</td>
                        <td>{(65.6 * rowFactor).toFixed(1)}%</td>
                        <td>{Math.round(1125 * dataFactor * rowFactor).toLocaleString()}</td>
                        <td>{(36 * rowFactor).toFixed(1)}%</td>
                        <td>{Math.round(2450 * dataFactor * rowFactor).toLocaleString()}</td>
                        <td>78%</td>
                        <td>{Math.round(3750 * dataFactor * rowFactor).toLocaleString()}</td>
                        <td>{Math.round(3125 * dataFactor * rowFactor).toLocaleString()}</td>
                        <td>{(83.3 * rowFactor).toFixed(1)}%</td>
                        <td>{Math.round(39 * dataFactor * rowFactor)}</td>
                        <td>80</td>
                      </tr>
                    );
                  })}
                  <tr className="total-row">
                    <td>总计</td>
                    <td>{Math.round(81254 * dataFactor).toLocaleString()}</td>
                    <td>{Math.round(36562 * dataFactor).toLocaleString()}</td>
                    <td>64.2%</td>
                    <td>{Math.round(14254 * dataFactor).toLocaleString()}</td>
                    <td>75.6%</td>
                    <td>{Math.round(25400 * dataFactor).toLocaleString()}</td>
                    <td>82.1%</td>
                    <td>{Math.round(65321 * dataFactor).toLocaleString()}</td>
                    <td>{Math.round(26457 * dataFactor).toLocaleString()}</td>
                    <td>87.8%</td>
                    <td>{Math.round(22549 * dataFactor).toLocaleString()}</td>
                    <td>{Math.round(1938 * dataFactor).toLocaleString()}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default SalesExecution;
