import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'motion/react';
import { ArrowRight, Target } from 'lucide-react';

const steps = [
  {
    id: 'focus_level',
    question: 'Como você avalia seu nível de foco atual?',
    options: ['Muito Baixo (Me distraio fácil)', 'Médio (Consigo focar às vezes)', 'Alto (Foco por longos períodos)', 'Elite (Foco inabalável)']
  },
  {
    id: 'distraction',
    question: 'Qual sua maior fonte de distração?',
    options: ['Redes Sociais', 'Ambiente Barulhento', 'Pensamentos Aleatórios', 'Notificações']
  },
  {
    id: 'daily_goal',
    question: 'Qual sua meta diária de foco inicial?',
    options: ['1 hora', '2 horas', '3 horas', '4+ horas']
  }
];

export default function Onboarding() {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [mainObjective, setMainObjective] = useState('');
  const { updateUser } = useAuth();
  const navigate = useNavigate();

  const handleOptionSelect = (option: string) => {
    setAnswers(prev => ({ ...prev, [steps[currentStep].id]: option }));
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleFinish = async () => {
    // Parse daily goal to number
    const goalMap: Record<string, number> = {
      '1 hora': 60,
      '2 horas': 120,
      '3 horas': 180,
      '4+ horas': 240
    };
    
    await updateUser({
      daily_goal: goalMap[answers['daily_goal']] || 60,
      main_objective: mainObjective,
      level: 'Iniciante',
      xp: 0
    });
    
    navigate('/dashboard');
  };

  if (currentStep >= steps.length) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 text-white">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md space-y-8"
        >
          <div className="text-center space-y-4">
            <div className="w-20 h-20 bg-indigo-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Target className="w-10 h-10 text-indigo-400" />
            </div>
            <h2 className="text-3xl font-bold">Qual seu objetivo principal?</h2>
            <p className="text-slate-400">Defina o que você quer conquistar com o foco profundo.</p>
          </div>

          <input
            type="text"
            value={mainObjective}
            onChange={(e) => setMainObjective(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-6 py-4 text-lg text-white focus:ring-2 focus:ring-indigo-500 outline-none"
            placeholder="Ex: Aprender a programar, Escrever um livro..."
            autoFocus
          />

          <button
            onClick={handleFinish}
            disabled={!mainObjective}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-4 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            Finalizar Setup <ArrowRight className="w-5 h-5" />
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col p-6 text-white">
      <div className="w-full max-w-md mx-auto flex-1 flex flex-col justify-center">
        <div className="mb-8">
          <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-indigo-500"
              initial={{ width: 0 }}
              animate={{ width: `${((currentStep + 1) / (steps.length + 1)) * 100}%` }}
            />
          </div>
          <p className="text-slate-500 text-sm mt-2 text-right">Passo {currentStep + 1} de {steps.length + 1}</p>
        </div>

        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="space-y-8"
        >
          <h2 className="text-3xl font-bold leading-tight">{steps[currentStep].question}</h2>
          
          <div className="space-y-3">
            {steps[currentStep].options.map((option) => (
              <button
                key={option}
                onClick={() => handleOptionSelect(option)}
                className="w-full text-left p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-indigo-500/50 hover:bg-slate-800 transition-all group flex items-center justify-between"
              >
                <span className="font-medium text-slate-300 group-hover:text-white">{option}</span>
                <ArrowRight className="w-5 h-5 text-slate-600 group-hover:text-indigo-400 opacity-0 group-hover:opacity-100 transition-all" />
              </button>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
