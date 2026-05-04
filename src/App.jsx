import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import SmartPlanner from './components/SmartPlanner';
import TaskBoard from './components/TaskBoard';
import Auth from './components/Auth';
import { calculatePriority, getMotivationMessage, checkBurnoutRisk, classifyTask } from './utils/aiEngine';
import { AlertTriangle } from 'lucide-react';
import './index.scss';

function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('smart_todo_currentUser');
    return saved ? JSON.parse(saved) : null;
  });

  const [tasks, setTasks] = useState([]);
  const [userStats, setUserStats] = useState({
    xp: 0, level: 1, streak: 0, tasksCompleted: 0, lastActiveDate: null
  });
  const [isDataLoaded, setIsDataLoaded] = useState(false);


  const [burnoutWarning, setBurnoutWarning] = useState(null);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('smart_todo_currentUser', JSON.stringify(currentUser));
      const savedTasks = localStorage.getItem(`smart_todo_tasks_${currentUser.id}`);
      if (savedTasks && savedTasks !== '[]') {
        setTasks(JSON.parse(savedTasks));
      } else {
        setTasks([]);
      }
      
      const savedStats = localStorage.getItem(`smart_todo_stats_${currentUser.id}`);
      let parsedStats;
      const today = new Date().toDateString();

      if (savedStats) {
        parsedStats = JSON.parse(savedStats);
        
        // Day streak logic
        if (parsedStats.lastActiveDate !== today) {
          if (parsedStats.lastActiveDate) {
            const lastDate = new Date(parsedStats.lastActiveDate);
            const currentDate = new Date(today);
            const diffTime = Math.abs(currentDate - lastDate);
            const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
            
            if (diffDays === 1) {
              parsedStats.streak = (parsedStats.streak || 0) + 1;
            } else if (diffDays > 1) {
              parsedStats.streak = 1;
            }
          } else {
            parsedStats.streak = 1;
          }
          parsedStats.lastActiveDate = today;
        }
      } else {
        parsedStats = { xp: 0, level: 1, streak: 1, tasksCompleted: 0, lastActiveDate: today };
      }
      
      setUserStats(parsedStats);
      setIsDataLoaded(true);
    } else {
      localStorage.removeItem('smart_todo_currentUser');
      setTasks([]);
      setIsDataLoaded(false);
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser && isDataLoaded) {
      localStorage.setItem(`smart_todo_tasks_${currentUser.id}`, JSON.stringify(tasks));
    }
  }, [tasks, currentUser, isDataLoaded]);

  useEffect(() => {
    if (currentUser && isDataLoaded) {
      localStorage.setItem(`smart_todo_stats_${currentUser.id}`, JSON.stringify(userStats));
    }
  }, [userStats, currentUser, isDataLoaded]);

  useEffect(() => {
    const burnoutStatus = checkBurnoutRisk(tasks);
    if (burnoutStatus.isAtRisk) {
      setBurnoutWarning(burnoutStatus.message);
    } else {
      setBurnoutWarning(null);
    }
  }, [tasks]);



  const addTask = (taskData) => {
    const newTask = {
      id: Date.now(),
      title: taskData.title,
      state: 'pending',
      category: classifyTask(taskData.title),
      priority: calculatePriority({ deadline: new Date(Date.now() + 86400000 * 3).toISOString() }),
      deadline: taskData.deadline || new Date(Date.now() + 86400000 * 3).toISOString(),
      recurring: taskData.recurring || null,
      timeSpent: 0,
      subtasks: []
    };
    setTasks([newTask, ...tasks]);
  };

  const updateTask = (id, updates) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const markCompleted = (id) => {
    const task = tasks.find(t => t.id === id);
    const isNowCompleted = task.state !== 'completed';
    
    if (isNowCompleted && task.recurring) {
      const futureDate = new Date(task.deadline || Date.now());
      if (task.recurring === 'Daily') futureDate.setDate(futureDate.getDate() + 1);
      if (task.recurring === 'Weekly') futureDate.setDate(futureDate.getDate() + 7);
      
      addTask({ title: task.title, deadline: futureDate.toISOString(), recurring: task.recurring });
    }

    updateTask(id, { state: isNowCompleted ? 'completed' : 'pending' });
    
    if (isNowCompleted) {
      setUserStats(prev => ({
        ...prev,
        xp: prev.xp + 50,
        tasksCompleted: prev.tasksCompleted + 1,
        level: Math.floor((prev.xp + 50) / 1000) + 1
      }));
    } else {
      setUserStats(prev => ({
        ...prev,
        xp: Math.max(0, prev.xp - 50),
        tasksCompleted: Math.max(0, prev.tasksCompleted - 1)
      }));
    }
  };

  if (!currentUser) {
    return <Auth onLogin={setCurrentUser} />;
  }

  return (
    <div className="app-container">
      
      {burnoutWarning && (
        <div className="animate-fade-in app-burnout-banner">
          <AlertTriangle size={24} color="var(--danger)" />
          <span className="app-burnout-text">{burnoutWarning}</span>
          <button className="glass-button app-burnout-dismiss" onClick={() => setBurnoutWarning(null)}>Dismiss</button>
        </div>
      )}

      <div className="app-layout-grid">
        <div className="animate-fade-in app-sidebar-wrapper">
          <Sidebar userStats={userStats} tasks={tasks} user={currentUser} onLogout={() => setCurrentUser(null)} />
        </div>
        
        <main className="animate-fade-in app-main-content">
          <SmartPlanner tasks={tasks} />
          <TaskBoard 
            tasks={tasks} 
            addTask={addTask} 
            updateTask={updateTask} 
            deleteTask={deleteTask} 
            markCompleted={markCompleted} 
          />
        </main>
      </div>
    </div>
  );
}

export default App;
