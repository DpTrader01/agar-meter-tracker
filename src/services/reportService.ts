import { Meter } from './types';
import { TASK_CATALOG } from './taskCatalog';

export const reportService = {
    /**
     * Generates a text report matching the user's requested format (Option B: Session Delta).
     * @param meter The full meter object.
     * @param sessionTaskIds IDs of tasks completed during this specific interaction session.
     * @returns A formatted string ready for email or clipboard.
     */
    generateIncrementalReport: (meter: Meter, sessionTaskIds: string[]): string => {
        const serial = meter.Identification.serial;
        const sysNumber = meter.Identification.sysNumber || 'N/A';
        const progress = 0; // Future: could calculate normalized progress here

        // Section 1: COMPLETED (Session Delta)
        const completedSection = sessionTaskIds.length > 0
            ? sessionTaskIds.map(id => {
                const task = TASK_CATALOG.find(t => t.id === id);
                return ` - ${task?.label || id}`;
            }).join('\n')
            : ' - No new tasks completed in this session';

        // Section 2: WHATS LEFT (All remaining tasks for active stages)
        const activeStages = meter.Workflow_Configuration;
        const pendingTasks = TASK_CATALOG.filter(task => {
            // Must be in an active stage
            const isStageActive =
                (task.stageCategory === 'PREP' && activeStages.hasPrep) ||
                (task.stageCategory === 'LOOP_TEMP' && activeStages.hasTempLoop && task.tempType === meter.Runtime_State.tempLoopMode) ||
                (task.stageCategory === 'LOOP_HIGHFLOW' && activeStages.hasHighFlow) ||
                (task.stageCategory === 'SHIPMENT' && activeStages.hasShipment);

            // Must NOT be completed
            const isCompleted = !!meter.Task_Status.taskStatuses[task.id]?.completed;

            return isStageActive && !isCompleted;
        });

        const whatsLeftSection = pendingTasks.length > 0
            ? pendingTasks.map(task => ` - ${task.label} @${task.ownerTeam}`).join('\n')
            : ' - All tasks completed!';

        const isDone = pendingTasks.length === 0;

        return `
${serial} PROGRESS THREAD (Sys #${sysNumber})

COMPLETED
${completedSection}

Whats left
${whatsLeftSection}

${isDone ? 'We are done with this unit' : 'In progress...'}

Loop Tech @ Agar Corp
        `.trim();
    },

    /**
     * Opens the default email client with pre-filled content.
     */
    sendToOutlook: (meter: Meter, reportText: string) => {
        const serial = meter.Identification.serial;
        const subject = encodeURIComponent(`${serial} PROGRESS THREAD`);
        const body = encodeURIComponent(reportText);
        window.location.href = `mailto:?subject=${subject}&body=${body}`;
    },

    /**
     * Copies text to clipboard.
     */
    copyToClipboard: async (text: string) => {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (err) {
            console.error('Failed to copy: ', err);
            return false;
        }
    }
};
