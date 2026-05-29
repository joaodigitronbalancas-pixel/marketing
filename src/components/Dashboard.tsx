import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  TrendingUp, 
  Users, 
  Layers, 
  Target, 
  DollarSign, 
  ArrowUpRight, 
  Plus, 
  Calendar, 
  ChevronRight, 
  Clock,
  Sparkles,
  GripHorizontal,
  FolderDot
} from "lucide-react";
import { Campaign, Project, FinancialTransaction } from "../types";

interface DashboardProps {
  campaigns: Campaign[];
  projects: Project[];
  financials: FinancialTransaction[];
  onNavigateTo: (module: string) => void;
}

export default function Dashboard({ campaigns, projects, financials, onNavigateTo }: DashboardProps) {
  // Widget ordering/visibilities state
  const [widgets, setWidgets] = useState([
    { id: "kpis", title: "Métricas Gerais", visible: true },
    { id: "charts", title: "Gráficos de Conversão e Receita", visible: true },
    { id: "projects", title: "Projetos Ativos", visible: true },
    { id: "calendar", title: "Calendário Inteligente", visible: true }
  ]);

  // Calendar quick tasks state
  const [calendarEvents, setCalendarEvents] = useState([
    { date: "2026-05-30", title: "Reunião de Alinhamento TecnoCorp", time: "14:00" },
    { date: "2026-05-31", title: "Lançamento da Campanha Meta Ads", time: "09:00" },
    { date: "2026-06-02", title: "Entrega Vídeo de Criativo GásTurbo", time: "18:00" },
  ]);
  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventDate, setNewEventDate] = useState("2026-05-30");
  const [newEventTime, setNewEventTime] = useState("10:00");

  const activeCampaigns = campaigns.filter(c => c.status === "active").length;
  const totalLeads = campaigns.reduce((acc, curr) => acc + curr.leads, 0);
  const totalConversions = campaigns.reduce((acc, curr) => acc + curr.conversions, 0);
  
  // Financial revenues
  const totalReceivable = financials
    .filter(f => f.type === "receivable" && f.status === "paid")
    .reduce((acc, curr) => acc + curr.value, 0);

  // Quick event handler
  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle.trim()) return;
    setCalendarEvents([
      ...calendarEvents,
      { date: newEventDate, title: newEventTitle, time: newEventTime }
    ].sort((a,b) => a.date.localeCompare(b.date)));
    setNewEventTitle("");
  };

  // Reorder widgets (simulation)
  const moveWidgetUp = (index: number) => {
    if (index === 0) return;
    const newWidgets = [...widgets];
    const target = newWidgets[index];
    newWidgets[index] = newWidgets[index - 1];
    newWidgets[index - 1] = target;
    setWidgets(newWidgets);
  };

  const moveWidgetDown = (index: number) => {
    if (index === widgets.length - 1) return;
    const newWidgets = [...widgets];
    const target = newWidgets[index];
    newWidgets[index] = newWidgets[index + 1];
    newWidgets[index + 1] = target;
    setWidgets(newWidgets);
  };

  return (
    <div id="dashboard-module" className="space-y-6">
      {/* Header section with quick metrics */}
      <motion.div 
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        id="dashboard-header"
        className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-blue-950/40 to-cyan-950/20 p-6 rounded-2xl border border-blue-500/15 backdrop-blur-md"
      >
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            Metodologia Growth HQ <Sparkles className="h-5 w-5 text-cyan-400 animate-pulse" />
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Métricas unificadas em tempo real e automações avançadas da sua agência digital.
          </p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => onNavigateTo("chatIA")}
            className="px-4 py-2 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-550 text-white shadow-lg shadow-blue-600/20 transition-all flex items-center gap-1.5 cursor-pointer glow-blue"
            id="btn-quick-ai"
          >
            <Sparkles className="h-4 w-4" />
            Perguntar à IA
          </button>
          <button
            onClick={() => onNavigateTo("projects")}
            className="px-4 py-2 text-xs font-semibold rounded-xl bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-200 transition-all flex items-center gap-1.5 cursor-pointer"
            id="btn-quick-task"
          >
            <Plus className="h-4 w-4" />
            Novo Projeto
          </button>
        </div>
      </motion.div>

      {/* Render Widgets Dynamic */}
      <div className="grid grid-cols-1 gap-6">
        {widgets.map((widget, index) => {
          if (!widget.visible) return null;

          return (
            <motion.div 
              key={widget.id} 
              className="bg-white/50 dark:bg-slate-900/60 backdrop-blur-lg rounded-2xl border border-slate-200 dark:border-purple-500/10 p-6 relative transition-all shadow-xs"
              id={`widget-${widget.id}`}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: index * 0.15, ease: [0.21, 1.02, 0.43, 1.01] }}
            >
              <div className="flex justify-between items-center mb-4 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2 text-slate-800 dark:text-white font-semibold">
                  <GripHorizontal className="h-4 w-4 text-purple-400 cursor-grab" />
                  <span>{widget.title}</span>
                </div>
                <div className="flex gap-1">
                  <button 
                    disabled={index === 0}
                    onClick={() => moveWidgetUp(index)}
                    className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-purple-400 disabled:opacity-30 transition-all text-xs"
                    title="Subir Widget"
                  >
                    ▲
                  </button>
                  <button 
                    disabled={index === widgets.length - 1}
                    onClick={() => moveWidgetDown(index)}
                    className="p-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-purple-400 disabled:opacity-30 transition-all text-xs"
                    title="Descer Widget"
                  >
                    ▼
                  </button>
                </div>
              </div>

              {/* Core Content based on Widget ID */}
              {widget.id === "kpis" && (
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                  {/* Card 1 */}
                  <div className="bg-gradient-to-br from-purple-500/5 to-purple-500/15 p-5 rounded-xl border border-purple-500/10 shadow-xs relative overflow-hidden group">
                    <div className="absolute top-0 right-0 h-16 w-16 bg-purple-500/5 rounded-full blur-xl group-hover:scale-150 transition-transform"></div>
                    <div className="p-2 bg-purple-600/10 text-purple-400 rounded-lg w-fit">
                      <DollarSign className="h-5 w-5" />
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 font-medium">Receita Faturada</p>
                    <h3 className="text-xl lg:text-2xl font-black text-slate-800 dark:text-white mt-1">
                      R$ {totalReceivable.toLocaleString()}
                    </h3>
                    <span className="text-[10px] text-emerald-400 flex items-center gap-0.5 mt-2 font-mono">
                      +12.4% este mês
                    </span>
                  </div>

                  {/* Card 2 */}
                  <div className="bg-gradient-to-br from-cyan-500/5 to-cyan-500/15 p-5 rounded-xl border border-cyan-500/10 shadow-xs relative overflow-hidden group">
                    <div className="absolute top-0 right-0 h-16 w-16 bg-cyan-500/5 rounded-full blur-xl group-hover:scale-150 transition-transform"></div>
                    <div className="p-2 bg-cyan-600/10 text-cyan-400 rounded-lg w-fit">
                      <Target className="h-5 w-5" />
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 font-medium">Campanhas Ativas</p>
                    <h3 className="text-xl lg:text-2xl font-black text-slate-800 dark:text-white mt-1">
                      {activeCampaigns} anúncios
                    </h3>
                    <span className="text-[10px] text-cyan-400 flex items-center gap-0.5 mt-2 font-mono">
                      Em execução contínua
                    </span>
                  </div>

                  {/* Card 3 */}
                  <div className="bg-gradient-to-br from-pink-500/5 to-pink-500/15 p-5 rounded-xl border border-pink-500/10 shadow-xs relative overflow-hidden group">
                    <div className="absolute top-0 right-0 h-16 w-16 bg-pink-500/5 rounded-full blur-xl group-hover:scale-150 transition-transform"></div>
                    <div className="p-2 bg-pink-600/10 text-pink-400 rounded-lg w-fit">
                      <Layers className="h-5 w-5" />
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 font-medium">Projetos Ativos</p>
                    <h3 className="text-xl lg:text-2xl font-black text-slate-800 dark:text-white mt-1">
                      {projects.length} corporativos
                    </h3>
                    <span className="text-[10px] text-pink-400 flex items-center gap-0.5 mt-2 font-mono">
                      {projects.reduce((acc, p) => acc + p.tasks.filter(t=>t.status!=="done").length, 0)} tarefas pendentes
                    </span>
                  </div>

                  {/* Card 4 */}
                  <div className="bg-gradient-to-br from-indigo-500/5 to-indigo-500/15 p-5 rounded-xl border border-indigo-500/10 shadow-xs relative overflow-hidden group">
                    <div className="absolute top-0 right-0 h-16 w-16 bg-indigo-500/5 rounded-full blur-xl group-hover:scale-150 transition-transform"></div>
                    <div className="p-2 bg-indigo-600/10 text-indigo-400 rounded-lg w-fit">
                      <Users className="h-5 w-5" />
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 font-medium">Leads Gerados</p>
                    <h3 className="text-xl lg:text-2xl font-black text-slate-800 dark:text-white mt-1">
                      {totalLeads.toLocaleString()} contatos
                    </h3>
                    <span className="text-[10px] text-indigo-400 flex items-center gap-0.5 mt-2 font-mono">
                      Meta Ads e Google Ads
                    </span>
                  </div>

                  {/* Card 5 */}
                  <div className="bg-gradient-to-br from-amber-500/5 to-amber-500/15 p-5 rounded-xl border border-amber-500/10 shadow-xs relative overflow-hiddenGroup">
                    <div className="absolute top-0 right-0 h-16 w-16 bg-amber-500/5 rounded-full blur-xl group-hover:scale-150 transition-transform"></div>
                    <div className="p-2 bg-amber-600/10 text-amber-400 rounded-lg w-fit">
                      <TrendingUp className="h-5 w-5" />
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 font-medium">Conversões Globais</p>
                    <h3 className="text-xl lg:text-2xl font-black text-slate-800 dark:text-white mt-1">
                      {totalConversions.toLocaleString()}
                    </h3>
                    <span className="text-[10px] text-emerald-400 flex items-center gap-0.5 mt-2 font-mono">
                      CPA médio de R$ 14,20
                    </span>
                  </div>
                </div>
              )}

              {widget.id === "charts" && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* High fidelity dynamic mock SVG Chart - Conversion Performance */}
                  <div className="bg-slate-900/60 p-4 rounded-xl border border-purple-500/10">
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="text-sm font-semibold text-white flex items-center gap-1">
                        <TrendingUp className="h-4 w-4 text-purple-400" />
                        Histórico de Performance (Cliques vs Conversão)
                      </h4>
                      <span className="text-[10px] bg-purple-500/20 text-purple-300 font-mono px-2 py-0.5 rounded">
                        Tempo Real
                      </span>
                    </div>
                    {/* SVG Chart */}
                    <div className="h-48 w-full flex items-end justify-between relative pt-6 px-4">
                      {/* Grid Lines */}
                      <div className="absolute left-0 right-0 top-1/4 border-t border-slate-800/60"></div>
                      <div className="absolute left-0 right-0 top-2/4 border-t border-slate-800/60"></div>
                      <div className="absolute left-0 right-0 top-3/4 border-t border-slate-800/60"></div>

                      <div className="flex flex-col items-center gap-2 h-full justify-end z-10 w-1/6">
                        <div className="w-6 rounded-t bg-gradient-to-t from-purple-850 to-purple-500 transition-all duration-500 hover:scale-105 h-[35%]"></div>
                        <span className="text-[10px] text-slate-400 font-mono">Jan</span>
                      </div>
                      <div className="flex flex-col items-center gap-2 h-full justify-end z-10 w-1/6">
                        <div className="w-6 rounded-t bg-gradient-to-t from-purple-850 to-cyan-400 transition-all duration-500 hover:scale-105 h-[55%]"></div>
                        <span className="text-[10px] text-slate-400 font-mono">Fev</span>
                      </div>
                      <div className="flex flex-col items-center gap-2 h-full justify-end z-10 w-1/6">
                        <div className="w-6 rounded-t bg-gradient-to-t from-purple-850 to-purple-500 transition-all duration-500 hover:scale-105 h-[45%]"></div>
                        <span className="text-[10px] text-slate-400 font-mono">Mar</span>
                      </div>
                      <div className="flex flex-col items-center gap-2 h-full justify-end z-10 w-1/6">
                        <div className="w-6 rounded-t bg-gradient-to-t from-purple-850 to-cyan-400 transition-all duration-500 hover:scale-105 h-[75%]"></div>
                        <span className="text-[10px] text-slate-400 font-mono">Abr</span>
                      </div>
                      <div className="flex flex-col items-center gap-2 h-full justify-end z-10 w-1/6">
                        <div className="w-6 rounded-t bg-gradient-to-t from-purple-850 to-purple-500 transition-all duration-500 hover:scale-105 h-[85%]"></div>
                        <span className="text-[10px] text-slate-400 font-mono">Mai</span>
                      </div>
                      <div className="flex flex-col items-center gap-2 h-full justify-end z-10 w-1/6">
                        <div className="w-6 rounded-t bg-gradient-to-t from-cyan-400 to-purple-500 transition-all duration-500 hover:scale-105 h-[98%]"></div>
                        <span className="text-[10px] text-slate-350 font-bold font-mono">Hoje</span>
                      </div>
                    </div>
                  </div>

                  {/* Funil de Vendas e Conversões */}
                  <div className="bg-slate-900/60 p-4 rounded-xl border border-purple-500/10 flex flex-col justify-between">
                    <div>
                      <h4 className="text-sm font-semibold text-white flex items-center gap-1 mb-4">
                        <Target className="h-4 w-4 text-cyan-450" />
                        Funil de Conversão Integrado
                      </h4>
                      <div className="space-y-3">
                        <div>
                          <div className="flex justify-between text-xs text-slate-400 mb-1">
                            <span>1. Impressões de Anúncios</span>
                            <span className="font-mono text-white">727.000 (100%)</span>
                          </div>
                          <div className="w-full bg-slate-800 rounded-full h-2">
                            <div className="bg-purple-600 h-2 rounded-full" style={{ width: '100%' }}></div>
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between text-xs text-slate-400 mb-1">
                            <span>2. Cliques em Links</span>
                            <span className="font-mono text-cyan-300">26.190 (3.6% CTR)</span>
                          </div>
                          <div className="w-full bg-slate-800 rounded-full h-2">
                            <div className="bg-gradient-to-r from-purple-500 to-cyan-400 h-2 rounded-full" style={{ width: '60%' }}></div>
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between text-xs text-slate-400 mb-1">
                            <span>3. Leads Cadastrados</span>
                            <span className="font-mono text-emerald-400">1.230 (4.7% CVR)</span>
                          </div>
                          <div className="w-full bg-slate-800 rounded-full h-2">
                            <div className="bg-emerald-500 h-2 rounded-full" style={{ width: '30%' }}></div>
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between text-xs text-slate-400 mb-1">
                            <span>4. Aquisições / Vendas completas</span>
                            <span className="font-mono text-pink-400">403 (ROI 4.1x)</span>
                          </div>
                          <div className="w-full bg-slate-800 rounded-full h-2">
                            <div className="bg-pink-500 h-2 rounded-full" style={{ width: '15%' }}></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {widget.id === "projects" && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Resumo de Atividades nos Projetos</h4>
                    <button 
                      onClick={() => onNavigateTo("projects")}
                      className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-0.5"
                    >
                      Acessar Kanban <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {projects.map(p => {
                      const doneTasks = p.tasks.filter(t => t.status === "done").length;
                      const total = p.tasks.length;
                      const percent = total > 0 ? Math.round((doneTasks / total) * 100) : 0;
                      return (
                        <div key={p.id} className="p-4 rounded-xl bg-slate-100/50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-850 flex items-start gap-3">
                          <div className="p-2 bg-purple-500/10 text-purple-400 rounded-lg">
                            <FolderDot className="h-5 w-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{p.name}</h5>
                            <p className="text-[11px] text-slate-500 dark:text-slate-450 truncate mt-0.5">{p.client}</p>
                            
                            <div className="mt-3 flex items-center gap-2">
                              <div className="flex-1 bg-slate-200 dark:bg-slate-705 rounded-full h-1.5">
                                <div className="bg-purple-500 h-1.5 rounded-full" style={{ width: `${percent}%` }}></div>
                              </div>
                              <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">{percent}%</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {widget.id === "calendar" && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Calendar Widget events list */}
                  <div className="lg:col-span-2 space-y-3">
                    <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-350">Eventos e Entregas Agendadas</h4>
                    <div className="space-y-2">
                      {calendarEvents.map((evt, i) => (
                        <div key={i} className="flex justify-between items-center p-3 rounded-lg bg-slate-100/50 dark:bg-slate-800/40 border border-slate-150 dark:border-slate-800">
                          <div className="flex items-center gap-3">
                            <div className="flex flex-col items-center px-2 py-1 bg-purple-600/10 dark:bg-purple-500/10 rounded-md border border-purple-500/20 text-purple-400 font-mono text-center min-w-[55px]">
                              <span className="text-[10px] font-bold">MAI/JUN</span>
                              <span className="text-xs font-black">{evt.date.split("-")[2]}</span>
                            </div>
                            <div>
                              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{evt.title}</p>
                              <p className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                                <Clock className="h-3 w-3" /> {evt.time}
                              </p>
                            </div>
                          </div>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 font-medium">
                            Google Calendar Sync
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Add Event Panel */}
                  <form onSubmit={handleAddEvent} className="p-4 rounded-xl bg-slate-100/30 dark:bg-slate-800/20 border border-slate-200 dark:border-slate-800/50 space-y-3">
                    <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-purple-400" />
                      Agendar Compromisso
                    </h4>
                    <div>
                      <label className="block text-[10px] text-slate-500 mb-1">Título</label>
                      <input 
                        type="text" 
                        value={newEventTitle}
                        onChange={(e)=>setNewEventTitle(e.target.value)}
                        placeholder="Ex: Entrega de Landing Page"
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 dark:text-white placeholder:text-slate-500 focus:outline-hidden focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] text-slate-500 mb-1">Data</label>
                        <input 
                          type="date" 
                          value={newEventDate}
                          onChange={(e)=>setNewEventDate(e.target.value)}
                          className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-850 dark:text-white focus:outline-hidden"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-500 mb-1">Hora</label>
                        <input 
                          type="time" 
                          value={newEventTime}
                          onChange={(e)=>setNewEventTime(e.target.value)}
                          className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-850 dark:text-white focus:outline-hidden"
                        />
                      </div>
                    </div>
                    <button 
                      type="submit"
                      className="w-full py-1.5 rounded-lg bg-purple-650 hover:bg-purple-600 text-white font-semibold text-xs transition-all shadow-xs"
                    >
                      Incluir no Calendário
                    </button>
                  </form>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
