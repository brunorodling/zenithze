import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, AlertCircle, CheckCircle, Brain, FileText, X } from 'lucide-react';
import confetti from 'canvas-confetti';
import { storage } from '../services/storage';

export default function Mission() {
  const { user } = useAuth();
  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [duration, setDuration] = useState(25); // minutes
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [taskName, setTaskName] = useState('');
  const [distractions, setDistractions] = useState(0);
  const [missionId, setMissionId] = useState<number | null>(null);
  const [completed, setCompleted] = useState(false);
  const [aiFeedback, setAiFeedback] = useState<{ feedback: string, suggestion: string } | null>(null);
  
  const [showNotes, setShowNotes] = useState(false);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isActive && !isPaused && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      finishMission();
    }
    return () => clearInterval(interval);
  }, [isActive, isPaused, timeLeft]);

  const startMission = async () => {
    if (!taskName || !user) return;
    
    const data = await storage.createMission(user.id, taskName, duration);
    setMissionId(data.id);
    setTimeLeft(duration * 60);
    setIsActive(true);
    setIsPaused(false);
    setCompleted(false);
    setDistractions(0);
    setNotes('');
  };

  const finishMission = async () => {
    setIsActive(false);
    setCompleted(true);
    confetti({
      particleCount: 150,
      spread: 100,
      origin: { y: 0.6 },
      colors: ['#6366f1', '#a855f7', '#ec4899']
    });

    const actualDuration = duration - Math.ceil(timeLeft / 60);
    const xpEarned = (actualDuration * 10) + (distractions === 0 ? 50 : 0);

    if (missionId) {
      await storage.completeMission(missionId, {
        actual_duration: actualDuration,
        distractions,
        xp_earned: xpEarned
      });
      
      // Get AI Feedback
      try {
        const aiRes = await fetch('/api/ai/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: user?.id,
            recentMissions: [{ task: taskName, duration: actualDuration, distractions }]
          })
        });
        if (aiRes.ok) {
          const aiData = await aiRes.json();
          setAiFeedback(aiData);
        }
      } catch (error) {
        console.error('AI Feedback error', error);
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (completed) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-900/20 via-slate-950 to-slate-950">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-slate-900/50 backdrop-blur-xl border border-white/10 p-8 rounded-3xl max-w-md w-full text-center space-y-8 shadow-2xl"
        >
          <div className="w-24 h-24 bg-green-500/10 rounded-full flex items-center justify-center mx-auto border border-green-500/20 shadow-[0_0_30px_rgba(34,197,94,0.2)]">
            <CheckCircle className="w-12 h-12 text-green-500" />
          </div>
          
          <div>
            <h2 className="text-3xl font-bold text-white mb-2">Missão Cumprida!</h2>
            <p className="text-slate-400">Você dominou seu foco.</p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-left">
            <div className="bg-slate-800/50 p-5 rounded-2xl border border-white/5">
              <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold mb-1">Tempo Focado</p>
              <p className="text-2xl font-bold text-white">{duration - Math.ceil(timeLeft / 60)} min</p>
            </div>
            <div className="bg-slate-800/50 p-5 rounded-2xl border border-white/5">
              <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold mb-1">Distrações</p>
              <p className="text-2xl font-bold text-white">{distractions}</p>
            </div>
          </div>
          
          {notes && (
            <div className="bg-slate-800/30 p-5 rounded-2xl border border-white/5 text-left">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-4 h-4 text-indigo-400" />
                <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Notas da Sessão</p>
              </div>
              <p className="text-sm text-slate-300 italic whitespace-pre-wrap">{notes}</p>
            </div>
          )}
          
          {aiFeedback && (
            <div className="bg-indigo-500/5 border border-indigo-500/20 p-5 rounded-2xl text-left relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3 opacity-10">
                <Brain className="w-12 h-12 text-indigo-400" />
              </div>
              <div className="flex items-center gap-2 mb-3 relative z-10">
                <div className="w-6 h-6 rounded-full bg-indigo-500/20 flex items-center justify-center">
                  <Brain className="w-3 h-3 text-indigo-400" />
                </div>
                <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">AI Insight</span>
              </div>
              <p className="text-sm text-slate-300 italic mb-3 relative z-10">"{aiFeedback.feedback}"</p>
              <p className="text-xs text-slate-500 font-medium relative z-10 border-t border-white/5 pt-3">
                <span className="text-indigo-400">Dica:</span> {aiFeedback.suggestion}
              </p>
            </div>
          )}

          <button 
            onClick={() => { setCompleted(false); setTaskName(''); setNotes(''); }}
            className="w-full bg-white text-slate-900 font-bold py-4 rounded-xl hover:bg-slate-200 transition-all shadow-lg hover:shadow-white/10"
          >
            Nova Missão
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden bg-slate-950">
      {/* Background Ambient Effect */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-indigo-900/10 via-slate-950 to-slate-950 pointer-events-none z-0" />
      <div className="absolute inset-0 opacity-20 pointer-events-none z-0">
         <img 
            src="https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?q=80&w=2072&auto=format&fit=crop" 
            alt="Starry Sky" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
      </div>

      {!isActive ? (
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="w-full max-w-md space-y-10 z-10"
        >
          <div className="text-center space-y-2">
            <h1 className="text-4xl font-bold text-white tracking-tight">Nova Missão</h1>
            <p className="text-slate-400">Defina seu objetivo e entre no fluxo.</p>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Objetivo</label>
              <input
                type="text"
                value={taskName}
                onChange={(e) => setTaskName(e.target.value)}
                className="w-full bg-transparent border-b-2 border-slate-800 px-2 py-4 text-2xl text-white focus:border-indigo-500 outline-none placeholder:text-slate-700 transition-colors"
                placeholder="Ex: Estudar React..."
              />
            </div>

            <div className="space-y-4">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">Duração</label>
              <div className="grid grid-cols-3 gap-4">
                {[25, 50, 90].map((m) => (
                  <button
                    key={m}
                    onClick={() => setDuration(m)}
                    className={`relative p-6 rounded-2xl border transition-all group overflow-hidden ${duration === m ? 'bg-indigo-600 border-indigo-500 text-white shadow-xl shadow-indigo-500/20' : 'bg-slate-900/50 border-white/5 text-slate-400 hover:border-white/10 hover:bg-slate-800/50'}`}
                  >
                    <div className={`absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 transition-opacity ${duration === m ? 'opacity-100' : 'group-hover:opacity-100'}`} />
                    <span className="text-3xl font-bold block mb-1">{m}</span>
                    <span className="text-[10px] uppercase tracking-widest opacity-60">Min</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={startMission}
            disabled={!taskName}
            className="w-full bg-white text-slate-950 font-bold py-4 rounded-2xl hover:bg-slate-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 shadow-xl hover:shadow-2xl hover:-translate-y-1"
          >
            <Play className="w-5 h-5 fill-current" /> 
            <span>Iniciar Foco</span>
          </button>
        </motion.div>
      ) : (
        <div className="w-full max-w-md z-10 flex flex-col items-center space-y-12">
          <div className="text-center space-y-4">
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-bold uppercase tracking-wider border border-indigo-500/20"
            >
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
              Modo Foco Ativo
            </motion.div>
            <h2 className="text-3xl font-bold text-white">{taskName}</h2>
          </div>

          <div className="relative group">
            {/* Timer Circle */}
            <div className="w-80 h-80 rounded-full border-8 border-slate-900 flex items-center justify-center relative bg-slate-950 shadow-[0_0_50px_rgba(0,0,0,0.5)]">
              {/* Glow Effect */}
              <div className="absolute inset-0 rounded-full shadow-[0_0_100px_rgba(99,102,241,0.15)]" />
              
              <motion.div 
                className="text-7xl font-mono font-bold text-white tracking-tighter tabular-nums relative z-10"
                animate={{ scale: isPaused ? 0.95 : 1, opacity: isPaused ? 0.5 : 1 }}
              >
                {formatTime(timeLeft)}
              </motion.div>
              
              {/* Progress Ring */}
              <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none drop-shadow-[0_0_15px_rgba(99,102,241,0.5)]">
                <circle
                  cx="50%"
                  cy="50%"
                  r="46%"
                  className="stroke-indigo-600 fill-none stroke-[6]"
                  strokeDasharray="1000"
                  strokeDashoffset={1000 - (1000 * (timeLeft / (duration * 60)))}
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          <div className="flex flex-col gap-4 w-full max-w-xs">
            <div className="grid grid-cols-2 gap-4">
               <button
                onClick={() => setIsPaused(!isPaused)}
                className="flex items-center justify-center gap-2 bg-slate-800/50 hover:bg-slate-800 text-white py-4 rounded-2xl transition-all border border-white/5 hover:border-white/10"
              >
                {isPaused ? <Play className="w-5 h-5 fill-current" /> : <Pause className="w-5 h-5 fill-current" />}
                <span className="font-medium">{isPaused ? "Retomar" : "Pausar"}</span>
              </button>
              
              <button
                onClick={() => setDistractions(prev => prev + 1)}
                className="flex items-center justify-center gap-2 bg-slate-800/50 hover:bg-red-500/10 hover:text-red-400 text-slate-400 py-4 rounded-2xl transition-all border border-white/5 hover:border-red-500/20 group"
              >
                <AlertCircle className="w-5 h-5 group-hover:text-red-400 transition-colors" />
                <span className="font-medium">+1 Distração</span>
              </button>
            </div>

            <div className="flex items-center justify-between px-2 relative">
               <div className="relative">
                 <button
                  onClick={() => setShowNotes(!showNotes)}
                  className={`flex items-center gap-2 text-sm font-medium transition-colors ${notes ? 'text-indigo-400' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  <FileText className="w-4 h-4" />
                  {notes ? 'Ver Notas' : 'Anotar'}
                </button>

                <AnimatePresence>
                  {showNotes && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute bottom-full left-0 mb-4 w-64 bg-slate-900 border border-white/10 rounded-xl shadow-xl overflow-hidden z-50 p-3"
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-xs font-bold text-slate-400 uppercase">Bloco de Notas</span>
                        <button onClick={() => setShowNotes(false)} className="text-slate-500 hover:text-white"><X className="w-3 h-3" /></button>
                      </div>
                      <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="w-full h-32 bg-slate-800/50 border border-white/5 rounded-lg p-2 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500/50 resize-none"
                        placeholder="Esvazie sua mente..."
                        autoFocus
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
               </div>

              <button
                onClick={finishMission}
                className="text-slate-600 hover:text-red-400 text-sm font-medium transition-colors"
              >
                Finalizar Agora
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

