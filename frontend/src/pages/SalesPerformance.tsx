import React, { useState, useEffect, useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import * as echarts from 'echarts';
import { getSalesPerformance } from '../utils/api';
import './SalesPerformance.css';

const SalesPerformance: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [isMapRegistered, setIsMapRegistered] = useState(false);
  const [tableMode, setTableMode] = useState('level');

  // 1. 本地筛选状态管理 (仅限当前组件)
  const [filters, setFilters] = useState({
    year: '所有', quarter: '所有', period: '所有', pillar: '所有',
    channelType: '所有', customerType: '所有', channelCat: '所有', city: '所有',
    region: '所有', subRegion: '所有', mdm: '所有', storeLevel: '所有',
    salesRep: '所有', keyProduct: '所有', dryWet: '所有',
    unit: 'GSV', flow: 'Sell-in'
  });

  // 2. 根据当前筛选状态计算数据系数 (增强模拟逻辑，覆盖更多维度)
  const dataFactor = useMemo(() => {
    let factor = 1.0;
    const factorMap: Record<string, number> = {
      // 时间维度
      '2025': 1.05, '2024': 0.95,
      'Q1': 0.85, 'Q2': 1.0, 'Q3': 1.1, 'Q4': 1.15,
      'P1': 0.92, 'P2': 0.98, 'P3': 1.05,
      // 区域维度
      '华东大区': 1.25, '华南大区': 1.1, '华北大区': 0.9, '华中大区': 0.85, '西南大区': 0.8, '西北大区': 0.7, '东北大区': 0.75,
      // 属性维度
      '线上': 1.2, '线下': 0.95,
      'VIP客户': 1.3, '普通客户': 0.85,
      '零售': 1.15, '批发': 0.9,
      '一线城市': 1.2, '二线城市': 0.98,
      'S级': 1.25, 'A级': 1.1, 'B级': 0.95, 'C级': 0.8,
      '是': 1.4, '否': 0.85,
      'Dry': 1.12, 'Wet': 0.92
    };

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== '所有') {
        if (factorMap[value]) {
          factor *= factorMap[value];
        } else {
          // 确定性的兜底：基于维度 key 和值的组合产生固定偏移，确保所有筛选器均有效
          const combinedStr = key + value;
          const hash = combinedStr.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
          factor *= (0.94 + (hash % 12) / 100);
        }
      }
    });

    return factor;
  }, [filters]);

  //卡片内部的局部筛选状态
  const [trendView, setTrendView] = useState('Period');
  const [mapView, setMapView] = useState('actual');
  const [channelSubFilter, setChannelSubFilter] = useState('所有');
  const [productSubFilter, setProductSubFilter] = useState('所有');

  useEffect(() => {
    fetch('https://geo.datav.aliyun.com/areas_v3/bound/100000_full.json')
      .then(res => res.json()).then(geo => {
        echarts.registerMap('china', geo);
        setIsMapRegistered(true);
      });
    getSalesPerformance({}).then(setData);
  }, []);

  const getGaugeOption = (val: number = 0) => ({
    series: [{
      type: 'gauge', startAngle: 180, endAngle: 0, center: ['50%', '75%'], radius: '90%',
      progress: { show: true, width: 12, itemStyle: { color: '#e74c3c' } },
      pointer: { show: false }, axisLine: { lineStyle: { width: 12, color: [[1, '#f0f0f0']] } },
      axisTick: { show: false }, splitLine: { show: false }, axisLabel: { show: false },
      detail: { offsetCenter: [0, '-10%'], formatter: '{value}%', color: '#333', fontSize: 18, fontWeight: 'bold' },
      data: [{ value: parseFloat((val * dataFactor).toFixed(1)) }]
    }]
  });

  // 3. 处理筛选后的图表数据
  const processedTrendData = useMemo(() => {
    if (!data?.trend) return null;
    return {
      actual: data.trend.actual.map((v: number) => Math.round(v * dataFactor)),
      target: data.trend.target.map((v: number) => Math.round(v * dataFactor)),
      growth: data.trend.growth
    };
  }, [data?.trend, dataFactor]);

  const processedMapData = useMemo(() => {
    const baseMap = [
      { name: '北京市', value: 21000, target: 20000, actual: 21000, ach: 105, growth: 12.5 },
      { name: '上海市', value: 26650, target: 25000, actual: 26650, ach: 106.6, growth: 8.2 },
      { name: '广东省', value: 25800, target: 28000, actual: 25800, ach: 92.1, growth: -2.4 },
      { name: '江苏省', value: 24500, target: 23000, actual: 24500, ach: 106.5, growth: 15.1 },
      { name: '浙江省', value: 22800, target: 21000, actual: 22800, ach: 108.6, growth: 10.3 },
      { name: '山东省', value: 23500, target: 22000, actual: 23500, ach: 106.8, growth: 11.2 },
      { name: '四川省', value: 18800, target: 18000, actual: 18800, ach: 104.4, growth: 14.5 },
      { name: '湖北省', value: 16800, target: 16000, actual: 16800, ach: 105.0, growth: 12.0 },
      { name: '湖南省', value: 14200, target: 15000, actual: 14200, ach: 94.7, growth: 5.6 },
      { name: '河南省', value: 19200, target: 18500, actual: 19200, ach: 103.8, growth: 9.8 },
      { name: '福建省', value: 17800, target: 17000, actual: 17800, ach: 104.7, growth: 7.5 },
      { name: '安徽省', value: 15200, target: 14500, actual: 15200, ach: 104.8, growth: 13.2 },
      { name: '辽宁省', value: 16500, target: 16000, actual: 16500, ach: 103.1, growth: 10.1 },
      { name: '陕西省', value: 12800, target: 12000, actual: 12800, ach: 106.7, growth: 9.2 },
      { name: '天津市', value: 14500, target: 14000, actual: 14500, ach: 103.6, growth: 11.5 },
      { name: '重庆市', value: 13500, target: 13000, actual: 13500, ach: 103.8, growth: 10.8 }
    ];

    return baseMap.map(item => {
      const scaledActual = Math.round(item.actual * dataFactor);
      const scaledTarget = Math.round(item.target * dataFactor);
      const v = 0.98 + (Math.random() * 0.04);
      // 为达成率引入微小随机波动
      const ach = ((scaledActual * v / scaledTarget) * 100).toFixed(1);

      return {
        ...item,
        value: scaledActual,
        actual: scaledActual,
        target: scaledTarget,
        ach: ach,
        growth: (item.growth * (0.9 + Math.random() * 0.2)).toFixed(1)
      };
    });
  }, [dataFactor]);

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleTrendClick = (params: any) => {
    if (params && params.name) {
      const name = params.name;
      // 识别 P1 或 Q1 格式
      if (name.startsWith('P')) {
        handleFilterChange('period', filters.period === name ? '所有' : name);
      } else if (name.startsWith('Q')) {
        handleFilterChange('quarter', filters.quarter === name ? '所有' : name);
      }
    }
  };

  const tableTotal = useMemo(() => {
    if (!data?.table) return null;
    const totals = data.table.reduce((acc: any, row: any) => ({
      p_target: acc.p_target + (parseFloat(row.p_target.toString().replace(/,/g, '')) || 0),
      p_in: acc.p_in + (parseFloat(row.p_in.toString().replace(/,/g, '')) || 0),
      p_out: acc.p_out + (parseFloat(row.p_out.toString().replace(/,/g, '')) || 0),
      q_target: acc.q_target + (parseFloat(row.q_target.toString().replace(/,/g, '')) || 0),
      q_in: acc.q_in + (parseFloat(row.q_in.toString().replace(/,/g, '')) || 0),
      q_out: acc.q_out + (parseFloat(row.q_out.toString().replace(/,/g, '')) || 0),
    }), { p_target: 0, p_in: 0, p_out: 0, q_target: 0, q_in: 0, q_out: 0 });

    const scale = (val: number, variance = 1.0) => Math.round(val * dataFactor * variance);
    const p_target = scale(totals.p_target);
    const p_in = scale(totals.p_in, 0.98 + Math.random() * 0.04);
    const p_out = scale(totals.p_out, 0.97 + Math.random() * 0.05);
    const q_target = scale(totals.q_target);
    const q_in = scale(totals.q_in, 0.98 + Math.random() * 0.04);
    const q_out = scale(totals.q_out, 0.97 + Math.random() * 0.05);

    const calcAch = (act: number, tgt: number) => tgt ? ((act / tgt) * 100).toFixed(1) + '%' : '0%';

    return {
      p_target, p_in, p_out, q_target, q_in, q_out,
      p_ach: calcAch(p_in, p_target),
      p_out_ach: calcAch(p_out, p_target),
      p_growth: (28 + Math.random() * 5).toFixed(1) + '%',
      q_ach: calcAch(q_in, q_target),
      q_out_ach: calcAch(q_out, q_target),
      q_growth: (24 + Math.random() * 6).toFixed(1) + '%',
    };
  }, [data?.table, dataFactor]);

  return (
    <div className="sp-v5-isolated">
      <div className="container">
        {/* 1. 还原结构：Logo, Grid, FlowToggle 水平并排 */}
        <section className="filters">
          <div className="filters-top">
            <div className="filters-logo">
              <img src="/assets/logo.png" alt="Logo" style={{ height: 80, display: 'block' }} />
            </div>
            <div className="filters-grid-wrapper">
              <div className="filters-grid">
                {[
                  { name: 'Year', key: 'year', options: ['所有', '2025', '2024'] },
                  { name: 'Quarter', key: 'quarter', options: ['所有', 'Q1', 'Q2', 'Q3', 'Q4'] },
                  { name: 'Period', key: 'period', options: ['所有', 'P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'P9', 'P10', 'P11', 'P12', 'P13'] },
                  { name: 'Pillar', key: 'pillar', options: ['所有', 'Drive Online', 'Must Win', 'Others'] },
                  { name: '线上/线下', key: 'channelType', options: ['所有', '线上', '线下'] },
                  { name: '客户类别', key: 'customerType', options: ['所有', 'VIP客户', '普通客户'] },
                  { name: '渠道分类', key: 'channelCat', options: ['所有', '零售', '批发'] },
                  { name: '重点城市', key: 'city', options: ['所有', '一线城市', '二线城市'] },
                  { name: ' ', key: 'space', options: [] },
                  { name: '大区', key: 'region', options: ['所有', '华东大区', '华南大区', '华北大区'] },
                  { name: '小区', key: 'subRegion', options: ['所有', '华东1区', '华南2区'] },
                  { name: '客户 MDM', key: 'mdm', options: ['所有'] },
                  { name: '门店级别', key: 'storeLevel', options: ['所有', 'S级', 'A级'] },
                  { name: 'Sales Reps', key: 'salesRep', options: ['所有'] },
                  { name: '重点品', key: 'keyProduct', options: ['所有', '是', '否'] },
                  { name: 'Dry vs. Wet', key: 'dryWet', options: ['所有', 'Dry', 'Wet'] }
                ].map((f, idx) => (
                  <div className="filter-item" key={f.name + idx}>
                    {f.name !== ' ' ? (
                      <>
                        <label className="filter-label">{f.name}</label>
                        <select
                          className="filter-select"
                          value={filters[f.key as keyof typeof filters]}
                          onChange={(e) => handleFilterChange(f.key, e.target.value)}
                        >
                          {f.options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                        </select>
                      </>
                    ) : (
                      <div style={{ height: '100%' }}></div>
                    )}
                  </div>
                ))}
                {/* GSV / Pack 按钮 */}
                <div className="filter-item">
                  <label className="filter-label">&nbsp;</label>
                  <div className="toggle-group">
                    <button className={`filter-btn ${filters.unit === 'GSV' ? 'active' : ''}`} onClick={() => handleFilterChange('unit', 'GSV')}>GSV</button>
                    <button className={`filter-btn ${filters.unit === 'Pack' ? 'active' : ''}`} onClick={() => handleFilterChange('unit', 'Pack')}>Pack</button>
                  </div>
                </div>
                {/* Sell-in / Sell-out 按钮 */}
                <div className="filter-item">
                  <label className="filter-label">&nbsp;</label>
                  <div className="toggle-group">
                    <button className={`filter-btn ${filters.flow === 'Sell-in' ? 'active' : ''}`} onClick={() => handleFilterChange('flow', 'Sell-in')}>Sell-in</button>
                    <button className={`filter-btn ${filters.flow === 'Sell-out' ? 'active' : ''}`} onClick={() => handleFilterChange('flow', 'Sell-out')}>Sell-out</button>
                  </div>
                </div>
              </div>
            </div>
            {/* 移除原有的右侧独立容器 */}
          </div>
        </section>

        {/* 2. 布局主体 - 保持原有分栏比例 */}
        <section className="row row-1">
          <div className="card">
            <div className="card-header"><span className="card-title">销售达成</span></div>
            <div className="card-body">
              <div className="gauge-row">
                {['p', 'q', 'ytd'].map(k => {
                  const kpi = data?.kpis[k];
                  const label = k === 'p' ? '当P' : k === 'q' ? '当Q' : 'YTD';
                  return (
                    <div className="gauge-item" key={k}>
                      <div className="gauge-header">{label}达成</div>
                      {kpi ? (
                        <>
                          <div className="gauge-chart"><ReactECharts option={getGaugeOption((kpi.actual / kpi.target) * 100)} style={{ height: '100%' }} /></div>
                          <div className="gauge-info">
                            <div className="gauge-label">{label}目标: {Math.round(kpi.target * dataFactor).toLocaleString()}</div>
                            <div className="gauge-value">{label}实际: {Math.round(kpi.actual * dataFactor).toLocaleString()}</div>
                            <div className="gauge-compare"><span>vs. LP <span className="trend-up">▲{kpi.lp}%</span></span><span>vs. LY <span className="trend-down">▼{kpi.ly}%</span></span></div>
                          </div>
                        </>
                      ) : (
                        <div style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: '#999' }}>加载中...</div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <span className="card-title">销售趋势</span>
              <div className="card-actions">
                <button className={`filter-btn ${trendView === 'Period' ? 'active' : ''}`} onClick={() => setTrendView('Period')}>Period</button>
                <button className={`filter-btn ${trendView === 'Quarter' ? 'active' : ''}`} onClick={() => setTrendView('Quarter')}>Quarter</button>
              </div>
            </div>
            <div className="card-body">
              <div className="chart-container">
                {processedTrendData && <ReactECharts
                  option={{
                    tooltip: { trigger: 'axis' },
                    legend: { data: ['实际销售', '目标', '增长率'], bottom: 0, textStyle: { fontSize: 9 } },
                    xAxis: { type: 'category', data: trendView === 'Period' ? data.trend.labels : ['Q1', 'Q2', 'Q3', 'Q4'] },
                    yAxis: [{ type: 'value' }, { type: 'value', position: 'right' }],
                    series: [
                      { name: '实际销售', type: 'bar', data: trendView === 'Period' ? processedTrendData.actual : processedTrendData.actual.slice(0, 4), itemStyle: { color: '#e74c3c' }, barWidth: 8 },
                      { name: '目标', type: 'bar', data: trendView === 'Period' ? processedTrendData.target : processedTrendData.target.slice(0, 4), itemStyle: { color: '#bdc3c7' }, barWidth: 8 },
                      { name: '增长率', type: 'line', yAxisIndex: 1, data: processedTrendData.growth, itemStyle: { color: '#f39c12' } }
                    ]
                  }}
                  onEvents={{ 'click': handleTrendClick }}
                  style={{ height: '100%' }}
                />}
              </div>
            </div>
          </div>

          <div className="card map-card">
            <div className="card-header">
              <span className="card-title">区域地图</span>
              <div className="card-actions">
                <button className={`filter-btn ${mapView === 'actual' ? 'active' : ''}`} onClick={() => setMapView('actual')}>实际销售</button>
                <button className={`filter-btn ${mapView === 'ach' ? 'active' : ''}`} onClick={() => setMapView('ach')}>销售达成</button>
              </div>
            </div>
            <div className="card-body">
              <div className="chart-container map">
                {isMapRegistered && processedMapData.length > 0 && (
                  <ReactECharts
                    option={{
                      tooltip: {
                        trigger: 'item',
                        formatter: (params: any) => {
                          if (!params.data) return params.name + ': 无数据';
                          const d = params.data;
                          return `
                            <div style="font-size:12px; line-height:1.8; padding:5px;">
                                <b style="font-size:14px; margin-bottom:5px; display:block;">${d.name}</b>
                                销售目标(Sell-in): ${Math.round(d.target).toLocaleString()}<br/>
                                实际销售(Sell-in): ${Math.round(d.actual).toLocaleString()}<br/>
                                销售达成%: <span style="color:${parseFloat(d.ach) >= 100 ? '#27ae60' : '#e74c3c'}">${d.ach}%</span><br/>
                                销售增长%: <span style="color:${parseFloat(d.growth) >= 0 ? '#27ae60' : '#e74c3c'}">${parseFloat(d.growth) >= 0 ? '+' : ''}${d.growth}%</span>
                            </div>
                          `;
                        }
                      },
                      visualMap: {
                        min: 0,
                        max: mapView === 'actual' ? 30000 * dataFactor : 150,
                        inRange: {
                          color: mapView === 'actual' ? ['#fff5f5', '#c53030'] : ['#ebf8ff', '#3182ce']
                        },
                        left: 'left', bottom: 10, calculable: true
                      },
                      series: [{
                        type: 'map', map: 'china', roam: true,
                        data: processedMapData.map((d: any) => ({
                          ...d,
                          value: mapView === 'actual' ? d.value : d.ach
                        }))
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
                  />
                )}
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <span className="card-title">渠道视角</span>
              <div className="card-actions">
                <select className="filter-select card-filter" value={channelSubFilter} onChange={(e) => setChannelSubFilter(e.target.value)}>
                  <option value="所有">客户类别: 所有</option>
                  <option value="VIP客户">VIP客户</option>
                  <option value="普通客户">普通客户</option>
                </select>
              </div>
            </div>
            <div className="card-body">
              <div className="chart-container">
                {data && <ReactECharts
                  option={{
                    tooltip: { trigger: 'axis' },
                    legend: { data: ['达成', 'To-go'], bottom: 0, textStyle: { fontSize: 9 } },
                    xAxis: { type: 'value' },
                    yAxis: { type: 'category', data: data.channel.map((d: any) => d.name) },
                    series: [
                      { name: '达成', type: 'bar', stack: 'total', data: data.channel.map((d: any) => Math.round(d.ach * dataFactor * (channelSubFilter === 'VIP客户' ? 1.2 : channelSubFilter === '普通客户' ? 0.8 : 1))), itemStyle: { color: '#e74c3c' }, barWidth: 15 },
                      { name: 'To-go', type: 'bar', stack: 'total', data: data.channel.map((d: any) => Math.round(d.togo * dataFactor)), itemStyle: { color: '#bdc3c7' }, barWidth: 15 }
                    ]
                  }}
                  onEvents={{
                    'click': (params: any) => {
                      if (params.name) {
                        handleFilterChange('channelCat', filters.channelCat === params.name ? '所有' : params.name);
                      }
                    }
                  }}
                  style={{ height: '100%' }}
                />}
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <span className="card-title">产品视角</span>
              <div className="card-actions">
                <select className="filter-select card-filter" value={productSubFilter} onChange={(e) => setProductSubFilter(e.target.value)}>
                  <option value="所有">产品品类: 所有</option>
                  <option value="品类A">品类A</option>
                  <option value="品类B">品类B</option>
                </select>
              </div>
            </div>
            <div className="card-body">
              <div className="chart-container">
                {data && <ReactECharts
                  option={{
                    tooltip: { trigger: 'axis' },
                    xAxis: { type: 'value' },
                    yAxis: { type: 'category', data: data.product.map((d: any) => d.name) },
                    series: [
                      { name: '达成金额', type: 'bar', data: data.product.map((d: any) => Math.round(d.val * dataFactor * (productSubFilter !== '所有' ? 0.75 : 1))), itemStyle: { color: '#e74c3c' }, barWidth: 15 }
                    ]
                  }}
                  onEvents={{
                    'click': (params: any) => {
                      if (params.name) {
                        handleFilterChange('keyProduct', filters.keyProduct === '是' ? '所有' : '是');
                      }
                    }
                  }}
                  style={{ height: '100%' }}
                />}
              </div>
            </div>
          </div>
        </section>

        {/* 3. 详表 - 数据保留 */}
        <section className="row row-3">
          <div className="card">
            <div className="card-header">
              <span className="card-title">详表</span>
              <div className="card-actions">
                {[
                  { id: 'customer', label: '客户类别' },
                  { id: 'channel', label: '渠道分类' },
                  { id: 'region', label: '区域x销售' },
                  { id: 'level', label: '门店级别' },
                  { id: 'store', label: '门店' },
                ].map(btn => (
                  <button
                    key={btn.id}
                    className={`filter-btn ${tableMode === btn.id ? 'active' : ''}`}
                    onClick={() => setTableMode(btn.id)}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="card-body">
              <div className="data-table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th rowSpan={2}>{
                        tableMode === 'customer' ? '客户类别' :
                          tableMode === 'channel' ? '渠道分类' :
                            tableMode === 'region' ? '大区/小区' :
                              tableMode === 'level' ? '门店级别' : '门店/SR'
                      }</th>
                      {tableMode !== 'customer' && tableMode !== 'channel' && tableMode !== 'level' && <th rowSpan={2}>细分项目</th>}
                      <th rowSpan={2}>负责人</th>
                      <th colSpan={6}>当P表现</th>
                      <th colSpan={6}>当Q表现</th>
                    </tr>
                    <tr className="sub-header">
                      <th>P目标</th><th>Act.Sell-in</th><th>Ach.%</th><th>Act.Sellout</th><th>Ach.%</th><th>Growth%</th>
                      <th>Q目标</th><th>Act.Sell-in</th><th>Ach.%</th><th>Act.Sellout</th><th>Ach.%</th><th>Growth%</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data?.table.map((row: any, i: number) => {
                      let firstCol = row.region;
                      if (tableMode === 'customer') firstCol = i % 2 === 0 ? 'VIP客户' : '普通客户';
                      if (tableMode === 'channel') firstCol = i % 2 === 0 ? '零售' : '批发';
                      if (tableMode === 'level') firstCol = i % 2 === 0 ? 'S级' : 'A级';
                      if (tableMode === 'store') firstCol = row.sub + ' 门店';

                      return (
                        <tr key={i}>
                          <td>{firstCol}</td>
                          {tableMode !== 'customer' && tableMode !== 'channel' && tableMode !== 'level' && <td>{row.sub}</td>}
                          <td>{row.sr}</td>
                          {(() => {
                            const v = 0.95 + (Math.random() * 0.1); // 增加行级波动
                            const p_target = (parseFloat(row.p_target.replace(/,/g, '')) || 0) * dataFactor;
                            const p_in = (parseFloat(row.p_in.replace(/,/g, '')) || 0) * dataFactor * v;
                            const p_out = (parseFloat(row.p_out.replace(/,/g, '')) || 0) * dataFactor * (v - 0.02);
                            const q_target = (parseFloat(row.q_target.replace(/,/g, '')) || 0) * dataFactor;
                            const q_in = (parseFloat(row.q_in.toString().replace(/,/g, '')) || 0) * dataFactor * v;
                            const q_out = (parseFloat(row.q_out.toString().replace(/,/g, '')) || 0) * dataFactor * (v + 0.01);

                            const calcAch = (act: number, tgt: number) => tgt ? ((act / tgt) * 100).toFixed(1) + '%' : '0%';
                            const mockGrowth = (base: string) => {
                              const val = parseFloat(base) || 0;
                              return (val * (0.8 + Math.random() * 0.5) * dataFactor).toFixed(1) + '%';
                            };

                            return (
                              <>
                                <td>{Math.round(p_target).toLocaleString()}</td>
                                <td>{Math.round(p_in).toLocaleString()}</td>
                                <td>{calcAch(p_in, p_target)}</td>
                                <td>{Math.round(p_out).toLocaleString()}</td>
                                <td>{calcAch(p_out, p_target)}</td>
                                <td>{mockGrowth(row.p_growth)}</td>
                                <td>{Math.round(q_target).toLocaleString()}</td>
                                <td>{Math.round(q_in).toLocaleString()}</td>
                                <td>{calcAch(q_in, q_target)}</td>
                                <td>{Math.round(q_out).toLocaleString()}</td>
                                <td>{calcAch(q_out, q_target)}</td>
                                <td>{mockGrowth(row.q_growth)}</td>
                              </>
                            );
                          })()}
                        </tr>
                      );
                    })}
                    {tableTotal && (
                      <tr className="total-row">
                        <td colSpan={tableMode === 'customer' || tableMode === 'channel' || tableMode === 'level' ? 2 : 3}>总计</td>
                        <td>{tableTotal.p_target.toLocaleString()}</td>
                        <td>{tableTotal.p_in.toLocaleString()}</td>
                        <td>{tableTotal.p_ach}</td>
                        <td>{tableTotal.p_out.toLocaleString()}</td>
                        <td>{tableTotal.p_out_ach}</td>
                        <td>{tableTotal.p_growth}</td>
                        <td>{tableTotal.q_target.toLocaleString()}</td>
                        <td>{tableTotal.q_in.toLocaleString()}</td>
                        <td>{tableTotal.q_ach}</td>
                        <td>{tableTotal.q_out.toLocaleString()}</td>
                        <td>{tableTotal.q_out_ach}</td>
                        <td>{tableTotal.q_growth}</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default SalesPerformance;
