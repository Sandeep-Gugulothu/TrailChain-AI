import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Activity, AlertTriangle, CheckCircle, TrendingUp, Users, FileText } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import './App.css';

const API_URL = 'http://localhost:3001';

function App() {
  const [selectedStudy, setSelectedStudy] = React.useState('1');

  const { data: studies } = useQuery({
    queryKey: ['studies'],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/studies`);
      return res.json();
    }
  });

  const { data: cdcData, isLoading: cdcLoading, error: cdcError } = useQuery({
    queryKey: ['cdc', selectedStudy],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/cdc?studyId=${selectedStudy}`);
      return res.json();
    }
  });

  const { data: risks } = useQuery({
    queryKey: ['risks', selectedStudy],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/analytics/risks?studyId=${selectedStudy}`);
      return res.json();
    }
  });

  const { data: insights } = useQuery({
    queryKey: ['insights', selectedStudy],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/analytics/insights?studyId=${selectedStudy}`);
      return res.json();
    }
  });

  const { data: tasksData } = useQuery({
    queryKey: ['tasks', selectedStudy],
    queryFn: async () => {
      const res = await fetch(`${API_URL}/api/tasks?studyId=${selectedStudy}`);
      return res.json();
    }
  });

  const queryData = cdcData?.queries ? [
    { name: '0-30 days', value: cdcData.queries['0-30'], fill: '#10b981' },
    { name: '31-60 days', value: cdcData.queries['31-60'], fill: '#f59e0b' },
    { name: '60+ days', value: cdcData.queries['60+'], fill: '#ef4444' }
  ] : [];

  const topRisks = risks?.slice(0, 5) || [];

  if (cdcLoading) {
    return (
      <div className="app">
        <header className="header">
          <div className="header-content">
            <h1>🔬 TrialChain AI</h1>
            <p>Loading clinical trial data...</p>
          </div>
        </header>
        <main className="main" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⏳</div>
            <h2>Ingesting 11,206 records...</h2>
            <p style={{ color: '#94a3b8' }}>This may take 5-10 seconds</p>
          </div>
        </main>
      </div>
    );
  }

  if (cdcError) {
    return (
      <div className="app">
        <header className="header">
          <div className="header-content">
            <h1>🔬 TrialChain AI</h1>
            <p>Error loading data</p>
          </div>
        </header>
        <main className="main" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>❌</div>
            <h2>Failed to load data</h2>
            <p style={{ color: '#94a3b8' }}>Make sure API server is running on port 3001</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h1>🔬 TrialChain AI</h1>
              <p>Decentralized Clinical Trial Intelligence Platform</p>
            </div>
            <div style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
              <div>
                <label style={{ fontSize: '0.85rem', marginRight: '0.5rem' }}>Study:</label>
                <select 
                  value={selectedStudy} 
                  onChange={(e) => setSelectedStudy(e.target.value)}
                  style={{ 
                    padding: '0.5rem 1rem', 
                    borderRadius: '8px', 
                    border: '2px solid #475569',
                    background: '#1e293b',
                    color: '#fff',
                    fontSize: '1rem',
                    cursor: 'pointer'
                  }}
                >
                  {studies?.map((study: string) => (
                    <option key={study} value={study}>Study {study}</option>
                  ))}
                </select>
              </div>
              <div style={{ textAlign: 'right', fontSize: '0.9rem', opacity: 0.8 }}>
                <div>🟢 Live</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="main">
        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#3b82f6' }}>
              <FileText size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">{cdcData?.metadata.total_records.toLocaleString() || '0'}</div>
              <div className="stat-label">Total Records</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#10b981' }}>
              <Users size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">{cdcData?.sites.length || '0'}</div>
              <div className="stat-label">Active Sites</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#f59e0b' }}>
              <Activity size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">{cdcData?.subjects.length || '0'}</div>
              <div className="stat-label">Subjects</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: cdcData?.metadata.data_quality_score === 100 ? '#10b981' : '#ef4444' }}>
              <CheckCircle size={24} />
            </div>
            <div className="stat-content">
              <div className="stat-value">{cdcData?.metadata.data_quality_score || '0'}/100</div>
              <div className="stat-label">Data Quality</div>
            </div>
          </div>
        </div>

        {/* Charts Row */}
        <div className="charts-grid">
          <div className="chart-card">
            <h3>Query Age Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={queryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {queryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-card">
            <h3>Top 5 High-Risk Sites</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topRisks}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="site" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="score" fill="#ef4444" name="Risk Score" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Insights Section */}
        <div className="insights-section">
          <h2><TrendingUp size={24} /> Predictive Insights</h2>
          <div className="insights-grid">
            {insights?.slice(0, 3).map((insight: any, idx: number) => (
              <div key={idx} className={`insight-card severity-${insight.severity}`}>
                <div className="insight-header">
                  <AlertTriangle size={20} />
                  <span className="insight-badge">{insight.severity.toUpperCase()}</span>
                </div>
                <h4>{insight.title}</h4>
                <p>{insight.description}</p>
                <div className="insight-footer">
                  <span>Confidence: {Math.round(insight.confidence * 100)}%</span>
                  <span>{insight.type}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tasks Section */}
        <div className="tasks-section">
          <h2>📋 Prioritized Tasks</h2>
          <div className="tasks-summary">
            <div className="task-stat">
              <span className="task-label">Total Tasks:</span>
              <span className="task-value">{tasksData?.tasks.length || 0}</span>
            </div>
            <div className="task-stat">
              <span className="task-label">Total Hours:</span>
              <span className="task-value">{tasksData?.workload.totalHours || 0}h</span>
            </div>
            <div className="task-stat">
              <span className="task-label">Urgent:</span>
              <span className="task-value urgent">{tasksData?.workload.urgentHours || 0}h</span>
            </div>
          </div>
          <div className="tasks-list">
            {tasksData?.tasks.slice(0, 5).map((task: any, idx: number) => (
              <div key={idx} className={`task-item priority-${task.priority}`}>
                <div className="task-header">
                  <span className={`priority-badge ${task.priority}`}>{task.priority.toUpperCase()}</span>
                  <span className="task-hours">{task.estimatedHours}h</span>
                </div>
                <h4>{task.title}</h4>
                <p>{task.description}</p>
              </div>
            ))}
          </div>
        </div>
      </main>

      <footer className="footer">
        <p>Built for AGENT ARENA Hackathon 2025 | Powered by ADK-TS + Google Gemini</p>
      </footer>
    </div>
  );
}

export default App;
