import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { maintenanceService, MaintenanceLog, MaintenanceTask } from '../services/maintenanceService';

const Maintenance: React.FC<any> = ({ user }) => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<'overview' | 'execute'>('overview');
    const [tasks] = useState<MaintenanceTask[]>(maintenanceService.getTasks());
    const [selectedTaskId, setSelectedTaskId] = useState('');
    const [description, setDescription] = useState('');
    const [impact, setImpact] = useState('No Impact');
    const [status, setStatus] = useState<'Active' | 'In Progress' | 'Completed'>('Active');
    const [startTime, setStartTime] = useState<string | null>(null);
    const [logs, setLogs] = useState<MaintenanceLog[]>(maintenanceService.getLogs());
    const [error, setError] = useState('');

    const handleStart = () => {
        setStatus('In Progress');
        setStartTime(new Date().toISOString());
    };

    const handleComplete = () => {
        if (description.length < 20) {
            setError('Work description must be at least 20 characters.');
            return;
        }

        const endTime = new Date().toISOString();
        const duration = maintenanceService.calculateDuration(startTime!, endTime);

        const newLog: MaintenanceLog = {
            taskId: selectedTaskId || 'MT-UNK',
            operator: user?.name || 'Operator 01',
            status: 'Completed',
            startTime: startTime!,
            endTime,
            duration,
            description,
            productionImpact: impact
        };

        maintenanceService.addLog(newLog);
        setLogs(maintenanceService.getLogs());

        // Reset form
        setStatus('Active');
        setStartTime(null);
        setDescription('');
        setImpact('No Impact');
        setSelectedTaskId('');
        setError('');
        setActiveTab('overview');
    };

    return (
        <div className="stitch-page">
            <header className="stitch-topbar">
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <button className="stitch-btn-outline" onClick={() => navigate('/dashboard')} style={{ padding: '0.4rem 0.8rem', fontSize: '0.7rem' }}>
                        ← BACK TO DASHBOARD
                    </button>
                    <div style={{ height: '24px', width: '1px', background: 'var(--border-subtle)' }}></div>
                    <div>
                        <div style={{ fontWeight: 'bold', fontSize: '1.1rem', letterSpacing: '0.5px' }}>MAINTENANCE CENTER</div>
                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.7rem', fontWeight: 'bold', textTransform: 'uppercase' }}>Operational Readiness</div>
                    </div>
                </div>
            </header>

            <div style={{ padding: '2rem' }}>
                <div style={{ display: 'flex', background: 'rgba(0,0,0,0.2)', padding: '0.3rem', borderRadius: '10px', marginBottom: '2rem', width: 'fit-content' }}>
                    <button
                        className="stitch-btn-primary"
                        style={{ minWidth: '150px', background: activeTab === 'overview' ? 'var(--accent-blue)' : 'transparent', boxShadow: activeTab === 'overview' ? '' : 'none' }}
                        onClick={() => setActiveTab('overview')}
                    >
                        OVERVIEW
                    </button>
                    <button
                        className="stitch-btn-primary"
                        style={{ minWidth: '180px', background: activeTab === 'execute' ? 'var(--accent-blue)' : 'transparent', boxShadow: activeTab === 'execute' ? '' : 'none' }}
                        onClick={() => setActiveTab('execute')}
                    >
                        EXECUTE MAINTENANCE
                    </button>
                </div>

                {activeTab === 'overview' ? (
                    <div className="stitch-card">
                        <h3 style={{ marginBottom: '1.5rem' }}>Recent Maintenance Logs</h3>
                        {logs.length === 0 ? (
                            <p style={{ color: 'var(--text-secondary)' }}>No logs found.</p>
                        ) : (
                            <div style={{ overflowX: 'auto' }}>
                                <table className="stitch-table">
                                    <thead>
                                        <tr>
                                            <th>Task ID</th>
                                            <th>Operator</th>
                                            <th>Duration</th>
                                            <th>Impact</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {logs.map((log, i) => (
                                            <tr key={i}>
                                                <td style={{ fontWeight: '700' }}>{log.taskId}</td>
                                                <td>{log.operator}</td>
                                                <td>{log.duration}</td>
                                                <td>
                                                    <span className="stitch-badge" style={{ borderColor: log.productionImpact === 'No Impact' ? 'var(--accent-green)' : 'var(--accent-yellow)', color: log.productionImpact === 'No Impact' ? 'var(--accent-green)' : 'var(--accent-yellow)', background: 'transparent' }}>
                                                        {log.productionImpact}
                                                    </span>
                                                </td>
                                                <td>
                                                    <span className="stitch-badge" style={{ background: 'var(--accent-green)', color: 'white', borderColor: 'transparent' }}>{log.status}</span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="stitch-card" style={{ maxWidth: '800px' }}>
                        <h3 style={{ marginBottom: '2rem' }}>Execute Maintenance Task</h3>

                        <div style={{ display: 'flex', gap: '2rem', marginBottom: '2rem' }}>
                            <div style={{ flex: 1 }}>
                                <label style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 'bold', marginBottom: '0.5rem', display: 'block' }}>Select Task</label>
                                <select
                                    className="stitch-input"
                                    style={{ width: '100%' }}
                                    value={selectedTaskId}
                                    onChange={(e) => setSelectedTaskId(e.target.value)}
                                    disabled={status !== 'Active'}
                                >
                                    <option value="">Select a task...</option>
                                    {tasks.map(t => <option key={t.id} value={t.id}>{t.id} - {t.title}</option>)}
                                </select>
                            </div>
                            <div style={{ flex: 1 }}>
                                <label style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 'bold', marginBottom: '0.5rem', display: 'block' }}>Production Impact</label>
                                <select
                                    className="stitch-input"
                                    style={{ width: '100%' }}
                                    value={impact}
                                    onChange={(e) => setImpact(e.target.value)}
                                    disabled={status === 'Completed'}
                                >
                                    <option>No Impact</option>
                                    <option>Delayed Meters</option>
                                    <option>Blocked Temperature Loop</option>
                                    <option>Blocked High Flow Loop</option>
                                </select>
                            </div>
                        </div>

                        <div style={{ marginBottom: '2rem' }}>
                            <label style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 'bold', marginBottom: '0.5rem', display: 'block' }}>Work Description</label>
                            <textarea
                                className="stitch-input"
                                style={{ width: '100%', minHeight: '120px', resize: 'vertical' }}
                                placeholder="Detail the work performed (min 20 characters)..."
                                value={description}
                                onChange={(e) => {
                                    setDescription(e.target.value);
                                    if (e.target.value.length >= 20) setError('');
                                }}
                                disabled={status === 'Completed'}
                            ></textarea>
                            {error && <div style={{ color: 'var(--accent-yellow)', fontSize: '0.8rem', marginTop: '0.5rem', fontWeight: 'bold' }}>{error}</div>}
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '2rem' }}>
                            <div style={{ flex: 1 }}>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Status</div>
                                <div style={{ fontWeight: 'bold', color: status === 'In Progress' ? 'var(--accent-yellow)' : 'var(--text-primary)' }}>{status.toUpperCase()}</div>
                            </div>

                            <div style={{ display: 'flex', gap: '1rem' }}>
                                {status === 'Active' && (
                                    <button className="stitch-btn-primary" style={{ minWidth: '150px' }} onClick={handleStart} disabled={!selectedTaskId}>
                                        START MAINTENANCE
                                    </button>
                                )}
                                {status === 'In Progress' && (
                                    <button className="stitch-btn-primary" style={{ minWidth: '150px', background: 'var(--accent-green)', boxShadow: '0 4px 10px rgba(76, 175, 80, 0.3)' }} onClick={handleComplete}>
                                        COMPLETE & LOG
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Maintenance;
