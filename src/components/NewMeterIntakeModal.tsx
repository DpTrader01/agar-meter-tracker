import React, { useState } from 'react';
import {
    Meter,
    ProductType,
    WorkflowConfig,
    HardwareConfiguration,
    SensorSerials,
    CalibrationParameters,
    TempLoopMode
} from '../services/types';
import { meterService } from '../services/meterService';

interface NewMeterIntakeModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (newMeter: Meter) => void;
    initialSerial?: string;
}

const NewMeterIntakeModal: React.FC<NewMeterIntakeModalProps> = ({ isOpen, onClose, onSave, initialSerial }) => {
    // 1. Identification
    const [serial, setSerial] = useState(initialSerial || '');
    const [productType, setProductType] = useState<string>('3 inch MPFM50 (2)');
    const [tempLoopMode, setTempLoopMode] = useState<TempLoopMode>('WATER');
    const [isExisting, setIsExisting] = useState(false);
    const [internalId, setInternalId] = useState<string | undefined>(undefined);

    // 2. Hardware Configuration - Identification
    const [customer, setCustomer] = useState('');
    const [workOrder, setWorkOrder] = useState('');
    const [tagNumber, setTagNumber] = useState(''); // Kept internal if needed? User said "Lo que no esta en el excel no va"
    // Removing tagNumber, pressureRating based on user request "Tag Number y Pressure Rating lo que no esta en el excle no va"
    const [sysNumber, setSysNumber] = useState('');

    // 3. Hardware Configuration - Sensor Serials
    const [ow200, setOw200] = useState('');
    const [coriolis, setCoriolis] = useState('');
    const [owm300, setOwm300] = useState('');

    // 4. Hardware Configuration - Dimensions & Coriolis Type (NEW)
    const [lineSize, setLineSize] = useState('');
    const [venturiDiameter, setVenturiDiameter] = useState<number>(0);
    const [ffdOrifice, setFfdOrifice] = useState<number>(0);
    const [coriolisType, setCoriolisType] = useState('Twin Tube (2)');

    // 5. Hardware Configuration - Calibration Parameters
    const [maxFlow, setMaxFlow] = useState<number>(0);
    const [maxFlowM3min, setMaxFlowM3min] = useState<number>(0);
    const [coriolisAirMax, setCoriolisAirMax] = useState<number>(0);
    const [coriolisOil, setCoriolisOil] = useState<number>(0);
    const [coriolisWaterMin, setCoriolisWaterMin] = useState<number>(0);

    // 5. Workflow Configuration
    const [hasPrep, setHasPrep] = useState(true);
    const [hasTempLoop, setHasTempLoop] = useState(true);
    const [hasHighFlow, setHasHighFlow] = useState(true);
    const [hasShipment, setHasShipment] = useState(true);

    React.useEffect(() => {
        if (isOpen) {
            if (initialSerial) {
                const found = meterService.getMeterById(initialSerial);
                if (found) {
                    setSerial(initialSerial);
                    populateForm(found);
                    setIsExisting(true);
                    setInternalId(found.Identification.id);
                }
            } else {
                // Reset form for new meter
                setSerial('');
                setInternalId(undefined);
                setIsExisting(false);
                // ... Reset other fields to defaults if needed
            }
        }
    }, [isOpen, initialSerial]);

    const handleSearch = () => {
        if (!serial.trim()) return;
        const found = meterService.getMeterById(serial.trim());
        if (found) {
            populateForm(found);
            setIsExisting(true);
            setInternalId(found.Identification.id);
        } else {
            alert('Meter not found. Ready for new registration.');
            setIsExisting(false);
            setInternalId(undefined);
        }
    };

    const populateForm = (meter: Meter) => {
        setProductType(meter.Identification.productType);
        setTempLoopMode(meter.Runtime_State.tempLoopMode);

        const hw = meter.Hardware_Configuration;
        setCustomer(hw.Customer);
        setWorkOrder(hw.WorkOrder);
        setSysNumber(meter.Identification.sysNumber);

        setCoriolisType(hw.CoriolisType);
        setLineSize(hw.LineSize.toString());
        setVenturiDiameter(hw.VenturiThroatDiameter_in);
        setFfdOrifice(hw.FFDOrificeID_in);

        setOw200(hw.SensorSerials.OW200Sensor_S_N);
        setCoriolis(hw.SensorSerials.CoriolisSensor_S_N);
        setOwm300(hw.SensorSerials.OWM300Sensor_S_N);

        const cal = hw.CalibrationParameters;
        setMaxFlow(cal.MaxFlowRate_BPD);
        setMaxFlowM3min(cal.MaxFlowRate_m3min);
        setCoriolisAirMax(cal.CoriolisFreq_Air_MAX_Hz);
        setCoriolisOil(cal.CoriolisFreq_Oil_Hz);
        setCoriolisWaterMin(cal.CoriolisFreq_Water_MIN_Hz);

        const wf = meter.Workflow_Configuration;
        setHasPrep(wf.hasPrep);
        setHasTempLoop(wf.hasTempLoop);
        setHasHighFlow(wf.hasHighFlow);
        setHasShipment(wf.hasShipment);
    };

    const handleSave = () => {
        if (!serial.trim()) {
            alert('Serial number is required.');
            return;
        }

        const config: HardwareConfiguration = {
            Customer: customer,
            WorkOrder: workOrder,
            CoriolisType: coriolisType,
            LineSize: lineSize,
            VenturiThroatDiameter_in: venturiDiameter,
            FFDOrificeID_in: ffdOrifice,
            SensorSerials: {
                OW200Sensor_S_N: ow200,
                CoriolisSensor_S_N: coriolis,
                OWM300Sensor_S_N: owm300
            },
            CalibrationParameters: {
                MaxFlowRate_BPD: maxFlow,
                MaxFlowRate_m3min: maxFlowM3min,
                CoriolisFreq_Air_MAX_Hz: coriolisAirMax,
                CoriolisFreq_Oil_Hz: coriolisOil,
                CoriolisFreq_Water_MIN_Hz: coriolisWaterMin
            }
        };

        const workflow: WorkflowConfig = {
            hasPrep,
            hasTempLoop,
            hasHighFlow,
            hasShipment
        };

        const meterData: Meter = {
            Identification: {
                id: internalId,
                serial: serial.trim(),
                productType: productType,
                sysNumber: sysNumber
            },
            Runtime_State: {
                tempLoopMode: hasTempLoop ? tempLoopMode : 'NONE',
                currentTaskId: isExisting ? (meterService.getMeterById(serial.trim())?.Runtime_State.currentTaskId || null) : null,
                lastActivity: new Date().toISOString()
            },
            Hardware_Configuration: config,
            Workflow_Configuration: workflow,
            Task_Status: {
                taskStatuses: isExisting ? (meterService.getMeterById(serial.trim())?.Task_Status.taskStatuses || {}) : {}
            }
        };

        if (isExisting) {
            meterService.updateMeter(meterData);
        } else {
            meterService.registerNewMeter(meterData);
        }

        onSave(meterData);
        onClose();
    };

    const handleDelete = () => {
        if (serial.trim() && window.confirm(`Are you sure you want to delete meter ${serial}?`)) {
            meterService.deleteMeter(serial.trim());
            onClose();
        }
    };

    if (!isOpen) return null;

    return (
        <div className="stitch-modal-overlay" style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'var(--bg-dark)', display: 'flex',
            alignItems: 'center', justifyContent: 'center', zIndex: 1000,
            backdropFilter: 'blur(12px)',
            backgroundImage: 'var(--bg-gradient)'
        }}>
            <div className="stitch-modal-container">
                <header style={{ marginBottom: '3rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                        <button
                            onClick={onClose}
                            style={{
                                background: 'transparent',
                                border: 'none',
                                color: 'var(--accent-blue)',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.5rem',
                                padding: 0,
                                fontWeight: '600',
                                fontSize: '0.9rem'
                            }}
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
                            Back to Dashboard
                        </button>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                        <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: '0 0 0.75rem 0', color: 'white' }}>New Meter Configuration</h1>
                        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '1.1rem', maxWidth: '800px', margin: '0 auto' }}>
                            Manage high-precision MPFM and LLFFD industrial meter configurations and sensor calibration parameters.
                        </p>
                    </div>
                </header>

                <div className="stitch-modal-body" style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '2.5rem' }}>

                    {/* LEFT COLUMN */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                        {/* 1. IDENTIFICATION & CUSTOMER */}
                        <div className="config-card">
                            <div className="card-header">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="header-icon"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                                <h3>Identification & Customer</h3>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '2rem' }}>
                                <div className="field-group">
                                    <label>CUSTOMER</label>
                                    <input placeholder="EcoPetrol, etc." value={customer} onChange={e => setCustomer(e.target.value)} />
                                </div>
                                <div className="field-group">
                                    <label>METER TYPE</label>
                                    <select value={productType} onChange={e => setProductType(e.target.value)}>
                                        <option value="3 inch MPFM50 (2)">3 inch MPFM50 (2)</option>
                                        <option value="LLFFD">LLFFD</option>
                                        <option value="OTHER">OTHER</option>
                                    </select>
                                </div>
                                <div className="field-group">
                                    <label>WORK ORDER</label>
                                    <input placeholder="WO-..." value={workOrder} onChange={e => setWorkOrder(e.target.value)} />
                                </div>
                                <div className="field-group">
                                    <label>SYS # (WBPAMS SN)</label>
                                    <input placeholder="000XXX" value={sysNumber} onChange={e => setSysNumber(e.target.value)} />
                                </div>
                                <div className="field-group" style={{ gridColumn: 'span 2' }}>
                                    <label>MPFM SERIAL NUMBER</label>
                                    <div style={{ display: 'flex', gap: '1rem' }}>
                                        <input
                                            placeholder="SN-..."
                                            style={{ flex: 1 }}
                                            value={serial}
                                            onChange={e => setSerial(e.target.value)}
                                            disabled={isExisting}
                                        />
                                        {!isExisting && <button className="stitch-btn-outline" onClick={handleSearch} style={{ padding: '0 1.5rem', minWidth: '120px' }}>SEARCH</button>}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* 2. CONFIGURATION DIMENSIONS */}
                        <div className="config-card">
                            <div className="card-header">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="header-icon"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="12" y1="3" x2="12" y2="21"></line></svg>
                                <h3>Configuration Dimensions</h3>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '2rem' }}>
                                <div className="field-group">
                                    <label>PIPE DIAMETER (IN)</label>
                                    <input placeholder="3.0" value={lineSize} onChange={e => setLineSize(e.target.value)} />
                                </div>
                                <div className="field-group">
                                    <label>VENTURI THROAT DIAMETER (IN)</label>
                                    <input type="number" step="0.001" value={venturiDiameter} onChange={e => setVenturiDiameter(Number(e.target.value))} />
                                </div>
                                <div className="field-group" style={{ gridColumn: 'span 2' }}>
                                    <label>FFD ORIFICE ID (IN)</label>
                                    <input type="number" step="0.001" value={ffdOrifice} onChange={e => setFfdOrifice(Number(e.target.value))} />
                                </div>
                            </div>
                        </div>

                        {/* 3. SENSOR SERIALS */}
                        <div className="config-card">
                            <div className="card-header">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="header-icon"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
                                <h3>Sensor Serials</h3>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '2rem' }}>
                                <div className="field-group">
                                    <label>OW200 SN</label>
                                    <input placeholder="SN-OW-..." value={ow200} onChange={e => setOw200(e.target.value)} />
                                </div>
                                <div className="field-group">
                                    <label>CORIOLIS SN</label>
                                    <input placeholder="SN-COR-..." value={coriolis} onChange={e => setCoriolis(e.target.value)} />
                                </div>
                                <div className="field-group" style={{ gridColumn: 'span 2' }}>
                                    <label>OWM300 SN</label>
                                    <input placeholder="SN-OWM-..." value={owm300} onChange={e => setOwm300(e.target.value)} />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT COLUMN */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

                        {/* WORKFLOW */}
                        <div className="config-card">
                            <div className="card-header">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="header-icon"><polyline points="9 11 12 14 22 4"></polyline><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>
                                <h3>Workflow</h3>
                            </div>
                            <div className="workflow-list">
                                <label className="workflow-item">
                                    <span>Pre stage</span>
                                    <input type="checkbox" checked={hasPrep} onChange={e => setHasPrep(e.target.checked)} />
                                    <div className="custom-checkbox"></div>
                                </label>
                                <label className="workflow-item">
                                    <span>Temp stage</span>
                                    <input type="checkbox" checked={hasTempLoop} onChange={e => setHasTempLoop(e.target.checked)} />
                                    <div className="custom-checkbox"></div>
                                </label>

                                {hasTempLoop && (
                                    <div className="field-group" style={{ marginTop: '-0.5rem', marginBottom: '0.5rem', paddingLeft: '1rem' }}>
                                        <label style={{ fontSize: '0.65rem' }}>TEMP LOOP MODE</label>
                                        <select
                                            value={tempLoopMode}
                                            onChange={e => setTempLoopMode(e.target.value as TempLoopMode)}
                                            style={{ padding: '0.5rem', fontSize: '0.85rem' }}
                                        >
                                            <option value="WATER">WATER</option>
                                            <option value="AIR">AIR</option>
                                        </select>
                                    </div>
                                )}
                                <label className="workflow-item active">
                                    <span>Loop stage</span>
                                    <input type="checkbox" checked={hasHighFlow} onChange={e => setHasHighFlow(e.target.checked)} />
                                    <div className="custom-checkbox highlight"></div>
                                </label>
                                <label className="workflow-item">
                                    <span>Ship stage</span>
                                    <input type="checkbox" checked={hasShipment} onChange={e => setHasShipment(e.target.checked)} />
                                    <div className="custom-checkbox"></div>
                                </label>
                            </div>
                        </div>

                        {/* 4. CONFIGURATION CORIOLIS & CALIBRATION */}
                        <div className="config-card">
                            <div className="card-header">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="header-icon"><circle cx="12" cy="12" r="10"></circle><line x1="14.31" y1="8" x2="20.05" y2="17.94"></line><line x1="9.69" y1="8" x2="21.17" y2="8"></line><line x1="7.38" y1="12" x2="13.12" y2="2.06"></line><line x1="9.69" y1="16" x2="3.95" y2="6.06"></line><line x1="14.31" y1="16" x2="2.83" y2="16"></line><line x1="16.62" y1="12" x2="10.88" y2="21.94"></line></svg>
                                <h3>Config. Coriolis & Calibration</h3>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '2rem' }}>
                                <div className="field-group" style={{ gridColumn: 'span 2' }}>
                                    <label>CORIOLIS TYPE</label>
                                    <select value={coriolisType} onChange={e => setCoriolisType(e.target.value)}>
                                        <option value="Twin Tube (2)">Twin Tube (2)</option>
                                        <option value="Single Tube">Single Tube</option>
                                    </select>
                                </div>
                                <div className="field-group">
                                    <label>FREQ IN AIR (MAX) HZ</label>
                                    <input type="number" step="0.1" value={coriolisAirMax} onChange={e => setCoriolisAirMax(Number(e.target.value))} />
                                </div>
                                <div className="field-group">
                                    <label>FREQ IN OIL HZ</label>
                                    <input type="number" step="0.1" value={coriolisOil} onChange={e => setCoriolisOil(Number(e.target.value))} />
                                </div>
                                <div className="field-group">
                                    <label>FREQ IN WATER (MIN) HZ</label>
                                    <input type="number" step="0.1" value={coriolisWaterMin} onChange={e => setCoriolisWaterMin(Number(e.target.value))} />
                                </div>
                                <div className="field-group">
                                    <label>MAX FLOW (BPD)</label>
                                    <input type="number" value={maxFlow} onChange={e => setMaxFlow(Number(e.target.value))} />
                                </div>
                                <div className="field-group" style={{ gridColumn: 'span 2' }}>
                                    <label>MAX FLOW (M3/MIN)</label>
                                    <input type="number" step="0.1" value={maxFlowM3min} onChange={e => setMaxFlowM3min(Number(e.target.value))} />
                                </div>
                            </div>
                        </div>

                        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <button className="stitch-save-btn" onClick={handleSave}>
                                {isExisting ? 'Update Configuration' : 'Register New Meter'}
                            </button>
                            {isExisting && (
                                <button className="stitch-delete-btn" onClick={handleDelete}>
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                                    Delete Record
                                </button>
                            )}
                            <button className="stitch-cancel-btn" onClick={onClose}>Cancel</button>
                            <p style={{ fontSize: '0.65rem', textAlign: 'center', opacity: 0.4 }}>
                                System Admin Mode • Final V4 Data Structure
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                * {
                    box-sizing: border-box;
                }
                .stitch-modal-container {
                    background: var(--bg-dark);
                    width: 1200px;
                    max-width: 95%;
                    max-height: 90vh;
                    border-radius: 16px;
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
                    animation: modalFadeIn 0.3s ease-out;
                    color: white;
                    font-family: 'Inter', system-ui, sans-serif;
                }
                .stitch-modal-body {
                    padding: 2.5rem;
                    overflow-y: auto;
                    background: radial-gradient(circle at top right, rgba(19, 91, 236, 0.05), transparent);
                }
                .config-card {
                    background: rgba(15, 25, 45, 0.6);
                    border: 1px solid rgba(255, 255, 255, 0.08);
                    border-radius: 12px;
                    padding: 1.75rem;
                    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
                }
                .card-header {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    margin-bottom: 1.5rem;
                }
                .card-header h3 {
                    font-size: 1.1rem;
                    font-weight: 600;
                    margin: 0;
                    color: white;
                }
                .header-icon {
                    color: #4a90e2;
                }
                .field-group {
                    display: flex;
                    flex-direction: column;
                    gap: 0.5rem;
                }
                .field-group label {
                    font-size: 0.75rem;
                    font-weight: 600;
                    text-transform: uppercase;
                    color: rgba(255, 255, 255, 0.5);
                    letter-spacing: 0.5px;
                }
                .field-group input, .field-group select {
                    background: rgba(255, 255, 255, 0.03);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 8px;
                    padding: 0.85rem 1rem;
                    color: white;
                    font-size: 0.95rem;
                    transition: all 0.2s;
                    width: 100%;
                }
                .field-group input:focus, .field-group select:focus {
                    border-color: #4a90e2;
                    outline: none;
                    background: rgba(255, 255, 255, 0.06);
                }
                .workflow-list {
                    display: flex;
                    flex-direction: column;
                    gap: 0.75rem;
                }
                .workflow-item {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    background: rgba(255, 255, 255, 0.03);
                    padding: 0.85rem 1.25rem;
                    border-radius: 8px;
                    cursor: pointer;
                    position: relative;
                    transition: background 0.2s;
                }
                .workflow-item:hover {
                    background: rgba(255, 255, 255, 0.06);
                }
                .workflow-item input {
                    display: none;
                }
                .custom-checkbox {
                    width: 20px;
                    height: 20px;
                    border: 1px solid rgba(255, 255, 255, 0.2);
                    border-radius: 4px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .workflow-item input:checked + .custom-checkbox {
                    background: #4a90e2;
                    border-color: #4a90e2;
                }
                .workflow-item input:checked + .custom-checkbox::after {
                    content: "✓";
                    font-size: 14px;
                    color: white;
                }
                .custom-checkbox.highlight {
                    box-shadow: 0 0 10px rgba(74, 144, 226, 0.5);
                    border-color: #4a90e2;
                }
                .info-icon {
                    font-size: 0.75rem;
                    color: rgba(255, 255, 255, 0.3);
                    cursor: pointer;
                }
                .small-input {
                    width: 100px;
                    background: rgba(255, 255, 255, 0.03);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    border-radius: 8px;
                    padding: 0.85rem;
                    color: white;
                    text-align: right;
                    font-weight: bold;
                }
                .stitch-save-btn {
                    background: #4a90e2;
                    color: white;
                    border: none;
                    padding: 1rem;
                    border-radius: 8px;
                    font-weight: bold;
                    cursor: pointer;
                    font-size: 1rem;
                    transition: opacity 0.2s;
                }
                .stitch-save-btn:hover {
                    opacity: 0.9;
                }
                .stitch-delete-btn {
                    background: transparent;
                    color: #ff4d4f;
                    border: 1px solid #ff4d4f;
                    padding: 0.85rem;
                    border-radius: 8px;
                    font-weight: 600;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.5rem;
                    transition: background 0.2s;
                }
                .stitch-delete-btn:hover {
                    background: rgba(255, 77, 79, 0.1);
                }
                .stitch-cancel-btn {
                    background: transparent;
                    color: rgba(255, 255, 255, 0.5);
                    border: none;
                    cursor: pointer;
                    font-weight: 600;
                    padding: 0.5rem;
                }
            `}</style>
        </div>
    );
};

export default NewMeterIntakeModal;
