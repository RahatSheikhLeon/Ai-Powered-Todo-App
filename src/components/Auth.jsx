import React, { useState } from 'react';
import { LogIn, UserPlus } from 'lucide-react';

export default function Auth({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !password || (!isLogin && !name)) return;
    
    if (!isLogin) {
      const users = JSON.parse(localStorage.getItem('smart_todo_users') || '[]');
      if (users.find(u => u.email === email)) {
        alert('Email already registered. Please log in.');
        return;
      }
      const newUser = { id: Date.now(), name, email, password };
      users.push(newUser);
      localStorage.setItem('smart_todo_users', JSON.stringify(users));
      onLogin({ id: newUser.id, name: newUser.name, email: newUser.email });
    } else {
      const users = JSON.parse(localStorage.getItem('smart_todo_users') || '[]');
      const user = users.find(u => u.email === email && u.password === password);
      
      if (user) {
        onLogin({ id: user.id, name: user.name, email: user.email });
      } else {
        alert('Invalid email or password. Please sign up if you do not have an account.');
      }
    }
  };

  return (
    <div className="auth-container">
      <div className="glass-panel animate-fade-in auth-panel">
        <div className="auth-header">
          <h1 className="auth-title">
            Smart Todo Pro
          </h1>
          <p className="auth-subtitle">
            {isLogin ? 'Welcome back! Please login.' : 'Create your account to get started.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {!isLogin && (
            <div>
              <label className="auth-label">Name</label>
              <input type="text" className="glass-input" value={name} onChange={e => setName(e.target.value)} required />
            </div>
          )}
          <div>
            <label className="auth-label">Email</label>
            <input type="email" className="glass-input" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div>
            <label className="auth-label">Password</label>
            <input type="password" className="glass-input" value={password} onChange={e => setPassword(e.target.value)} required />
          </div>

          <button type="submit" className="primary-button auth-submit">
            {isLogin ? <LogIn size={18} /> : <UserPlus size={18} />}
            <span>{isLogin ? 'Login' : 'Sign Up'}</span>
          </button>
        </form>

        <div className="auth-toggle">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button onClick={() => setIsLogin(!isLogin)} className="auth-toggle-btn">
            {isLogin ? 'Sign up' : 'Login'}
          </button>
        </div>
      </div>
    </div>
  );
}
