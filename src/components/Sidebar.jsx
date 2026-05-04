import React from 'react';
import { Trophy, Activity, Target, Flame, Heart, LogOut } from 'lucide-react';

export default function Sidebar({ userStats, tasks, user, onLogout }) {
  const completedTasksCount = tasks ? tasks.filter(t => t.state === 'completed').length : 0;
  const totalTasksCount = tasks ? tasks.length : 0;
  const completionRate = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;

  return (
    <aside className="glass-panel sidebar-container">
      {/* App Header */}
      <div className="sidebar-header">
        <h1 className="sidebar-title">
          Smart Todo Pro
        </h1>
        <p className="sidebar-subtitle">
          Your AI-driven productivity assistant
        </p>
      </div>

      {/* Profile Section */}
      {user && (
        <div className="sidebar-profile-card">
          <div className="sidebar-profile-info">
            <div className="sidebar-avatar">
              {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="sidebar-user-details">
              <span className="sidebar-user-name">{user.name}</span>
              <span className="sidebar-user-email">{user.email}</span>
            </div>
          </div>
          <button className="glass-button sidebar-logout-btn" onClick={onLogout} title="Logout">
            <LogOut size={16} />
          </button>
        </div>
      )}

      {/* Gamification */}
      <div>
        <h3 className="sidebar-section-title sidebar-primary-text">
          <Trophy size={20} /> Player Stats
        </h3>
        <div className="sidebar-stats-card">
          <div className="sidebar-stats-header">
            <span>Level {userStats.level}</span>
            <span className="sidebar-primary-text">{userStats.xp} XP</span>
          </div>
          <div className="sidebar-progress-track">
            <div className="sidebar-progress-bar" style={{ width: `${(userStats.xp % 1000) / 10}%` }}></div>
          </div>
        </div>

        <div className="sidebar-metrics-grid">
          <div className="sidebar-metric-box">
            <Flame size={24} className="sidebar-metric-icon-warning" />
            <div className="sidebar-metric-value">{userStats.streak}</div>
            <div className="sidebar-metric-label">Day Streak</div>
          </div>
          <div className="sidebar-metric-box">
            <Target size={24} className="sidebar-metric-icon-success" />
            <div className="sidebar-metric-value">{userStats.tasksCompleted}</div>
            <div className="sidebar-metric-label">Completed</div>
          </div>
        </div>
      </div>

      {/* Analytics */}
      <div>
        <h3 className="sidebar-section-title sidebar-secondary-text">
          <Activity size={20} /> Analytics
        </h3>
        <div className="sidebar-stats-card">
          <p className="sidebar-analytics-label">Completion Rate</p>
          <div className="sidebar-analytics-value">
            {completionRate}%
          </div>
          <p className="sidebar-analytics-msg">
            {completionRate >= 70 
              ? 'Looking good! Keep going.' 
              : 'Keep pushing! You can do this.'}
          </p>
        </div>
      </div>


    </aside>
  );
}
