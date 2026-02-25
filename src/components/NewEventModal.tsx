import React, { useState, useEffect, useMemo } from 'react';
import {
    Meter,
    StageCategory,
    TaskCatalogItem,
    NewEventPayload
} from '../services/types';
import { TASK_CATALOG } from '../services/taskCatalog';
import { getApplicableTasks } from '../services/progressEngine';
import { meterService } from '../services/meterService';

interface NewEventModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSaveEvent: (eventData: NewEventPayload) => void;
}

/**
 * Modal para registrar eventos operacionales manuales.
 * Permite seleccionar un medidor, etapa y tarea específica del catálogo V4.
 */
const NewEventModal: React.FC<NewEventModalProps> = ({ isOpen, onClose, onSaveEvent }) => {
    // 1. Estado de los medidores disponibles
    const [availableMeters, setAvailableMeters] = useState<Meter[]>([]);

    // 2. Estado del formulario
    const [selectedSerial, setSelectedSerial] = useState<string>('');
    const [selectedStage, setSelectedStage] = useState<StageCategory>('PREP');
    const [selectedTaskId, setSelectedTaskId] = useState<string>('');
    const [timestamp, setTimestamp] = useState<string>(new Date().toISOString().slice(0, 16));
    const [notes, setNotes] = useState<string>('');

    // Cargar medidores al abrir el modal
    useEffect(() => {
        if (isOpen) {
            const meters = meterService.getMeters();
            setAvailableMeters(meters);
            if (meters.length > 0 && !selectedSerial) {
                setSelectedSerial(meters[0].Identification.serial);
            }
        }
    }, [isOpen, selectedSerial]);

    // 3. Obtener el objeto Meter completo para filtrar tareas
    const selectedMeter = useMemo(() => {
        return availableMeters.find(m => m.Identification.serial === selectedSerial);
    }, [availableMeters, selectedSerial]);

    // 4. Calcular tareas aplicables dinámicamente
    const filteredTasks = useMemo(() => {
        if (!selectedMeter) return [];
        return getApplicableTasks(selectedMeter, TASK_CATALOG, selectedStage);
    }, [selectedMeter, selectedStage]);

    // Resetear tarea seleccionada si cambia la etapa o el medidor
    useEffect(() => {
        if (filteredTasks.length > 0) {
            if (!filteredTasks.find(t => t.id === selectedTaskId)) {
                setSelectedTaskId(filteredTasks[0].id);
            }
        } else {
            setSelectedTaskId('');
        }
    }, [filteredTasks, selectedTaskId]);

    if (!isOpen) return null;

    const handleSave = () => {
        if (!selectedSerial || !selectedStage || !selectedTaskId) {
            alert('Por favor, completa todos los campos obligatorios.');
            return;
        }

        onSaveEvent({
            meterSerial: selectedSerial,
            stage: selectedStage,
            taskId: selectedTaskId,
            timestamp: new Date(timestamp).toISOString(),
            notes: notes
        });

        // Limpieza y cierre
        setNotes('');
        onClose();
    };

    return (
        <div className="stitch-modal-overlay" style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.75)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            backdropFilter: 'blur(4px)'
        }}>
            <div className="stitch-card" style={{
                width: '100%',
                maxWidth: '500px',
                padding: '2rem',
                backgroundColor: 'var(--bg-card)',
                boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
                border: '1px solid rgba(255,255,255,0.1)'
            }}>
                <h2 style={{ marginBottom: '1.5rem', fontSize: '1.25rem', color: 'var(--accent-blue)' }}>Add Operational Event</h2>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    {/* Meter Selector */}
                    <div>
                        <label className="kpi-label" style={{ marginBottom: '0.5rem', display: 'block' }}>Meter Serial Number</label>
                        <select
                            value={selectedSerial}
                            onChange={(e) => setSelectedSerial(e.target.value)}
                            style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', backgroundColor: 'var(--bg-page)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}
                        >
                            <option value="">Select a meter...</option>
                            {availableMeters.map(m => (
                                <option key={m.Identification.serial} value={m.Identification.serial}>{m.Identification.serial} ({m.Identification.productType})</option>
                            ))}
                        </select>
                    </div>

                    {/* Stage Selector */}
                    <div>
                        <label className="kpi-label" style={{ marginBottom: '0.5rem', display: 'block' }}>Workflow Stage</label>
                        <select
                            value={selectedStage}
                            onChange={(e) => setSelectedStage(e.target.value as StageCategory)}
                            style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', backgroundColor: 'var(--bg-page)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}
                        >
                            <option value="PREP">PREP</option>
                            <option value="LOOP_TEMP">LOOP_TEMP</option>
                            <option value="LOOP_HIGHFLOW">LOOP_HIGHFLOW</option>
                            <option value="SHIPMENT">SHIPMENT</option>
                        </select>
                    </div>

                    {/* Task Selector (Dynamic) */}
                    <div>
                        <label className="kpi-label" style={{ marginBottom: '0.5rem', display: 'block' }}>Task Performed</label>
                        <select
                            value={selectedTaskId}
                            onChange={(e) => setSelectedTaskId(e.target.value)}
                            style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', backgroundColor: 'var(--bg-page)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}
                            disabled={!selectedMeter}
                        >
                            <option value="">Select a task...</option>
                            {filteredTasks.map(t => (
                                <option key={t.id} value={t.id}>{t.label}</option>
                            ))}
                        </select>
                    </div>

                    {/* Timestamp */}
                    <div>
                        <label className="kpi-label" style={{ marginBottom: '0.5rem', display: 'block' }}>Date & Time</label>
                        <input
                            type="datetime-local"
                            value={timestamp}
                            onChange={(e) => setTimestamp(e.target.value)}
                            style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', backgroundColor: 'var(--bg-page)', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}
                        />
                    </div>

                    {/* Notes */}
                    <div>
                        <label className="kpi-label" style={{ marginBottom: '0.5rem', display: 'block' }}>Issue / Operational Notes</label>
                        <textarea
                            rows={3}
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Describe any issues or specific observations..."
                            style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', backgroundColor: 'var(--bg-page)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', resize: 'none' }}
                        />
                    </div>
                </div>

                <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                    <button
                        onClick={onClose}
                        style={{ padding: '0.75rem 1.5rem', borderRadius: '6px', border: '1px solid var(--border-color)', backgroundColor: 'transparent', color: 'var(--text-secondary)', cursor: 'pointer' }}
                    >
                        CANCEL
                    </button>
                    <button
                        onClick={handleSave}
                        style={{ padding: '0.75rem 1.5rem', borderRadius: '6px', border: 'none', backgroundColor: 'var(--accent-blue)', color: 'white', fontWeight: 'bold', cursor: 'pointer', boxShadow: '0 4px 12px var(--accent-blue-glow)' }}
                    >
                        SAVE EVENT
                    </button>
                </div>
            </div>
        </div>
    );
};

export default NewEventModal;
