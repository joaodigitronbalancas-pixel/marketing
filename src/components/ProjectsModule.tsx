import React, { useState } from "react";
import { 
  Plus, 
  Calendar, 
  CheckCircle, 
  Users as TeamIcon, 
  Paperclip, 
  AlertCircle,
  MoreVertical,
  Activity,
  UserCheck
} from "lucide-react";
import { Project, ProjectTask, UserDB } from "../types";

interface ProjectsModuleProps {
  projects: Project[];
  users: UserDB[];
  onUpdateProject: (id: string, updatedProj: Project) => void;
  onAddProject: (newProj: Project) => void;
}

export default function ProjectsModule({ projects, users, onUpdateProject, onAddProject }: ProjectsModuleProps) {
  const [selectedProjectId, setSelectedProjectId] = useState<string>(projects[0]?.id || "");
  const [isAddingProject, setIsAddingProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectDesc, setNewProjectDesc] = useState("");
  const [newProjectClient, setNewProjectClient] = useState("");

  // Task creation state
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDesc, setNewTaskDesc] = useState("");
  const [newTaskAssigned, setNewTaskAssigned] = useState(users[0]?.id || "adminsuper");
  const [newTaskPriority, setNewTaskPriority] = useState<"low" | "medium" | "high">("medium");
  const [newTaskDueDate, setNewTaskDueDate] = useState("2026-06-15");

  const [activeView, setActiveView] = useState<"kanban" | "timeline">("kanban");

  const currentProject = projects.find(p => p.id === selectedProjectId) || projects[0];

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;

    const newProj: Project = {
      id: "proj-" + Date.now(),
      name: newProjectName,
      description: newProjectDesc,
      client: newProjectClient || "Cliente Avulso",
      createdAt: new Date().toISOString(),
      teamMembers: ["adminsuper"],
      tasks: []
    };

    onAddProject(newProj);
    setSelectedProjectId(newProj.id);
    setNewProjectName("");
    setNewProjectDesc("");
    setNewProjectClient("");
    setIsAddingProject(false);
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || !currentProject) return;

    const newTask: ProjectTask = {
      id: "task-" + Date.now(),
      title: newTaskTitle,
      description: newTaskDesc,
      status: "todo",
      assignedTo: newTaskAssigned,
      dueDate: newTaskDueDate,
      priority: newTaskPriority,
      attachments: []
    };

    const updatedTasks = [...currentProject.tasks, newTask];
    onUpdateProject(currentProject.id, {
      ...currentProject,
      tasks: updatedTasks
    });

    setNewTaskTitle("");
    setNewTaskDesc("");
    setIsAddingTask(false);
  };

  const moveTaskStatus = (taskId: string, targetStatus: "todo" | "doing" | "review" | "done") => {
    if (!currentProject) return;
    const updatedTasks = currentProject.tasks.map(t => {
      if (t.id === taskId) {
        return { ...t, status: targetStatus };
      }
      return t;
    });

    onUpdateProject(currentProject.id, {
      ...currentProject,
      tasks: updatedTasks
    });
  };

  const getUserName = (userId: string) => {
    const u = users.find(user => user.id === userId);
    return u ? u.name : "Desconhecido";
  };

  const getUserAvatar = (userId: string) => {
    const u = users.find(user => user.id === userId);
    return u ? u.avatarUrl : "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150";
  };

  if (projects.length === 0) {
    return (
      <div className="text-center py-16">
        <AlertCircle className="h-12 w-12 text-purple-400 mx-auto mb-4 animate-bounce" />
        <p className="text-slate-400 font-semibold mb-4">Nenhum projeto registrado no Growth SaaS.</p>
        <button 
          onClick={() => setIsAddingProject(true)}
          className="px-4 py-2 bg-purple-600 rounded-xl text-xs font-bold text-white hover:bg-purple-500"
        >
          Criar Primeiro Projeto
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6" id="projects-module">
      {/* Selector & Setup Bar */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-white/50 dark:bg-slate-900/60 p-4 rounded-xl border border-slate-200 dark:border-purple-500/10 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-xs font-bold text-slate-505 dark:text-slate-400">Projeto Ativo:</label>
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="bg-slate-100 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-800 dark:text-white font-semibold focus:outline-hidden"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>{p.name} ({p.client})</option>
            ))}
          </select>

          <button
            onClick={() => setIsAddingProject(true)}
            className="p-1.5 rounded-lg border border-purple-550/30 text-purple-450 hover:bg-purple-500/10 transition-all text-xs font-semibold flex items-center gap-1"
          >
            <Plus className="h-4 w-4" /> Novo Projeto
          </button>
        </div>

        <div className="flex items-center gap-3">
          {/* View Toggle */}
          <div className="flex bg-slate-150 dark:bg-slate-950 p-1 rounded-lg border border-slate-200 dark:border-slate-800">
            <button
              onClick={() => setActiveView("kanban")}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                activeView === "kanban" ? "bg-purple-600 text-white" : "text-slate-500 hover:text-slate-200"
              }`}
            >
              Quadro Kanban
            </button>
            <button
              onClick={() => setActiveView("timeline")}
              className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                activeView === "timeline" ? "bg-purple-600 text-white" : "text-slate-500 hover:text-slate-200"
              }`}
            >
              Timeline / Linha do Tempo
            </button>
          </div>

          {currentProject && (
            <button
              onClick={() => setIsAddingTask(true)}
              className="px-3 py-1.5 rounded-lg bg-slate-805 dark:bg-purple-600 text-white text-xs font-semibold hover:bg-purple-550 transition-all flex items-center gap-1.5"
            >
              <Plus className="h-4 w-4" /> Adicionar Card (Tarefa)
            </button>
          )}
        </div>
      </div>

      {currentProject && (
        <div className="p-4 bg-linear-to-r from-purple-900/10 to-cyan-900/10 rounded-2xl border border-purple-500/10">
          <h3 className="text-base font-black text-slate-800 dark:text-white">{currentProject.name}</h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">{currentProject.description}</p>
        </div>
      )}

      {/* Main Board View: Kanban vs. Timeline */}
      {activeView === "kanban" ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {(["todo", "doing", "review", "done"] as const).map((colStatus) => {
            const statusLabels = {
              todo: { label: "A Fazer", color: "border-slate-400 text-slate-450 bg-slate-100 dark:bg-slate-900/60" },
              doing: { label: "Em Desenvolvimento", color: "border-cyan-500 text-cyan-400 bg-cyan-500/10" },
              review: { label: "Aprovação / Revisão", color: "border-amber-500 text-amber-400 bg-amber-500/10" },
              done: { label: "Concluído", color: "border-emerald-500 text-emerald-400 bg-emerald-500/10" }
            };

            const colTasks = currentProject?.tasks.filter(t => t.status === colStatus) || [];

            return (
              <div 
                key={colStatus} 
                className="bg-slate-50/60 dark:bg-slate-950/40 border border-slate-205 dark:border-slate-800/40 rounded-2xl p-4 flex flex-col h-[520px]"
              >
                {/* Column Header */}
                <div className="flex justify-between items-center mb-4">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${statusLabels[colStatus].color}`}>
                    {statusLabels[colStatus].label}
                  </span>
                  <span className="text-[11px] font-bold text-slate-500 font-mono">
                    {colTasks.length} cards
                  </span>
                </div>

                {/* Column Items */}
                <div className="flex-1 space-y-3 overflow-y-auto pr-1">
                  {colTasks.length === 0 ? (
                    <div className="h-24 border border-dashed border-slate-200 dark:border-slate-800/50 rounded-xl flex items-center justify-center text-[11px] text-slate-400">
                      Nenhuma tarefa aqui
                    </div>
                  ) : (
                    colTasks.map((task) => {
                      const priorityColors = {
                        low: "text-slate-400 bg-slate-100 dark:bg-slate-800/60",
                        medium: "text-amber-400 bg-amber-400/10",
                        high: "text-rose-400 bg-rose-500/10"
                      };

                      return (
                        <div 
                          key={task.id} 
                          className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-850 p-4 rounded-xl shadow-xs space-y-3 hover:border-purple-500/40 transition-all text-xs"
                        >
                          <div className="flex justify-between items-start">
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-black tracking-widest uppercase ${priorityColors[task.priority]}`}>
                              {task.priority} pg
                            </span>
                            
                            {/* Fast Column Controls */}
                            <div className="flex gap-1 text-[10px]">
                              {colStatus !== "todo" && (
                                <button 
                                  onClick={() => {
                                    const prevs: Record<string, "todo" | "doing" | "review"> = { doing: "todo", review: "doing", done: "review" };
                                    moveTaskStatus(task.id, prevs[colStatus]);
                                  }} 
                                  className="text-slate-500 hover:text-white"
                                  title="Recuar"
                                >
                                  ◀
                                </button>
                              )}
                              {colStatus !== "done" && (
                                <button 
                                  onClick={() => {
                                    const nexts: Record<string, "doing" | "review" | "done"> = { todo: "doing", doing: "review", review: "done" };
                                    moveTaskStatus(task.id, nexts[colStatus]);
                                  }} 
                                  className="text-slate-500 hover:text-white"
                                  title="Avançar"
                                >
                                  ▶
                                </button>
                              )}
                            </div>
                          </div>

                          <h4 className="font-bold text-slate-800 dark:text-white leading-tight">{task.title}</h4>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-3">{task.description}</p>

                          {/* Task details bar */}
                          <div className="flex justify-between items-center border-t border-slate-100 dark:border-slate-800/60 pt-3 text-[10px]">
                            <div className="flex items-center gap-1.5">
                              <img 
                                src={getUserAvatar(task.assignedTo)} 
                                alt="Responsável" 
                                className="w-5 h-5 rounded-full object-cover"
                                title={getUserName(task.assignedTo)}
                              />
                              <span className="text-slate-500 text-[10px] truncate max-w-[65px] font-bold">
                                {getUserName(task.assignedTo).split(" ")[0]}
                              </span>
                            </div>
                            <span className="text-slate-400 font-mono flex items-center gap-1 shrink-0">
                              <Calendar className="h-3 w-3 text-purple-400" /> {task.dueDate.split("-")[2]}/{task.dueDate.split("-")[1]}
                            </span>
                          </div>

                          {task.attachments && task.attachments.length > 0 && (
                            <div className="flex items-center gap-1 text-[9px] bg-slate-100 dark:bg-slate-950 p-1.5 rounded-md text-purple-400 font-bold">
                              <Paperclip className="h-3 w-3" /> Metas de Conversão Anexas
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Gantt-like Timeline View Mock */
        <div className="bg-slate-900 border border-purple-500/10 p-5 rounded-2xl">
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
              <Activity className="h-4.5 w-4.5 text-cyan-400 animate-pulse" />
              Cronograma & Entregas de Mídia por Roadmap (Campanhas)
            </h4>
            
            <div className="space-y-4">
              {currentProject?.tasks.map((task, idx) => {
                const offsets = ["left-[10%]", "left-[35%]", "left-[60%]", "left-[15%]"];
                const widths = ["w-[40%]", "w-[50%]" , "w-[30%]" , "w-[60%]"];
                return (
                  <div key={task.id} className="grid grid-cols-4 items-center gap-4 border-b border-slate-800 pb-3">
                    <div className="col-span-1">
                      <p className="text-xs font-bold text-slate-200">{task.title}</p>
                      <span className="text-[10px] text-slate-400 font-mono">Prazo: {task.dueDate}</span>
                    </div>
                    {/* Visual Gantt timeline bar */}
                    <div className="col-span-3 bg-slate-950 h-8 rounded-lg relative overflow-hidden">
                      <div className={`absolute top-1.5 bottom-1.5 rounded bg-linear-to-r from-purple-600 to-cyan-405 opacity-80 ${offsets[idx % 4]} ${widths[idx % 4]} flex items-center px-3 justify-between text-[9px] text-white font-bold`}>
                        <span>{task.status.toUpperCase()}</span>
                        <span className="hidden sm:inline">Resp: {getUserName(task.assignedTo)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Adding Project Modal */}
      {isAddingProject && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-purple-500/20 p-6 max-w-md w-full space-y-4">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Criar Novo Projeto</h3>
            <form onSubmit={handleCreateProject} className="space-y-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Nome do Projeto</label>
                <input 
                  type="text" 
                  required
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="Ex: Lançamento de Tráfego Imobiliária"
                  className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-205 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-800 dark:text-white focus:outline-hidden"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Cliente</label>
                <input 
                  type="text" 
                  required
                  value={newProjectClient}
                  onChange={(e) => setNewProjectClient(e.target.value)}
                  placeholder="Ex: Imobiliária Alpha"
                  className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-205 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-800 dark:text-white focus:outline-hidden"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Descrição</label>
                <textarea 
                  rows={3}
                  value={newProjectDesc}
                  onChange={(e) => setNewProjectDesc(e.target.value)}
                  placeholder="Escopo do projeto, metas..."
                  className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-205 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-800 dark:text-white focus:outline-hidden"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddingProject(false)}
                  className="px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 rounded-lg text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-bold"
                >
                  Criar Projeto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Adding Task (Card) Modal */}
      {isAddingTask && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-purple-500/20 p-6 max-w-md w-full space-y-4">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-1">
              <UserCheck className="h-5 w-5 text-purple-400" />
              Adicionar Card no Kanban
            </h3>
            <form onSubmit={handleCreateTask} className="space-y-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Título da Tarefa</label>
                <input 
                  type="text" 
                  required
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="Ex: Elaborar criativo audiovisual"
                  className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-205 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-850 dark:text-white focus:outline-hidden"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Responsável Associado</label>
                <select
                  value={newTaskAssigned}
                  onChange={(e) => setNewTaskAssigned(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-205 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-800 dark:text-white"
                >
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Prioridade</label>
                  <select
                    value={newTaskPriority}
                    onChange={(e) => setNewTaskPriority(e.target.value as any)}
                    className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-205 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-850 dark:text-white"
                  >
                    <option value="low">Baixa</option>
                    <option value="medium">Média</option>
                    <option value="high">Alta / Crítica</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Prazo Final</label>
                  <input 
                    type="date" 
                    value={newTaskDueDate}
                    onChange={(e) => setNewTaskDueDate(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-205 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-850 dark:text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Especificações Técnicas</label>
                <textarea 
                  rows={3}
                  value={newTaskDesc}
                  onChange={(e) => setNewTaskDesc(e.target.value)}
                  placeholder="Detalhes para os editores e marketing de tráfego..."
                  className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-205 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-850 dark:text-white focus:outline-hidden"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddingTask(false)}
                  className="px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 rounded-lg text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-650 hover:bg-purple-600 text-white rounded-lg text-xs font-bold"
                >
                  Salvar Tarefa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
