import React, { useState, useMemo, useEffect } from 'react';
import ReactECharts from 'echarts-for-react';
import { getVetEducation } from '../utils/api';
import './VetEducation.css';

const VetEducation: React.FC = () => {
  // 全局筛选状态
  const [filters, setFilters] = useState({
    year: 'all', quarter: 'all', period: 'all', pillar: 'all', channelType: 'all',
    customerType: 'all', channelCat: 'all', city: 'all', region: 'all', subRegion: 'all',
    mdm: 'all', storeLevel: 'all', salesRep: 'all', keyProduct: 'all', dryWet: 'all'
  });

  const [data, setData] = useState<any>(null);

  // 局部切换状态
  const [allDim, setAllDim] = useState('session');
  const [lunchDim, setLunchDim] = useState('session');
  const [salonDim, setSalonDim] = useState('session');
  const [channelDim, setChannelDim] = useState('session');
  const [vetDim, setVetDim] = useState('person');
  const [tableDim, setTableDim] = useState('region');
  const [channelSubFilter, setChannelSubFilter] = useState('all');

  // 计算确定性的数据影响因子（取代随机数）
  const dataFactor = useMemo(() => {
    let f = 1.0;
    // 根据过滤器的已知值进行确定性偏移
    const factorMap: Record<string, number> = {
      '2025': 1.05, '2024': 0.95,
      'Q1': 0.85, 'Q2': 1.0, 'Q3': 1.1, 'Q4': 1.15,
      'P1': 0.9, 'P2': 1.0, 'P3': 1.1,
      '华东大区': 1.2, '华南大区': 1.1, '华北大区': 0.9,
      '线上': 1.25, '线下': 0.85,
      'VIP客户': 1.3, '普通客户': 0.8
    };

    Object.entries(filters).forEach(([key, val]) => {
      if (val !== 'all') {
        if (factorMap[val]) {
          f *= factorMap[val];
        } else {
          // 对于没有预设权重的维度（如 MDM, Sales Reps 等），使用确定性哈希计算权重
          const hash = val.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
          f *= (0.9 + (hash % 20) / 100); // 波动范围 0.9 - 1.1
        }
      }
    });

    return f;
  }, [filters]);

  const handleFilterChange = (key: string, val: string) => {
    setFilters(prev => ({ ...prev, [key]: val }));
  };

  useEffect(() => {
    getVetEducation({}).then(setData);
  }, []);

  const handleTrendClick = (params: any) => {
    console.log('Trend Chart Clicked:', params);
    if (params && params.name && (params.name.startsWith('P') || /^\d+P$/.test(params.name))) {
      const clickedName = params.name;
      const newPeriod = filters.period === clickedName ? 'all' : clickedName;
      console.log('Setting Period Filter to:', newPeriod);
      handleFilterChange('period', newPeriod);
    } else {
      console.warn('Click event detected but no valid Period name found:', params?.name);
    }
  };

  // 图表 Options
  const getTrendOption = (barColor: string, lineColor: string, dim: string) => {
    const dimFactor = dim === 'person' ? 2.5 : 1.0;
    // 基于 dim 生成一个确定的微调，避免图表完全重叠
    const phaseShift = dim === 'person' ? 1.1 : 1.0;

    return {
      tooltip: { trigger: 'axis' },
      legend: { top: 0, textStyle: { fontSize: 8 } },
      grid: { top: 25, bottom: 20, left: 35, right: 35 },
      xAxis: {
        type: 'category',
        data: ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'P9', 'P10', 'P11', 'P12', 'P13'],
        axisLabel: { fontSize: 8 }
      },
      yAxis: [
        { type: 'value', axisLabel: { fontSize: 8 } },
        { type: 'value', axisLabel: { fontSize: 8 }, position: 'right' }
      ],
      series: [
        {
          name: '目标', type: 'bar',
          data: [1500, 1600, 1700, 1550, 1800, 1900, 1750, 2000, 2100, 1950, 2200, 2300, 2400].map(v => Math.round(v * dataFactor * dimFactor * phaseShift)),
          itemStyle: { color: '#bdc3c7' }, barWidth: 6
        },
        {
          name: '实际', type: 'bar',
          data: [1000, 1100, 1200, 1050, 1300, 1400, 1250, 1500, 1600, 1450, 1700, 1800, 1900].map(v => Math.round(v * dataFactor * dimFactor * phaseShift)),
          itemStyle: { color: barColor }, barWidth: 6, barGap: '20%'
        },
        {
          name: '达成率', type: 'line', yAxisIndex: 1,
          data: [66, 68, 70, 67, 72, 73, 71, 75, 76, 74, 77, 78, 79],
          itemStyle: { color: lineColor }, lineStyle: { width: 2 }
        }
      ]
    };
  };

  const getChannelOption = () => {
    const data = [{ name: 'RTM', ach: 62 }, { name: '经销商', ach: 66 }, { name: '直营', ach: 36 }, { name: 'NKA新零售', ach: 64 }];
    const subFactor = channelSubFilter === 'vip' ? 1.2 : channelSubFilter === 'regular' ? 0.8 : 1.0;
    const dimFactor = channelDim === 'person' ? 1.5 : 1.0;

    return {
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: { data: ['达成', 'To-go'], top: 0, textStyle: { fontSize: 9 } },
      grid: { left: '3%', right: '12%', bottom: '3%', top: '15%', containLabel: true },
      xAxis: { type: 'value', max: 100, axisLabel: { formatter: '{value}%', fontSize: 9 } },
      yAxis: { type: 'category', data: data.map(d => d.name), axisLabel: { fontSize: 10 } },
      series: [
        {
          name: '达成', type: 'bar', stack: 'total',
          data: data.map(d => (Math.min(100, d.ach * dataFactor * subFactor * dimFactor)).toFixed(1)),
          itemStyle: { color: '#e74c3c' }, barWidth: 15,
          label: { show: true, position: 'inside', formatter: '{c}%', fontSize: 9, color: '#fff' }
        },
        {
          name: 'To-go', type: 'bar', stack: 'total',
          data: data.map(d => (Math.max(0, 100 - d.ach * dataFactor * subFactor * dimFactor)).toFixed(1)),
          itemStyle: { color: '#bdc3c7' }, barWidth: 15,
          label: { show: true, position: 'inside', formatter: '{c}%', fontSize: 9, color: '#333' }
        }
      ]
    };
  };

  // 动态生成确定性的表格数据
  const tableData = useMemo(() => {
    const baseRegions = ['华东大区', '华南大区', '华北大区', '华中大区', '西南大区'];
    const baseCustomers = ['VIP客户', '核心客户', '普通客户', '零售商', '其他'];
    const baseLevels = ['S级门店', 'A级门店', 'B级门店', 'C级门店', 'D级门店'];
    const baseChannels = ['RTM', '经销商', '直营', '电商', '新零售'];

    let names = baseRegions;
    let dimMultiplier = 1.0;
    let baseVal = 4000;

    if (tableDim === 'customer') {
      names = baseCustomers;
      dimMultiplier = 1.25;
      baseVal = 5200;
    } else if (tableDim === 'level') {
      names = baseLevels;
      dimMultiplier = 0.85;
      baseVal = 3100;
    } else if (tableDim === 'channel') {
      names = baseChannels;
      dimMultiplier = 1.15;
      baseVal = 4600;
    } else if (tableDim === 'store') {
      names = ['上海宠物医院', '北京爱宠中心', '广州宠乐坊', '深圳汪汪馆', '成都萌宠屋'];
      dimMultiplier = 0.55;
      baseVal = 1600;
    }

    return names.map((name, idx) => {
      // 使用基于维度名和行索引的哈希/长度作为确定性偏差，而非随机数
      const nameHash = name.length + (tableDim.length * (idx + 1));
      const rowBias = 1 + (idx * 0.08);
      const deterministicWave = 0.98 + ((nameHash % 5) / 100);

      return {
        name,
        target: Math.round(baseVal * dimMultiplier * rowBias * deterministicWave * dataFactor),
        actual: Math.round(baseVal * 0.65 * dimMultiplier * rowBias * deterministicWave * dataFactor),
        stage: `P${10 + (nameHash % 4)}`,
        vet: Math.round(baseVal * 1.7 * dimMultiplier * rowBias * deterministicWave * dataFactor),
        rate: `${Math.round(62 + (idx * 2) + (nameHash % 8))}%`,
        p12m: Math.round(42000 * dimMultiplier * deterministicWave * dataFactor),
        p1: Math.round(39000 * dimMultiplier * deterministicWave * dataFactor),
        p3: Math.round(46000 * dimMultiplier * deterministicWave * dataFactor),
        p5: Math.round(49000 * dimMultiplier * deterministicWave * dataFactor)
      };
    });
  }, [tableDim, dataFactor]);

  const getVETCoverageOption = () => {
    const isRate = vetDim === 'rate';
    const data = [{ name: 'AAA', val: 7500 }, { name: 'BBBB', val: 8200 }, { name: 'CC', val: 4500 }, { name: 'DDDD', val: 9000 }];

    return {
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: { data: [isRate ? '覆盖率' : '覆盖人数', '未覆盖'], top: 0, textStyle: { fontSize: 9 } },
      grid: { left: '3%', right: '12%', bottom: '3%', top: '15%', containLabel: true },
      xAxis: { type: 'value', max: isRate ? 100 : null, axisLabel: { formatter: isRate ? '{value}%' : '{value}', fontSize: 9 } },
      yAxis: { type: 'category', data: data.map(d => d.name), axisLabel: { fontSize: 10 } },
      series: [
        {
          name: isRate ? '覆盖率' : '覆盖人数', type: 'bar', stack: 'total',
          data: data.map(d => isRate ? (d.val / 100 * dataFactor).toFixed(1) : Math.round(d.val * dataFactor)),
          itemStyle: { color: '#e74c3c' }, barWidth: 15,
          label: { show: true, position: 'inside', formatter: isRate ? '{c}%' : '{c}', fontSize: 9, color: '#fff' }
        },
        {
          name: '未覆盖', type: 'bar', stack: 'total',
          data: data.map(d => isRate ? (100 - (d.val / 100 * dataFactor)).toFixed(1) : Math.round(2000 * dataFactor)),
          itemStyle: { color: '#bdc3c7' }, barWidth: 15,
          label: { show: true, position: 'inside', formatter: isRate ? '{c}%' : '{c}', fontSize: 9, color: '#333' }
        }
      ]
    };
  };

  const getEffLeftOption = () => ({
    title: { text: '有培训vs.无培训（P均单产）', textStyle: { fontSize: 10 } },
    tooltip: { trigger: 'axis' },
    grid: { left: '3%', right: '20%', bottom: '10%', top: '25%', containLabel: true },
    xAxis: { type: 'value', axisLabel: { fontSize: 8 } },
    yAxis: { type: 'category', data: ['有培训', '无培训'], axisLabel: { fontSize: 9 } },
    series: [{ type: 'bar', data: [42124, 11143].map(v => Math.round(v * dataFactor)), itemStyle: { color: '#e74c3c' }, barWidth: 15, label: { show: true, position: 'right', fontSize: 9 } }]
  });

  const getEffRightOption = () => ({
    title: { text: '培训后P均单产', textStyle: { fontSize: 10 } },
    tooltip: { trigger: 'axis' },
    grid: { left: '3%', right: '5%', bottom: '10%', top: '25%', containLabel: true },
    xAxis: { type: 'category', data: ['1P', '2P', '3P', '4P', '5P', '6P'], axisLabel: { fontSize: 8 } },
    yAxis: { type: 'value', axisLabel: { fontSize: 8 } },
    series: [{ type: 'bar', data: [41874, 30456, 55789, 39365, 20002, 52233].map(v => Math.round(v * dataFactor)), itemStyle: { color: '#e74c3c' }, barWidth: 12, label: { show: true, position: 'top', fontSize: 9 } }]
  });

  return (
    <div className="ve-v1-isolated">
      <div className="container">
        {/* Filters */}
        <section className="filters">
          <div className="filters-logo">
            <img src="/assets/logo.png" alt="Logo" style={{ height: 80 }} onError={(e) => (e.currentTarget.style.display = 'none')} />
          </div>
          <div className="filters-grid-wrapper">
            <div className="filters-grid">
              {[
                { label: 'Year', key: 'year', opts: ['2025', '2024'] },
                { label: 'Quarter', key: 'quarter', opts: ['Q1', 'Q2', 'Q3', 'Q4'] },
                { label: 'Period', key: 'period', opts: ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8', 'P9', 'P10', 'P11', 'P12', 'P13'] },
                { label: 'Pillar', key: 'pillar', opts: [] },
                { label: '线上/线下', key: 'channelType', opts: ['线上', '线下', 'RTM', '经销商', '直营', 'NKA新零售'] },
                { label: '客户类别', key: 'customerType', opts: ['VIP客户', '普通客户'] },
                { label: '渠道分类', key: 'channelCat', opts: [] },
                { label: '重点城市', key: 'city', opts: [] }
              ].map(f => (
                <div className="filter-item" key={f.key}>
                  <label className="filter-label">{f.label}</label>
                  <select className="filter-select" value={(filters as any)[f.key]} onChange={(e) => handleFilterChange(f.key, e.target.value)}>
                    <option value="all">所有</option>
                    {f.opts.map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
              ))}
            </div>
            <div className="filters-grid">
              {[
                { label: '大区', key: 'region', opts: ['华东大区', '华南大区', '华北大区'] },
                { label: '小区', key: 'subRegion', opts: [] },
                { label: '客户 MDM', key: 'mdm', opts: [] },
                { label: '门店级别', key: 'storeLevel', opts: [] },
                { label: 'Sales Reps', key: 'salesRep', opts: [] },
                { label: '重点品', key: 'keyProduct', opts: [] },
                { label: 'Dry vs. Wet', key: 'dryWet', opts: [] }
              ].map(f => (
                <div className="filter-item" key={f.key}>
                  <label className="filter-label">{f.label}</label>
                  <select className="filter-select" value={(filters as any)[f.key]} onChange={(e) => handleFilterChange(f.key, e.target.value)}>
                    <option value="all">所有</option>
                    {f.opts.map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Row 1 */}
        <section className="row row-1">
          {/* 所有教育 */}
          <div className="card">
            <div className="card-header"><span className="card-title">所有教育</span></div>
            <div className="card-body">
              <div className="edu-kpis">
                <KPIItem label="目标场次" value={data ? data.all.target : 20508 * dataFactor} theme="red-theme" trend="up" trendVal="22.3%" />
                <KPIItem label="实际场次" value={data ? data.all.actual : 12513 * dataFactor} theme="red-theme" trend="up" trendVal="32.7%" />
                <KPIItem label="教育人数" value={data ? data.all.person : 35789 * dataFactor} theme="red-theme" trend="down" trendVal="12.4%" />
              </div>
              <ProgressBar label="达成率" value={data ? data.all.ach : 60.2} factor={dataFactor} theme="red-bg" trend="up" trendVal="34.5%" />
              <div className="chart-actions-inline">
                <div className="toggle-group">
                  <button className={`filter-btn ${allDim === 'session' ? 'active' : ''}`} onClick={() => setAllDim('session')}>场次</button>
                  <button className={`filter-btn ${allDim === 'person' ? 'active' : ''}`} onClick={() => setAllDim('person')}>人数</button>
                </div>
              </div>
              <div className="chart-box">
                <ReactECharts
                  option={getTrendOption('#e74c3c', '#f39c12', allDim)}
                  onEvents={{ 'click': handleTrendClick }}
                  style={{ height: '100%' }}
                />
              </div>
            </div>
          </div>

          {/* 午餐培训 */}
          <div className="card">
            <div className="card-header"><span className="card-title">午餐培训</span></div>
            <div className="card-body">
              <div className="edu-kpis">
                <KPIItem label="目标场次" value={data ? data.lunch.target : 20114 * dataFactor} theme="orange-theme" trend="up" trendVal="52.6%" />
                <KPIItem label="实际场次" value={data ? data.lunch.actual : 45007 * dataFactor} theme="orange-theme" trend="down" trendVal="11.2%" />
                <KPIItem label="教育人数" value={data ? data.lunch.person : 30457 * dataFactor} theme="orange-theme" trend="up" trendVal="45.7%" />
              </div>
              <ProgressBar label="达成率" value={data ? data.lunch.ach : 48.7} factor={dataFactor} theme="orange-bg" trend="up" trendVal="12.3%" />
              <div className="chart-actions-inline">
                <div className="toggle-group">
                  <button className={`filter-btn ${lunchDim === 'session' ? 'active' : ''}`} onClick={() => setLunchDim('session')}>场次</button>
                  <button className={`filter-btn ${lunchDim === 'person' ? 'active' : ''}`} onClick={() => setLunchDim('person')}>人数</button>
                </div>
              </div>
              <div className="chart-box">
                <ReactECharts
                  option={getTrendOption('#f39c12', '#e74c3c', lunchDim)}
                  onEvents={{ 'click': handleTrendClick }}
                  style={{ height: '100%' }}
                />
              </div>
            </div>
          </div>

          {/* 沙龙培训 */}
          <div className="card">
            <div className="card-header"><span className="card-title">沙龙培训</span></div>
            <div className="card-body">
              <div className="edu-kpis">
                <KPIItem label="目标场次" value={data ? data.salon.target : 78000 * dataFactor} theme="green-theme" trend="down" trendVal="10.6%" />
                <KPIItem label="实际场次" value={data ? data.salon.actual : 80102 * dataFactor} theme="green-theme" trend="up" trendVal="36.8%" />
                <KPIItem label="教育人数" value={data ? data.salon.person : 99856 * dataFactor} theme="green-theme" trend="down" trendVal="21.9%" />
              </div>
              <ProgressBar label="达成率" value={data ? data.salon.ach : 88.5} factor={dataFactor} theme="green-bg" trend="up" trendVal="5.6%" />
              <div className="chart-actions-inline">
                <div className="toggle-group">
                  <button className={`filter-btn ${salonDim === 'session' ? 'active' : ''}`} onClick={() => setSalonDim('session')}>场次</button>
                  <button className={`filter-btn ${salonDim === 'person' ? 'active' : ''}`} onClick={() => setSalonDim('person')}>人数</button>
                </div>
              </div>
              <div className="chart-box">
                <ReactECharts
                  option={getTrendOption('#27ae60', '#3498db', salonDim)}
                  onEvents={{ 'click': handleTrendClick }}
                  style={{ height: '100%' }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Row 2 */}
        <section className="row row-2">
          <div className="card">
            <div className="card-header">
              <span className="card-title">渠道视角</span>
              <div className="card-actions" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <select className="filter-select card-filter" value={channelSubFilter} onChange={(e) => setChannelSubFilter(e.target.value)} style={{ height: 24, fontSize: 11 }}>
                  <option value="all">客户类别: 所有</option>
                  <option value="vip">VIP客户</option>
                  <option value="regular">普通客户</option>
                </select>
                <div className="toggle-group">
                  <button className={`filter-btn ${channelDim === 'session' ? 'active' : ''}`} onClick={() => setChannelDim('session')}>场次</button>
                  <button className={`filter-btn ${channelDim === 'person' ? 'active' : ''}`} onClick={() => setChannelDim('person')}>人数</button>
                </div>
              </div>
            </div>
            <div className="card-body">
              <div className="chart-box">
                <ReactECharts
                  option={getChannelOption()}
                  onEvents={{
                    'click': (params: any) => {
                      console.log('Channel Chart Clicked:', params);
                      if (params.name) {
                        const newType = filters.channelType === params.name ? 'all' : params.name;
                        console.log('Setting ChannelType Filter to:', newType);
                        handleFilterChange('channelType', newType);
                      }
                    }
                  }}
                  style={{ height: '100%' }}
                />
              </div>
            </div>
          </div>
          <div className="card">
            <div className="card-header">
              <span className="card-title">VET覆盖</span>
              <div className="toggle-group">
                <button className={`filter-btn ${vetDim === 'person' ? 'active' : ''}`} onClick={() => setVetDim('person')}>人数</button>
                <button className={`filter-btn ${vetDim === 'rate' ? 'active' : ''}`} onClick={() => setVetDim('rate')}>覆盖率</button>
              </div>
            </div>
            <div className="card-body">
              <div className="chart-box">
                <ReactECharts option={getVETCoverageOption()} style={{ height: '100%' }} />
              </div>
            </div>
          </div>
          <div className="card">
            <div className="card-header"><span className="card-title">培训有效性</span></div>
            <div className="card-body">
              <div className="eff-container">
                <div style={{ height: 180 }}>
                  <ReactECharts
                    option={getEffLeftOption()}
                    style={{ height: '100%' }}
                  />
                </div>
                <div style={{ height: 180 }}>
                  <ReactECharts
                    option={getEffRightOption()}
                    onEvents={{ 'click': handleTrendClick }}
                    style={{ height: '100%' }}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Row 3 */}
        <section className="row row-3">
          <div className="card">
            <div className="card-header">
              <span className="card-title">详细表格</span>
              <div className="card-actions">
                <div className="toggle-group">
                  {['customer', 'channel', 'level', 'region', 'store'].map(d => (
                    <button key={d} className={`filter-btn ${tableDim === d ? 'active' : ''}`} onClick={() => setTableDim(d)}>
                      {d === 'customer' ? '客户类别' : d === 'channel' ? '客户渠道' : d === 'level' ? '门店级别' : d === 'region' ? '大区x分级' : '门店'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="card-body">
              <div className="data-table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th rowSpan={2}>大区</th><th colSpan={4}>培训执行</th><th colSpan={2}>培训覆盖</th><th colSpan={4}>培训有效性</th>
                    </tr>
                    <tr>
                      <th>目标场次</th><th>达成场次</th><th>达成率</th><th>最近阶段</th>
                      <th>覆盖VET</th><th>覆盖率</th>
                      <th>12m单产</th><th>1P单产</th><th>3P单产</th><th>5P单产</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tableData.map(row => (
                      <tr key={row.name}>
                        <td>{row.name}</td>
                        <td>{Math.round(row.target * dataFactor).toLocaleString()}</td>
                        <td>{Math.round(row.actual * dataFactor).toLocaleString()}</td>
                        <td>{((row.actual / row.target) * 100).toFixed(1)}%</td>
                        <td>{row.stage}</td>
                        <td>{Math.round(row.vet * dataFactor).toLocaleString()}</td>
                        <td>{row.rate}</td>
                        <td>{Math.round(row.p12m * dataFactor).toLocaleString()}</td>
                        <td>{Math.round(row.p1 * dataFactor).toLocaleString()}</td>
                        <td>{Math.round(row.p3 * dataFactor).toLocaleString()}</td>
                        <td>{Math.round(row.p5 * dataFactor).toLocaleString()}</td>
                      </tr>
                    ))}
                    <tr className="total-row">
                      <td>总计</td>
                      <td>{Math.round(20508 * dataFactor).toLocaleString()}</td>
                      <td>{Math.round(12513 * dataFactor).toLocaleString()}</td>
                      <td>60.2%</td>
                      <td>-</td>
                      <td>{Math.round(35789 * dataFactor).toLocaleString()}</td>
                      <td>68.5%</td>
                      <td>{Math.round(42124 * dataFactor).toLocaleString()}</td>
                      <td>{Math.round(41874 * dataFactor).toLocaleString()}</td>
                      <td>{Math.round(55789 * dataFactor).toLocaleString()}</td>
                      <td>{Math.round(52233 * dataFactor).toLocaleString()}</td>
                    </tr>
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

// 辅助组件
const KPIItem: React.FC<{ label: string, value: number, theme: string, trend: 'up' | 'down', trendVal: string }> = ({ label, value, theme, trend, trendVal }) => (
  <div className="edu-kpi-item">
    <div className="kpi-label">{label}</div>
    <div className={`kpi-val ${theme}`}>{Math.round(value).toLocaleString()}</div>
    <div className="kpi-compare">vs LP <span className={trend === 'up' ? 'trend-up' : 'trend-down'}>{trend === 'up' ? '▲' : '▼'}{trendVal}</span></div>
  </div>
);

const ProgressBar: React.FC<{ label: string, value: number, factor: number, theme: string, trend: 'up' | 'down', trendVal: string }> = ({ label, value, factor, theme, trend, trendVal }) => {
  const displayVal = Math.min(100, value * factor).toFixed(1);
  return (
    <div className="progress-container">
      <div className="progress-label-box">
        <div className="kpi-label">{label}</div>
        <div className="progress-compare"><span className={trend === 'up' ? 'trend-up' : 'trend-down'}>{trend === 'up' ? '▲' : '▼'}{trendVal}</span> vs LP</div>
      </div>
      <div className="progress-bar-bg"><div className={`progress-bar-fill ${theme}`} style={{ width: `${displayVal}%` }}></div></div>
      <div className="progress-val-box">
        <div className="progress-text">{displayVal}%</div>
      </div>
    </div>
  );
};

export default VetEducation;
