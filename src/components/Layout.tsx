import { Outlet, NavLink } from 'react-router-dom';
import { LayoutDashboard, Target, User, BookOpen } from 'lucide-react';
import { motion } from 'motion/react';

export default function Layout() {
  return (
    <div className="min-h-screen bg-slate-950 text-white pb-20 md:pb-0 md:pl-20 relative">
      <div className="absolute inset-0 bg-noise opacity-30 pointer-events-none fixed z-0"></div>
      <div className="relative z-10">
        <Outlet />
      </div>
      
      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/90 backdrop-blur-xl border-t border-white/5 md:hidden z-50">
        <div className="flex justify-around items-center p-4">
          <NavLink to="/dashboard" className={({ isActive }) => `flex flex-col items-center gap-1 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`}>
            <LayoutDashboard className="w-6 h-6" />
            <span className="text-[10px] font-medium">Painel</span>
          </NavLink>
          <NavLink to="/training" className={({ isActive }) => `flex flex-col items-center gap-1 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`}>
            <BookOpen className="w-6 h-6" />
            <span className="text-[10px] font-medium">Aulas</span>
          </NavLink>
          <NavLink to="/mission" className={({ isActive }) => `flex flex-col items-center gap-1 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`}>
            <div className="bg-indigo-600 p-3 rounded-full -mt-8 shadow-lg shadow-indigo-500/30 border-4 border-slate-950">
              <Target className="w-6 h-6 text-white" />
            </div>
            <span className="text-[10px] font-medium mt-1">Missão</span>
          </NavLink>
          <NavLink to="/profile" className={({ isActive }) => `flex flex-col items-center gap-1 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`}>
            <User className="w-6 h-6" />
            <span className="text-[10px] font-medium">Perfil</span>
          </NavLink>
        </div>
      </nav>

      {/* Desktop Sidebar */}
      <nav className="hidden md:flex fixed left-0 top-0 bottom-0 w-20 flex-col items-center py-8 bg-slate-900 border-r border-white/5 z-50">
        <div className="mb-8 p-2 bg-indigo-500/10 rounded-xl" title="Zenith">
          <Target className="w-8 h-8 text-indigo-400" />
        </div>
        
        <div className="flex flex-col gap-8 w-full">
          <NavLink to="/dashboard" className={({ isActive }) => `flex justify-center p-3 border-l-4 transition-all ${isActive ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5' : 'border-transparent text-slate-500 hover:text-slate-300'}`}>
            <LayoutDashboard className="w-6 h-6" />
          </NavLink>
          <NavLink to="/training" className={({ isActive }) => `flex justify-center p-3 border-l-4 transition-all ${isActive ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5' : 'border-transparent text-slate-500 hover:text-slate-300'}`}>
            <BookOpen className="w-6 h-6" />
          </NavLink>
          <NavLink to="/mission" className={({ isActive }) => `flex justify-center p-3 border-l-4 transition-all ${isActive ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5' : 'border-transparent text-slate-500 hover:text-slate-300'}`}>
            <Target className="w-6 h-6" />
          </NavLink>
          <NavLink to="/profile" className={({ isActive }) => `flex justify-center p-3 border-l-4 transition-all ${isActive ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5' : 'border-transparent text-slate-500 hover:text-slate-300'}`}>
            <User className="w-6 h-6" />
          </NavLink>
        </div>
      </nav>
    </div>
  );
}
