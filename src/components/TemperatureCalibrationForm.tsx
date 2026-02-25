import React, { useState } from 'react';
import {
    Meter,
    TempCalibrationFormData,
    TempCalibrationRow,
    TempVerificationRow
} from '../services/types';
import { wordService } from '../services/wordService';

interface TemperatureCalibrationFormProps {
    meter: Meter;
    onSave: (data: TempCalibrationFormData) => void;
    onCancel: () => void;
}

const TemperatureCalibrationForm: React.FC<TemperatureCalibrationFormProps> = ({
    meter,
    onSave,
    onCancel
}) => {
    // 1. Initial State based on existing data or defaults
    const [calibRows, setCalibRows] = useState<TempCalibrationRow[]>(
        meter.Form_Data?.tempCalibration?.calibrationTable || [
            { simulatingSignal: '0°C', mpfmTemp: 0, offset: 0, qcVerification: 0 },
            { simulatingSignal: '100°C', mpfmTemp: 0, offset: 0, qcVerification: 0 },
            { simulatingSignal: '150°C', mpfmTemp: 0, offset: 0, qcVerification: 0 }
        ]
    );

    const [verifyRows, setVerifyRows] = useState<TempVerificationRow[]>(
        meter.Form_Data?.tempCalibration?.verificationTable || [
            { agarDASTemp: 0, refTemp: 0, error: 0 }
        ]
    );

    const [signature, setSignature] = useState(meter.Form_Data?.tempCalibration?.qcSignature || '');

    const handleCalibChange = (index: number, field: keyof TempCalibrationRow, value: number) => {
        const newRows = [...calibRows];
        newRows[index] = { ...newRows[index], [field]: value };

        // Auto-calculate offset if mpfmTemp changes
        if (field === 'mpfmTemp') {
            const signal = parseInt(newRows[index].simulatingSignal);
            newRows[index].offset = Number((value - signal).toFixed(2));
        }

        setCalibRows(newRows);
    };

    const handleVerifyChange = (index: number, field: keyof TempVerificationRow, value: number) => {
        const newRows = [...verifyRows];
        newRows[index] = { ...newRows[index], [field]: value };

        // Auto-calculate error
        if (field === 'agarDASTemp' || field === 'refTemp') {
            newRows[index].error = Number(Math.abs(newRows[index].agarDASTemp - newRows[index].refTemp).toFixed(2));
        }

        setVerifyRows(newRows);
    };

    const handleFinalSave = () => {
        onSave({
            calibrationTable: calibRows,
            verificationTable: verifyRows,
            qcTimestamp: new Date().toISOString(),
            qcSignature: signature
        });
    };

    return (
        <div className="form-overlay" style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.85)', display: 'flex',
            alignItems: 'center', justifyContent: 'center', zIndex: 2000,
            backdropFilter: 'blur(10px)'
        }}>
            <div className="stitch-card" style={{
                width: '1000px',
                maxWidth: '95%',
                maxHeight: '90vh',
                overflowY: 'auto',
                padding: '2.5rem',
                border: '1px solid var(--accent-blue-glow)',
                boxShadow: '0 0 40px rgba(19, 91, 236, 0.2)'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
                    <div>
                        <h2 style={{ margin: 0, fontSize: '1.5rem', color: 'white' }}>Stream Temperature Calibration Form</h2>
                        <p style={{ margin: '0.5rem 0 0 0', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                            ACI-A-8.2.4-FRM-115 • Production Traceability
                        </p>
                    </div>
                    <div style={{ textAlign: 'right', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        <div>WO#: <strong>{meter.Hardware_Configuration.WorkOrder}</strong></div>
                        <div>SN: <strong>{meter.Identification.serial}</strong></div>
                        <div>SYS#: <strong>{meter.Identification.sysNumber}</strong></div>
                    </div>
                </div>

                {/* TABLE 1: CALIBRATION */}
                <div style={{ marginBottom: '2.5rem' }}>
                    <h3 style={{ fontSize: '1rem', color: 'var(--accent-blue)', textTransform: 'uppercase', marginBottom: '1rem' }}>
                        MPFM Temperature Calibration
                    </h3>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                        <thead>
                            <tr style={{ background: 'rgba(255,255,255,0.05)' }}>
                                <th style={thStyle}>Simulating Signal</th>
                                <th style={thStyle}>MPFM Temp (°C)</th>
                                <th style={thStyle}>Offset</th>
                                <th style={thStyle}>QC Verification</th>
                            </tr>
                        </thead>
                        <tbody>
                            {calibRows.map((row, idx) => (
                                <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                    <td style={tdStyle}>{row.simulatingSignal}</td>
                                    <td style={tdStyle}>
                                        <input
                                            type="number"
                                            step="0.01"
                                            className="form-input"
                                            value={row.mpfmTemp}
                                            onChange={e => handleCalibChange(idx, 'mpfmTemp', Number(e.target.value))}
                                        />
                                    </td>
                                    <td style={tdStyle}>{row.offset}</td>
                                    <td style={tdStyle}>
                                        <input
                                            type="number"
                                            step="0.01"
                                            className="form-input"
                                            value={row.qcVerification}
                                            onChange={e => handleCalibChange(idx, 'qcVerification', Number(e.target.value))}
                                        />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* TABLE 2: VERIFICATION */}
                <div style={{ marginBottom: '2.5rem' }}>
                    <h3 style={{ fontSize: '1rem', color: 'var(--accent-blue)', textTransform: 'uppercase', marginBottom: '1rem' }}>
                        Loop Temperature Verification (+/- 1.0°C)
                    </h3>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                        <thead>
                            <tr style={{ background: 'rgba(255,255,255,0.05)' }}>
                                <th style={thStyle}>AgarDAS Temp Reading</th>
                                <th style={thStyle}>Reference Temp Reading</th>
                                <th style={thStyle}>Error</th>
                            </tr>
                        </thead>
                        <tbody>
                            {verifyRows.map((row, idx) => (
                                <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                    <td style={tdStyle}>
                                        <input
                                            type="number"
                                            step="0.01"
                                            className="form-input"
                                            value={row.agarDASTemp}
                                            onChange={e => handleVerifyChange(idx, 'agarDASTemp', Number(e.target.value))}
                                        />
                                    </td>
                                    <td style={tdStyle}>
                                        <input
                                            type="number"
                                            step="0.01"
                                            className="form-input"
                                            value={row.refTemp}
                                            onChange={e => handleVerifyChange(idx, 'refTemp', Number(e.target.value))}
                                        />
                                    </td>
                                    <td style={{ ...tdStyle, color: row.error > 1.0 ? '#ff4d4f' : 'var(--accent-green)' }}>
                                        {row.error} {row.error > 1.0 ? '🚨' : '✅'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* SIGNATURE */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2.5rem' }}>
                    <div className="field-group">
                        <label>QC OPERATOR SIGNATURE (INITIALS)</label>
                        <input
                            placeholder="e.g. N.G."
                            value={signature}
                            onChange={e => setSignature(e.target.value)}
                        />
                    </div>
                </div>

                {/* ACTIONS */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <button
                        className="stitch-btn-outline"
                        style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                        onClick={() => wordService.generateTemperatureReport(meter)}
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                        DOWNLOAD OFFICIAL WORD
                    </button>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <button className="stitch-cancel-btn" onClick={onCancel}>BACK</button>
                        <button className="stitch-save-btn" style={{ padding: '0.75rem 2rem' }} onClick={handleFinalSave}>
                            SAVE & SYNC FORM
                        </button>
                    </div>
                </div>
            </div>

            <style>{`
                .thStyle {
                    text-align: left;
                    padding: 1rem;
                    color: rgba(255,255,255,0.5);
                    font-size: 0.75rem;
                    text-transform: uppercase;
                }
                .tdStyle {
                    padding: 1rem;
                }
                .form-input {
                    background: rgba(255,255,255,0.05);
                    border: 1px solid rgba(255,255,255,0.1);
                    border-radius: 4px;
                    padding: 0.5rem;
                    color: white;
                    width: 100%;
                    max-width: 150px;
                }
            `}</style>
        </div>
    );
};

const thStyle: React.CSSProperties = {
    textAlign: 'left',
    padding: '1rem',
    color: 'rgba(255,255,255,0.5)',
    fontSize: '0.75rem',
    textTransform: 'uppercase',
};

const tdStyle: React.CSSProperties = {
    padding: '1rem',
};

export default TemperatureCalibrationForm;
