import { StageCategory, TempLoopMode, WorkflowConfig } from './types';

/**
 * Recalcula los pesos de las etapas basados en la configuración granular del flujo.
 * El presupuesto total para el LOOP es del 60% (dividido entre TEMP y HIGHFLOW).
 */
export function getStageWeights(config: WorkflowConfig, mode: TempLoopMode): Record<StageCategory, number> {
    const isTempActive = config.hasTempLoop && mode !== 'NONE';

    return {
        PREP: config.hasPrep ? 10 : 0,
        LOOP_TEMP: isTempActive ? 10 : 0,
        LOOP_HIGHFLOW: config.hasHighFlow ? (isTempActive ? 50 : 60) : 0,
        SHIPMENT: config.hasShipment ? 30 : 0,
    };
}
