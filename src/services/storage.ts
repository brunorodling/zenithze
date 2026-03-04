import { User, Mission, Badge } from '../types';

const KEYS = {
  USERS: 'zenith_users',
  MISSIONS: 'zenith_missions',
  BADGES: 'zenith_badges',
  CURRENT_USER: 'zenith_current_user'
};

// Helper to simulate delay for realism
const delay = () => new Promise(resolve => setTimeout(resolve, 300));

export const storage = {
  // Auth
  async login(email: string, name: string): Promise<User> {
    await delay();
    const users = JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
    let user = users.find((u: any) => u.email === email);

    if (!user) {
      user = {
        id: Date.now(),
        email,
        name: name || 'User',
        level: 'Iniciante',
        xp: 0,
        daily_goal: 60,
        main_objective: '',
        created_at: new Date().toISOString()
      };
      users.push(user);
      localStorage.setItem(KEYS.USERS, JSON.stringify(users));
    }

    localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(user));
    return user;
  },

  async logout() {
    localStorage.removeItem(KEYS.CURRENT_USER);
  },

  // User
  async updateUser(id: number, data: Partial<User>): Promise<User> {
    await delay();
    const users = JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
    const index = users.findIndex((u: any) => u.id === id);
    
    if (index === -1) throw new Error('User not found');

    users[index] = { ...users[index], ...data };
    localStorage.setItem(KEYS.USERS, JSON.stringify(users));
    
    // Update current user if it's the same one
    const currentUser = JSON.parse(localStorage.getItem(KEYS.CURRENT_USER) || '{}');
    if (currentUser.id === id) {
      localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(users[index]));
    }

    return users[index];
  },

  async getUserStats(userId: number) {
    await delay();
    const missions = JSON.parse(localStorage.getItem(KEYS.MISSIONS) || '[]')
      .filter((m: any) => m.user_id === userId);
    
    const badges = JSON.parse(localStorage.getItem(KEYS.BADGES) || '[]')
      .filter((b: any) => b.user_id === userId);

    const totalFocusMinutes = missions
      .filter((m: any) => m.completed)
      .reduce((acc: number, m: any) => acc + (m.actual_duration || 0), 0);

    // Calculate streak
    const dates = [...new Set(missions
      .filter((m: any) => m.completed)
      .map((m: any) => m.created_at.split('T')[0])
    )].sort().reverse();

    let streak = 0;
    if (dates.length > 0) {
      const today = new Date().toISOString().split('T')[0];
      const lastActive = dates[0] as string;
      
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      if (lastActive === today || lastActive === yesterdayStr) {
        streak = 1;
        for (let i = 0; i < dates.length - 1; i++) {
          const curr = new Date(dates[i] as string);
          const prev = new Date(dates[i+1] as string);
          const diffTime = Math.abs(curr.getTime() - prev.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          if (diffDays === 1) streak++;
          else break;
        }
      }
    }

    return {
      totalFocusMinutes,
      missions: missions.sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()),
      badges,
      streak
    };
  },

  // Missions
  async createMission(userId: number, taskName: string, plannedDuration: number) {
    await delay();
    const missions = JSON.parse(localStorage.getItem(KEYS.MISSIONS) || '[]');
    const newMission = {
      id: Date.now(),
      user_id: userId,
      task_name: taskName,
      planned_duration: plannedDuration,
      actual_duration: 0,
      distractions: 0,
      completed: false,
      xp_earned: 0,
      created_at: new Date().toISOString()
    };
    missions.push(newMission);
    localStorage.setItem(KEYS.MISSIONS, JSON.stringify(missions));
    return { id: newMission.id };
  },

  async completeMission(id: number, data: { actual_duration: number, distractions: number, xp_earned: number }) {
    await delay();
    const missions = JSON.parse(localStorage.getItem(KEYS.MISSIONS) || '[]');
    const index = missions.findIndex((m: any) => m.id === id);
    
    if (index === -1) throw new Error('Mission not found');

    const mission = missions[index];
    missions[index] = { ...mission, ...data, completed: true };
    localStorage.setItem(KEYS.MISSIONS, JSON.stringify(missions));

    // Update User XP
    const users = JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
    const userIndex = users.findIndex((u: any) => u.id === mission.user_id);
    if (userIndex !== -1) {
      users[userIndex].xp = (users[userIndex].xp || 0) + data.xp_earned;
      localStorage.setItem(KEYS.USERS, JSON.stringify(users));
      
      // Update current user if needed
      const currentUser = JSON.parse(localStorage.getItem(KEYS.CURRENT_USER) || '{}');
      if (currentUser.id === mission.user_id) {
        localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(users[userIndex]));
      }
    }

    return { success: true };
  },

  async completeLesson(userId: number, moduleId: number, lessonId: number, duration: number) {
    // Treat a completed lesson as a "Mission" of type "Learning"
    const missions = JSON.parse(localStorage.getItem(KEYS.MISSIONS) || '[]');
    
    const newMission = {
      id: Date.now(),
      user_id: userId,
      task_name: `Aula Completada: Módulo ${moduleId} - Aula ${lessonId + 1}`,
      planned_duration: duration,
      actual_duration: duration,
      distractions: 0,
      completed: true,
      xp_earned: duration * 5, // 5 XP per minute of learning
      created_at: new Date().toISOString(),
      type: 'learning' // Tag to differentiate if needed later
    };

    missions.push(newMission);
    localStorage.setItem(KEYS.MISSIONS, JSON.stringify(missions));

    // Update User XP
    const users = JSON.parse(localStorage.getItem(KEYS.USERS) || '[]');
    const userIndex = users.findIndex((u: any) => u.id === userId);
    
    if (userIndex !== -1) {
      users[userIndex].xp = (users[userIndex].xp || 0) + newMission.xp_earned;
      localStorage.setItem(KEYS.USERS, JSON.stringify(users));
      
      const currentUser = JSON.parse(localStorage.getItem(KEYS.CURRENT_USER) || '{}');
      if (currentUser.id === userId) {
        localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(users[userIndex]));
      }
    }

    return { success: true };
  }
};
