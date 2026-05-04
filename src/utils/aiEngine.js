export const calculatePriority = (task) => {
  if (!task.deadline) return 'medium';
  const now = new Date();
  const deadline = new Date(task.deadline);
  const timeDiff = deadline - now;
  const daysDiff = timeDiff / (1000 * 3600 * 24);

  if (task.state === 'stuck') return 'urgent';
  if (daysDiff < 0) return 'urgent'; // Missed or Overdue
  if (daysDiff <= 1) return 'high';
  if (daysDiff <= 3) return 'medium';
  return 'low';
};

export const getMotivationMessage = (task) => {
  if (!task || !task.title) return "";
  
  const diff = classifyDifficulty(task.title);

  if (diff === 'Maximum Drive') {
    const maxQuotes = [
      "This is it. Push your limits and show what you're made of! 🚀",
      "Diamonds are made under pressure. Let's conquer this! 💎",
      "It's going to be tough, but you're tougher. Go all out! 🔥"
    ];
    return maxQuotes[Math.floor(Math.random() * maxQuotes.length)];
  } else if (diff === 'Deep Resilience') {
    const resilienceQuotes = [
      "Focus and steady progress will get this done. Stay locked in. 🎯",
      "Trust the process. Keep building, block by block. 🧱",
      "Deep breaths. Deep focus. You've got this. 🌊"
    ];
    return resilienceQuotes[Math.floor(Math.random() * resilienceQuotes.length)];
  } else {
    const lightQuotes = [
      "Easy win ahead! Knock this out quickly. ⚡",
      "Just a small step. Let's cross it off the list! ✅",
      "A quick action now saves hours later. Let's go! 🏃‍♂️"
    ];
    return lightQuotes[Math.floor(Math.random() * lightQuotes.length)];
  }
};

export const generateTaskDescription = (title) => {
  if (!title) return "";
  const lower = title.toLowerCase();
  if (lower.includes('code') || lower.includes('bug')) return "This task involves programming or technical debugging. Stay focused on the logic.";
  if (lower.includes('design')) return "This is a creative task. Focus on user experience and aesthetics.";
  if (lower.includes('plan') || lower.includes('prd') || lower.includes('document')) return "This requires strategic thinking and clear documentation.";
  if (lower.includes('study') || lower.includes('read')) return "A knowledge acquisition task. Ensure you take good notes.";
  return `General task: ${title}. Keep progressing towards your goals!`;
};

export const classifyDifficulty = (title) => {
  if (!title) return 'Light Push';
  const lower = title.toLowerCase();
  
  const maxDriveWords = ['launch', 'deploy', 'refactor', 'architect', 'overhaul', 'master', 'publish', 'final', 'exam', 'presentation', 'urgent'];
  const deepResilienceWords = ['write', 'design', 'plan', 'study', 'learn', 'create', 'develop', 'implement', 'code', 'build', 'review'];
  
  if (maxDriveWords.some(w => lower.includes(w))) return 'Maximum Drive';
  if (deepResilienceWords.some(w => lower.includes(w))) return 'Deep Resilience';
  return 'Light Push';
};

export const breakDownTask = (taskTitle) => {
  const lower = taskTitle.toLowerCase();
  if (lower.includes('design')) {
    return ['Research inspiration', 'Create wireframes', 'Finalize UI mockup'];
  }
  if (lower.includes('database') || lower.includes('schema') || lower.includes('backend')) {
    return ['Define entities', 'Map relationships', 'Write migrations'];
  }
  if (lower.includes('prd') || lower.includes('doc')) {
    return ['Draft outline', 'Write core sections', 'Review and finalize'];
  }
  return ['Step 1', 'Step 2', 'Review and finalize'];
};

export const classifyTask = (title) => {
  if (!title) return 'General 📌';
  const lower = title.toLowerCase();
  if (lower.includes('code') || lower.includes('bug') || lower.includes('api') || lower.includes('database') || lower.includes('frontend') || lower.includes('backend') || lower.includes('schema') || lower.includes('app')) return 'Coding 💻';
  if (lower.includes('study') || lower.includes('read') || lower.includes('exam') || lower.includes('homework') || lower.includes('learn')) return 'Study 📚';
  if (lower.includes('gym') || lower.includes('workout') || lower.includes('run') || lower.includes('health') || lower.includes('water')) return 'Health 🏋️';
  if (lower.includes('buy') || lower.includes('grocery') || lower.includes('shop') || lower.includes('market')) return 'Shopping 🛒';
  if (lower.includes('call') || lower.includes('email') || lower.includes('meet') || lower.includes('presentation') || lower.includes('prd') || lower.includes('review')) return 'Work 💼';
  if (lower.includes('clean') || lower.includes('wash') || lower.includes('laundry') || lower.includes('cook')) return 'Household 🏠';
  return 'General 📌';
};

// 4.12 Burnout Prevention Engine
export const checkBurnoutRisk = (tasks) => {
  const pendingTasks = tasks.filter(t => t.state !== 'completed');
  const highPriorityCount = pendingTasks.filter(t => t.priority === 'urgent' || t.priority === 'high').length;
  
  // If there are too many urgent tasks, trigger burnout warning
  if (pendingTasks.length > 100 || highPriorityCount >= 30) {
    return {
      isAtRisk: true,
      message: "⚠️ System detecting high workload. We recommend rescheduling non-urgent tasks to prevent burnout. Consider taking a 15-minute break.",
      suggestedAction: "reschedule_low_priority"
    };
  }
  return { isAtRisk: false };
};

// 4.3 Smart Reminders (Mock logic for UI display)
export const getReminders = (task) => {
  if (!task.deadline) return [];
  const timeDiff = new Date(task.deadline) - new Date();
  const hours = timeDiff / (1000 * 3600);
  if (hours > 0 && hours < 24) return [{ type: 'Critical', msg: `Due in less than 24h!` }];
  if (hours >= 24 && hours < 48) return [{ type: 'Warning', msg: `Due tomorrow.` }];
  return [];
};
