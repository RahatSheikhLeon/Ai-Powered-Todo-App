import React, { useState, useEffect } from 'react';
import { Plus, Check, Trash2, Clock, Zap, CornerDownRight, Play, Square, Settings, RefreshCw, Bell, X } from 'lucide-react';
import { breakDownTask, getReminders, getMotivationMessage, generateTaskDescription } from '../utils/aiEngine';

export default function TaskBoard({ tasks, addTask, updateTask, deleteTask, markCompleted }) {
  const [newTask, setNewTask] = useState('');
  const [newDeadline, setNewDeadline] = useState('');
  const [filter, setFilter] = useState('All');
  const [expandedTask, setExpandedTask] = useState(null);
  const [selectedTaskForModal, setSelectedTaskForModal] = useState(null);

  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(Date.now()), 60000); 
    return () => clearInterval(timer);
  }, []);

  const getCountdownData = (deadlineStr) => {
    if (!deadlineStr) return null;
    const deadline = new Date(deadlineStr).getTime();
    const diff = deadline - currentTime;
    
    if (diff <= 0) return { text: 'Overdue', color: 'var(--danger)' };
    
    const hours = diff / (1000 * 60 * 60);
    const text = hours > 24 
      ? `${Math.floor(hours / 24)}d ${Math.floor(hours % 24)}h left` 
      : `${Math.floor(hours)}h ${Math.floor((diff / (1000 * 60)) % 60)}m left`;
      
    let color = 'var(--success)';
    if (hours <= 24) color = 'var(--danger)';
    else if (hours <= 48) color = 'var(--warning)';
    
    return { text, color };
  };

  const handleAdd = () => {
    if (newTask.trim()) {
      addTask({ 
        title: newTask, 
        deadline: newDeadline ? new Date(newDeadline).toISOString() : null 
      });
      setNewTask('');
      setNewDeadline('');
    }
  };

  const handleBreakdown = (taskId, title) => {
    const subtasks = breakDownTask(title).map((sub, i) => ({ id: Date.now() + i, title: sub, completed: false }));
    updateTask(taskId, { subtasks });
  };

  const filteredTasks = tasks.filter(t => {
    if (filter === 'Pending') return t.state !== 'completed';
    if (filter === 'Completed') return t.state === 'completed';
    return true;
  }).sort((a, b) => {
    // Optionally sort completed tasks to the bottom
    if (a.state === 'completed' && b.state !== 'completed') return 1;
    if (a.state !== 'completed' && b.state === 'completed') return -1;
    
    const priorityWeights = { urgent: 4, high: 3, medium: 2, low: 1 };
    return (priorityWeights[b.priority] || 0) - (priorityWeights[a.priority] || 0);
  });



  return (
    <div className="glass-panel tb-container">
      <div className="tb-header">
        <h2 className="tb-title">Your Tasks</h2>
        <div className="tb-filters">
          {['All', 'Pending', 'Completed'].map(f => (
            <button key={f} className={`glass-button tb-filter-btn ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="tb-input-group">
        <input 
          type="text" 
          className="glass-input tb-text-input" 
          placeholder="What needs to be done?" 
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
        />
        <input 
          type="date"
          className={`glass-input tb-date-input ${newDeadline ? 'has-value' : 'no-value'}`}
          value={newDeadline}
          onChange={(e) => setNewDeadline(e.target.value)}
          title="Set deadline (optional, auto-sets to 3 days if empty)"
        />
        <button className="primary-button tb-add-btn" onClick={handleAdd}>
          <Plus size={18} />
          <span>Add</span>
        </button>
      </div>

      <div className="task-list tb-list-viewport">
        {filteredTasks.length === 0 ? (
          <div className="tb-empty-state">No tasks found in this view.</div>
        ) : filteredTasks.map(task => (
          <div key={task.id} className="glass-panel task-item tb-task-card">
            <div className="tb-task-main">
              <div className="tb-task-left">
                <button 
                  className={`glass-button tb-complete-btn ${task.state === 'completed' ? 'completed' : ''}`}
                  onClick={() => markCompleted(task.id)}
                >
                  <Check size={16} />
                </button>
                <div className="tb-task-info">
                  <span 
                    className={`tb-task-title ${task.state === 'completed' ? 'completed-text' : ''}`}
                    onClick={() => setSelectedTaskForModal(task)}
                    style={{ cursor: 'pointer' }}
                  >
                    {task.title}
                  </span>
                  <div className="tb-task-meta">
                    {task.category && (
                      <span className="tb-category-badge">
                        {task.category}
                      </span>
                    )}
                    {task.recurring && (
                      <span className="tb-recurring-badge">
                        <RefreshCw size={10} /> {task.recurring}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="tb-task-actions">
                {task.state !== 'completed' && getCountdownData(task.deadline) && (
                  <div className="tb-countdown-widget" style={{ color: getCountdownData(task.deadline).color }}>
                    <Clock size={14} />
                    <span className="tb-countdown-text">{getCountdownData(task.deadline).text}</span>
                  </div>
                )}
                
                <button 
                  className={`glass-button tb-settings-btn ${expandedTask === task.id ? 'active-settings' : ''}`} 
                  onClick={() => setExpandedTask(expandedTask === task.id ? null : task.id)} 
                  title="Task Settings"
                >
                  <Settings size={16} color="var(--text-muted)" />
                </button>
                <button className="glass-button tb-delete-btn" onClick={() => deleteTask(task.id)} title="Delete task">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            {expandedTask === task.id && (
              <div className="animate-fade-in tb-expanded-panel">
                <div className="tb-expanded-grid">
                  <div className="tb-expanded-col">
                    <label className="tb-expanded-label">Deadline (4.2)</label>
                    <input 
                      type="date" 
                      className="glass-input tb-expanded-input" 
                      value={task.deadline ? task.deadline.split('T')[0] : ''} 
                      onChange={(e) => updateTask(task.id, { deadline: new Date(e.target.value).toISOString() })}
                    />
                  </div>
                  <div className="tb-expanded-col">
                    <label className="tb-expanded-label">Recurrence (4.8)</label>
                    <select 
                      className="glass-input tb-expanded-input"
                      value={task.recurring || ''}
                      onChange={(e) => updateTask(task.id, { recurring: e.target.value })}
                    >
                      <option value="">None</option>
                      <option value="Daily">Daily</option>
                      <option value="Weekly">Weekly</option>
                    </select>
                  </div>
                </div>

                <div className="tb-expanded-footer">
                  <button className="glass-button tb-breakdown-btn" onClick={() => handleBreakdown(task.id, task.title)}>
                    <Zap size={14} /> AI Breakdown
                  </button>
                  {getReminders(task).map((rem, idx) => (
                    <span key={idx} className={`tb-reminder-badge ${rem.type === 'Critical' ? 'critical' : 'warning'}`}>
                      <Bell size={12} /> {rem.msg}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {task.subtasks && task.subtasks.length > 0 && (
              <div className="tb-subtasks-list">
                {task.subtasks.map(sub => (
                  <div key={sub.id} className={`tb-subtask-item ${sub.completed ? 'completed' : ''}`}>
                    <CornerDownRight size={14} color="var(--text-muted)" />
                    <input type="checkbox" checked={sub.completed} onChange={() => {
                      const newSubtasks = task.subtasks.map(s => s.id === sub.id ? { ...s, completed: !s.completed } : s);
                      updateTask(task.id, { subtasks: newSubtasks });
                    }} className="tb-subtask-checkbox" />
                    <span className={`tb-subtask-title ${sub.completed ? 'completed-text' : ''}`}>{sub.title}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {selectedTaskForModal && (
        <div className="tb-modal-overlay" onClick={() => setSelectedTaskForModal(null)}>
          <div className="glass-panel tb-modal-content" onClick={e => e.stopPropagation()}>
            <div className="tb-modal-header">
              <h3 className="tb-modal-title">{selectedTaskForModal.title}</h3>
              <button className="glass-button tb-modal-close" onClick={() => setSelectedTaskForModal(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="tb-modal-body">
              <div className="tb-modal-row">
                <span className="tb-modal-label">Description:</span>
                <span className="tb-modal-value">{generateTaskDescription(selectedTaskForModal.title)}</span>
              </div>
              <div className="tb-modal-row">
                <span className="tb-modal-label">Created:</span>
                <span className="tb-modal-value">{new Date(selectedTaskForModal.id).toLocaleString()}</span>
              </div>
              <div className="tb-modal-row">
                <span className="tb-modal-label">Deadline:</span>
                <span className="tb-modal-value">{selectedTaskForModal.deadline ? new Date(selectedTaskForModal.deadline).toLocaleString() : 'No deadline'}</span>
              </div>
              <div className="tb-modal-row">
                <span className="tb-modal-label">Time Remaining:</span>
                <span className="tb-modal-value" style={{ color: getCountdownData(selectedTaskForModal.deadline)?.color || 'inherit' }}>
                  {getCountdownData(selectedTaskForModal.deadline)?.text || 'N/A'}
                </span>
              </div>
              
              <div className="tb-modal-motivation">
                <span className="tb-modal-coach-label">Coach says:</span>
                <p className="tb-modal-coach-msg">"{getMotivationMessage(selectedTaskForModal)}"</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
