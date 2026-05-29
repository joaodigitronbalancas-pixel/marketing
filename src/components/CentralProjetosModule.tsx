import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Folder, 
  FolderPlus, 
  Tag, 
  Star, 
  Archive, 
  Copy, 
  Download, 
  Clock, 
  Search, 
  Filter, 
  Grid, 
  List, 
  Columns, 
  Calendar, 
  Plus, 
  Share2, 
  Lock, 
  CheckCircle2, 
  Circle, 
  AlertTriangle,
  ChevronRight,
  User,
  Check,
  UserPlus,
  Trash2,
  FileSpreadsheet,
  RefreshCw,
  MoreVertical,
  Activity,
  History
} from "lucide-react";
import { Project, ProjectTask, UserDB } from "../types";

// Extending project interface with rich attributes
export interface EnrichedProject extends Project {
  folder?: string;
  tags?: string[];
  starred?: boolean;
  archived?: boolean;
  priority?: "low" | "medium" | "high";
  category?: string;
  editPermissions?: { [userId: string]: "edit" | "view" };
  logsHistory?: { id: string; timestamp: string; username: string; action: string }[];
}

interface CentralProjetosModuleProps {
  projects: Project[];
  users: UserDB[];
  currentUser: any;
  onUpdateProject: (id: string, updatedProj: Project) => void;
  onAddProject: (newProj: Project) => void;
}

