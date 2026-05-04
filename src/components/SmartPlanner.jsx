import React, { useState, useEffect } from 'react';
import { Sparkles, Calendar, ChevronLeft, ChevronRight, Clock } from 'lucide-react';

export default function SmartPlanner({ tasks }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const topTasks = tasks
    .filter(t => t.state !== 'completed')
    .sort((a, b) => {
      const priorityWeights = { urgent: 4, high: 3, medium: 2, low: 1 };
      return (priorityWeights[b.priority] || 0) - (priorityWeights[a.priority] || 0);
    })
    .slice(0, 3);

  const suggestedTask = topTasks[0]; 

  const slides = [
    {
      id: 'priority',
      title: 'Top Priority Tasks',
      content: topTasks.length === 0 ? (
        <p className="planner-muted-text">You're all caught up! Take a break. 🍵</p>
      ) : (
        <div className="planner-tasks-grid">
          {topTasks.map((task, idx) => (
            <div key={task.id} className={`planner-task-card planner-task-border-${idx}`}>
              <div className="planner-task-priority">Priority {idx + 1}</div>
              <div className="planner-task-title">{task.title}</div>
              <div className="planner-task-deadline">
                <Calendar size={12} /> {task.deadline ? new Date(task.deadline).toLocaleDateString() : 'No Deadline'}
              </div>
            </div>
          ))}
        </div>
      )
    },
    {
      id: 'suggested',
      title: 'Suggested Next Action',
      content: suggestedTask ? (
        <div className="planner-suggested-card">
          <Sparkles size={24} className="planner-suggested-icon" />
          <h4 className="planner-suggested-title">Why not tackle this next?</h4>
          <p className="planner-suggested-task">{suggestedTask.title}</p>
        </div>
      ) : (
        <p className="planner-muted-text">No suggestions at the moment.</p>
      )
    },
    {
      id: 'timeblock',
      title: 'Time-Block Suggestions',
      content: (
        <div className="planner-timeblock-grid">
          <div className="planner-timeblock-card planner-timeblock-success">
            <div className="planner-timeblock-label">
              <Clock size={12} /> Deep Work (2 hrs)
            </div>
            <div className="planner-timeblock-time">10:00 AM - 12:00 PM</div>
          </div>
          <div className="planner-timeblock-card planner-timeblock-secondary">
            <div className="planner-timeblock-label">
              <Clock size={12} /> Admin & Emails (1 hr)
            </div>
            <div className="planner-timeblock-time">2:00 PM - 3:00 PM</div>
          </div>
        </div>
      )
    }
  ];

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slides.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);

  useEffect(() => {
    if (isPaused) return;
    
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [slides.length, isPaused]);

  return (
    <div className="glass-panel planner-container">
      <div className="planner-header">
        <h2 className="planner-title">
          <Sparkles size={18} /> {slides[currentSlide].title}
        </h2>
        <div className="planner-nav">
          <button onClick={prevSlide} className="glass-button planner-nav-btn">
            <ChevronLeft size={16} />
          </button>
          <button onClick={nextSlide} className="glass-button planner-nav-btn">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
      
      <div 
        className="planner-carousel-viewport"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div className="planner-carousel-track" style={{ transform: `translateX(-${currentSlide * 100}%)` }}>
          {slides.map((slide) => (
            <div key={slide.id} className="planner-carousel-slide">
              {slide.content}
            </div>
          ))}
        </div>
      </div>
      
      {/* Dots */}
      <div className="planner-dots-container">
        {slides.map((_, idx) => (
          <div 
            key={idx} 
            className={`planner-dot ${idx === currentSlide ? 'planner-dot-active' : ''}`}
          />
        ))}
      </div>
    </div>
  );
}
