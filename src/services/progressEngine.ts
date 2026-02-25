import { Meter, StageCategory, TaskCatalogItem, TaskState } from './types';
import { getStageWeights } from './workflowWeights';

const STAGE_SEQUENCE: StageCategory[] = ['PREP', 'LOOP_TEMP', 'LOOP_HIGHFLOW', 'SHIPMENT'];

/**
 * Filtra las tareas aplicables según la configuración dinámica del medidor.
 */
export function getApplicableTasks(meter: Meter, catalog: TaskCatalogItem[], stageCategory?: StageCategory): TaskCatalogItem[] {
    const filtered = catalog.filter((task) => {
        if (stageCategory && task.stageCategory !== stageCategory) return false;

        const config = meter.Workflow_Configuration;
        if (task.stageCategory === 'PREP' && !config.hasPrep) return false;
        if (task.stageCategory === 'LOOP_TEMP' && !config.hasTempLoop) return false;
        if (task.stageCategory === 'LOOP_HIGHFLOW' && !config.hasHighFlow) return false;
        if (task.stageCategory === 'SHIPMENT' && !config.hasShipment) return false;

        if (task.stageCategory === 'LOOP_TEMP') {
            if (meter.Runtime_State.tempLoopMode === 'NONE') return false;
            if (meter.Runtime_State.tempLoopMode === 'AIR' && task.tempType !== 'AIR') return false;
            if (meter.Runtime_State.tempLoopMode === 'WATER' && task.tempType !== 'WATER') return false;
        }
        return true;
    });
    return filtered.sort((a, b) => a.visualSequence - b.visualSequence);
}

/**
 * Calcula el progreso de una etapa específica.
 */
export function calculateStageProgress(
    meter: Meter,
    stageCategory: StageCategory,
    catalog: TaskCatalogItem[],
    stageWeight: number
) {
    const applicable = getApplicableTasks(meter, catalog, stageCategory);
    if (applicable.length === 0) {
        return { percent: 0, isComplete: true, weightContributed: 0 };
    }

    const completedTasks = applicable.filter(task => meter.Task_Status.taskStatuses[task.id]?.completed);
    const percent = (completedTasks.length / applicable.length) * 100;
    const isComplete = completedTasks.length === applicable.length;

    return {
        percent,
        isComplete,
        weightContributed: (percent / 100) * stageWeight
    };
}

/**
 * Calcula el progreso total acumulado con Gating estricto.
 */
export function calculateTotalProgress(meter: Meter, catalog: TaskCatalogItem[]): number {
    const weights = getStageWeights(meter.Workflow_Configuration, meter.Runtime_State.tempLoopMode);
    let totalProgress = 0;
    let totalWeightUsed = 0;
    let previousStageComplete = true;

    for (const stage of STAGE_SEQUENCE) {
        const weight = weights[stage];
        const progress = calculateStageProgress(meter, stage, catalog, weight);

        if (weight > 0) {
            totalWeightUsed += weight;
            if (previousStageComplete) {
                totalProgress += progress.weightContributed;
                if (!progress.isComplete) {
                    previousStageComplete = false;
                }
            }
        }
    }

    if (totalWeightUsed === 0) return 0;
    return Math.min(100, (totalProgress / totalWeightUsed) * 100);
}

/**
 * Determina la etapa activa actual.
 */
export function getCurrentStage(meter: Meter, catalog: TaskCatalogItem[]): StageCategory {
    const weights = getStageWeights(meter.Workflow_Configuration, meter.Runtime_State.tempLoopMode);
    for (const stage of STAGE_SEQUENCE) {
        const weight = weights[stage];
        if (weight > 0) {
            const progress = calculateStageProgress(meter, stage, catalog, weight);
            if (!progress.isComplete) return stage;
        }
    }
    return 'SHIPMENT';
}

/**
 * Verifica si un medidor ya ha sido liberado (Shipment final).
 */
export function isMeterReleased(meter: Meter): boolean {
    return !!meter.Task_Status.taskStatuses['SHIP_23']?.completed;
}

/**
 * Reglas de Gating: Bloqueo de etapas basado en dependencia secuencial.
 */
export function isStageLocked(meter: Meter, stageCategory: StageCategory, catalog: TaskCatalogItem[]): boolean {
    const weights = getStageWeights(meter.Workflow_Configuration, meter.Runtime_State.tempLoopMode);
    if (stageCategory === 'PREP') return false;

    const currentIndex = STAGE_SEQUENCE.indexOf(stageCategory);
    if (currentIndex > 0) {
        const previousStage = STAGE_SEQUENCE[currentIndex - 1];
        const prevWeight = weights[previousStage];
        const prevProgress = calculateStageProgress(meter, previousStage, catalog, prevWeight);

        if (!prevProgress.isComplete && prevWeight > 0) return true;

        if (prevWeight === 0) {
            return isStageLocked(meter, previousStage, catalog);
        }
    }
    return false;
}
/**
 * Verifica si una TAREA específica está bloqueada.
 * Una tarea solo está bloqueada si su etapa está bloqueada secuencialmente por la anterior.
 * Dentro de la misma etapa, el usuario puede marcar tareas en cualquier orden.
 */
export function isTaskLocked(meter: Meter, taskId: string, catalog: TaskCatalogItem[]): boolean {
    const task = catalog.find(t => t.id === taskId);
    if (!task) return true;

    return isStageLocked(meter, task.stageCategory, catalog);
}

/**
 * Regla B (Trazabilidad): Verifica si se puede desmarcar una tarea.
 * No se puede desmarcar si existe alguna tarea en una ETAPA POSTERIOR ya completada.
 * Dentro de la misma etapa, el usuario puede desmarcar libremente (pues no hay orden).
 */
export function canUnmarkTask(meter: Meter, taskId: string, catalog: TaskCatalogItem[]): boolean {
    const task = catalog.find(t => t.id === taskId);
    if (!task) return false;

    const weights = getStageWeights(meter.Workflow_Configuration, meter.Runtime_State.tempLoopMode);
    const currentIndex = STAGE_SEQUENCE.indexOf(task.stageCategory);

    // Revisar todas las etapas que siguen a la etapa actual
    for (let i = currentIndex + 1; i < STAGE_SEQUENCE.length; i++) {
        const stage = STAGE_SEQUENCE[i];
        if (weights[stage] > 0) {
            const stageTasks = getApplicableTasks(meter, catalog, stage);
            const hasProgressInFutureStage = stageTasks.some(t => meter.Task_Status.taskStatuses[t.id]?.completed);
            if (hasProgressInFutureStage) return false;
        }
    }

    return true;
}