export default function CentralProjetosModule({ 
  projects, 
  users, 
  currentUser,
  onUpdateProject, 
  onAddProject 
}: CentralProjetosModuleProps) {
  
  // Cast normal projects to enriched ones safely
  const enrichedProjects = useMemo<EnrichedProject[]>(() => {
    return projects.map(p => ({
      ...p,
      folder: (p as any).folder || "Geral",
      tags: (p as any).tags || [],
      starred: !!(p as any).starred,
      archived: !!(p as any).archived,
      priority: (p as any).priority || "medium",
      category: (p as any).category || "Marketing",
      editPermissions: (p as any).editPermissions || {},
      logsHistory: (p as any).logsHistory || [
        { id: "log-init", timestamp: p.createdAt, username: "Sistema", action: "Projeto registrado no hub." }
      ]
    }));
  }, [projects]);

  // UI state
  const [activeView, setActiveView] = useState<"grade" | "lista" | "kanban" | "timeline">("grade");
  const [selectedFolder, setSelectedFolder] = useState<string>("Tudo");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("todos");
  const [priorityFilter, setPriorityFilter] = useState<string>("todos");
  const [categoryFilter, setCategoryFilter] = useState<string>("todos");
  const [showArchived, setShowArchived] = useState(false);
  const [selectedProject, setSelectedProject] = useState<EnrichedProject | null>(null);

  // Modal / Creator states
  const [isCreatingProject, setIsCreatingProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectClient, setNewProjectClient] = useState("");
  const [newProjectDesc, setNewProjectDesc] = useState("");
  const [newProjectFolder, setNewProjectFolder] = useState("Geral");
  const [newProjectCategory, setNewProjectCategory] = useState("Marketing");
  const [newProjectPriority, setNewProjectPriority] = useState<"low" | "medium" | "high">("medium");
  const [newProjectTags, setNewProjectTags] = useState<string[]>([]);
  const [newTagInput, setNewTagInput] = useState("");

  // Folders creation state
  const [customFolders, setCustomFolders] = useState<string[]>(["Geral", "Campanhas Ads", "Design", "Atendimento"]);
  const [newFolderInput, setNewFolderInput] = useState("");
  const [isAddingFolder, setIsAddingFolder] = useState(false);

  // Share permission modal / section states
  const [shareUserId, setShareUserId] = useState("");
  const [shareLevel, setShareLevel] = useState<"edit" | "view">("edit");

  // Notifications or Auto-Save simulation UI state
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const [lastSavedTime, setLastSavedTime] = useState("");

  // Task creation inside the active project details
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDesc, setNewTaskDesc] = useState("");
  const [newTaskAssigned, setNewTaskAssigned] = useState(users[0]?.id || "adminsuper");
  const [newTaskPriority, setNewTaskPriority] = useState<"low" | "medium" | "high">("medium");
  const [newTaskDueDate, setNewTaskDueDate] = useState("2026-06-30");

  // Initialize selectedProject to first project if none selected yet
  useEffect(() => {
    if (enrichedProjects.length > 0 && !selectedProject) {
      setSelectedProject(enrichedProjects[0]);
    } else if (selectedProject) {
      // Keep selected project updated if projects change
      const fresh = enrichedProjects.find(p => p.id === selectedProject.id);
      if (fresh) {
        setSelectedProject(fresh);
      }
    }
  }, [enrichedProjects, selectedProject]);

  // Set initial UTC execution log or saved time
  useEffect(() => {
    const now = new Date();
    setLastSavedTime(now.toISOString().substring(11, 19) + " UTC");
  }, []);

  // Filter projects helper
  const filteredProjects = useMemo(() => {
    return enrichedProjects.filter(p => {
      // Archive filter
      if (!showArchived && p.archived) return false;
      if (showArchived && !p.archived) return false;

      // Folder filter
      if (selectedFolder !== "Tudo" && selectedFolder !== "Favoritos" && p.folder !== selectedFolder) {
        return false;
      }

      // Starred filter
      if (selectedFolder === "Favoritos" && !p.starred) {
        return false;
      }

      // Priority filter
      if (priorityFilter !== "todos" && p.priority !== priorityFilter) return false;

      // Category filter
      if (categoryFilter !== "todos" && p.category !== categoryFilter) return false;

      // Search Query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = p.name.toLowerCase().includes(query);
        const matchesClient = p.client.toLowerCase().includes(query);
        const matchesDesc = p.description.toLowerCase().includes(query);
        const matchesTags = p.tags?.some(t => t.toLowerCase().includes(query));
        if (!matchesName && !matchesClient && !matchesDesc && !matchesTags) {
          return false;
        }
      }

      return true;
    });
  }, [enrichedProjects, selectedFolder, showArchived, priorityFilter, categoryFilter, searchQuery]);

  // Handle auto-save trigger visualization
  const triggerAutoSaveEffect = () => {
    setIsAutoSaving(true);
    setTimeout(() => {
      setIsAutoSaving(false);
      const now = new Date();
      setLastSavedTime(now.toISOString().substring(11, 19) + " UTC");
    }, 700);
  };

  // Safe action: update project properties on server / locally
  const saveProjectModifications = (proj: EnrichedProject, actionDescription: string) => {
    // Add logs entry
    const newLog = {
      id: "log-" + Date.now(),
      timestamp: new Date().toISOString(),
      username: currentUser?.name || "Usuário",
      action: actionDescription
    };
    
    const logs = proj.logsHistory || [];
    const updated: EnrichedProject = {
      ...proj,
      logsHistory: [newLog, ...logs]
    };

    onUpdateProject(updated.id, updated as Project);
    triggerAutoSaveEffect();
  };

  // Toggle favorite
  const handleToggleStar = (proj: EnrichedProject, e: React.MouseEvent) => {
    e.stopPropagation();
    saveProjectModifications(
      { ...proj, starred: !proj.starred }, 
      proj.starred ? "Removido dos favoritos." : "Adicionado aos favoritos."
    );
  };

  // Toggle Archive
  const handleToggleArchive = (proj: EnrichedProject, e: React.MouseEvent) => {
    e.stopPropagation();
    saveProjectModifications(
      { ...proj, archived: !proj.archived },
      proj.archived ? "Restaurado do arquivo inteligente." : "Enviado para o arquivo inteligente."
    );
  };

  // Duplicate Project
  const handleDuplicateProject = (proj: EnrichedProject, e: React.MouseEvent) => {
    e.stopPropagation();
    const newId = "proj-" + Date.now();
    const duplicated: Project = {
      id: newId,
      name: `${proj.name} (Cópia)`,
      client: proj.client,
      description: proj.description,
      createdAt: new Date().toISOString(),
      teamMembers: [...proj.teamMembers],
      tasks: proj.tasks.map(t => ({
        ...t,
        id: "task-dup-" + Math.random().toString(36).substr(2, 9),
        status: "todo" // reset status to todo
      }))
    };

    // Extended fields
    (duplicated as any).folder = proj.folder;
    (duplicated as any).tags = [...(proj.tags || [])];
    (duplicated as any).starred = false;
    (duplicated as any).archived = false;
    (duplicated as any).priority = proj.priority;
    (duplicated as any).category = proj.category;
    (duplicated as any).editPermissions = { ...proj.editPermissions };
    (duplicated as any).logsHistory = [
      { id: "log-init", timestamp: new Date().toISOString(), username: currentUser?.name || "Sistema", action: `Projeto duplicado a partir de ${proj.name}` }
    ];

    onAddProject(duplicated);
    triggerAutoSaveEffect();
  };

  // Create Project handler
  const handleCreateEnrichedProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;

    const newProj: Project = {
      id: "proj-" + Date.now(),
      name: newProjectName,
      client: newProjectClient || "Cliente Geral",
      description: newProjectDesc || "Sem descrição informada.",
      createdAt: new Date().toISOString(),
      teamMembers: [currentUser?.id || "adminsuper"],
      tasks: []
    };

    // Rich fields
    (newProj as any).folder = newProjectFolder;
    (newProj as any).tags = newProjectTags;
    (newProj as any).starred = false;
    (newProj as any).archived = false;
    (newProj as any).priority = newProjectPriority;
    (newProj as any).category = newProjectCategory;
    (newProj as any).editPermissions = {};
    (newProj as any).logsHistory = [
      { id: "log-init", timestamp: new Date().toISOString(), username: currentUser?.name || "Sistema", action: "Projeto criado de forma otimizada." }
    ];

    onAddProject(newProj);
    setIsCreatingProject(false);
    
    // Clean states
    setNewProjectName("");
    setNewProjectClient("");
    setNewProjectDesc("");
    setNewProjectTags([]);
    triggerAutoSaveEffect();
  };

  // Add folder helper
  const handleAddNewFolder = () => {
    if (!newFolderInput.trim()) return;
    if (!customFolders.includes(newFolderInput)) {
      setCustomFolders([...customFolders, newFolderInput]);
    }
    setNewFolderInput("");
    setIsAddingFolder(false);
  };

  // Add custom tags helper
  const addTagToNewProject = () => {
    if (!newTagInput.trim()) return;
    if (!newProjectTags.includes(newTagInput)) {
      setNewProjectTags([...newProjectTags, newTagInput]);
    }
    setNewTagInput("");
  };

  // Remove tags in creator
  const removeTagFromNewProject = (tag: string) => {
    setNewProjectTags(newProjectTags.filter(t => t !== tag));
  };

  // Create Task within Details Side bar
  const handleCreateTaskInSelected = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || !selectedProject) return;

    // Check permissions
    const userPermission = selectedProject.editPermissions?.[currentUser?.id] || "edit";
    const userRole = currentUser?.role;
    const canEdit = userRole === "Super Admin" || userRole === "Diretoria" || userPermission === "edit";

    if (!canEdit) {
      alert("Sua permissão para este projeto é de Apenas Visualização.");
      return;
    }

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

    const updatedTasks = [...selectedProject.tasks, newTask];
    saveProjectModifications(
      { ...selectedProject, tasks: updatedTasks },
      `Nova tarefa criada: "${newTaskTitle}"`
    );

    setNewTaskTitle("");
    setNewTaskDesc("");
    setIsAddingTask(false);
  };

  // Update task status inside selected project
  const handleUpdateTaskStatus = (taskId: string, newStatus: "todo" | "doing" | "review" | "done") => {
    if (!selectedProject) return;
    const updatedTasks = selectedProject.tasks.map(t => {
      if (t.id === taskId) {
        return { ...t, status: newStatus };
      }
      return t;
    });

    saveProjectModifications(
      { ...selectedProject, tasks: updatedTasks },
      `Status da tarefa alterado para ${newStatus.toUpperCase()}`
    );
  };

  // Remove task from project
  const handleDeleteTask = (taskId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!selectedProject) return;
    const updatedTasks = selectedProject.tasks.filter(t => t.id !== taskId);
    saveProjectModifications(
      { ...selectedProject, tasks: updatedTasks },
      "Tarefa excluída do Kanban."
    );
  };

  // Add tag to selected project
  const handleAddTagToProject = (tag: string) => {
    if (!selectedProject) return;
    const currentTags = selectedProject.tags || [];
    if (currentTags.includes(tag)) return;
    saveProjectModifications(
      { ...selectedProject, tags: [...currentTags, tag] },
      `Adicionou a tag "${tag}"`
    );
  };

  // Remove tag from selected project
  const handleRemoveTagFromProject = (tag: string) => {
    if (!selectedProject) return;
    const currentTags = selectedProject.tags || [];
    saveProjectModifications(
      { ...selectedProject, tags: currentTags.filter(t => t !== tag) },
      `Removeu a tag "${tag}"`
    );
  };

  // Update permission metadata
  const handleUpdateUserPermission = (userId: string, level: "edit" | "view" | "remove") => {
    if (!selectedProject) return;
    const currentPermissions = { ...selectedProject.editPermissions };
    const currentTeam = [...selectedProject.teamMembers];

    if (level === "remove") {
      delete currentPermissions[userId];
      const team = currentTeam.filter(id => id !== userId);
      saveProjectModifications(
        { ...selectedProject, editPermissions: currentPermissions, teamMembers: team },
        `Removeu permissão do usuário de ID: ${userId}`
      );
    } else {
      currentPermissions[userId] = level;
      const team = currentTeam.includes(userId) ? currentTeam : [...currentTeam, userId];
      saveProjectModifications(
        { ...selectedProject, editPermissions: currentPermissions, teamMembers: team },
        `Configurou permissão de ${level.toUpperCase()} para o usuário de ID: ${userId}`
      );
    }
  };

  // Trigger JSON backup download as specified in the backup requirements
  const handleDownloadBackup = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(enrichedProjects, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `Backup_GrowthHQ_Projetos_${new Date().toISOString().substring(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    
    // Log the backup
    if (selectedProject) {
      saveProjectModifications(selectedProject, "Exportou backup completo dos projetos do sistema.");
    }
  };

  return (
    <div id="central-projetos-module" className="flex flex-col xl:flex-row gap-6">
      
      {/* SIDEBAR: Folders and filters */}
      <div className="w-full xl:w-64 shrink-0 space-y-6">
        
        {/* Creation Hub CTA */}
        <div className="bg-slate-900/40 rounded-2xl p-4 border border-purple-500/10 backdrop-blur-md">
          <button
            onClick={() => setIsCreatingProject(true)}
            className="w-full h-11 bg-purple-600 hover:bg-purple-500 transition-colors rounded-xl text-xs font-bold text-white flex items-center justify-center gap-2 shadow-lg shadow-purple-900/10"
          >
            <Plus className="h-4.5 w-4.5" /> Criar Novo Projeto
          </button>
          
          <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5 font-mono">
              <span className={`h-2 w-2 rounded-full bg-emerald-500 ${isAutoSaving ? "animate-ping" : ""}`} />
              {isAutoSaving ? "Sincronizando..." : "Auto-Save Sincronizado"}
            </span>
            <span className="font-mono text-[10px] text-slate-500">{lastSavedTime}</span>
          </div>
        </div>

        {/* Folders navigation */}
        <div className="bg-white/50 dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-200 dark:border-purple-500/10">
          <div className="flex justify-between items-center mb-3">
            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <Folder className="h-4 w-4 text-purple-400" /> Pastas Internas
            </h4>
            <button 
              onClick={() => setIsAddingFolder(prev => !prev)}
              className="p-1 text-slate-400 hover:text-purple-400 transition-colors"
              title="Nova Pasta"
            >
              <FolderPlus className="h-4 w-4" />
            </button>
          </div>

          {/* New folder trigger inside */}
          {isAddingFolder && (
            <div className="mb-3 flex items-center gap-2 bg-slate-100 dark:bg-slate-950 p-1.5 rounded-lg border border-purple-500/10">
              <input
                type="text"
                placeholder="Nome da pasta..."
                value={newFolderInput}
                onChange={(e) => setNewFolderInput(e.target.value)}
                className="w-full text-xs font-semibold bg-transparent focus:outline-hidden text-slate-800 dark:text-white"
              />
              <button 
                onClick={handleAddNewFolder}
                className="p-1 rounded-md bg-purple-600 text-white hover:bg-purple-500 transition-colors text-[10px]"
              >
                ✓
              </button>
            </div>
          )}

          <div className="space-y-1">
            <button
              onClick={() => { setSelectedFolder("Tudo"); setShowArchived(false); }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                selectedFolder === "Tudo" && !showArchived
                  ? "bg-purple-600 text-white shadow-md"
                  : "text-slate-600 dark:text-slate-450 hover:bg-purple-500/10"
              }`}
            >
              <div className="flex items-center gap-2">
                <Folder className="h-4 w-4" />
                <span>Todos os Projetos</span>
              </div>
              <span className="font-mono text-[10px] bg-slate-900/10 dark:bg-purple-950/40 px-1.5 py-0.5 rounded-sm">
                {enrichedProjects.filter(p => !p.archived).length}
              </span>
            </button>

            <button
              onClick={() => { setSelectedFolder("Favoritos"); setShowArchived(false); }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                selectedFolder === "Favoritos" && !showArchived
                  ? "bg-purple-600 text-white shadow-md"
                  : "text-slate-600 dark:text-slate-450 hover:bg-purple-505/10"
              }`}
            >
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 text-amber-400 fill-amber-400" />
                <span>Meus Favoritos</span>
              </div>
              <span className="font-mono text-[10px] bg-slate-900/10 dark:bg-purple-950/40 px-1.5 py-0.5 rounded-sm">
                {enrichedProjects.filter(p => p.starred && !p.archived).length}
              </span>
            </button>

            <div className="h-px bg-slate-200 dark:bg-slate-800 my-2" />

            {customFolders.map(folder => (
              <button
                key={folder}
                onClick={() => { setSelectedFolder(folder); setShowArchived(false); }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  selectedFolder === folder && !showArchived
                    ? "bg-purple-600 text-white shadow-md"
                    : "text-slate-600 dark:text-slate-450 hover:bg-purple-500/5 hover:text-slate-800 dark:hover:text-white"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Folder className="h-4 w-4 text-purple-400/80" />
                  <span>{folder}</span>
                </div>
                <span className="font-mono text-[10px] bg-slate-900/10 dark:bg-purple-950/40 px-1.5 py-0.5 rounded-sm">
                  {enrichedProjects.filter(p => p.folder === folder && !p.archived).length}
                </span>
              </button>
            ))}

            <div className="h-px bg-slate-200 dark:bg-slate-800 my-2" />

            {/* Smart Archiving Filter toggle */}
            <button
              onClick={() => { setShowArchived(true); setSelectedFolder("Tudo"); }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                showArchived
                  ? "bg-purple-600 text-white shadow-md"
                  : "text-slate-600 dark:text-slate-450 hover:bg-amber-500/15"
              }`}
            >
              <div className="flex items-center gap-2">
                <Archive className="h-4 w-4 text-amber-500" />
                <span>Arquivo Inteligente</span>
              </div>
              <span className="font-mono text-[10px] bg-amber-500/10 text-amber-400 px-1.5 py-0.5 rounded-sm">
                {enrichedProjects.filter(p => p.archived).length}
              </span>
            </button>
          </div>
        </div>

        {/* Global Export & Utilities */}
        <div className="bg-white/50 dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-200 dark:border-purple-500/10 space-y-3">
          <h4 className="text-xs font-bold text-slate-800 dark:text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <Download className="h-4 w-4 text-blue-400" /> Ações Globais
          </h4>
          <button
            onClick={handleDownloadBackup}
            className="w-full py-2 bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:bg-purple-600 hover:text-white transition-all rounded-xl text-xs font-bold flex items-center justify-center gap-2 border border-slate-200 dark:border-purple-500/10"
          >
            <FileSpreadsheet className="h-4 w-4" /> Backup Inteligente
          </button>
        </div>

      </div>

      {/* MID PANEL: Lists, filter bars and views */}
      <div className="flex-1 space-y-6">
        
        {/* Central Filter search tools */}
        <div className="bg-white/50 dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-200 dark:border-purple-500/10 backdrop-blur-md flex flex-wrap items-center justify-between gap-4">
          
          {/* Left search */}
          <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-950 rounded-xl px-3 py-2 border border-slate-200 dark:border-slate-800 w-full sm:w-80">
            <Search className="h-4 w-4 text-slate-400 shrink-0" />
            <input
              type="text"
              placeholder="Pesquisar projetos, clientes ou tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="text-xs font-semibold bg-transparent border-0 focus:outline-hidden text-slate-800 dark:text-white w-full"
            />
          </div>

          {/* Filters, priority and category selectors */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-slate-405 font-bold uppercase">Prioridade:</span>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="bg-slate-100 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-lg px-2.5 py-1 text-xs text-slate-800 dark:text-white font-semibold focus:outline-hidden"
              >
                <option value="todos">Todos</option>
                <option value="high">Alta</option>
                <option value="medium">Média</option>
                <option value="low">Baixa</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[10px] text-slate-405 font-bold uppercase">Categoria:</span>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-slate-100 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-lg px-2.5 py-1 text-xs text-slate-800 dark:text-white font-semibold focus:outline-hidden"
              >
                <option value="todos">Todos</option>
                <option value="Marketing">Marketing</option>
                <option value="Design">Design</option>
                <option value="Tráfego Pago">Tráfego Pago</option>
                <option value="Desenvolvimento">Desenvolvimento</option>
                <option value="Eventos">Eventos</option>
              </select>
            </div>

            {/* Views Toggle layout buttons */}
            <div className="flex bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
              <button
                onClick={() => setActiveView("grade")}
                className={`p-1.5 rounded-lg transition-all ${
                  activeView === "grade" ? "bg-purple-600 text-white shadow-xs" : "text-slate-400 hover:text-slate-200"
                }`}
                title="Visualização em Grade"
              >
                <Grid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setActiveView("lista")}
                className={`p-1.5 rounded-lg transition-all ${
                  activeView === "lista" ? "bg-purple-600 text-white shadow-xs" : "text-slate-400 hover:text-slate-200"
                }`}
                title="Visualização em Lista"
              >
                <List className="h-4 w-4" />
              </button>
              <button
                onClick={() => setActiveView("kanban")}
                className={`p-1.5 rounded-lg transition-all ${
                  activeView === "kanban" ? "bg-purple-600 text-white shadow-xs" : "text-slate-400 hover:text-slate-200"
                }`}
                title="Visualização Kanban"
              >
                <Columns className="h-4 w-4" />
              </button>
              <button
                onClick={() => setActiveView("timeline")}
                className={`p-1.5 rounded-lg transition-all ${
                  activeView === "timeline" ? "bg-purple-600 text-white shadow-xs" : "text-slate-400 hover:text-slate-200"
                }`}
                title="Linha do Tempo"
              >
                <Calendar className="h-4 w-4" />
              </button>
            </div>

          </div>
        </div>

        {/* PROJECTS CONTAINER */}
        {filteredProjects.length === 0 ? (
          <div className="bg-white/50 dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-purple-500/10 p-12 text-center">
            <Folder className="h-12 w-12 text-slate-400 mx-auto mb-3 animate-pulse" />
            <p className="text-slate-700 dark:text-slate-300 font-semibold mb-2">Nenhum projeto encontrado nesta pasta ou com os filtros ativos.</p>
            <p className="text-xs text-slate-550 dark:text-slate-450">Tente limpar a caixa de pesquisa ou mude de pasta lateral.</p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            
            {/* VIEW GRID */}
            {activeView === "grade" && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                {filteredProjects.map(p => {
                  const doneTasks = p.tasks.filter(t => t.status === "done").length;
                  const percent = p.tasks.length > 0 ? Math.round((doneTasks / p.tasks.length) * 100) : 0;
                  const isS = selectedProject?.id === p.id;
                  
                  return (
                    <div
                      key={p.id}
                      onClick={() => setSelectedProject(p)}
                      className={`relative bg-white/50 dark:bg-slate-900/60 p-5 rounded-2xl border transition-all cursor-pointer hover:-translate-y-0.5 ${
                        isS 
                          ? "border-purple-600 shadow-lg shadow-purple-950/10 ring-1 ring-purple-600" 
                          : "border-slate-200 dark:border-purple-500/10 hover:border-purple-500/30"
                      }`}
                    >
                      {/* Priority strip */}
                      <span className={`absolute top-0 left-5 h-1.5 w-10 rounded-b-md ${
                        p.priority === "high" ? "bg-rose-500" : p.priority === "medium" ? "bg-amber-400" : "bg-emerald-400"
                      }`} />

                      <div className="flex justify-between items-start gap-3 mt-1.5">
                        <div>
                          <span className="px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-400 text-[9px] font-black uppercase tracking-wider">
                            {p.category}
                          </span>
                          <h3 className="text-sm font-bold text-slate-800 dark:text-white mt-1 border-0">{p.name}</h3>
                          <p className="text-xs text-slate-505 dark:text-slate-400 mt-0.5">Cliente: <span className="font-bold">{p.client}</span></p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button 
                            onClick={(e) => handleToggleStar(p, e)}
                            className="p-1 cursor-pointer rounded-full hover:bg-slate-100 dark:hover:bg-slate-850"
                          >
                            <Star className={`h-4.5 w-4.5 ${p.starred ? "text-amber-400 fill-amber-400" : "text-slate-400"}`} />
                          </button>
                          
                          <button
                            onClick={(e) => handleDuplicateProject(p, e)}
                            title="Duplicar Projeto"
                            className="p-1 cursor-pointer rounded-full hover:bg-slate-101 dark:hover:bg-slate-850 text-slate-400 hover:text-white"
                          >
                            <Copy className="h-4 w-4" />
                          </button>

                          <button
                            onClick={(e) => handleToggleArchive(p, e)}
                            title={p.archived ? "Não arquivar" : "Arquivar Inteligente"}
                            className="p-1 cursor-pointer rounded-full hover:bg-slate-101 dark:hover:bg-slate-850 text-slate-400 hover:text-amber-400"
                          >
                            <Archive className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <p className="text-xs text-slate-450 dark:text-slate-400 line-clamp-2 mt-2 h-8">
                        {p.description}
                      </p>

                      {/* Tags */}
                      {p.tags && p.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-3">
                          {p.tags.map(t => (
                            <span key={t} className="px-1.5 py-0.5 text-[9px] rounded bg-slate-100 dark:bg-purple-950/40 text-slate-600 dark:text-purple-300 font-medium">
                              #{t}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Progress bar */}
                      <div className="mt-4">
                        <div className="flex justify-between items-center text-[10px] text-slate-505 dark:text-slate-400 mb-1">
                          <span className="font-bold">{p.tasks.length} {p.tasks.length === 1 ? "tarefa" : "tarefas"}</span>
                          <span className="font-mono">{percent}% Concluído</span>
                        </div>
                        <div className="w-full bg-slate-200 dark:bg-slate-950 h-1.5 rounded-full overflow-hidden">
                          <div 
                            className="bg-purple-600 h-1.5 rounded-full transition-all duration-300"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </motion.div>
            )}

            {/* VIEW LIST */}
            {activeView === "lista" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-white/50 dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-purple-500/10 overflow-hidden"
              >
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="bg-slate-100/60 dark:bg-slate-950/40 border-b border-slate-200 dark:border-purple-500/10 text-slate-400 text-[10px] uppercase font-bold tracking-wider">
                        <th className="p-4">Projeto</th>
                        <th className="p-4">Cliente</th>
                        <th className="p-4">Pasta</th>
                        <th className="p-4">Status / Progresso</th>
                        <th className="p-4">Prioridade</th>
                        <th className="p-4">Tags</th>
                        <th className="p-4 text-center">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-150 dark:divide-purple-500/5">
                      {filteredProjects.map(p => {
                        const doneTasks = p.tasks.filter(t => t.status === "done").length;
                        const percent = p.tasks.length > 0 ? Math.round((doneTasks / p.tasks.length) * 100) : 0;
                        const isS = selectedProject?.id === p.id;

                        return (
                          <tr
                            key={p.id}
                            onClick={() => setSelectedProject(p)}
                            className={`hover:bg-slate-50/50 dark:hover:bg-slate-850/30 cursor-pointer transition-colors ${
                              isS ? "bg-purple-500/5 dark:bg-purple-600/10" : ""
                            }`}
                          >
                            <td className="p-4">
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={(e) => handleToggleStar(p, e)}
                                  className="shrink-0 text-slate-400 hover:text-amber-400"
                                >
                                  <Star className={`h-4 w-4 ${p.starred ? "text-amber-400 fill-amber-400" : ""}`} />
                                </button>
                                <div>
                                  <span className="px-1 text-[8px] font-bold rounded bg-purple-500/10 text-purple-300 mr-1.5 uppercase">
                                    {p.category}
                                  </span>
                                  <span className="text-xs font-bold text-slate-800 dark:text-white">{p.name}</span>
                                </div>
                              </div>
                            </td>
                            <td className="p-4 text-xs font-semibold text-slate-600 dark:text-slate-300">
                              {p.client}
                            </td>
                            <td className="p-4 text-xs text-slate-500">
                              <span className="flex items-center gap-1.5">
                                <Folder className="h-3.5 w-3.5 text-purple-400 shrink-0" />
                                {p.folder}
                              </span>
                            </td>
                            <td className="p-4">
                              <div className="w-28 space-y-1">
                                <div className="flex justify-between items-center text-[9px] text-slate-400 font-mono">
                                  <span>{doneTasks}/{p.tasks.length} tasks</span>
                                  <span>{percent}%</span>
                                </div>
                                <div className="w-full bg-slate-200 dark:bg-slate-950 h-1.5 rounded-full overflow-hidden">
                                  <div className="bg-purple-600 h-1.5 rounded-full" style={{ width: `${percent}%` }} />
                                </div>
                              </div>
                            </td>
                            <td className="p-4">
                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                                p.priority === "high" 
                                  ? "bg-rose-500/15 text-rose-450 dark:text-rose-400" 
                                  : p.priority === "medium" 
                                    ? "bg-amber-400/15 text-amber-500 dark:text-amber-350" 
                                    : "bg-emerald-500/15 text-emerald-450 dark:text-emerald-400"
                              }`}>
                                {p.priority === "high" ? "Alta" : p.priority === "medium" ? "Média" : "Baixa"}
                              </span>
                            </td>
                            <td className="p-4">
                              <div className="flex flex-wrap gap-1 max-w-44">
                                {p.tags?.slice(0, 2).map(t => (
                                  <span key={t} className="px-1 py-0.5 text-[8px] bg-slate-100 dark:bg-slate-950 text-slate-500 rounded font-mono">
                                    {t}
                                  </span>
                                ))}
                                {p.tags && p.tags.length > 2 && (
                                  <span className="text-[8px] text-slate-400">+{p.tags.length - 2}</span>
                                )}
                              </div>
                            </td>
                            <td className="p-4 text-center">
                              <div className="flex items-center justify-center gap-1.5">
                                <button 
                                  onClick={(e) => handleDuplicateProject(p, e)}
                                  className="p-1 rounded bg-slate-100 dark:bg-slate-950 hover:bg-purple-600/20 text-slate-400"
                                  title="Duplicar"
                                >
                                  <Copy className="h-3.5 w-3.5" />
                                </button>
                                <button 
                                  onClick={(e) => handleToggleArchive(p, e)}
                                  className="p-1 rounded bg-slate-100 dark:bg-slate-950 hover:bg-amber-500/20 text-slate-400"
                                  title="Arquivar Inteligente"
                                >
                                  <Archive className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {/* VIEW KANBAN (Projects column summaries) */}
            {activeView === "kanban" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="grid grid-cols-1 md:grid-cols-4 gap-4"
              >
                {/* Column lists by priority / progress states */}
                {["Propaganda", "Em Planejamento", "Executando", "Finalizados"].map((col, cIdx) => {
                  let colProjects = [];
                  if (cIdx === 0) colProjects = filteredProjects.filter(p => p.tasks.length === 0);
                  else if (cIdx === 1) colProjects = filteredProjects.filter(p => p.tasks.length > 0 && p.tasks.some(t => t.status === "todo") && !p.tasks.every(t => t.status === "done"));
                  else if (cIdx === 2) colProjects = filteredProjects.filter(p => p.tasks.length > 0 && p.tasks.some(t => t.status === "doing" || t.status === "review"));
                  else colProjects = filteredProjects.filter(p => p.tasks.length > 0 && p.tasks.every(t => t.status === "done"));

                  return (
                    <div key={col} className="bg-slate-100/40 dark:bg-slate-950/20 rounded-2xl p-4 border border-slate-200 dark:border-purple-500/5 space-y-3 flex flex-col min-h-96">
                      <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-purple-500/5">
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{col}</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-900 text-slate-500 font-black">
                          {colProjects.length}
                        </span>
                      </div>

                      <div className="space-y-3 flex-1 overflow-y-auto max-h-120">
                        {colProjects.map(p => (
                          <div 
                            key={p.id}
                            onClick={() => setSelectedProject(p)}
                            className={`p-3 rounded-xl bg-white dark:bg-slate-900 border transition-all cursor-pointer hover:border-purple-500/40 relative shadow-xs ${
                              selectedProject?.id === p.id ? "border-purple-600 ring-1 ring-purple-600" : "border-slate-200 dark:border-slate-800"
                            }`}
                          >
                            <span className="px-1.5 py-0.5 rounded text-[8px] font-bold bg-purple-500/10 text-purple-400 uppercase tracking-wide">
                              {p.category}
                            </span>
                            <h5 className="text-xs font-bold text-slate-800 dark:text-white mt-1.5">{p.name}</h5>
                            <p className="text-[10px] text-slate-500 mt-0.5">Cliente: {p.client}</p>

                            <div className="flex items-center justify-between mt-3 text-[9px] text-slate-400">
                              <span className="font-mono">{p.tasks.filter(t => t.status === "done").length}/{p.tasks.length} Tasks</span>
                              <span className={`px-1.5 py-0.5 rounded font-bold ${
                                p.priority === "high" ? "bg-rose-500/10 text-rose-450" : "bg-slate-100 dark:bg-slate-800 text-slate-400"
                              }`}>
                                {p.priority === "high" ? "Alt" : p.priority === "medium" ? "Med" : "Bax"}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </motion.div>
            )}

            {/* VIEW TIMELINE */}
            {activeView === "timeline" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-white/50 dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-purple-500/10 p-5 overflow-hidden"
              >
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-300 mb-4 uppercase tracking-wider flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-purple-400" /> Cronograma de Entregas (Timeline)
                </h4>

                <div className="space-y-4">
                  {filteredProjects.map(p => {
                    const doneTasks = p.tasks.filter(t => t.status === "done").length;
                    const percent = p.tasks.length > 0 ? Math.round((doneTasks / p.tasks.length) * 100) : 0;
                    
                    return (
                      <div key={p.id} className="p-3 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-purple-500/5">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-2">
                          <div>
                            <span className="text-[10px] font-mono text-slate-400">Criado em: {new Date(p.createdAt).toLocaleDateString("pt-BR")}</span>
                            <h5 className="text-xs font-bold text-slate-800 dark:text-white">{p.name} - <span className="text-slate-400 font-normal">{p.client}</span></h5>
                          </div>
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono self-start md:self-auto bg-purple-600/10 text-purple-400">
                            Status: {percent === 100 ? "Finalizado" : percent > 0 ? "Em Progresso" : "Sem atividade"}
                          </span>
                        </div>

                        {/* Visual Track bar representing standard timelines */}
                        <div className="relative h-6 bg-slate-200 dark:bg-slate-900 rounded-lg overflow-hidden flex items-center px-3 border border-slate-250 dark:border-slate-800">
                          <div 
                            className="absolute top-0 left-0 bottom-0 bg-purple-600/20 border-r-2 border-purple-600 transition-all duration-500"
                            style={{ width: `${percent || 10}%` }}
                          />
                          <span className="text-[10.5px] font-mono z-10 font-bold text-slate-700 dark:text-slate-250">
                            {doneTasks}/{p.tasks.length} Tarefas Concluídas ({percent}%)
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        )}

      </div>

      {/* RIGHT PANEL: SELECTED PROJECT DETAILED CONTROLS & LOGS */}
      {selectedProject && (
        <div className="w-full xl:w-96 shrink-0 space-y-6">
          
          <div className="bg-white/50 dark:bg-slate-900/60 p-5 rounded-2xl border border-purple-600/35 backdrop-blur-md space-y-6">
            
            {/* Header info */}
            <div className="flex justify-between items-start border-b border-slate-200 dark:border-purple-500/10 pb-4">
              <div>
                <span className="px-2 py-0.5 text-[8.5px] font-black rounded bg-purple-600 text-white uppercase tracking-widest">
                  {selectedProject.category}
                </span>
                <h3 className="text-base font-black text-slate-800 dark:text-white mt-1 border-0">{selectedProject.name}</h3>
                <p className="text-xs text-slate-550 dark:text-slate-400">Pasta: <span className="font-bold text-purple-400">{selectedProject.folder}</span></p>
              </div>

              <div className="bg-slate-100 dark:bg-slate-950 px-2.5 py-1 rounded-xl text-center border border-slate-250 dark:border-slate-800 shrink-0">
                <span className="block text-[8px] text-slate-400 uppercase font-bold">Prioridade</span>
                <span className={`text-xs font-black ${
                  selectedProject.priority === "high" ? "text-rose-450" : selectedProject.priority === "medium" ? "text-amber-400" : "text-emerald-450"
                }`}>
                  {selectedProject.priority === "high" ? "Alta" : selectedProject.priority === "medium" ? "Média" : "Baixa"}
                </span>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-1">
              <span className="text-[10px] text-slate-405 font-bold uppercase tracking-wider block">Descrição</span>
              <p className="text-xs text-slate-600 dark:text-slate-350 leading-relaxed bg-slate-50 dark:bg-slate-950/20 p-3 rounded-xl border border-slate-100 dark:border-purple-500/5">
                {selectedProject.description}
              </p>
            </div>

            {/* Tags controller */}
            <div className="space-y-2">
              <span className="text-[10px] text-slate-405 font-bold uppercase tracking-wider block">Tags Aplicadas</span>
              
              <div className="flex flex-wrap gap-1.5">
                {selectedProject.tags?.map(t => (
                  <span 
                    key={t} 
                    onClick={() => handleRemoveTagFromProject(t)}
                    title="Clique para remover"
                    className="group cursor-pointer px-2 py-0.5 rounded bg-slate-100 dark:bg-purple-950/40 text-slate-700 dark:text-purple-300 hover:bg-rose-500/20 hover:text-rose-400 transition-colors text-[10.5px] items-center gap-1 inline-flex"
                  >
                    #{t} <span className="text-slate-400 group-hover:text-rose-400 text-[8px]">×</span>
                  </span>
                ))}
              </div>

              <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="Nova tag..."
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      const input = e.currentTarget;
                      if (input.value.trim()) {
                        handleAddTagToProject(input.value.trim());
                        input.value = "";
                      }
                    }
                  }}
                  className="bg-slate-100 dark:bg-slate-950 border border-slate-205 dark:border-slate-800 rounded-lg px-2.5 py-1 text-xs text-slate-800 dark:text-white font-semibold transition-all w-full"
                />
              </div>
            </div>

            {/* Tasks section & Creator */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-[10px] text-slate-405 font-bold uppercase tracking-wider">Kanban das Tarefas ({selectedProject.tasks.length})</span>
                <button
                  onClick={() => setIsAddingTask(prev => !prev)}
                  className="px-2 py-0.5 bg-purple-600 hover:bg-purple-500 rounded text-[9px] font-bold text-white transition-colors"
                >
                  {isAddingTask ? "Fechar" : "+ Tarefa"}
                </button>
              </div>

              {isAddingTask && (
                <form onSubmit={handleCreateTaskInSelected} className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-purple-500/20 space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 block font-bold">Título da Tarefa:</label>
                    <input
                      type="text"
                      placeholder="Ex: Desenhar wireframe do site"
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      required
                      className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-250 dark:border-slate-850 rounded-lg px-2.5 py-1 text-xs text-slate-800 dark:text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 block font-bold">Responsável:</label>
                    <select
                      value={newTaskAssigned}
                      onChange={(e) => setNewTaskAssigned(e.target.value)}
                      className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-250 dark:border-slate-850 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 dark:text-white focus:outline-hidden"
                    >
                      {users.map(u => (
                        <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 block font-bold">Prioridade:</label>
                      <select
                        value={newTaskPriority}
                        onChange={(e) => setNewTaskPriority(e.target.value as any)}
                        className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-250 dark:border-slate-850 rounded-lg px-2.5 py-1 text-xs text-slate-800 dark:text-white"
                      >
                        <option value="low">Baixa</option>
                        <option value="medium">Média</option>
                        <option value="high">Alta</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 block font-bold">Prazo:</label>
                      <input
                        type="date"
                        value={newTaskDueDate}
                        onChange={(e) => setNewTaskDueDate(e.target.value)}
                        className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-250 dark:border-slate-850 rounded-lg px-1.5 py-1 text-xs text-slate-800 dark:text-white font-mono"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 block font-bold">Descrição rápida:</label>
                    <textarea
                      placeholder="Instruções para o executor..."
                      value={newTaskDesc}
                      onChange={(e) => setNewTaskDesc(e.target.value)}
                      rows={2}
                      className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-250 dark:border-slate-850 rounded-lg px-2.5 py-1 text-xs text-slate-800 dark:text-white focus:outline-hidden"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-1.5 bg-purple-600 text-white rounded-lg text-xs font-bold hover:bg-purple-500"
                  >
                    ✓ Adicionar ao Kanban
                  </button>
                </form>
              )}

              {/* Tasks list */}
              <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                {selectedProject.tasks.length === 0 ? (
                  <p className="text-[11px] text-center text-slate-500 italic py-4">Nenhuma tarefa cadastrada.</p>
                ) : (
                  selectedProject.tasks.map(t => {
                    const u = users.find(usr => usr.id === t.assignedTo);
                    
                    return (
                      <div key={t.id} className="p-2.5 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-200 dark:border-purple-500/5 transition-all">
                        <div className="flex justify-between items-start gap-2">
                          <div className="flex items-start gap-2">
                            <span className="mt-0.5 shrink-0">
                              {t.status === "done" ? (
                                <CheckCircle2 
                                  className="h-4 w-4 text-emerald-450 cursor-pointer" 
                                  onClick={() => handleUpdateTaskStatus(t.id, "todo")}
                                />
                              ) : (
                                <Circle 
                                  className="h-4 w-4 text-slate-400 cursor-pointer hover:text-emerald-400" 
                                  onClick={() => handleUpdateTaskStatus(t.id, "done")}
                                />
                              )}
                            </span>
                            <div>
                              <p className={`text-[11px] font-bold text-slate-800 dark:text-white ${t.status === "done" ? "line-through text-slate-400 dark:text-slate-550" : ""}`}>
                                {t.title}
                              </p>
                              <p className="text-[10px] text-slate-500 mt-0.5">Exec: <span className="font-semibold text-slate-400">{u ? u.name : "Ninguém"}</span></p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <select
                              value={t.status}
                              onChange={(e) => handleUpdateTaskStatus(t.id, e.target.value as any)}
                              className="bg-transparent text-[9px] text-purple-400 font-bold uppercase focus:outline-hidden"
                            >
                              <option value="todo">A Fazer</option>
                              <option value="doing">Fazendo</option>
                              <option value="review">Revisão</option>
                              <option value="done">Pronto</option>
                            </select>
                            <button
                              onClick={(e) => handleDeleteTask(t.id, e)}
                              className="text-slate-450 hover:text-rose-400"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Sharing and permissions panel */}
            <div className="space-y-3 bg-slate-100/40 dark:bg-slate-950/40 p-4 rounded-xl border border-slate-205 dark:border-slate-850">
              <span className="text-[10px] text-slate-405 font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Share2 className="h-3.5 w-3.5 text-purple-400" /> Permissões & Compartilhamento
              </span>

              <div className="space-y-2">
                {/* Active permissions lists */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                    <span>Criador</span>
                    <span className="font-semibold text-slate-200">Super Admin</span>
                  </div>

                  {users.filter(u => u.id !== "adminsuper" && (selectedProject.teamMembers.includes(u.id) || selectedProject.editPermissions?.[u.id])).map(u => {
                    const perm = selectedProject.editPermissions?.[u.id] || "edit";
                    
                    return (
                      <div key={u.id} className="flex items-center justify-between text-[11px] bg-white/40 dark:bg-slate-900/40 p-1.5 rounded-lg">
                        <span>{u.name} ({u.role.split(" ")[0]})</span>
                        <div className="flex items-center gap-2">
                          <select
                            value={perm}
                            onChange={(e) => handleUpdateUserPermission(u.id, e.target.value as any)}
                            className="bg-transparent text-[10px] font-bold text-slate-650 dark:text-slate-300 focus:outline-hidden border-0"
                          >
                            <option value="edit">Editor</option>
                            <option value="view">Visualizar</option>
                          </select>
                          <button
                            onClick={() => handleUpdateUserPermission(u.id, "remove")}
                            className="text-rose-450 hover:text-rose-500 text-[10px]"
                            title="Remover acesso"
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Add sharing */}
                <div className="flex gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <select
                    value={shareUserId}
                    onChange={(e) => setShareUserId(e.target.value)}
                    className="bg-slate-100 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-lg px-2 py-1 text-xs text-slate-800 dark:text-white font-semibold focus:outline-hidden w-full"
                  >
                    <option value="">Conceder Acesso...</option>
                    {users.filter(u => u.id !== "adminsuper" && !selectedProject.teamMembers.includes(u.id)).map(u => (
                      <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                    ))}
                  </select>
                  <button
                    onClick={() => {
                      if (shareUserId) {
                        handleUpdateUserPermission(shareUserId, shareLevel);
                        setShareUserId("");
                      }
                    }}
                    className="p-1 px-3 bg-purple-600 hover:bg-purple-500 rounded-lg text-white font-bold text-xs"
                  >
                    Conceder
                  </button>
                </div>
              </div>
            </div>

            {/* Logs History timeline */}
            <div className="space-y-3 pt-3 border-t border-slate-250 dark:border-slate-800">
              <span className="text-[10px] text-slate-405 font-bold uppercase tracking-wider flex items-center gap-1.5">
                <History className="h-3.5 w-3.5 text-purple-400" /> Histórico de Alterações (Logs)
              </span>

              <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                {(selectedProject.logsHistory || []).map((log, lIdx) => (
                  <div key={log.id || lIdx} className="text-[10px] border-l-2 border-purple-500/30 pl-2.5 py-1">
                    <div className="flex justify-between text-slate-400 text-[9px] font-mono">
                      <span>{log.username}</span>
                      <span>{new Date(log.timestamp).toLocaleTimeString("pt-BR")}</span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 mt-0.5">{log.action}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      )}

      {/* NEW PROJECT CREATOR DIALOG */}
      <AnimatePresence>
        {isCreatingProject && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-slate-900 border border-purple-650/30 rounded-2xl p-6 w-full max-w-lg space-y-4 shadow-2xl relative"
            >
              <h3 className="text-lg font-black text-slate-800 dark:text-white border-b border-slate-201 dark:border-slate-800 pb-2">
                Criar Novo Projeto (Growth Hub)
              </h3>

              <form onSubmit={handleCreateEnrichedProject} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 block font-bold uppercase">Nome do Projeto:</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Novo E-commerce de Calçados"
                    value={newProjectName}
                    onChange={(e) => setNewProjectName(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-205 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-800 dark:text-white focus:outline-hidden font-semibold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1 font-semibold">
                    <label className="text-[10px] text-slate-400 block font-bold uppercase">Cliente:</label>
                    <input
                      type="text"
                      placeholder="Ex: Calçados Pé Quente S/A"
                      value={newProjectClient}
                      onChange={(e) => setNewProjectClient(e.target.value)}
                      className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-205 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-800 dark:text-white focus:outline-hidden"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 block font-bold uppercase">Categoria:</label>
                    <select
                      value={newProjectCategory}
                      onChange={(e) => setNewProjectCategory(e.target.value)}
                      className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-205 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-800 dark:text-white focus:outline-hidden"
                    >
                      <option value="Marketing">Marketing</option>
                      <option value="Design">Design</option>
                      <option value="Tráfego Pago">Tráfego Pago</option>
                      <option value="Desenvolvimento">Desenvolvimento</option>
                      <option value="Eventos">Eventos</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 block font-bold uppercase">Prioridade:</label>
                    <select
                      value={newProjectPriority}
                      onChange={(e) => setNewProjectPriority(e.target.value as any)}
                      className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-205 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-800 dark:text-white focus:outline-hidden"
                    >
                      <option value="low">Baixa</option>
                      <option value="medium">Média (Padrão)</option>
                      <option value="high">Alta</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 block font-bold uppercase">Organizar na Pasta:</label>
                    <select
                      value={newProjectFolder}
                      onChange={(e) => setNewProjectFolder(e.target.value)}
                      className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-205 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-800 dark:text-white focus:outline-hidden"
                    >
                      {customFolders.map(f => (
                        <option key={f} value={f}>{f}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 block font-bold uppercase">Descrição Curta:</label>
                  <textarea
                    placeholder="Escopo estratégico do projeto..."
                    value={newProjectDesc}
                    onChange={(e) => setNewProjectDesc(e.target.value)}
                    rows={3}
                    className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-205 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-800 dark:text-white focus:outline-hidden"
                  />
                </div>

                {/* Tag creator setup */}
                <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-150 dark:border-slate-850">
                  <label className="text-[10px] text-slate-400 block font-bold uppercase">Inserir Tags Personalizadas:</label>
                  <div className="flex flex-wrap gap-1 mb-2">
                    {newProjectTags.map(t => (
                      <span key={t} className="px-2 py-0.5 rounded text-[10px] bg-purple-600/20 text-purple-400 font-bold flex items-center gap-1">
                        #{t} <button type="button" onClick={() => removeTagFromNewProject(t)} className="text-slate-400 hover:text-rose-450 text-[10px]">×</button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Ex: ecommerce"
                      value={newTagInput}
                      onChange={(e) => setNewTagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addTagToNewProject();
                        }
                      }}
                      className="bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 rounded-lg px-2 text-xs text-slate-800 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={addTagToNewProject}
                      className="px-3 py-1 bg-slate-200 dark:bg-slate-800 rounded-lg text-xs font-semibold text-slate-700 dark:text-white"
                    >
                      Inserir Tag
                    </button>
                  </div>
                </div>

                {/* CTAs */}
                <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setIsCreatingProject(false)}
                    className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-white rounded-xl text-xs font-bold"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold"
                  >
                    ✓ Criar Projeto Ativo
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
