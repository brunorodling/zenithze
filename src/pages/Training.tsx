import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen, Brain, Clock, Zap, ArrowRight, CheckCircle, Play, Battery, Target, ChevronLeft } from 'lucide-react';
import { storage } from '../services/storage';
import { User } from '../types';

const modules = [
  {
    id: 1,
    title: "Fundamentos do Foco",
    description: "Entenda como seu cérebro funciona e por que nos distraímos.",
    image: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?q=80&w=2068&auto=format&fit=crop",
    icon: Brain,
    color: "text-indigo-400",
    bgColor: "bg-indigo-500/10",
    lessons: [
      {
        title: "O Mito do Multitasking",
        content: `Você provavelmente já ouviu que ser multitarefa é uma habilidade valiosa. A neurociência diz o contrário. O cérebro humano não processa duas tarefas cognitivas simultaneamente; ele alterna entre elas rapidamente.

Essa alternância tem um custo metabólico alto, conhecido como "resíduo de atenção". Quando você muda de uma planilha para um e-mail e volta, parte da sua atenção continua presa na tarefa anterior. O resultado? Uma queda de até 40% na produtividade e uma redução temporária de 10 a 15 pontos no QI — equivalente a perder uma noite de sono.

Para atingir a alta performance, você deve adotar o "Mono-tasking": a disciplina de fazer uma única coisa de cada vez, com atenção plena, até completá-la ou chegar a um ponto de parada definido.`,
        exercise: "Durante o dia de hoje, observe quantas vezes você tenta fazer duas coisas ao mesmo tempo (ex: ouvir podcast enquanto responde e-mails). Anote 3 momentos e comprometa-se a fazê-los sequencialmente amanhã."
      },
      {
        title: "A Curva da Atenção",
        content: `Nossa capacidade de foco não é linear; ela é cíclica. Estudos sobre ritmos ultradianos mostram que o cérebro humano consegue manter o foco profundo por cerca de 90 minutos antes de precisar de uma recuperação.

Insistir em trabalhar além desse limite gera retornos decrescentes: você comete mais erros, leva mais tempo para tarefas simples e aumenta o nível de cortisol (estresse). A "cultura do burnout" glorifica trabalhar sem parar, mas a biologia premia a oscilação entre foco intenso e descanso deliberado.

O segredo não é o tempo total sentado na cadeira, mas a intensidade do foco nos períodos ativos.`,
        exercise: "Configure um timer para 90 minutos de trabalho focado. Quando tocar, force-se a parar por 15 minutos. Levante-se, hidrate-se e não olhe para telas."
      },
      {
        title: "O Estado de Flow",
        content: `Flow (ou Fluxo) é um estado mental de imersão total onde a ação e a consciência se fundem. O tempo parece desaparecer e o desempenho atinge seu pico sem esforço aparente.

Para entrar em Flow, é preciso equilibrar duas variáveis: Desafio e Habilidade. Se o desafio é muito maior que sua habilidade, você sente ansiedade. Se é muito menor, sente tédio. O Flow acontece no canal estreito entre esses dois extremos, onde a tarefa exige o máximo da sua competência atual.

Além disso, o Flow exige clareza de objetivos e feedback imediato. Você precisa saber exatamente o que fazer e se está progredindo.`,
        exercise: "Identifique uma tarefa que você costuma procrastinar. Pergunte-se: ela é muito difícil (quebre em partes menores) ou muito chata (adicione um desafio de tempo ou qualidade)?"
      },
      {
        title: "Dopamina e Distração",
        content: `A dopamina não é apenas o hormônio do prazer; é o hormônio do "desejo" e da "busca". Evolutivamente, ela nos motivava a buscar comida e novidade. Hoje, ela é sequestrada por algoritmos de redes sociais projetados para criar loops de feedback viciantes.

Cada notificação, like ou scroll infinito libera uma microdose de dopamina, treinando seu cérebro a buscar distrações constantes. Isso enfraquece seu córtex pré-frontal, responsável pelo foco e planejamento a longo prazo.

Recuperar seu foco exige um "jejum de dopamina": reduzir deliberadamente estímulos artificiais para ressensibilizar seus receptores e tornar o trabalho focado (que libera dopamina mais lentamente) novamente gratificante.`,
        exercise: "Fique a primeira hora da sua manhã longe de qualquer tela (celular, TV, computador). Use esse tempo para leitura, exercício ou planejamento do dia."
      }
    ]
  },
  {
    id: 2,
    title: "Técnicas de Execução",
    description: "Métodos práticos para entrar no estado de fluxo rapidamente.",
    image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=80&w=2070&auto=format&fit=crop",
    icon: Clock,
    color: "text-orange-400",
    bgColor: "bg-orange-500/10",
    lessons: [
      {
        title: "Pomodoro Avançado",
        content: `A Técnica Pomodoro clássica (25 min foco / 5 min pausa) é excelente para começar, mas para trabalho profundo (Deep Work), 25 minutos podem ser insuficientes para entrar em Flow.

O "Pomodoro Avançado" sugere ciclos de 50/10 ou 90/20. A regra de ouro, no entanto, permanece a mesma: a pausa deve ser REGENERATIVA. Checar o Instagram não é pausa; é trocar um estímulo cognitivo por outro ainda mais frenético.

Uma pausa verdadeira envolve desconectar o córtex visual e motor: olhar para o horizonte, alongar, fechar os olhos ou fazer exercícios de respiração.`,
        exercise: "Experimente 3 ciclos de 50 minutos hoje. Nas pausas, é PROIBIDO olhar para telas. Faça alongamentos ou beba água."
      },
      {
        title: "Time Blocking",
        content: `Uma lista de tarefas sem data e hora é apenas um desejo. O "Time Blocking" (Blocos de Tempo) é a prática de agendar suas tarefas no calendário como se fossem reuniões inadiáveis com você mesmo.

A Lei de Parkinson afirma que "o trabalho se expande para preencher o tempo disponível para sua conclusão". Ao definir um bloco de tempo específico (ex: "Relatório: 09:00 - 11:00"), você cria uma restrição artificial que aumenta o foco e a eficiência.

Proteja esses blocos agressivamente. Se alguém pedir seu tempo, diga: "Tenho um compromisso inadiável agora" (o compromisso é com seu foco).`,
        exercise: "Abra sua agenda agora e bloqueie 2 horas para 'Deep Work' amanhã de manhã. Trate esse compromisso como sagrado."
      },
      {
        title: "A Regra dos 2 Minutos",
        content: `Derivada do método GTD (Getting Things Done), a regra é simples: se uma tarefa leva menos de 2 minutos para ser feita, faça-a IMEDIATAMENTE. Não adie, não anote, não planeje.

O custo cognitivo de lembrar de uma tarefa pendente ("preciso enviar aquele e-mail") é maior do que a energia necessária para executá-la agora. Acumular micro-tarefas cria "ruído mental" e ansiedade de fundo.

Isso se aplica a: responder um SMS rápido, lavar a louça do café, arquivar um documento ou enviar um convite. Limpe o caminho para as grandes tarefas.`,
        exercise: "Olhe sua lista de pendências ou caixa de entrada. Identifique e execute imediatamente 5 tarefas que levam menos de 2 minutos."
      },
      {
        title: "Eat That Frog",
        content: `Mark Twain disse: "Se o seu trabalho é comer um sapo, é melhor fazê-lo logo de manhã. E se o seu trabalho é comer dois sapos, comece pelo maior."

O "Sapo" é sua tarefa mais importante, difícil e de maior impacto — aquela que você mais tende a procrastinar. Sua força de vontade e energia mental são recursos finitos que se esgotam ao longo do dia (fadiga de decisão).

Ao "comer o sapo" logo cedo, você garante que o mais importante foi feito, gerando um senso de vitória e dopamina que impulsiona o resto do dia.`,
        exercise: "Defina qual é o seu 'sapo' para amanhã. Deixe tudo preparado hoje à noite para começar o dia atacando essa tarefa antes de abrir o e-mail."
      }
    ]
  },
  {
    id: 3,
    title: "Eliminação de Ruído",
    description: "Como blindar seu ambiente contra interrupções.",
    image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=2070&auto=format&fit=crop",
    icon: Zap,
    color: "text-yellow-400",
    bgColor: "bg-yellow-500/10",
    lessons: [
      {
        title: "Notificações Zero",
        content: `Um estudo da Universidade da Califórnia mostrou que levamos, em média, 23 minutos para voltar ao foco total após uma interrupção. O simples som de uma notificação ("plim!") dispara um alerta de ameaça/oportunidade no cérebro, quebrando o fluxo mesmo que você não olhe para o celular.

"Notificações Zero" não é sobre força de vontade; é sobre design de ambiente. Você não deve gastar energia resistindo à tentação; a tentação não deve existir.

Durante o foco, o celular deve estar em outro cômodo ou em modo "Não Perturbe" rigoroso. No computador, feche abas de e-mail e mensageiros.`,
        exercise: "Vá nas configurações do seu celular agora e desative TODAS as notificações de redes sociais, e-mail e apps de notícias. Deixe apenas ligações de emergência."
      },
      {
        title: "Fones de Ouvido como Escudo",
        content: `Em ambientes compartilhados ou barulhentos, fones de ouvido servem a dois propósitos: isolamento acústico e sinalização social.

1. Isolamento: Use cancelamento de ruído ou sons consistentes (binaurais, white noise, chuva) para mascarar conversas aleatórias, que são o tipo de ruído mais distrativo para o cérebro humano.
2. Sinalização: O fone diz "estou ocupado" sem você precisar falar. É uma barreira física que desencoraja interrupções triviais.`,
        exercise: "Crie uma playlist específica para foco (sem letras, instrumental, lo-fi ou binaural 40Hz). Use-a APENAS quando for trabalhar focado para criar um gatilho mental."
      },
      {
        title: "Design de Ambiente",
        content: `Seu ambiente dita seu comportamento. Uma mesa bagunçada compete pela sua atenção visual. O córtex visual está constantemente processando tudo o que está no seu campo de visão, gastando energia de processamento.

O minimalismo digital e físico reduz a carga cognitiva. Mantenha em sua mesa apenas o estritamente necessário para a tarefa atual.

Além disso, a ergonomia (cadeira, monitor na altura dos olhos, iluminação) afeta diretamente sua resistência física para manter o foco por longos períodos.`,
        exercise: "Limpe sua mesa de trabalho agora. Deixe apenas o computador, um caderno e água. Sinta a diferença imediata na clareza mental."
      },
      {
        title: "Comunicação Assíncrona",
        content: `A cultura do "imediatismo" destrói a produtividade. Responder e-mails e mensagens instantaneamente fragmenta seu dia em centenas de pedaços inúteis.

Adote a comunicação assíncrona: responda em blocos de tempo específicos, não em tempo real. Eduque as pessoas ao seu redor que você não está disponível 24/7, mas que, quando responde, sua resposta é completa e atenciosa.

A urgência dos outros (quase sempre) não é sua emergência.`,
        exercise: "Defina dois horários fixos no dia para processar e-mails e mensagens (ex: 11h e 16h). Feche as abas de comunicação fora desses horários."
      }
    ]
  },
  {
    id: 4,
    title: "Gestão de Energia",
    description: "Gerencie sua energia, não apenas seu tempo.",
    image: "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?q=80&w=2070&auto=format&fit=crop",
    icon: Battery,
    color: "text-green-400",
    bgColor: "bg-green-500/10",
    lessons: [
      {
        title: "Sono e Performance",
        content: `O sono é o pilar inegociável da performance cognitiva. É durante o sono REM e profundo que o cérebro consolida memórias e o sistema glinfático "lava" as toxinas metabólicas acumuladas durante o dia (como a beta-amiloide).

Dormir menos de 7 horas por noite reduz sua função pré-frontal (foco, controle de impulsos) a níveis semelhantes aos de embriaguez leve. Não existe "hack" que substitua uma boa noite de sono.

A regularidade é mais importante que a intensidade. Ir para a cama e acordar no mesmo horário regula seu ciclo circadiano.`,
        exercise: "Defina um alarme reverso: um horário para ir para a cama, não apenas para acordar. Desligue todas as telas 1 hora antes desse horário hoje."
      },
      {
        title: "Alimentação para o Cérebro",
        content: `Seu cérebro consome 20% da energia do corpo, embora represente apenas 2% da massa. O que você come afeta diretamente sua clareza mental.

Picos de glicose (causados por açúcar e carboidratos simples) são seguidos por quedas bruscas (hipoglicemia reativa), gerando "névoa mental", sonolência e irritabilidade.

Para foco sustentado, prefira alimentos de baixo índice glicêmico, gorduras boas (abacate, nozes, azeite) e proteínas, que fornecem energia estável e duradoura. A hidratação também é crucial: 2% de desidratação já reduz a atenção.`,
        exercise: "Substitua seu lanche da tarde rico em açúcar/farinha por um punhado de nozes, sementes ou uma fruta com baixo índice glicêmico."
      },
      {
        title: "Movimento Estratégico",
        content: `Nossos ancestrais se moviam o dia todo; nós ficamos sentados por 8-10 horas. O sedentarismo reduz o fluxo sanguíneo para o cérebro.

O exercício físico não é apenas para o corpo; é para a mente. Ele libera BDNF (Fator Neurotrófico Derivado do Cérebro), uma proteína que estimula a neurogênese (criação de novos neurônios) e melhora a neuroplasticidade (capacidade de aprender).

Não precisa ser um treino olímpico. Uma caminhada rápida de 10 minutos ou alguns agachamentos já são suficientes para oxigenar o cérebro e resetar o foco.`,
        exercise: "Na sua próxima pausa, não fique sentado. Levante-se e faça 10 polichinelos, alongue-se ou caminhe pelo escritório/casa."
      }
    ]
  },
  {
    id: 5,
    title: "Mindset de Alta Performance",
    description: "A psicologia por trás dos grandes realizadores.",
    image: "https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=2070&auto=format&fit=crop",
    icon: Target,
    color: "text-red-400",
    bgColor: "bg-red-500/10",
    lessons: [
      {
        title: "Locus de Controle",
        content: `O "Locus de Controle" refere-se a onde você acredita que reside o poder sobre sua vida. Pessoas com Locus de Controle EXTERNO acreditam que sorte, destino ou outras pessoas determinam seus resultados. Elas se sentem vítimas.

Pessoas de alta performance cultivam um Locus de Controle INTERNO. Elas focam exclusivamente no que podem controlar: suas ações, suas reações e seu esforço. Elas assumem responsabilidade radical, mesmo quando as circunstâncias são adversas.

Reclamar do clima, da economia ou do chefe gasta energia mental finita que poderia ser usada para resolver problemas.`,
        exercise: "Identifique um problema atual. Liste 3 ações concretas que dependem EXCLUSIVAMENTE de você para mitigar ou resolver esse problema."
      },
      {
        title: "Resiliência Cognitiva",
        content: `A perfeição é inimiga do progresso. Você VAI se distrair. Você VAI ter dias ruins. O segredo da alta performance não é nunca cair, mas a velocidade com que você se levanta.

Isso é Resiliência Cognitiva. Quando perceber que perdeu o foco, não gaste energia se culpando ou sejulgando ("sou indisciplinado"). Apenas note a distração e traga sua atenção de volta à tarefa, com gentileza e firmeza.

Cada vez que você retorna ao foco, é como uma repetição na academia: você está fortalecendo o músculo da atenção.`,
        exercise: "Hoje, quando perceber que se distraiu, diga mentalmente 'Volta'. Sem culpa, sem drama. Apenas redirecione a atenção imediatamente."
      },
      {
        title: "Visualização",
        content: `O cérebro tem dificuldade em distinguir entre uma experiência vivida vividamente e uma imaginada. Atletas de elite usam a visualização para "ensaiar" a vitória e a execução perfeita.

Antes de começar uma sessão de trabalho difícil, tire 2 minutos para visualizar o processo. Imagine-se lidando com as dificuldades com calma, ignorando as distrações e sentindo a satisfação de terminar a tarefa.

Isso prepara seu sistema reticular (RAS) para focar no que importa e reduz a ansiedade da execução.`,
        exercise: "Tire 2 minutos antes de começar a trabalhar para fechar os olhos e visualizar-se executando suas tarefas com calma, foco e fluidez."
      }
    ]
  }
];

