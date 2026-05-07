import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { apiGetPieChart } from '../api';
import styles from './HomePage.module.css';

const COLORS = [
  '#b8f73d', '#4dffb4', '#4db8ff', '#ff8c4d',
  '#ff4daa', '#c44dff', '#ffd74d', '#4dffd2',
];

function CustomTooltip({ active, payload }) {
  if (active && payload && payload.length) {
    const { name, value } = payload[0];
    return (
      <div className={styles.tooltip}>
        <p className={styles.tooltipLabel}>{name}</p>
        <p className={styles.tooltipVal}>{Number(value).toFixed(2)} <span>CO₂e</span></p>
      </div>
    );
  }
  return null;
}

export default function HomePage() {
  const navigate = useNavigate();
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const org = (() => {
    try { return JSON.parse(localStorage.getItem('org')) || {}; }
    catch { return {}; }
  })();

  useEffect(() => {
    apiGetPieChart()
      .then((res) => {
        if (res.data) {
          const mapped = res.data.map((row) => ({
            name: row.source_type,
            value: parseFloat(row.total_emissions),
          }));
          setChartData(mapped);
        } else {
          setError('Failed to load emissions data.');
        }
      })
      .catch(() => setError('Network error. Is the backend running?'))
      .finally(() => setLoading(false));
  }, []);

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('org');
    navigate('/signin');
  }

  const totalEmissions = chartData.reduce((sum, d) => sum + d.value, 0);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.logo}>
          <span className={styles.logoAccent}>SD</span> Carbon Tracker
        </div>
        <div className={styles.headerRight}>
          <span className={styles.orgName}>{org.organization_name || 'Organization'}</span>
          <button className={styles.logoutBtn} onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.hero}>
          <div className={styles.heroTag}>LAST 30 DAYS // EMISSION ANALYSIS</div>
          <h1 className={styles.heroTitle}>Emission Sources<br />Breakdown</h1>
          <p className={styles.heroSub}>
            Distribution of total CO₂ equivalent emissions by source for the previous month.
          </p>
        </div>

        <div className={styles.chartSection}>
          {loading && (
            <div className={styles.loading}>
              <span className={styles.loadingDot} />
              <span className={styles.loadingDot} />
              <span className={styles.loadingDot} />
              <p>Fetching emissions data...</p>
            </div>
          )}

          {error && !loading && (
            <div className={styles.errorBox}>{error}</div>
          )}

          {!loading && !error && chartData.length === 0 && (
            <div className={styles.emptyBox}>
              No emission records found for the last month.
            </div>
          )}

          {!loading && !error && chartData.length > 0 && (
            <div className={styles.chartWrap}>
              <div className={styles.totalBadge}>
                <span className={styles.totalNum}>{totalEmissions.toFixed(0)}</span>
                <span className={styles.totalLabel}>Total CO₂e (last month)</span>
              </div>

              <ResponsiveContainer width="100%" height={420}>
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={100}
                    outerRadius={170}
                    paddingAngle={3}
                    dataKey="value"
                    animationBegin={0}
                    animationDuration={800}
                  >
                    {chartData.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                        stroke="transparent"
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend
                    formatter={(value) => (
                      <span style={{ color: '#f0f0f0', fontFamily: 'Space Mono, monospace', fontSize: '0.78rem' }}>
                        {value}
                      </span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>

              <div className={styles.sourceGrid}>
                {chartData.map((item, i) => (
                  <div key={item.name} className={styles.sourceCard}>
                    <span
                      className={styles.sourceDot}
                      style={{ background: COLORS[i % COLORS.length] }}
                    />
                    <div>
                      <p className={styles.sourceName}>{item.name}</p>
                      <p className={styles.sourceVal}>
                        {item.value.toFixed(2)} CO₂e &nbsp;
                        <span className={styles.sourcePct}>
                          ({((item.value / totalEmissions) * 100).toFixed(1)}%)
                        </span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
