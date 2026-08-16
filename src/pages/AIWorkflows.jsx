import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import Modal from '../components/Modal';
import { apiClient } from '../services/apiClient';
import {
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Clock,
  AlertCircle,
  ArrowUpRight,
  Zap,
  Mail,
  FileSearch,
  GitMerge,
  Send,
} from 'lucide-react';

const ICON_MAP = {
  Mail,
  FileSearch,
  GitMerge,
  Send,
  Zap,
};

const STATUS_MAP = {
  active: { label: 'Active', className: 'auto-matched', icon: CheckCircle2 },
  paused: { label: 'Paused', className: 'needs-review', icon: Pause },
  error: { label: 'Error', className: 'draft-staged', icon: AlertCircle },
};

function WorkflowCard({ wf, delay }) {
  const [expanded, setExpanded] = useState(false);
  const st = STATUS_MAP[wf.status] || STATUS_MAP.active;
  const IconComponent = ICON_MAP[wf.icon] || Zap;

  return (
    <div className="dash-wf-card dash-animate-in" style={{ animationDelay: `${delay}s` }}>
      <div className="dash-wf-card-top" onClick={() => setExpanded(!expanded)}>
        <div className="dash-wf-icon-wrap">
          <IconComponent size={20} />
        </div>
        <div className="dash-wf-info">
          <h3 className="dash-wf-name">{wf.name}</h3>
          <p className="dash-wf-desc">{wf.desc}</p>
        </div>
        <span className={`status-badge ${st.className}`}>
          <st.icon size={11} style={{ marginRight: 4 }} />
          {st.label}
        </span>
      </div>

      <div className="dash-wf-metrics">
        <div className="dash-wf-metric">
          <span className="dash-wf-metric-val">{wf.runs?.toLocaleString() || 0}</span>
          <span className="dash-wf-metric-label">Total Runs</span>
        </div>
        <div className="dash-wf-metric">
          <span className="dash-wf-metric-val">{wf.success_rate || 100}%</span>
          <span className="dash-wf-metric-label">Success Rate</span>
        </div>
        <div className="dash-wf-metric">
          <span className="dash-wf-metric-val">{wf.last_run || 'Never'}</span>
          <span className="dash-wf-metric-label">Last Run</span>
        </div>
      </div>

      {/* Step Pipeline */}
      <div className="dash-wf-pipeline">
        {wf.steps && wf.steps.map((step, i) => (
          <React.Fragment key={step}>
            <div className="dash-wf-step">
              <div className="dash-wf-step-dot" />
              <span>{step}</span>
            </div>
            {i < wf.steps.length - 1 && <div className="dash-wf-step-line" />}
          </React.Fragment>
        ))}
      </div>

      <div className="dash-wf-actions">
        {wf.status === 'active' ? (
          <button className="dash-wf-btn pause"><Pause size={13} /> Pause</button>
        ) : (
          <button className="dash-wf-btn play"><Play size={13} /> Resume</button>
        )}
        <button className="dash-wf-btn restart"><RotateCcw size={13} /> Rerun</button>
        <button className="dash-wf-btn logs">View Logs <ArrowUpRight size={12} /></button>
      </div>
    </div>
  );
}

export default function AIWorkflows() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [wfName, setWfName] = useState('');
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWorkflows();
  }, []);

  const fetchWorkflows = async () => {
    setLoading(true);
    const res = await apiClient.get('/workflows');
    if (res.data) setWorkflows(res.data);
    setLoading(false);
  };

  const handleCreateWorkflow = async () => {
    if (!wfName) {
      toast.error('Workflow name is required.');
      return;
    }
    const t = toast.loading('Compiling workflow DAG...');
    
    const payload = {
      name: wfName,
      desc: 'Custom user-defined workflow pipeline.',
      icon: 'Zap',
      steps: ['Trigger Event', 'Process Data', 'Action execution']
    };

    const res = await apiClient.post('/workflows', payload);
    
    if (res.error) {
      toast.error(`Failed to deploy: ${res.error}`, { id: t });
    } else {
      toast.success(`${wfName} workflow deployed successfully!`, { id: t });
      setIsModalOpen(false);
      setWfName('');
      fetchWorkflows();
    }
  };

  return (
    <>
      <header className="dash-header">
        <div className="dash-header-left">
          <h1>AI Workflows</h1>
          <p>Autonomous processing pipelines powered by Gemini</p>
        </div>
        <div className="dash-header-actions">
          <button className="dash-btn-webhook" onClick={() => setIsModalOpen(true)}>
            <Zap size={14} /> Create Workflow
          </button>
        </div>
      </header>

      {/* Summary stats */}
      <div className="dash-stats-row dash-stats-4">
        <div className="dash-stat-card dash-animate-in" style={{ animationDelay: '0.05s' }}>
          <div className="dash-stat-label">TOTAL WORKFLOWS</div>
          <div className="dash-stat-value">4</div>
          <div className="dash-stat-sub positive">All systems operational</div>
        </div>
        <div className="dash-stat-card dash-animate-in" style={{ animationDelay: '0.1s' }}>
          <div className="dash-stat-label">TOTAL PIPELINE RUNS</div>
          <div className="dash-stat-value">3,274</div>
          <div className="dash-stat-sub positive">+486 this week</div>
        </div>
        <div className="dash-stat-card dash-animate-in" style={{ animationDelay: '0.15s' }}>
          <div className="dash-stat-label">AVG SUCCESS RATE</div>
          <div className="dash-stat-value">99.4%</div>
          <div className="dash-stat-sub positive">+0.2% improvement</div>
        </div>
        <div className="dash-stat-card dash-animate-in" style={{ animationDelay: '0.2s' }}>
          <div className="dash-stat-label">AI TOKENS USED</div>
          <div className="dash-stat-value">2.1M</div>
          <div className="dash-stat-sub">Monthly Gemini usage</div>
        </div>
      </div>

      {/* Workflow Cards */}
      <div className="dash-wf-grid">
        {workflows.length === 0 && !loading && (
          <div style={{ padding: '24px', color: 'var(--dash-text-muted)', fontSize: '14px', gridColumn: '1 / -1', textAlign: 'center' }}>
            No workflows deployed. Click "Create Workflow" to get started.
          </div>
        )}
        {workflows.map((wf, i) => (
          <WorkflowCard key={wf.id} wf={wf} delay={0.1 + i * 0.08} />
        ))}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create AI Workflow">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', color: 'var(--dash-text-secondary)', marginBottom: '8px' }}>Workflow Name</label>
            <input 
              type="text" 
              value={wfName}
              onChange={(e) => setWfName(e.target.value)}
              style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', padding: '10px 12px', borderRadius: '8px', color: '#fff', outline: 'none' }} 
              placeholder="e.g. Invoice OCR Pipeline"
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '12px', color: 'var(--dash-text-secondary)', marginBottom: '8px' }}>Trigger Event</label>
            <select 
              style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', padding: '10px 12px', borderRadius: '8px', color: '#fff', outline: 'none', appearance: 'none' }} 
            >
              <option value="upload">On Document Upload</option>
              <option value="email">On Email Received</option>
              <option value="schedule">Scheduled (Cron)</option>
            </select>
          </div>
          <button 
            onClick={handleCreateWorkflow}
            style={{ marginTop: '8px', width: '100%', background: 'var(--dash-accent-purple)', color: '#fff', border: 'none', padding: '12px', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}
          >
            Deploy Workflow
          </button>
        </div>
      </Modal>
    </>
  );
}
