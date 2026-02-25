export type ProductType = 'MPFM' | 'LLFFD' | 'OTHER';
export type TempLoopMode = 'NONE' | 'AIR' | 'WATER';
export type StageCategory = 'PREP' | 'LOOP_TEMP' | 'LOOP_HIGHFLOW' | 'SHIPMENT';
export type TempType = 'AIR' | 'WATER' | 'BOTH';

export interface TaskCatalogItem {
    id: string;
    label: string;
    stageCategory: StageCategory;
    visualSequence: number;
    countsForProgress: boolean;
    tempType?: TempType;
    ownerTeam?: 'PREP_TEAM' | 'LOOP_TEAM' | 'QUALITY_TEAM' | 'PRODUCTION_TEAM';
    formId?: string;
}

export interface TaskState {
    completed: boolean;
    timestamp?: string;
    operatorId?: string;
    notes?: string;
}

export interface WorkflowConfig {
    hasPrep: boolean;
    hasTempLoop: boolean;
    hasHighFlow: boolean;
    hasShipment: boolean;
}

export interface SensorSerials {
    OW200Sensor_S_N: string;
    CoriolisSensor_S_N: string;
    OWM300Sensor_S_N: string;
}

export interface CalibrationParameters {
    MaxFlowRate_BPD: number;
    MaxFlowRate_m3min: number;
    CoriolisFreq_Air_MAX_Hz: number;
    CoriolisFreq_Oil_Hz: number;
    CoriolisFreq_Water_MIN_Hz: number;
}

export interface HardwareConfiguration {
    Customer: string;
    WorkOrder: string;
    CoriolisType: string;
    LineSize: string | number;
    VenturiThroatDiameter_in: number;
    FFDOrificeID_in: number;
    SensorSerials: SensorSerials;
    CalibrationParameters: CalibrationParameters;
}

export interface TempCalibrationRow {
    simulatingSignal: string;
    mpfmTemp: number;
    offset: number;
    qcVerification: number;
}

export interface TempVerificationRow {
    agarDASTemp: number;
    refTemp: number;
    error: number;
}

export interface TempCalibrationFormData {
    calibrationTable: TempCalibrationRow[];
    verificationTable: TempVerificationRow[];
    qcTimestamp: string;
    qcSignature: string;
}

/**
 * Final V4 Meter Data Structure
 */
export interface Meter {
    Identification: {
        id?: string;
        serial: string;
        productType: string;
        sysNumber: string;
    };
    Runtime_State: {
        tempLoopMode: TempLoopMode;
        currentTaskId: string | null;
        lastActivity: string;
    };
    Hardware_Configuration: HardwareConfiguration;
    Workflow_Configuration: WorkflowConfig;
    Task_Status: {
        taskStatuses: Record<string, TaskState>;
    };
    Form_Data: {
        tempCalibration?: TempCalibrationFormData;
    };
}

export interface NewEventPayload {
    meterSerial: string;
    stage: StageCategory;
    taskId: string;
    timestamp: string;
    notes?: string;
    formData?: any;
}

export interface MaintenanceEvent {
    id: string;
    meterSerial: string;
    type: 'CALIBRATION' | 'REPAIR' | 'INSPECTION';
    date: string;
    operator: string;
    description: string;
    result: 'PASS' | 'FAIL' | 'PENDING';
}
