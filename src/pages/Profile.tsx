import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { User, Settings, Shield, ArrowRight, Target, X, Volume2, Edit2, Save, LogOut, Bell } from 'lucide-react';

export default function Profile() {
  const { user, logout, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [sounds, setSounds] = useState(true);
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    daily_goal: user?.daily_goal || 60,
    main_objective: user?.main_objective || ''
  });

  if (!user) return null;

  const handleSave = async () => {
    await updateUser(formData);
    setIsEditing(false);
  };

  return (
    <div className="p-6 md:p-12 max-w-4xl mx-auto space-y-8 pb-24 relative">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Perfil</h1>
        <button 
          onClick={logout}
          className="p-2 bg-slate-800 rounded-full hover:bg-red-500/20 hover:text-red-400 transition-colors"
          title="Sair"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>

      {/* User Card */}
      <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 flex flex-col md:flex-row items-center gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-5">
          <User className="w-32 h-32 text-white" />
        </div>
        
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-4xl font-bold text-white shadow-lg shadow-indigo-500/20 relative z-10">
          {user.name.charAt(0)}
          <button 
            onClick={() => setIsEditing(true)}
            className="absolute bottom-0 right-0 p-2 bg-slate-800 rounded-full border border-white/10 hover:bg-indigo-500 transition-colors"
          >
            <Edit2 className="w-3 h-3 text-white" />
          </button>
        </div>
        
        <div className="text-center md:text-left relative z-10">
          <h2 className="text-2xl font-bold text-white">{user.name}</h2>
          <p className="text-slate-400">{user.email}</p>
          <div className="flex items-center justify-center md:justify-start gap-2 mt-3">
            <span className="px-3 py-1 bg-indigo-500/10 text-indigo-400 rounded-full text-xs font-bold uppercase tracking-wider border border-indigo-500/20">
              {user.level}
            </span>
            <span className="text-slate-500 text-sm font-mono">XP: {user.xp}</span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-slate-900/50 p-6 rounded-2xl border border-white/5 flex items-center gap-4">
          <div className="p-3 bg-indigo-500/10 rounded-xl">
            <Target className="w-6 h-6 text-indigo-500" />
          </div>
          <div>
            <p className="text-slate-400 text-xs uppercase tracking-wider font-bold">Meta Diária</p>
            <p className="text-2xl font-bold text-white">{user.daily_goal} min</p>
          </div>
        </div>
        <div className="bg-slate-900/50 p-6 rounded-2xl border border-white/5 flex items-center gap-4">
          <div className="p-3 bg-purple-500/10 rounded-xl">
            <Shield className="w-6 h-6 text-purple-500" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-slate-400 text-xs uppercase tracking-wider font-bold">Objetivo Principal</p>
            <p className="text-lg font-bold text-white truncate" title={user.main_objective}>{user.main_objective || 'Não definido'}</p>
          </div>
        </div>
      </div>

      {/* Settings Section */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-white flex items-center gap-2">
          <Settings className="w-5 h-5 text-slate-400" /> Configurações
        </h3>
        
        <div className="bg-slate-900/30 border border-white/5 rounded-xl divide-y divide-white/5 overflow-hidden">
          <button 
            onClick={() => setIsEditing(true)}
            className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors text-left group"
          >
            <div className="flex items-center gap-3">
              <User className="w-5 h-5 text-slate-500 group-hover:text-indigo-400 transition-colors" />
              <span className="text-slate-300 group-hover:text-white transition-colors">Editar Perfil</span>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-white transition-colors" />
          </button>
          
          <div className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors">
            <div className="flex items-center gap-3">
              <Bell className={`w-5 h-5 transition-colors ${notifications ? 'text-indigo-400' : 'text-slate-500'}`} />
              <span className="text-slate-300">Notificações</span>
            </div>
            <button 
              onClick={() => setNotifications(!notifications)}
              className={`w-12 h-6 rounded-full p-1 transition-colors ${notifications ? 'bg-indigo-500' : 'bg-slate-700'}`}
            >
              <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${notifications ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>
          
          <div className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors">
            <div className="flex items-center gap-3">
              <Volume2 className={`w-5 h-5 transition-colors ${sounds ? 'text-indigo-400' : 'text-slate-500'}`} />
              <span className="text-slate-300">Sons de Foco</span>
            </div>
            <button 
              onClick={() => setSounds(!sounds)}
              className={`w-12 h-6 rounded-full p-1 transition-colors ${sounds ? 'bg-indigo-500' : 'bg-slate-700'}`}
            >
              <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${sounds ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      <AnimatePresence>
        {isEditing && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-white/5 flex justify-between items-center">
                <h3 className="text-xl font-bold text-white">Editar Perfil</h3>
                <button onClick={() => setIsEditing(false)} className="text-slate-400 hover:text-white transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-6 space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Nome</label>
                  <input 
                    type="text" 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full bg-slate-800 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Meta Diária (minutos)</label>
                  <input 
                    type="number" 
                    value={formData.daily_goal}
                    onChange={(e) => setFormData({...formData, daily_goal: parseInt(e.target.value) || 0})}
                    className="w-full bg-slate-800 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 transition-colors"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Objetivo Principal</label>
                  <input 
                    type="text" 
                    value={formData.main_objective}
                    onChange={(e) => setFormData({...formData, main_objective: e.target.value})}
                    className="w-full bg-slate-800 border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 transition-colors"
                    placeholder="Ex: Aprender Inglês"
                  />
                </div>
              </div>
              
              <div className="p-6 border-t border-white/5 bg-slate-800/30 flex justify-end gap-3">
                <button 
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 text-slate-400 hover:text-white font-medium transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  onClick={handleSave}
                  className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold shadow-lg shadow-indigo-500/20 transition-all flex items-center gap-2"
                >
                  <Save className="w-4 h-4" /> Salvar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}


