import React from 'react';
import { Meter, TaskCatalogItem, StageCategory } from '../services/types';
import { getApplicableTasks, isTaskLocked } from '../services/progressEngine';

interface TaskListComponentProps {
    meter: Meter;
    stageCategory: StageCategory;
    catalog: TaskCatalogItem[];
    onToggleTask: (taskId: string, isCompleted: boolean) => void;
}

const TaskListComponent: React.FC<TaskListComponentProps> = ({
    meter,
    stageCategory,
    catalog,
    onToggleTask,
}) => {
    // 1. Obtener tareas aplicables para esta etapa
    const allApplicable = getApplicableTasks(meter, catalog, stageCategory);

    // 2. Usar todas las tareas aplicables (incluyendo las que no cuentan para progreso)
    const displayTasks = allApplicable;

    return (
        <div className="task-list-column">
            <h4 style={{
                fontSize: '0.75rem',
                color: 'var(--text-secondary)',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                marginBottom: '1rem',
                borderLeft: '3px solid var(--accent-blue)',
                paddingLeft: '0.75rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <span>{stageCategory.replace('_', ' ')}</span>
                <span style={{ fontSize: '0.65rem', opacity: 0.6 }}>{displayTasks.length}</span>
            </h4>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {displayTasks.length > 0 ? (
                    displayTasks.map((task: TaskCatalogItem) => {
                        const isCompleted = !!meter.Task_Status.taskStatuses[task.id]?.completed;
                        const isLocked = isTaskLocked(meter, task.id, catalog);
                        const isDisabled = isLocked && !isCompleted;

                        return (
                            <label
                                key={task.id}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.75rem',
                                    cursor: isDisabled ? 'not-allowed' : 'pointer',
                                    padding: '10px 12px',
                                    borderRadius: '10px',
                                    background: isCompleted ? 'rgba(76, 175, 80, 0.05)' : (isDisabled ? 'rgba(255, 255, 255, 0.01)' : 'rgba(255, 255, 255, 0.02)'),
                                    border: isCompleted ? '1px solid rgba(76, 175, 80, 0.15)' : (isDisabled ? '1px solid rgba(255,255,255,0.02)' : '1px solid rgba(255, 255, 255, 0.05)'),
                                    transition: 'all 0.15s ease',
                                    opacity: isDisabled ? 0.3 : 1
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <input
                                        type="checkbox"
                                        checked={isCompleted}
                                        disabled={isDisabled}
                                        onChange={(e) => onToggleTask(task.id, e.target.checked)}
                                        style={{
                                            width: '16px',
                                            height: '16px',
                                            cursor: isDisabled ? 'not-allowed' : 'pointer',
                                            accentColor: 'var(--accent-green)',
                                            margin: 0
                                        }}
                                    />
                                </div>
                                <span style={{
                                    fontSize: '0.85rem',
                                    fontWeight: isCompleted ? '600' : '400',
                                    color: isCompleted ? 'var(--accent-green)' : 'var(--text-primary)',
                                    opacity: isCompleted ? 0.6 : (isDisabled ? 0.5 : 1),
                                    flex: 1,
                                    lineHeight: '1.2'
                                }}>
                                    {task.label} {isLocked && !isCompleted && '🔒'}
                                </span>

                                {task.ownerTeam && (
                                    <span style={{
                                        fontSize: '0.6rem',
                                        background: task.ownerTeam === 'LOOP_TEAM' ? 'rgba(19, 91, 236, 0.1)' : 'rgba(148, 163, 184, 0.05)',
                                        color: task.ownerTeam === 'LOOP_TEAM' ? '#60a5fa' : 'var(--text-secondary)',
                                        padding: '2px 4px',
                                        borderRadius: '3px',
                                        fontWeight: '700',
                                        textTransform: 'uppercase',
                                        opacity: 0.7,
                                        marginRight: '0.5rem'
                                    }}>
                                        {task.ownerTeam.charAt(0)}
                                    </span>
                                )}

                                {task.formId && isCompleted && (
                                    <button
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            onToggleTask(task.id, true); // Trigger re-opening
                                        }}
                                        style={{
                                            background: 'rgba(19, 91, 236, 0.15)',
                                            border: '1px solid rgba(19, 91, 236, 0.3)',
                                            borderRadius: '4px',
                                            color: 'var(--accent-blue)',
                                            padding: '2px 6px',
                                            fontSize: '0.65rem',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '4px'
                                        }}
                                    >
                                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                                        EDIT FORM
                                    </button>
                                )}
                            </label>
                        );
                    })
                ) : (
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', fontStyle: 'italic', textAlign: 'center', padding: '1rem', opacity: 0.5 }}>
                        N/A
                    </div>
                )}
            </div>
        </div>
    );
};

export default TaskListComponent;