export default function Training() {
  const [activeModule, setActiveModule] = useState<number | null>(null);
  const [activeLesson, setActiveLesson] = useState<number>(0);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('zenith_current_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const currentModule = modules.find(m => m.id === activeModule);

  const handleNextLesson = async () => {
    if (!currentModule || !user) return;

    // Mark current lesson as completed
    // Assuming a fixed duration of 15 minutes for each lesson for now
    await storage.completeLesson(user.id, currentModule.id, activeLesson, 15);

    if (activeLesson < currentModule.lessons.length - 1) {
      setActiveLesson(prev => prev + 1);
    } else {
      // Completed the module
      setActiveModule(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 p-6 md:p-12 pb-24 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-indigo-900/20 to-transparent pointer-events-none" />
      
      <div className="max-w-6xl mx-auto space-y-8 relative z-10">
        <div className="space-y-2 mb-12">
          <h1 className="text-4xl font-bold text-white tracking-tight">Academia Zenith</h1>
          <p className="text-slate-400 max-w-xl text-lg">Domine a arte da concentração com técnicas comprovadas pela neurociência.</p>
        </div>

        <AnimatePresence mode="wait">
          {!activeModule ? (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {modules.map((module) => (
                <button
                  key={module.id}
                  onClick={() => { setActiveModule(module.id); setActiveLesson(0); }}
                  className="group relative h-96 rounded-3xl overflow-hidden border border-white/10 text-left shadow-2xl transition-all hover:scale-[1.02] hover:shadow-indigo-500/20"
                >
                  {/* Background Image */}
                  <div className="absolute inset-0">
                    <img 
                      src={module.image} 
                      alt={module.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />
                  </div>
                  
                  <div className="absolute inset-0 p-8 flex flex-col justify-end">
                    <div className={`w-12 h-12 rounded-2xl ${module.bgColor} backdrop-blur-md flex items-center justify-center mb-4 border border-white/10`}>
                      <module.icon className={`w-6 h-6 ${module.color}`} />
                    </div>
                    
                    <h3 className="text-2xl font-bold text-white mb-2 leading-tight">{module.title}</h3>
                    <p className="text-slate-300 text-sm mb-6 line-clamp-2">{module.description}</p>
                    
                    <div className="flex items-center gap-2 text-sm font-bold text-white group-hover:text-indigo-400 transition-colors uppercase tracking-wider">
                      Iniciar Módulo <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </button>
              ))}
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="grid lg:grid-cols-12 gap-8 lg:h-[calc(100vh-12rem)] h-auto"
            >
              {/* Sidebar / Navigation */}
              <div className="lg:col-span-4 bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-3xl p-6 flex flex-col h-auto lg:h-full">
                <button 
                  onClick={() => setActiveModule(null)}
                  className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-8 group"
                >
                  <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                  <span className="text-sm font-bold uppercase tracking-wider">Voltar aos Módulos</span>
                </button>

                <div className="mb-8">
                  <h2 className="text-2xl font-bold text-white mb-2">{currentModule?.title}</h2>
                  <p className="text-sm text-slate-400">{currentModule?.description}</p>
                </div>

                <div className="space-y-2 lg:overflow-y-auto flex-1 pr-2 custom-scrollbar">
                  {currentModule?.lessons.map((lesson, index) => (
                    <button
                      key={index}
                      onClick={() => setActiveLesson(index)}
                      className={`w-full p-4 rounded-xl text-left transition-all border ${
                        activeLesson === index 
                          ? 'bg-indigo-600/20 border-indigo-500/50 text-white' 
                          : 'bg-white/5 border-transparent text-slate-400 hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                          activeLesson === index ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-500'
                        }`}>
                          {index + 1}
                        </div>
                        <span className="font-medium text-sm line-clamp-1">{lesson.title}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Content Area */}
              <div className="lg:col-span-8 bg-slate-900 border border-white/10 rounded-3xl overflow-hidden flex flex-col relative h-[600px] lg:h-full">
                {/* Hero Image for Lesson */}
                <div className="h-48 relative shrink-0">
                  <img 
                    src={currentModule?.image} 
                    alt={currentModule?.title}
                    className="w-full h-full object-cover opacity-50"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent" />
                  <div className="absolute bottom-0 left-0 p-8">
                     <span className="text-indigo-400 font-bold text-xs uppercase tracking-widest mb-2 block">
                       Aula {activeLesson + 1} de {currentModule?.lessons.length}
                     </span>
                     <h3 className="text-3xl font-bold text-white">
                       {currentModule?.lessons[activeLesson].title}
                     </h3>
                  </div>
                </div>

                <div className="p-8 md:p-12 overflow-y-auto flex-1 custom-scrollbar">
                  <motion.div
                    key={activeLesson}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-8 max-w-3xl"
                  >
                    <div className="text-lg text-slate-300 leading-relaxed whitespace-pre-wrap">
                      {currentModule?.lessons[activeLesson].content}
                    </div>

                    {currentModule?.lessons[activeLesson].exercise && (
                      <div className="bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 p-8 rounded-2xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-5">
                          <Target className="w-24 h-24" />
                        </div>
                        <h4 className="text-indigo-400 font-bold mb-4 flex items-center gap-2 uppercase tracking-wider text-sm">
                          <Target className="w-4 h-4" /> Desafio Prático
                        </h4>
                        <p className="text-white text-lg font-medium italic relative z-10">
                          "{currentModule?.lessons[activeLesson].exercise}"
                        </p>
                      </div>
                    )}
                  </motion.div>
                </div>

                <div className="p-6 border-t border-white/5 bg-slate-900/50 backdrop-blur-md flex justify-between items-center shrink-0">
                  <button
                    onClick={() => setActiveLesson(prev => Math.max(0, prev - 1))}
                    disabled={activeLesson === 0}
                    className="px-6 py-3 rounded-xl text-slate-400 hover:text-white disabled:opacity-30 disabled:hover:text-slate-400 transition-colors font-medium flex items-center gap-2"
                  >
                    <ChevronLeft className="w-4 h-4" /> Anterior
                  </button>

                  {activeLesson < (currentModule?.lessons.length || 0) - 1 ? (
                    <button
                      onClick={handleNextLesson}
                      className="px-6 py-3 bg-white text-slate-900 rounded-xl font-bold hover:bg-slate-200 transition-colors flex items-center gap-2 shadow-lg hover:shadow-white/10"
                    >
                      Próximo <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={handleNextLesson}
                      className="px-6 py-3 bg-green-500 text-white rounded-xl font-bold hover:bg-green-600 transition-colors flex items-center gap-2 shadow-lg hover:shadow-green-500/20"
                    >
                      Concluir Módulo <CheckCircle className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
