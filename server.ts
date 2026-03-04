import 'dotenv/config';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from "@google/genai";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new Database('foco.db');

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    name TEXT,
    level TEXT DEFAULT 'Iniciante',
    xp INTEGER DEFAULT 0,
    daily_goal INTEGER DEFAULT 60, -- minutes
    main_objective TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS missions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    task_name TEXT,
    planned_duration INTEGER, -- minutes
    actual_duration INTEGER, -- minutes
    distractions INTEGER DEFAULT 0,
    completed BOOLEAN,
    xp_earned INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS badges (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    badge_type TEXT,
    earned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );
`);

const app = express();
const PORT = 3000;

app.use(express.json());

// API Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// --- User Routes ---

// Get or Create User (Simple Auth Simulation)
app.post('/api/auth/login', (req, res) => {
  try {
    console.log('Login attempt:', req.body);
    const { email, name } = req.body;
    if (!email) return res.status(400).json({ error: 'Email required' });

    let user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

    if (!user) {
      const info = db.prepare('INSERT INTO users (email, name) VALUES (?, ?)').run(email, name || 'User');
      user = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);
    }

    res.json(user);
  } catch (error: any) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Database error during login', details: error.message });
  }
});

// Update User Profile (Onboarding)
app.put('/api/user/:id', (req, res) => {
  const { id } = req.params;
  const { daily_goal, main_objective, level, xp } = req.body;
  
  const updates = [];
  const params = [];

  if (daily_goal !== undefined) { updates.push('daily_goal = ?'); params.push(daily_goal); }
  if (main_objective !== undefined) { updates.push('main_objective = ?'); params.push(main_objective); }
  if (level !== undefined) { updates.push('level = ?'); params.push(level); }
  if (xp !== undefined) { updates.push('xp = ?'); params.push(xp); }

  if (updates.length === 0) return res.json({ message: 'No updates' });

  params.push(id);
  db.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`).run(...params);
  
  const updatedUser = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  res.json(updatedUser);
});

// Get User Stats
app.get('/api/user/:id/stats', (req, res) => {
  const { id } = req.params;
  
  const totalFocus = db.prepare('SELECT SUM(actual_duration) as total FROM missions WHERE user_id = ? AND completed = 1').get(id);
  const missions = db.prepare('SELECT * FROM missions WHERE user_id = ? ORDER BY created_at DESC LIMIT 50').all(id);
  const badges = db.prepare('SELECT * FROM badges WHERE user_id = ?').all(id);
  
  // Calculate streak (simplified)
  const dates = db.prepare("SELECT DISTINCT date(created_at) as day FROM missions WHERE user_id = ? AND completed = 1 ORDER BY day DESC").all(id);
  
  let streak = 0;
  if (dates.length > 0) {
    const today = new Date().toISOString().split('T')[0];
    const lastActive = dates[0].day;
    
    // If active today or yesterday, start counting
    if (lastActive === today || new Date(new Date().setDate(new Date().getDate() - 1)).toISOString().split('T')[0] === lastActive) {
        streak = 1;
        for (let i = 0; i < dates.length - 1; i++) {
            const current = new Date(dates[i].day);
            const prev = new Date(dates[i+1].day);
            const diffTime = Math.abs(current.getTime() - prev.getTime());
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
            if (diffDays === 1) streak++;
            else break;
        }
    }
  }

  res.json({
    totalFocusMinutes: totalFocus.total || 0,
    missions,
    badges,
    streak
  });
});

// --- Mission Routes ---

app.post('/api/missions', (req, res) => {
  const { user_id, task_name, planned_duration } = req.body;
  const info = db.prepare('INSERT INTO missions (user_id, task_name, planned_duration, completed) VALUES (?, ?, ?, 0)').run(user_id, task_name, planned_duration);
  res.json({ id: info.lastInsertRowid });
});

app.put('/api/missions/:id/complete', (req, res) => {
  const { id } = req.params;
  const { actual_duration, distractions, xp_earned } = req.body;
  
  db.prepare('UPDATE missions SET actual_duration = ?, distractions = ?, xp_earned = ?, completed = 1 WHERE id = ?')
    .run(actual_duration, distractions, xp_earned, id);
    
  // Update User XP
  const mission = db.prepare('SELECT user_id FROM missions WHERE id = ?').get(id);
  db.prepare('UPDATE users SET xp = xp + ? WHERE id = ?').run(xp_earned, mission.user_id);
  
  res.json({ success: true });
});

// --- AI Routes ---

app.post('/api/ai/analyze', async (req, res) => {
  const { userId, recentMissions } = req.body;
  
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    console.error('Gemini API Key is missing or empty');
    return res.status(500).json({ error: 'Gemini API Key not configured' });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    
    const prompt = `
      Analise os dados recentes de foco deste usuário e forneça um feedback curto, motivacional e estratégico (max 3 frases).
      Dados: ${JSON.stringify(recentMissions)}
      Responda APENAS um JSON válido no formato: { "feedback": "string", "suggestion": "string" }
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview",
      contents: prompt,
    });
    
    const text = response.text;
    
    // Simple cleanup if markdown code blocks are returned
    const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
    res.json(JSON.parse(jsonStr));
  } catch (error: any) {
    console.error('AI Error:', error);
    res.status(500).json({ error: 'Failed to generate AI insight', details: error.message });
  }
});


// Vite Middleware
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    app.use(express.static('dist'));
    
    // SPA Fallback: Serve index.html for any unknown routes (except API)
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api')) {
        return res.status(404).json({ error: 'API route not found' });
      }
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
