import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'motion/react';
import { Brain, ArrowRight } from 'lucide-react';

export default function Login() {
  const [name, setName] = useState('');
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name) {
      // Generate a dummy email based on name or use a placeholder since email is no longer required by UI
      const dummyEmail = `${name.toLowerCase().replace(/\s+/g, '')}@zenith.app`;
      await login(dummyEmail, name);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-slate-900/50 backdrop-blur-xl border border-white/10 p-8 rounded-2xl shadow-2xl"
      >
        <div className="flex justify-center mb-8">
          <div className="p-4 bg-indigo-500/10 rounded-full border border-indigo-500/20">
            <Brain className="w-12 h-12 text-indigo-400" />
          </div>
        </div>
        
        <h1 className="text-4xl font-bold text-center text-white mb-2 tracking-tight">Zenith</h1>
        <p className="text-slate-400 text-center mb-8 uppercase tracking-widest text-xs font-bold">Sistema de Alta Performance</p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Como você gostaria de ser chamado?</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
              placeholder="Seu nome"
              required
            />
          </div>
          
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold py-4 rounded-xl shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/40 transition-all flex items-center justify-center gap-2 group"
          >
            Iniciar Jornada
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </form>
      </motion.div>
    </div>
  );
}
