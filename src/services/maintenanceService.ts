export interface MaintenanceLog {
    taskId: string;
    operator: string;
    status: 'Active' | 'In Progress' | 'Completed';
    startTime?: string;
    endTime?: string;
    duration?: string;
    description: string;
    productionImpact: string;
}

export interface MaintenanceTask {
    id: string;
    title: string;
    category: string;
}

const mockTasks: MaintenanceTask[] = [
    { id: 'MT-101', title: 'Flow Loop Sensor Calibration', category: 'Calibration' },
    { id: 'MT-102', title: 'High Flow Pump Inspection', category: 'Mechanical' },
    { id: 'MT-103', title: 'Temperature Control Unit Repair', category: 'Electrical' },
];

let logs: MaintenanceLog[] = [];

export const maintenanceService = {
    getTasks: (): MaintenanceTask[] => {
        return mockTasks;
    },

    getLogs: (): MaintenanceLog[] => {
        return logs;
    },

    addLog: (log: MaintenanceLog) => {
        logs = [log, ...logs];
    },

    calculateDuration: (start: string, end: string): string => {
        const s = new Date(start).getTime();
        const e = new Date(end).getTime();
        const diffMs = e - s;
        const diffMins = Math.floor(diffMs / 60000);
        const hours = Math.floor(diffMins / 60);
        const mins = diffMins % 60;
        return `${hours}h ${mins}m`;
    }
};
