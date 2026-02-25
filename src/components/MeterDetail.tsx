import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Meter,
    StageCategory,
    TaskCatalogItem
} from '../services/types';
import { TASK_CATALOG } from '../services/taskCatalog';
import {
    calculateTotalProgress,
    getCurrentStage,
    calculateStageProgress,
    isMeterReleased,
    isStageLocked,
    isTaskLocked,
    canUnmarkTask
} from '../services/progressEngine';
import { getStageWeights } from '../services/workflowWeights';
import { meterService } from '../services/meterService';
import { reportService } from '../services/reportService';
import TaskListComponent from './TaskListComponent';
import TemperatureCalibrationForm from './TemperatureCalibrationForm';

const MeterDetail: React.FC = () => {
    const { meterId } = useParams<{ meterId: string }>();
    const navigate = useNavigate();

    // 1. Estado inicial dinámico V4
    const [meter, setMeter] = useState<Meter>({
        Identification: {
            serial: meterId || '',
            productType: 'MPFM',
            sysNumber: ''
        },
        Runtime_State: {
            tempLoopMode: 'NONE',
            currentTaskId: null,
            lastActivity: new Date().toISOString()
        },
        Hardware_Configuration: {
            Customer: '',
            WorkOrder: '',
            CoriolisType: 'Twin Tube (2)',
            LineSize: '',
            VenturiThroatDiameter_in: 0,
            FFDOrificeID_in: 0,
            SensorSerials: {
                OW200Sensor_S_N: '',
                CoriolisSensor_S_N: '',
                OWM300Sensor_S_N: ''
            },
            CalibrationParameters: {
                MaxFlowRate_BPD: 0,
                MaxFlowRate_m3min: 0,
                CoriolisFreq_Air_MAX_Hz: 0,
                CoriolisFreq_Oil_Hz: 0,
                CoriolisFreq_Water_MIN_Hz: 0
            }
        },
        Workflow_Configuration: {
            hasPrep: true,
            hasTempLoop: true,
            hasHighFlow: true,
            hasShipment: true
        },
        Task_Status: {
            taskStatuses: {}
        },
        Form_Data: {}
    });

    const [loading, setLoading] = useState(true);
    const [sessionTaskIds, setSessionTaskIds] = useState<string[]>([]);
    const [showReport, setShowReport] = useState(false);
    const [showTempForm, setShowTempForm] = useState(false);

    const loadMeterData = useCallback(() => {
        if (meterId) {
            const data = meterService.getMeterById(meterId);
            if (data) {
                setMeter(data);
                setLoading(false);
            }
        }
    }, [meterId]);

    useEffect(() => {
        loadMeterData();
    }, [loadMeterData]);

    const handleTaskToggle = (taskId: string, completed: boolean) => {
        const task = TASK_CATALOG.find(t => t.id === taskId);
        if (!task) return;

        // 1. Bloqueo de Marcado (Gating Secuencial)
        if (completed && isTaskLocked(meter, taskId, TASK_CATALOG)) {
            alert('BLOQUEO DE GATING: Esta tarea está bloqueada. Debes completar las tareas previas primero.');
            return;
        }

        // 1.5 Handle special tasks with forms (Stage 3)
        if (completed && task.formId === 'tempCalibration') {
            setShowTempForm(true);
            return;
        }

        // 2. Regla B: Bloqueo de desmarcado (Trazabilidad)
        if (!completed && !canUnmarkTask(meter, taskId, TASK_CATALOG)) {
            alert('REGLA TRACABILIDAD: No se puede desmarcar una tarea si ya existe progreso posterior registrado.');
            return;
        }

        meterService.addEvent({
            meterSerial: meter.Identification.serial,
            stage: task.stageCategory,
            taskId: taskId,
            timestamp: new Date().toISOString(),
            completed: completed
        });

        // Track session delta (only additions for the report)
        if (completed) {
            setSessionTaskIds(prev => [...new Set([...prev, taskId])]);
            setShowReport(true); // Automatically show report when progress is made
        } else {
            setSessionTaskIds(prev => prev.filter(id => id !== taskId));
        }

        loadMeterData();
    };

    if (loading) return <div className="stitch-page">Loading...</div>;

    const totalProgress = calculateTotalProgress(meter, TASK_CATALOG);
    const activeStage = getCurrentStage(meter, TASK_CATALOG);

    return (
        <div className="stitch-page">
            <header className="stitch-topbar">
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <button onClick={() => navigate('/')} style={{ background: 'transparent', border: 'none', color: 'var(--text-primary)', cursor: 'pointer' }}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
                    </button>
                    <div>
                        <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{meter.Identification.serial}</div>
                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.7rem' }}>V4 PRODUCTION DETAIL</div>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <span className="stitch-badge">{meter.Identification.productType}</span>
                    <span className="stitch-badge" style={{ opacity: 0.8 }}>{meter.Runtime_State.tempLoopMode}</span>
                    <button
                        className="stitch-btn-outline"
                        onClick={() => setShowReport(!showReport)}
                        style={{ marginLeft: '1rem', padding: '0.4rem 1rem', fontSize: '0.75rem' }}
                    >
                        {showReport ? 'HIDE REPORT' : 'PROGRESS REPORT'}
                    </button>
                </div>
            </header>

            <div style={{ padding: '2rem', maxWidth: '1600px', margin: '0 auto' }}>
                <div className="stitch-card" style={{ marginBottom: '2rem', padding: '1.5rem', background: 'linear-gradient(135deg, var(--bg-card) 0%, rgba(19, 91, 236, 0.05) 100%)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', gap: '4rem' }}>
                            <div>
                                <div className="kpi-label">Progress</div>
                                <div style={{ fontSize: '1.75rem', fontWeight: 'bold' }}>{totalProgress.toFixed(1)}%</div>
                            </div>
                            <div>
                                <div className="kpi-label">Customer</div>
                                <div style={{ fontWeight: 'bold' }}>{meter.Hardware_Configuration.Customer || 'N/A'}</div>
                            </div>
                            <div>
                                <div className="kpi-label">Work Order</div>
                                <div style={{ fontWeight: 'bold' }}>{meter.Hardware_Configuration.WorkOrder || 'N/A'}</div>
                            </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <div className="kpi-label">Active Phase</div>
                            <div style={{ fontWeight: 'bold', color: 'var(--accent-blue)', fontSize: '1.1rem' }}>{activeStage.replace('_', ' ')}</div>
                        </div>
                    </div>
                </div>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: `repeat(${['PREP', 'LOOP_TEMP', 'LOOP_HIGHFLOW', 'SHIPMENT'].filter(s => getStageWeights(meter.Workflow_Configuration, meter.Runtime_State.tempLoopMode)[s as StageCategory] > 0).length}, 1fr)`,
                    gap: '1.5rem'
                }}>
                    {['PREP', 'LOOP_TEMP', 'LOOP_HIGHFLOW', 'SHIPMENT'].map((stage) => {
                        const weights = getStageWeights(meter.Workflow_Configuration, meter.Runtime_State.tempLoopMode);
                        const weight = weights[stage as StageCategory];
                        if (weight === 0) return null;

                        const isLocked = isStageLocked(meter, stage as StageCategory, TASK_CATALOG);
                        const stageProgress = calculateStageProgress(meter, stage as StageCategory, TASK_CATALOG, 100);

                        return (
                            <div key={stage} className="stitch-card" style={{
                                opacity: isLocked ? 0.4 : 1,
                                display: 'flex',
                                flexDirection: 'column',
                                border: stage === activeStage ? '1px solid var(--accent-blue-glow)' : '1px solid rgba(255,255,255,0.05)',
                                boxShadow: stage === activeStage ? '0 0 20px rgba(19, 91, 236, 0.1)' : 'none'
                            }}>
                                <div style={{ marginBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '1rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                                        <h3 style={{ fontSize: '0.8rem', margin: 0, color: stage === activeStage ? 'var(--accent-blue)' : 'var(--text-secondary)' }}>
                                            {stage.replace('_', ' ')}
                                        </h3>
                                        <span style={{ fontSize: '0.75rem', fontWeight: 'bold' }}>{stageProgress.percent.toFixed(0)}%</span>
                                    </div>
                                    <div className="stitch-progress-container" style={{ height: '4px', background: 'rgba(255,255,255,0.05)' }}>
                                        <div className="stitch-progress-fill" style={{
                                            width: `${stageProgress.percent}%`,
                                            background: stageProgress.isComplete ? 'var(--accent-green)' : 'var(--accent-blue)'
                                        }}></div>
                                    </div>
                                </div>
                                <TaskListComponent
                                    meter={meter}
                                    stageCategory={stage as StageCategory}
                                    catalog={TASK_CATALOG}
                                    onToggleTask={handleTaskToggle}
                                />
                            </div>
                        );
                    })}
                </div>

                {/* PROGRESS REPORT PANEL */}
                {showReport && (
                    <div className="stitch-card" style={{
                        marginTop: '2rem',
                        border: '1px solid var(--accent-blue-glow)',
                        boxShadow: '0 0 30px rgba(19, 91, 236, 0.15)',
                        animation: 'fadeInUp 0.3s ease-out'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                            <h2 style={{ margin: 0, fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l4-4V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v10z"></path><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path></svg>
                                Progress Report Preview
                            </h2>
                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button className="stitch-btn-outline" onClick={() => {
                                    const report = reportService.generateIncrementalReport(meter, sessionTaskIds);
                                    reportService.copyToClipboard(report);
                                    alert('Report copied to clipboard!');
                                }}>
                                    COPY TEXT
                                </button>
                                <button className="stitch-save-btn" style={{ padding: '0.5rem 1.5rem' }} onClick={() => {
                                    const report = reportService.generateIncrementalReport(meter, sessionTaskIds);
                                    reportService.sendToOutlook(meter, report);
                                }}>
                                    OPEN IN OUTLOOK
                                </button>
                            </div>
                        </div>
                        <pre style={{
                            background: 'rgba(0,0,0,0.3)',
                            padding: '1.5rem',
                            borderRadius: '8px',
                            color: 'rgba(255,255,255,0.8)',
                            fontSize: '0.9rem',
                            lineHeight: '1.6',
                            fontFamily: 'monospace',
                            whiteSpace: 'pre-wrap',
                            border: '1px solid rgba(255,255,255,0.05)'
                        }}>
                            {reportService.generateIncrementalReport(meter, sessionTaskIds)}
                        </pre>
                        <p style={{ fontSize: '0.7rem', opacity: 0.5, marginTop: '1rem', fontStyle: 'italic' }}>
                            Note: The report highlights only the work done in this session (Session Delta).
                        </p>
                    </div>
                )}

                {showTempForm && (
                    <TemperatureCalibrationForm
                        meter={meter}
                        onSave={(data) => {
                            meterService.addEvent({
                                meterSerial: meter.Identification.serial,
                                stage: 'PREP',
                                taskId: 'PREP_06',
                                timestamp: new Date().toISOString(),
                                formData: { formId: 'tempCalibration', data }
                            });
                            setSessionTaskIds(prev => [...new Set([...prev, 'PREP_06'])]);
                            setShowReport(true);
                            setShowTempForm(false);
                            loadMeterData();
                        }}
                        onCancel={() => setShowTempForm(false)}
                    />
                )}
            </div>

            <style>{`
                @keyframes fadeInUp {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
};

export default MeterDetail;
