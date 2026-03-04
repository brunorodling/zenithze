import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'motion/react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Trophy, Flame, Target, Clock, Zap, BarChart2, Quote, ArrowUpRight } from 'lucide-react';
import { storage } from '../services/storage';
import { Mission, Badge } from '../types';

interface Stats {
  totalFocusMinutes: number;
  streak: number;
  missions: Mission[];
  badges: Badge[];
}

const QUOTES = [
  { text: "A concentração é a raiz de todas as capacidades superiores do homem.", author: "Bruce Lee" },
  { text: "Não é que eu seja tão inteligente, é que eu fico com os problemas por mais tempo.", author: "Albert Einstein" },
  { text: "O sucesso é a soma de pequenos esforços repetidos dia após dia.", author: "Robert Collier" },
  { text: "Foco é dizer não.", author: "Steve Jobs" },
  { text: "A disciplina é a ponte entre metas e realizações.", author: "Jim Rohn" }
];

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [dailyQuote, setDailyQuote] = useState(QUOTES[0]);

  const [chartData, setChartData] = useState<{ name: string; minutes: number }[]>([]);

  const [todayFocusMinutes, setTodayFocusMinutes] = useState(0);

  useEffect(() => {
    if (user) {
      storage.getUserStats(user.id).then((data) => {
        setStats(data);
        
        // Calculate weekly activity
        const today = new Date();
        const dayOfWeek = today.getDay(); // 0 (Sun) - 6 (Sat)
        // Adjust to make Monday (1) the first day, Sunday (7) the last
        const currentDay = dayOfWeek === 0 ? 7 : dayOfWeek;
        
        // Get Monday of the current week
        const monday = new Date(today);
        monday.setDate(today.getDate() - (currentDay - 1));
        monday.setHours(0, 0, 0, 0);

        const weekData = [
          { name: 'Seg', minutes: 0 },
          { name: 'Ter', minutes: 0 },
          { name: 'Qua', minutes: 0 },
          { name: 'Qui', minutes: 0 },
          { name: 'Sex', minutes: 0 },
          { name: 'Sab', minutes: 0 },
          { name: 'Dom', minutes: 0 },
        ];

        let todayMinutes = 0;
        const todayStr = today.toISOString().split('T')[0];

        data.missions.forEach((mission) => {
          if (!mission.completed) return;
          
          const missionDate = new Date(mission.created_at);
          const missionDateStr = missionDate.toISOString().split('T')[0];

          // Calculate today's minutes
          if (missionDateStr === todayStr) {
            todayMinutes += mission.actual_duration || 0;
          }

          // Check if mission is within the current week (Monday to Sunday)
          if (missionDate >= monday) {
            const dayIndex = missionDate.getDay(); // 0-6
            // Map 0 (Sun) -> 6, 1 (Mon) -> 0, etc.
            const mapIndex = dayIndex === 0 ? 6 : dayIndex - 1;
            if (mapIndex >= 0 && mapIndex < 7) {
              weekData[mapIndex].minutes += mission.actual_duration || 0;
            }
          }
        });
        
        setChartData(weekData);
        setTodayFocusMinutes(todayMinutes);
      });
    }
    // Pick a quote based on the day of the year to be consistent for the day
    const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 1000 / 60 / 60 / 24);
    setDailyQuote(QUOTES[dayOfYear % QUOTES.length]);
  }, [user]);

  if (!stats) return <div className="p-8 text-white flex justify-center">Carregando dados...</div>;

  const progress = Math.min(100, (todayFocusMinutes / (user?.daily_goal || 60)) * 100);


  const StatCard = ({ icon: Icon, label, value, color, delay }: { icon: any, label: string, value: string | number, color: string, delay: number }) => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      whileHover={{ y: -4 }} 
      className="bg-slate-900/40 backdrop-blur-md p-6 rounded-2xl border border-white/5 relative overflow-hidden group hover:border-white/10 transition-all shadow-lg hover:shadow-xl"
    >
      <div className={`absolute -right-4 -top-4 p-4 opacity-5 group-hover:opacity-10 transition-opacity ${color}`}>
        <Icon className="w-24 h-24" />
      </div>
      <div className="relative z-10">
        <div className={`w-10 h-10 rounded-xl ${color.replace('text-', 'bg-')}/10 flex items-center justify-center mb-3`}>
          <Icon className={`w-5 h-5 ${color}`} />
        </div>
        <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">{label}</p>
        <h3 className="text-2xl font-bold text-white">{value}</h3>
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-slate-950 p-6 md:p-12 space-y-10 relative overflow-hidden">
      {/* Premium Background */}
      <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-indigo-900/20 via-slate-900/10 to-transparent pointer-events-none" />
      <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-[20%] left-[-10%] w-[400px] h-[400px] bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight">Olá, {user?.name}</h1>
          <p className="text-slate-400 mt-2 text-lg">Sua jornada de alta performance continua.</p>
        </div>
        <div className="flex items-center gap-4 bg-slate-900/60 backdrop-blur-md px-6 py-4 rounded-2xl border border-white/10 shadow-xl">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-xl font-bold text-white shadow-lg shadow-indigo-500/20">
            {user?.level?.charAt(0)}
          </div>
          <div>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Nível Atual</p>
            <p className="text-lg font-bold text-white">{user?.level}</p>
          </div>
        </div>
      </div>

      {/* Daily Wisdom - Premium Card */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative rounded-3xl overflow-hidden shadow-2xl group"
      >
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1470115636492-6d2b56f9146d?q=80&w=2070&auto=format&fit=crop" 
            alt="Nature" 
            className="w-full h-full object-cover opacity-40 transition-transform duration-700 group-hover:scale-105"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent" />
        </div>
        
        <div className="relative z-10 p-8 md:p-10 flex flex-col md:flex-row items-start gap-6">
          <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10">
            <Quote className="w-8 h-8 text-white" />
          </div>
          <div className="max-w-2xl">
            <p className="text-xl md:text-2xl text-white font-medium italic mb-4 leading-relaxed">"{dailyQuote.text}"</p>
            <div className="flex items-center gap-3">
              <div className="h-px w-8 bg-indigo-500"></div>
              <p className="text-sm text-indigo-300 font-bold uppercase tracking-wider">{dailyQuote.author}</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 relative z-10">
        <StatCard icon={Clock} label="Foco Total" value={`${(stats.totalFocusMinutes / 60).toFixed(1)}h`} color="text-indigo-400" delay={0.1} />
        <StatCard icon={Flame} label="Sequência" value={`${stats.streak} dias`} color="text-orange-400" delay={0.2} />
        <StatCard icon={Zap} label="XP Total" value={user?.xp || 0} color="text-yellow-400" delay={0.3} />
        <StatCard icon={Trophy} label="Medalhas" value={stats.badges.length} color="text-purple-400" delay={0.4} />
      </div>

      {/* Daily Goal & Chart Section */}
      <div className="grid md:grid-cols-3 gap-6 relative z-10">
        {/* Daily Goal */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-slate-900/40 backdrop-blur-md p-8 rounded-3xl border border-white/5 md:col-span-1 flex flex-col items-center justify-center relative overflow-hidden shadow-xl"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent" />
          <div className="w-full flex justify-between items-center mb-8 relative z-10">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Target className="w-5 h-5 text-indigo-400" /> Meta Diária
            </h3>
            <span className="text-xs font-medium bg-white/5 px-2 py-1 rounded text-slate-300 border border-white/5">{todayFocusMinutes} / {user?.daily_goal} min</span>
          </div>
          
          <div className="relative w-56 h-56 flex items-center justify-center z-10">
            <svg className="w-full h-full transform -rotate-90 drop-shadow-[0_0_15px_rgba(99,102,241,0.3)]">
              <circle cx="50%" cy="50%" r="45%" className="stroke-slate-800/50 fill-none stroke-[8]" />
              <circle 
                cx="50%" 
                cy="50%" 
                r="45%" 
                className="stroke-indigo-500 fill-none stroke-[8] transition-all duration-1000 ease-out"
                strokeDasharray="283"
                strokeDashoffset={283 - (283 * progress) / 100}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-6xl font-bold text-white tracking-tighter">{Math.round(progress)}%</span>
              <span className="text-[10px] text-indigo-300 uppercase tracking-widest mt-1 font-medium">Concluído</span>
            </div>
          </div>
        </motion.div>

        {/* Weekly Chart */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-slate-900/40 backdrop-blur-md p-8 rounded-3xl border border-white/5 md:col-span-2 flex flex-col relative overflow-hidden shadow-xl"
        >
          <div className="absolute inset-0 bg-gradient-to-bl from-purple-500/5 to-transparent" />
          <div className="flex justify-between items-center mb-8 relative z-10">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <BarChart2 className="w-5 h-5 text-purple-400" /> Atividade Semanal
            </h3>
            <button className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition-colors">
              Ver Detalhes <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
          
          <div className="flex-1 w-full min-h-[200px] relative z-10">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis 
                  dataKey="name" 
                  stroke="#64748b" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                  dy={10}
                />
                <Tooltip 
                  cursor={{ fill: '#ffffff', opacity: 0.05 }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-slate-800 border border-white/10 px-3 py-2 rounded-lg shadow-xl">
                          <p className="text-white font-bold text-sm">{payload[0].value} min</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="minutes" radius={[6, 6, 6, 6]} barSize={40}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.minutes > 60 ? '#818cf8' : '#334155'} className="transition-all hover:opacity-80" />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
