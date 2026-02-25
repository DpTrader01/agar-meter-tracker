import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { meterService } from '../services/meterService';
import { calculateTotalProgress, getCurrentStage, calculateStageProgress } from '../services/progressEngine';
import { TASK_CATALOG } from '../services/taskCatalog';
import NewMeterIntakeModal from './NewMeterIntakeModal';

/**
 * Dashboard Principal: Visualización del Pipeline de Producción V4.
 * Restaurado con la grilla completa de KPIs de proceso.
 */
const HomeDashboard: React.FC<any> = ({ user, onLogout }) => {
    const navigate = useNavigate();
    const [isIntakeModalOpen, setIsIntakeModalOpen] = useState(false);
    const [editingSerial, setEditingSerial] = useState<string | undefined>(undefined);
    const [searchQuery, setSearchQuery] = useState('');
    const [refresh, setRefresh] = useState(0);

    const allMeters = meterService.getMeters();
    const filteredMeters = allMeters.filter(m =>
        (m.Identification.id || m.Identification.serial).toLowerCase().includes(searchQuery.toLowerCase())
    );

    const getStatusColor = (percent: number) => {
        if (percent === 100) return 'var(--accent-green)';
        if (percent > 0) return 'var(--accent-yellow)';
        return 'var(--accent-gray)';
    };

    // KPI Calculations
    const activeMeters = allMeters.filter(m => calculateTotalProgress(m, TASK_CATALOG) < 100);
    const completedCount = allMeters.length - activeMeters.length;

    const inPrep = activeMeters.filter(m => getCurrentStage(m, TASK_CATALOG) === 'PREP').length;
    const inCalibration = activeMeters.filter(m => {
        const stage = getCurrentStage(m, TASK_CATALOG);
        return stage === 'LOOP_TEMP' || stage === 'LOOP_HIGHFLOW';
    }).length;
    const inShipment = activeMeters.filter(m => getCurrentStage(m, TASK_CATALOG) === 'SHIPMENT').length;

    return (
        <div className="stitch-page">
            <header className="stitch-topbar">
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ width: '40px', height: '40px', background: 'var(--accent-blue)', borderRadius: '8px', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: 'bold' }}>A</div>
                    <div>
                        <div style={{ fontWeight: 'bold', fontSize: '1.1rem', letterSpacing: '0.5px' }}>AGAR METER TRACKER</div>
                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.7rem', fontWeight: 'bold', textTransform: 'uppercase' }}>V4 PRODUCTION ENGINE</div>
                    </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <div style={{ position: 'relative' }}>
                        <input
                            type="text"
                            placeholder="Search Serials..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            style={{
                                padding: '0.5rem 1rem 0.5rem 2rem',
                                borderRadius: '20px',
                                border: '1px solid var(--border-color)',
                                background: 'var(--bg-secondary)',
                                fontSize: '0.85rem',
                                width: '200px'
                            }}
                        />
                        <svg style={{ position: 'absolute', left: '0.7rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                    </div>
                    <button className="stitch-btn-primary" onClick={() => { setEditingSerial(undefined); setIsIntakeModalOpen(true); }}>INTAKE / CONFIG</button>
                    <div className="auth-chip">
                        <div className="avatar">{(user?.name || 'O').charAt(0)}</div>
                        <span style={{ fontSize: '0.85rem', fontWeight: '600' }}>{user?.name || 'Operator 01'}</span>
                        <button onClick={onLogout} style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', marginLeft: '0.5rem', cursor: 'pointer' }} title="Logout">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><path d="M16 17l5-5-5-5"></path><path d="M21 12H9"></path></svg>
                        </button>
                    </div>
                </div>
            </header>

            <div style={{ padding: '2rem' }}>
                {/* RESTORED KPI GRID: 5 Cards with process-specific data */}
                <div className="stitch-kpi-grid" style={{ padding: 0, marginBottom: '2rem', display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '1.5rem' }}>
                    <div className="stitch-card">
                        <div className="kpi-label">Active Units</div>
                        <div className="kpi-value">{activeMeters.length}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--accent-blue)' }}>In pipeline</div>
                    </div>
                    <div className="stitch-card">
                        <div className="kpi-label">In Preparation</div>
                        <div className="kpi-value">{inPrep}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--accent-yellow)' }}>Stage: PREP</div>
                    </div>
                    <div className="stitch-card">
                        <div className="kpi-label">In Calibration</div>
                        <div className="kpi-value">{inCalibration}</div>
                        <div style={{ fontSize: '0.75rem', color: '#60a5fa' }}>TEMP / FLOW</div>
                    </div>
                    <div className="stitch-card">
                        <div className="kpi-label">Ready to Ship</div>
                        <div className="kpi-value">{inShipment}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Final QC</div>
                    </div>
                    <div className="stitch-card">
                        <div className="kpi-label">Units Released</div>
                        <div className="kpi-value" style={{ color: 'var(--accent-green)' }}>{completedCount}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--accent-green)' }}>100% DONE</div>
                    </div>
                </div>

                <div className="stitch-card">
                    <h2 style={{ marginBottom: '1.5rem' }}>Production Pipeline</h2>
                    <div style={{ overflowX: 'auto' }}>
                        <table className="stitch-table">
                            <thead>
                                <tr>
                                    <th>Serial Number</th>
                                    <th>Mode</th>
                                    <th>Prep Stage</th>
                                    <th>Temp Stage</th>
                                    <th>Flow Stage</th>
                                    <th>Ship Stage</th>
                                    <th>Weighted %</th>
                                    <th>Active Phase</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredMeters.map(meter => {
                                    const totalPercent = calculateTotalProgress(meter, TASK_CATALOG);
                                    const stage = getCurrentStage(meter, TASK_CATALOG);
                                    const prepP = calculateStageProgress(meter, 'PREP', TASK_CATALOG, 100).weightContributed;
                                    const tempP = calculateStageProgress(meter, 'LOOP_TEMP', TASK_CATALOG, 100).weightContributed;
                                    const flowP = calculateStageProgress(meter, 'LOOP_HIGHFLOW', TASK_CATALOG, 100).weightContributed;
                                    const shipP = calculateStageProgress(meter, 'SHIPMENT', TASK_CATALOG, 100).weightContributed;

                                    return (
                                        <tr key={refresh + meter.Identification.serial}>
                                            <td style={{ fontWeight: 'bold' }}>{meter.Identification.serial}</td>
                                            <td><span className="stitch-badge">{meter.Runtime_State.tempLoopMode}</span></td>
                                            <td><div className="stitch-progress-container"><div className="stitch-progress-fill" style={{ width: `${prepP}%`, background: getStatusColor(prepP) }}></div></div></td>
                                            <td>
                                                {!meter.Workflow_Configuration.hasTempLoop ? <span style={{ opacity: 0.5, fontSize: '0.7rem' }}>SKIPPED</span> :
                                                    <div className="stitch-progress-container"><div className="stitch-progress-fill" style={{ width: `${tempP}%`, background: getStatusColor(tempP) }}></div></div>}
                                            </td>
                                            <td><div className="stitch-progress-container"><div className="stitch-progress-fill" style={{ width: `${flowP}%`, background: getStatusColor(flowP) }}></div></div></td>
                                            <td><div className="stitch-progress-container"><div className="stitch-progress-fill" style={{ width: `${shipP}%`, background: getStatusColor(shipP) }}></div></div></td>
                                            <td style={{ fontWeight: 'bold' }}>{totalPercent.toFixed(1)}%</td>
                                            <td>
                                                <span className="stitch-badge" style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)' }}>
                                                    {stage.replace('_', ' ')}
                                                </span>
                                            </td>
                                            <td>
                                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                    <button className="stitch-btn-outline" onClick={() => navigate(`/meter/${meter.Identification.serial}`)}>VIEW DETAILS</button>
                                                    <button className="stitch-btn-outline" style={{ borderColor: 'var(--accent-yellow)', color: 'var(--accent-yellow)' }} onClick={() => { setEditingSerial(meter.Identification.serial); setIsIntakeModalOpen(true); }}>INTAKE</button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {isIntakeModalOpen && (
                <NewMeterIntakeModal
                    isOpen={isIntakeModalOpen}
                    initialSerial={editingSerial}
                    onClose={() => setIsIntakeModalOpen(false)}
                    onSave={() => { setRefresh(r => r + 1); setIsIntakeModalOpen(false); }}
                />
            )}
        </div>
    );
};

export default HomeDashboard;
