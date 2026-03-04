import React, { useState, useMemo, useEffect } from 'react';
import ReactECharts from 'echarts-for-react';
import * as echarts from 'echarts';
import { getMarketPerformance } from '../utils/api';
import './MarketPerformance.css';

const MarketPerformance: React.FC = () => {
  const [isMapRegistered, setIsMapRegistered] = useState(false);
  const [data, setData] = useState<any>(null);

  // 1. 补全筛选状态及选项数据
  const [filters, setFilters] = useState({
    year: '所有', quarter: '所有', period: '所有', pillar: '所有',
    channelType: '所有', customerType: '所有', channelCat: '所有', city: '所有',
    region: '所有', subRegion: '所有', mdm: '所有', storeLevel: '所有',
    salesRep: '所有', keyProduct: '所有', dryWet: '所有'
  });

  const filterOptions = {
    year: ['2025', '2024', '2023'],
    quarter: ['Q1', 'Q2', 'Q3', 'Q4'],
    period: ['P1', 'P2', 'P3', 'P4', 'P5', 'P6'],
    pillar: ['Drive Online', 'Must Win', 'Others'],
    channelType: ['线上', '线下'],
    customerType: ['VIP客户', '核心客户', '普通客户'],
    channelCat: ['零售', '批发', '直供'],
    city: ['上海', '北京', '广州', '深圳', '成都', '南京'],
    region: ['华东大区', '华南大区', '华北大区', '华中大区', '西南大区'],
    subRegion: ['上海小区', '苏南小区', '广东小区', '京津小区'],
    mdm: ['MDM-001', 'MDM-002', 'MDM-003'],
    storeLevel: ['S级', 'A级', 'B级', 'C级'],
    salesRep: ['代表A', '代表B', '代表C'],
    keyProduct: ['是', '否'],
    dryWet: ['Dry', 'Wet']
  };

  // 局部切换状态
  const [marketTrendDim, setMarketTrendDim] = useState('vol');
  const [rcTrendDim, setRCTrendDim] = useState('vol');
  const [compDim, setCompDim] = useState('vol');
  const [tableDim, setTableDim] = useState('brand');

  // 2. 强化后的确定性数据影响因子 (补全哈希兜底逻辑)
  const dataFactor = useMemo(() => {
    let factor = 1.0;
    const factorMap: Record<string, number> = {
      '2025': 1.05, '2024': 0.95,
      'Q1': 0.85, 'Q2': 1.0, 'Q3': 1.1, 'Q4': 1.15,
      'P1': 0.92, 'P2': 0.98, 'P3': 1.05,
      '华东大区': 1.25, '华南大区': 1.1, '华北大区': 0.95,
      '线上': 1.2, '线下': 0.9,
      'VIP客户': 1.3, '普通客户': 0.85,
      'S级': 1.4, 'A级': 1.15,
      'Dry': 1.1, 'Wet': 0.9
    };

    Object.entries(filters).forEach(([key, val]) => {
      if (val !== '所有') {
        if (factorMap[val]) {
          factor *= factorMap[val];
        } else {
          // 哈希兜底算法：让任何选择都能产生确定的、微小的波动
          const hash = val.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
          // 产生 0.92 - 1.08 之间的偏移
          factor *= (0.92 + (hash % 17) / 100);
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
    getMarketPerformance({}).then(setData);
  }, []);

  const handleFilterChange = (key: string, val: string) => {
    setFilters(prev => ({ ...prev, [key]: val }));
  };

  const handleTrendClick = (params: any) => {
    if (params && params.name && params.name.startsWith('P')) {
      const newPeriod = filters.period === params.name ? '所有' : params.name;
      handleFilterChange('period', newPeriod);
    }
  };

  // 图表 Options
  const getTrendOption = (color: string, name: string, dim: string) => {
    const isPrice = dim === 'price';
    const isSales = dim === 'sales';
    const dimMultiplier = isPrice ? 0.2 : isSales ? 85 : 1.0;
    return {
      tooltip: { trigger: 'axis' },
      legend: { top: 0, textStyle: { fontSize: 9 } },
      grid: { top: 30, bottom: 20, left: 45, right: 10 },
      xAxis: { type: 'category', data: ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'P9', 'P10', 'P11', 'P12', 'P13'], axisLabel: { fontSize: 8 } },
      yAxis: { type: 'value', axisLabel: { fontSize: 8 } },
      series: [{
        name: name, type: 'bar', barWidth: 8,
        data: [150, 160, 170, 155, 180, 190, 175, 200, 210, 195, 220, 230, 240].map(v =>
          parseFloat((v * dataFactor * dimMultiplier).toFixed(1))
        ),
        itemStyle: { color: color }
      }]
    };
  };

  const getRCTrendOption = (dim: string) => {
    const isPrice = dim === 'price';
    const isSales = dim === 'sales';
    const dimMultiplier = isPrice ? 0.25 : isSales ? 65 : 1.0;
    return {
      tooltip: { trigger: 'axis' },
      legend: { data: ['趋势', '单量份额'], top: 0, textStyle: { fontSize: 9 } },
      grid: { top: 30, bottom: 20, left: 45, right: 45 },
      xAxis: { type: 'category', data: ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'P9', 'P10', 'P11', 'P12', 'P13'], axisLabel: { fontSize: 8 } },
      yAxis: [{ type: 'value', axisLabel: { fontSize: 8 } }, { type: 'value', name: '份额%', max: 100, axisLabel: { fontSize: 8 }, splitLine: { show: false } }],
      series: [
        { name: '趋势', type: 'bar', barWidth: 8, data: [150, 160, 170, 155, 180, 190, 175, 200, 210, 195, 220, 230, 240].map(v => parseFloat((v * dataFactor * dimMultiplier).toFixed(1))), itemStyle: { color: '#e74c3c' } },
        { name: '单量份额', type: 'line', yAxisIndex: 1, data: [42, 44, 45, 43, 46, 48, 47, 50, 52, 51, 53, 54, 55], itemStyle: { color: '#f1c40f' } }
      ]
    };
  };

  const getMultiLineOption = (dim: string) => {
    const names = ['Drive Online', 'Must Win', '其他', '慢病'];
    const colors = ['#e74c3c', '#f39c12', '#f1948a', '#3498db'];
    const isPrice = dim === 'price';
    const isSales = dim === 'sales';
    const dimMultiplier = isPrice ? 0.22 : isSales ? 72 : 1.0;
    return {
      tooltip: { trigger: 'axis' },
      legend: { data: names, top: 0, textStyle: { fontSize: 9 } },
      grid: { top: 40, bottom: 30, left: 50, right: 20, containLabel: true },
      xAxis: { type: 'category', data: ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'P9', 'P10', 'P11', 'P12', 'P13'], axisLabel: { fontSize: 9 } },
      yAxis: { type: 'value', axisLabel: { fontSize: 9 } },
      series: names.map((n, i) => ({
        name: n, type: 'line', smooth: true,
        data: [100, 120, 110, 130, 150, 140, 160, 180, 170, 190, 210, 200, 220].map(v => parseFloat((v * dataFactor * dimMultiplier * (1 - i * 0.1)).toFixed(1))),
        itemStyle: { color: colors[i] }
      }))
    };
  };

  const getMapOption = () => ({
    tooltip: {
      trigger: 'item',
      formatter: (params: any) => {
        const d = params.data || { name: params.name, value: 0 };
        return `
                    <div style="font-size:12px; line-height:1.6; padding:5px;">
                        <b style="font-size:14px;">${d.name}</b><hr style="margin:5px 0; border:0; border-top:1px solid #eee;"/>
                        <span style="color:#666">市场规模:</span> <b>${Math.round(d.value).toLocaleString()}</b><br/>
                        <span style="color:#666">店均开单量增长%:</span> <span style="color:#27ae60">▲${(15.2 * dataFactor).toFixed(1)}%</span><br/>
                        <span style="color:#666">店均开单率:</span> <b>${(65.4 * dataFactor).toFixed(1)}%</b><br/>
                        <span style="color:#666">店均单产:</span> <b>${Math.round(12500 * dataFactor).toLocaleString()}</b><br/>
                        <span style="color:#666">P均开单额:</span> <b>${Math.round(8500 * dataFactor).toLocaleString()}</b><br/>
                        <span style="color:#666">P均开单量:</span> <b>${Math.round(450 * dataFactor).toLocaleString()}</b><br/>
                        <span style="color:#666">核心店贡献比:</span> <b>${(42.5 * dataFactor).toFixed(1)}%</b>
                    </div>
                `;
      }
    },
    visualMap: { min: 0, max: 30000 * dataFactor, inRange: { color: ['#fff5f5', '#c53030'] }, left: 'left', bottom: 10, calculable: true, textStyle: { fontSize: 10 } },
    series: [{
      type: 'map', map: 'china', roam: true,
      data: [
        { name: '上海市', value: 26000 * dataFactor }, { name: '北京市', value: 21000 * dataFactor }, { name: '广东省', value: 25000 * dataFactor },
        { name: '江苏省', value: 24000 * dataFactor }, { name: '浙江省', value: 23000 * dataFactor }, { name: '山东省', value: 22000 * dataFactor },
        { name: '四川省', value: 18000 * dataFactor }, { name: '湖北省', value: 16000 * dataFactor }, { name: '湖南省', value: 15000 * dataFactor }
      ]
    }]
  });

  const getBubbleOption = () => {
    const cities = filterOptions.city;
    const data = cities.map((name, i) => {
      const h = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      const seed = (h + i) * 1.5;
      const rate = (40 + (seed % 40)).toFixed(1);
      const type = Number(rate) > 65 ? '提升' : (Number(rate) < 50 ? '下降' : '平均值');
      return [parseFloat(rate), Math.round((400 + (seed % 400)) * dataFactor), Math.round(20 + (seed % 60)), name, type, Math.round(5000 + (seed % 10000)), i + 1];
    });

    return {
      legend: { top: 0, textStyle: { fontSize: 9 } },
      tooltip: {
        formatter: (p: any) => {
          const d = p.data;
          const color = d[4] === '提升' ? '#27ae60' : (d[4] === '下降' ? '#e74c3c' : '#f39c12');
          return `
                        <div style="line-height:1.8; padding:5px;">
                            <b style="font-size:13px; color:${color}">${d[3]}</b><br/>
                            <span style="color:#666">详细开单数:</span> <b>${d[5].toLocaleString()}</b><br/>
                            <span style="color:#666">开单率百分比:</span> <b style="color:${color}">${d[0]}%</b><br/>
                            <span style="color:#666">当前排名:</span> 第 <b>${d[6]}</b> 名<br/>
                            <span style="color:#666">店均产出:</span> <b>¥${d[1].toLocaleString()}</b>
                        </div>
                    `;
        }
      },
      xAxis: { name: '开单率(%)', min: 0, max: 100, splitLine: { lineStyle: { type: 'dashed' } }, axisLabel: { fontSize: 9 } },
      yAxis: { name: '店均销售', splitLine: { lineStyle: { type: 'dashed' } }, axisLabel: { fontSize: 9 } },
      series: [
        { name: '提升', type: 'scatter', symbolSize: (v: any) => v[2], data: data.filter(d => d[4] === '提升'), itemStyle: { color: '#27ae60', opacity: 0.7 }, label: { show: true, formatter: '{@[3]}', color: '#fff', fontSize: 10, fontWeight: 'bold' } },
        { name: '下降', type: 'scatter', symbolSize: (v: any) => v[2], data: data.filter(d => d[4] === '下降'), itemStyle: { color: '#e74c3c', opacity: 0.7 }, label: { show: true, formatter: '{@[3]}', color: '#fff', fontSize: 10, fontWeight: 'bold' } },
        { name: '平均', type: 'scatter', symbolSize: (v: any) => v[2], data: data.filter(d => d[4] === '平均值'), itemStyle: { color: '#f39c12', opacity: 0.7 }, label: { show: true, formatter: '{@[3]}', color: '#fff', fontSize: 10, fontWeight: 'bold' } }
      ],
      markLine: { silent: true, symbol: 'none', lineStyle: { color: '#ccc' }, data: [{ xAxis: 60 }, { yAxis: 600 }] },
      markArea: {
        silent: true,
        data: [
          [{ name: '双高区', xAxis: 60, yAxis: 600, itemStyle: { color: 'rgba(39, 174, 96, 0.05)' } }, { xAxis: 100, yAxis: 1000 }],
          [{ name: '机会区', xAxis: 0, yAxis: 600, itemStyle: { color: 'rgba(52, 152, 219, 0.05)' } }, { xAxis: 60, yAxis: 1000 }]
        ]
      }
    };
  };

  // 详表数据
  const tableRows = useMemo(() => {
    const brands = ['RC (Royal Canin)', 'Hills', 'Purina', 'Mars', 'Nutro', 'Natural Balance'];
    const diseases = ['皮肤疾病', '肾脏疾病', '胃肠道疾病', '下泌尿道', '体重管理', '关节健康'];
    let names = brands;
    let dimBaseMultiplier = 1.0;
    let baseKValue = 100;

    if (tableDim === 'brand') {
      names = brands; dimBaseMultiplier = 1.25; baseKValue = 120;
    } else if (tableDim === 'disease') {
      names = diseases; dimBaseMultiplier = 0.82; baseKValue = 82;
    }

    return names.map((name, idx) => {
      const seed = name.length + idx + (tableDim === 'brand' ? 10 : 20);
      const rowBias = 1 + (idx * 0.04);
      const wave = 0.96 + ((seed % 8) / 100);
      const calculatePoint = (base: number) => Math.round(base * dimBaseMultiplier * rowBias * wave * dataFactor);
      const generateTimeline = (base: number) => [
        calculatePoint(base), calculatePoint(base * 1.05), 0, calculatePoint(base * 1.4), calculatePoint(base * 1.5)
      ];

      return {
        name,
        vol: generateTimeline(baseKValue),
        share: generateTimeline(14).map(v => `${Math.min(100, v)}%`),
        sales: generateTimeline(baseKValue * 75).map(v => v > 0 ? (v / 1000).toFixed(0) + 'k' : '...'),
        sellin: generateTimeline(baseKValue * 1100).map(v => v > 0 ? (v / 1000).toFixed(0) + 'k' : '...')
      };
    });
  }, [tableDim, dataFactor]);

  return (
    <div className="mp-v1-isolated">
      <div className="container">
        {/* 补全选项后的筛选器 */}
        <section className="filters">
          <div className="filters-logo"><img src="/assets/logo.png" alt="Logo" style={{ height: 80 }} /></div>
          <div className="filters-grid-wrapper">
            <div className="filters-grid">
              {[
                { label: 'Year', key: 'year' }, { label: 'Quarter', key: 'quarter' }, { label: 'Period', key: 'period' },
                { label: 'Pillar', key: 'pillar' }, { label: '线上/线下', key: 'channelType' }, { label: '客户类别', key: 'customerType' },
                { label: '渠道分类', key: 'channelCat' }, { label: '重点城市', key: 'city' }
              ].map(f => (
                <div className="filter-item" key={f.key}>
                  <label className="filter-label">{f.label}</label>
                  <select className="filter-select" value={(filters as any)[f.key]} onChange={(e) => handleFilterChange(f.key, e.target.value)}>
                    <option value="所有">所有</option>
                    {(filterOptions as any)[f.key].map((o: string) => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
              ))}
            </div>
            <div className="filters-grid">
              {[
                { label: '大区', key: 'region' }, { label: '小区', key: 'subRegion' }, { label: '客户 MDM', key: 'mdm' },
                { label: '门店级别', key: 'storeLevel' }, { label: 'Sales Reps', key: 'salesRep' }, { label: '重点品', key: 'keyProduct' },
                { label: 'Dry vs. Wet', key: 'dryWet' }
              ].map(f => (
                <div className="filter-item" key={f.key}>
                  <label className="filter-label">{f.label}</label>
                  <select className="filter-select" value={(filters as any)[f.key]} onChange={(e) => handleFilterChange(f.key, e.target.value)}>
                    <option value="所有">所有</option>
                    {(filterOptions as any)[f.key].map((o: string) => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* KPI/趋势板块 */}
        <div className="row-1-container">
          <div className="col-kpi">
            <div className="card">
              <div className="card-header"><span className="card-title">市场品类</span></div>
              <div className="card-body">
                <div className="market-kpi-wrapper">
                  <KPIItem label="市场开单量" value={data ? data.kpis.market_vol.val * dataFactor : 20085 * dataFactor} theme="blue-theme" trend="up" trendVal={data ? data.kpis.market_vol.trend + "%" : "35.6%"} />
                  <KPIItem label="市场销售额" value={data ? data.kpis.market_sales.val * dataFactor : 12035 * dataFactor} theme="blue-theme" trend="up" trendVal={data ? data.kpis.market_sales.trend + "%" : "21.3%"} />
                  <KPIItem label="市场店均单价" value={data ? data.kpis.market_price.val * dataFactor : 35.2 * dataFactor} theme="blue-theme" trend="down" trendVal={data ? data.kpis.market_price.trend + "%" : "10.7%"} isPrice />
                </div>
              </div>
            </div>
            <div className="card">
              <div className="card-header"><span className="card-title">皇家宠物</span></div>
              <div className="card-body">
                <div className="market-kpi-wrapper">
                  <KPIItem label="RC 开单量" value={data ? data.kpis.rc_vol.val * dataFactor : 8513 * dataFactor} theme="red-theme" trend="up" trendVal={data ? data.kpis.rc_vol.trend + "%" : "12.4%"} />
                  <KPIItem label="RC 销售额" value={data ? data.kpis.rc_sales.val * dataFactor : 5233 * dataFactor} theme="red-theme" trend="down" trendVal={data ? data.kpis.rc_sales.trend + "%" : "2.1%"} />
                  <KPIItem label="RC 店均单价" value={data ? data.kpis.rc_price.val * dataFactor : 42.8 * dataFactor} theme="red-theme" trend="up" trendVal={data ? data.kpis.rc_price.trend + "%" : "5.4%"} isPrice />
                </div>
              </div>
            </div>
          </div>
          <div className="col-trend">
            <div className="card">
              <div className="card-header">
                <span className="card-title">趋势分析</span>
                <div className="toggle-group">
                  {['vol', 'sales', 'price'].map(d => (
                    <button key={d} className={`filter-btn ${marketTrendDim === d ? 'active' : ''}`} onClick={() => setMarketTrendDim(d)}>{d === 'vol' ? '单量' : d === 'sales' ? '销售' : '单价'}</button>
                  ))}
                </div>
              </div>
              <div className="card-body">
                <ReactECharts
                  option={getTrendOption('#3498db', '市场趋势', marketTrendDim)}
                  onEvents={{ 'click': handleTrendClick }}
                  style={{ height: 160 }}
                />
              </div>
            </div>
            <div className="card">
              <div className="card-header">
                <span className="card-title">RC 表现趋势</span>
                <div className="toggle-group">
                  {['vol', 'sales', 'price'].map(d => (
                    <button key={d} className={`filter-btn ${rcTrendDim === d ? 'active' : ''}`} onClick={() => setRCTrendDim(d)}>{d === 'vol' ? '单量' : d === 'sales' ? '销售' : '单价'}</button>
                  ))}
                </div>
              </div>
              <div className="card-body">
                <ReactECharts
                  option={getRCTrendOption(rcTrendDim)}
                  onEvents={{ 'click': handleTrendClick }}
                  style={{ height: 160 }}
                />
              </div>
            </div>
          </div>
          <div className="col-large">
            <div className="card h-full">
              <div className="card-header">
                <span className="card-title">皇家宠物疾病大类</span>
                <div className="toggle-group">
                  {['vol', 'sales', 'price'].map(d => (
                    <button key={d} className={`filter-btn ${compDim === d ? 'active' : ''}`} onClick={() => setCompDim(d)}>{d === 'vol' ? '单量' : d === 'sales' ? '销售' : '单价'}</button>
                  ))}
                </div>
              </div>
              <div className="card-body">
                <ReactECharts
                  option={getMultiLineOption(compDim)}
                  onEvents={{ 'click': handleTrendClick }}
                  style={{ height: 400 }}
                />
              </div>
            </div>
          </div>
        </div>

        <section className="row row-2-combined">
          <div className="card">
            <div className="card-header"><span className="card-title">市场地理与城市深度分析</span></div>
            <div className="card-body">
              <div className="inner-analysis-grid">
                <div className="analysis-col">
                  <h4 className="inner-title">区域规模热力</h4>
                  {isMapRegistered && <ReactECharts
                    option={getMapOption()}
                    onEvents={{
                      'click': (params: any) => {
                        if (params.name) {
                          const newCity = filters.city === params.name ? '所有' : params.name;
                          handleFilterChange('city', newCity);
                        }
                      }
                    }}
                    style={{ height: 500 }}
                  />}
                </div>
                <div className="analysis-col">
                  <h4 className="inner-title">当P某疾病城市平均开单率</h4>
                  <ReactECharts
                    option={getBubbleOption()}
                    onEvents={{
                      'click': (params: any) => {
                        const name = params.data && params.data[3];
                        if (name) {
                          const newCity = filters.city === name ? '所有' : name;
                          handleFilterChange('city', newCity);
                        }
                      }
                    }}
                    style={{ height: 500 }}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="row row-3">
          <div className="card">
            <div className="card-header">
              <span className="card-title">市场详表</span>
              <div className="toggle-group">
                {['brand', 'disease'].map(d => (
                  <button key={d} className={`filter-btn ${tableDim === d ? 'active' : ''}`} onClick={() => setTableDim(d)}>{d === 'brand' ? '品牌' : '疾病'}</button>
                ))}
              </div>
            </div>
            <div className="card-body">
              <div className="data-table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr className="main-header">
                      <th rowSpan={2} style={{ width: 150 }}>{tableDim === 'brand' ? '品牌' : '疾病'}</th>
                      <th colSpan={5}>店均开单量</th><th colSpan={5}>店均单量份额</th><th colSpan={5}>店均销售额</th><th colSpan={5}>RC Sell-in 销售</th>
                    </tr>
                    <tr className="sub-header">
                      {Array(4).fill(0).map((_, i) => (
                        <React.Fragment key={i}><th>P1</th><th>P2</th><th>...</th><th>P11</th><th>P12</th></React.Fragment>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {tableRows.map(row => (
                      <tr key={row.name}>
                        <td className="brand-name">{row.name}</td>
                        {row.vol.map((v, i) => <td key={'v' + i}>{v || '...'}</td>)}
                        {row.share.map((v, i) => <td key={'s' + i}>{v || '...'}</td>)}
                        {row.sales.map((v, i) => <td key={'sa' + i}>{v || '...'}</td>)}
                        {row.sellin.map((v, i) => <td key={'si' + i}>{v || '...'}</td>)}
                      </tr>
                    ))}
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

const KPIItem: React.FC<{ label: string, value: number, theme: string, trend: 'up' | 'down', trendVal: string, isPrice?: boolean }> = ({ label, value, theme, trend, trendVal, isPrice }) => (
  <div className="market-kpi-item">
    <div className="market-kpi-content">
      <div className="kpi-label">{label}</div>
      <div className={`kpi-val ${theme}`}>{isPrice ? value.toFixed(1) : Math.round(value).toLocaleString()}</div>
      <div className="kpi-compare"><span className={trend === 'up' ? 'trend-up' : 'trend-down'}>{trend === 'up' ? '▲' : '▼'}{trendVal}</span> vs LP</div>
    </div>
  </div>
);

export default MarketPerformance;
