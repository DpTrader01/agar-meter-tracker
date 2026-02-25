import { Meter, NewEventPayload } from './types';

/**
 * Mock Data Store: Almacén de datos persistente durante la sesión.
 * Integrado con Estructura V4 Final.
 */
const MOCK_DATA_STORE: { meters: Meter[] } = {
    meters: [
        {
            Identification: {
                id: '1',
                serial: 'AG-METER-A',
                productType: '3 inch MPFM50 (2)',
                sysNumber: '000395'
            },
            Runtime_State: {
                tempLoopMode: 'WATER',
                currentTaskId: 'PREP_05',
                lastActivity: new Date().toISOString()
            },
            Hardware_Configuration: {
                Customer: 'Petroleos Mexicanos',
                WorkOrder: 'WO-2026-001',
                CoriolisType: 'Twin Tube (2)',
                LineSize: '3"',
                VenturiThroatDiameter_in: 1.5,
                FFDOrificeID_in: 0.8,
                SensorSerials: {
                    OW200Sensor_S_N: 'SN-OW-001',
                    CoriolisSensor_S_N: 'SN-COR-001',
                    OWM300Sensor_S_N: 'SN-OWM-001'
                },
                CalibrationParameters: {
                    MaxFlowRate_BPD: 15000,
                    MaxFlowRate_m3min: 1.5,
                    CoriolisFreq_Air_MAX_Hz: 780.1,
                    CoriolisFreq_Oil_Hz: 708.1,
                    CoriolisFreq_Water_MIN_Hz: 712.2
                }
            },
            Workflow_Configuration: {
                hasPrep: true,
                hasTempLoop: true,
                hasHighFlow: true,
                hasShipment: true
            },
            Task_Status: {
                taskStatuses: {
                    'PREP_01': { completed: true, timestamp: new Date().toISOString(), operatorId: 'OP-01' },
                    'PREP_02': { completed: true, timestamp: new Date().toISOString(), operatorId: 'OP-01' }
                }
            },
            Form_Data: {}
        },
        {
            Identification: {
                id: '2',
                serial: 'AG-METER-B',
                productType: 'LLFFD',
                sysNumber: '000400'
            },
            Runtime_State: {
                tempLoopMode: 'NONE',
                currentTaskId: null,
                lastActivity: new Date().toISOString()
            },
            Hardware_Configuration: {
                Customer: 'Shell Global',
                WorkOrder: 'WO-2026-005',
                CoriolisType: 'Single Tube',
                LineSize: '2"',
                VenturiThroatDiameter_in: 1.0,
                FFDOrificeID_in: 0.5,
                SensorSerials: {
                    OW200Sensor_S_N: 'SN-OW-002',
                    CoriolisSensor_S_N: 'SN-COR-002',
                    OWM300Sensor_S_N: 'SN-OWM-002'
                },
                CalibrationParameters: {
                    MaxFlowRate_BPD: 8000,
                    MaxFlowRate_m3min: 0.8,
                    CoriolisFreq_Air_MAX_Hz: 750.0,
                    CoriolisFreq_Oil_Hz: 650.0,
                    CoriolisFreq_Water_MIN_Hz: 680.0
                }
            },
            Workflow_Configuration: {
                hasPrep: true,
                hasTempLoop: false,
                hasHighFlow: true,
                hasShipment: true
            },
            Task_Status: {
                taskStatuses: {}
            },
            Form_Data: {}
        }
    ]
};
const STORAGE_KEY = 'AG-METER-SYNC-V4';

const loadFromStorage = (): Meter[] => {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : MOCK_DATA_STORE.meters;
};

const saveToStorage = (meters: Meter[]) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(meters));
};

export const meterService = {
    getMeters: (): Meter[] => {
        return loadFromStorage();
    },

    getMeterById: (serialOrId: string): Meter | undefined => {
        const meters = loadFromStorage();
        const meter = meters.find(m =>
            m.Identification.serial === serialOrId || m.Identification.id === serialOrId
        );
        return meter ? JSON.parse(JSON.stringify(meter)) : undefined;
    },

    /**
     * Requisito V4: Registro de nuevo medidor con IDs generados.
     */
    registerNewMeter: (newMeter: Meter): Meter => {
        const meters = loadFromStorage();
        const meterWithId: Meter = {
            ...newMeter,
            Identification: {
                ...newMeter.Identification,
                id: `id-${Math.random().toString(36).substr(2, 9)}`
            },
            Form_Data: newMeter.Form_Data || {}
        };
        meters.push(meterWithId);
        saveToStorage(meters);
        console.log(`[meterService] Nuevo medidor registrado: ${newMeter.Identification.serial}`);
        return meterWithId;
    },

    /**
     * Persiste un evento operacional y actualiza el estado del medidor.
     */
    addEvent: (payload: NewEventPayload & { completed?: boolean }) => {
        const meters = loadFromStorage();
        const meter = meters.find(m => m.Identification.serial === payload.meterSerial);
        if (!meter) return false;

        const isMarkingComplete = payload.completed !== false;
        if (isMarkingComplete) {
            meter.Task_Status.taskStatuses[payload.taskId] = {
                completed: true,
                timestamp: payload.timestamp,
                notes: payload.notes
            };

            // Persist form data if present (Stage 3)
            if (payload.formData) {
                if (!meter.Form_Data) meter.Form_Data = {};
                const formId = payload.formData.formId;
                if (formId === 'tempCalibration') {
                    meter.Form_Data.tempCalibration = payload.formData.data;
                }
            }
            meter.Runtime_State.currentTaskId = payload.taskId;
        } else {
            delete meter.Task_Status.taskStatuses[payload.taskId];
        }

        meter.Runtime_State.lastActivity = payload.timestamp;
        saveToStorage(meters);
        console.log(`[meterService] Evento (${isMarkingComplete ? 'Mark' : 'Unmark'}) guardado para: ${payload.meterSerial}`);
        return true;
    },

    /**
     * V4: Actualiza un medidor existente.
     */
    updateMeter: (updatedMeter: Meter) => {
        const meters = loadFromStorage();
        const index = meters.findIndex(m =>
            m.Identification.id === updatedMeter.Identification.id ||
            m.Identification.serial === updatedMeter.Identification.serial
        );
        if (index !== -1) {
            meters[index] = { ...updatedMeter };
            saveToStorage(meters);
            return true;
        }
        return false;
    },

    deleteMeter: (serialOrId: string) => {
        const meters = loadFromStorage();
        const index = meters.findIndex(m =>
            m.Identification.serial === serialOrId || m.Identification.id === serialOrId
        );
        if (index !== -1) {
            meters.splice(index, 1);
            saveToStorage(meters);
            console.log(`[meterService] Medidor eliminado: ${serialOrId}`);
            return true;
        }
        return false;
    }
};
