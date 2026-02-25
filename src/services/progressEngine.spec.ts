import { describe, test, expect } from 'vitest';
import { calculateTotalProgress, getCurrentStage, isMeterReleased } from './progressEngine';
import { TASK_CATALOG } from './taskCatalog';
import { Meter } from './types';

const createMeter = (mode: 'NONE' | 'AIR' | 'WATER' = 'NONE'): Meter => ({
    serial: 'TEST-001',
    productType: 'MPFM',
    currentTaskId: null,
    tempLoopMode: mode,
    workflowConfig: {
        hasPrep: true,
        hasTempLoop: true,
        hasHighFlow: true,
        hasShipment: true
    },
    taskStatuses: {},
});

const completeTasks = (meter: Meter, taskIds: string[]) => {
    taskIds.forEach(id => { meter.taskStatuses[id] = { completed: true }; });
};

describe('Progress Engine V4 - Dynamic Workflow Tests', () => {
    test('Scenario A: Standard Prep Progress', () => {
        const meter = createMeter('NONE');
        completeTasks(meter, ['PREP_01']);
        // 1/8 tareas en PREP (10%). 1/8 * 10 = 1.25
        expect(calculateTotalProgress(meter, TASK_CATALOG)).toBeCloseTo(1.25, 2);
    });

    test('Scenario H: Omitted Temp Loop (hasTempLoop = false)', () => {
        const meter = createMeter('AIR');
        meter.workflowConfig.hasTempLoop = false;

        const prepTasks = TASK_CATALOG.filter(t => t.stageCategory === 'PREP');
        completeTasks(meter, prepTasks.map(t => t.id));

        expect(calculateTotalProgress(meter, TASK_CATALOG)).toBe(10);
        expect(getCurrentStage(meter, TASK_CATALOG)).toBe('LOOP_HIGHFLOW');

        // HF tiene 20 tareas. Peso 60. 1/20 * 60 = 3. Total = 13
        completeTasks(meter, ['HF_01']);
        expect(calculateTotalProgress(meter, TASK_CATALOG)).toBeCloseTo(13.0, 2);
    });

    test('Scenario I: Full Progress with Omitted Stage', () => {
        const meter = createMeter('NONE');
        meter.workflowConfig.hasTempLoop = false;

        const preShipTasks = TASK_CATALOG.filter(t => t.stageCategory !== 'SHIPMENT');
        completeTasks(meter, preShipTasks.map(t => t.id));

        // PREP (10) + LOOP_TEMP (0) + LOOP_HIGHFLOW (60) = 70%
        expect(calculateTotalProgress(meter, TASK_CATALOG)).toBe(70);

        const shipTasks = TASK_CATALOG.filter(t => t.stageCategory === 'SHIPMENT');
        completeTasks(meter, shipTasks.map(t => t.id));

        expect(calculateTotalProgress(meter, TASK_CATALOG)).toBe(100);
    });

    test('Scenario J: Meter Released Logic', () => {
        const meter = createMeter('NONE');
        expect(isMeterReleased(meter)).toBe(false);
        completeTasks(meter, ['SHIP_23']);
        expect(isMeterReleased(meter)).toBe(true);
    });
});
