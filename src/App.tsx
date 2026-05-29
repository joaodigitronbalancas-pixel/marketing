import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  Home, 
  Users, 
  FolderKanban, 
  Megaphone, 
  Video, 
  MessageSquare, 
  Sparkles, 
  ShieldAlert, 
  FileText, 
  DollarSign, 
  Settings, 
  LogOut, 
  Bell, 
  Lock, 
  Menu, 
  X, 
  Sun, 
  Moon, 
  Tv, 
  HelpCircle,
  Search,
  Activity,
  UserCheck,
  Award,
  Folder,
  Radio
} from "lucide-react";

import { LoggedUser, UserDB, Project, Campaign, FinancialTransaction } from "./types";
import Dashboard from "./components/Dashboard";
import UsersModule from "./components/UsersModule";
import ProjectsModule from "./components/ProjectsModule";
import CampaignsModule from "./components/CampaignsModule";
import MultimediaModule from "./components/MultimediaModule";
import ChatInternoModule from "./components/ChatInternoModule";
import ChatIAModule from "./components/ChatIAModule";
import DiretoriaModule from "./components/DiretoriaModule";
import RelatoriosModule from "./components/RelatoriosModule";
import FinanceiroModule from "./components/FinanceiroModule";
import ConfiguracoesModule from "./components/ConfiguracoesModule";
import CentralProjetosModule from "./components/CentralProjetosModule";
import ReuniaoOnlineModule from "./components/ReuniaoOnlineModule";

export default function App() {
  const [appName, setAppName] = useState("Growth SaaS HQ");
  const [darkMode, setDarkMode] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  
  // Login States
  const [usernameInput, setUsernameInput] = useState("adminsuper");
  const [passwordInput, setPasswordInput] = useState("admin123");
  const [loginError, setLoginError] = useState("");
  
  // App state sync'd with our express micro-database
  const [currentUser, setCurrentUser] = useState<LoggedUser | null>(null);
  const [users, setUsers] = useState<UserDB[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [financials, setFinancials] = useState<FinancialTransaction[]>([]);
  
  // Navigation
  const [activeModule, setActiveModule] = useState("dashboard");

  // Global search & Notification overlays states
  const [searchTerm, setSearchTerm] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 1, text: "Nova campanha criada no Google Ads!", read: false },
    { id: 2, text: "Diego adicionou Estudo de Cores no Kanban", read: false },
    { id: 3, text: "Receita de R$ 4.500 liquidada via Pix", read: true }
  ]);

  // Real-time Clock overlay (matches local UTC time dynamically)
  const [clockTime, setClockTime] = useState("");

  useEffect(() => {
    // Clock updates
    const timer = setInterval(() => {
      const now = new Date();
      setClockTime(now.toISOString().replace("T", " ").substring(0, 19) + " UTC");
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    // Add/remove dark mode class to html document for styling
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  useEffect(() => {
    if (loggedIn) {
      syncDatabase();
    }
  }, [loggedIn]);

  const syncDatabase = async () => {
    try {
      const [uResp, pResp, cResp, fResp] = await Promise.all([
        fetch("/api/users"),
        fetch("/api/projects"),
        fetch("/api/campaigns"),
        fetch("/api/financial")
      ]);

      if (uResp.ok) setUsers(await uResp.json());
      if (pResp.ok) setProjects(await pResp.json());
      if (cResp.ok) setCampaigns(await cResp.json());
      if (fResp.ok) setFinancials(await fResp.json());
    } catch (e) {
      console.error("Erro ao sincronizar dados em tempo real", e);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: usernameInput, password: passwordInput })
      });

      if (response.ok) {
        const bodyObj = await response.json();
        setCurrentUser(bodyObj.user);
        setLoggedIn(true);
      } else {
        const errObj = await response.json();
        setLoginError(errObj.message || "Credenciais inválidas de acesso.");
      }
    } catch (e) {
      setLoginError("Erro ao conectar no servidor tático.");
    }
  };

  const handleLogout = () => {
    setLoggedIn(false);
    setCurrentUser(null);
    setActiveModule("dashboard");
  };

  // Safe handler to modify properties in our state & backend database
  const handleUpdateProject = async (projId: string, updatedProj: Project) => {
    try {
      const resp = await fetch(`/api/projects/${projId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedProj)
      });
      if (resp.ok) {
        syncDatabase();
      }
    } catch(e) {
      console.error(e);
    }
  };

  const handleAddProject = async (newProj: Project) => {
    try {
      const resp = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newProj)
      });
      if (resp.ok) {
        syncDatabase();
      }
    } catch(e) {
      console.error(e);
    }
  };

  const handleAddCampaign = async (newCamp: Campaign) => {
    try {
      const resp = await fetch("/api/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newCamp)
      });
      if (resp.ok) {
        syncDatabase();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateCampaign = async (id: string, updatedCamp: Campaign) => {
    try {
      const resp = await fetch(`/api/campaigns/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedCamp)
      });
      if (resp.ok) {
        syncDatabase();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddTransaction = async (newTx: FinancialTransaction) => {
    try {
      const resp = await fetch("/api/financial", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newTx)
      });
      if (resp.ok) {
        syncDatabase();
      }
    } catch(e) {
      console.error(e);
    }
  };

  const handleUpdateTransaction = async (id: string, updatedTx: FinancialTransaction) => {
    try {
      const resp = await fetch(`/api/financial/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedTx)
      });
      if (resp.ok) {
        syncDatabase();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Quick helper to simulate a backend login without credentials
  const bypassAsRole = async (username: string) => {
    setUsernameInput(username);
    setPasswordInput("admin123");
    // Trigger login
    setTimeout(() => {
      const btn = document.getElementById("btn-login-submit");
      if (btn) btn.click();
    }, 100);
  };

  // Sidebar navigation options with roles checking
  const navigationItems = [
    { id: "dashboard", label: "Painel Geral", icon: <Home className="h-4.5 w-4.5" />, perm: true },
    { id: "users", label: "Colaboradores (HR)", icon: <Users className="h-4.5 w-4.5" />, perm: currentUser?.id === "adminsuper" || currentUser?.role === "Diretoria" || currentUser?.role === "Gerente" },
    { id: "projects", label: "Projetos (Kanban)", icon: <FolderKanban className="h-4.5 w-4.5" />, perm: true },
    { id: "centralProjetos", label: "Central de Projetos", icon: <Folder className="h-4.5 w-4.5 text-blue-500" />, perm: true },
    { id: "reuniaoOnline", label: "Reunião Online", icon: <Radio className="h-4.5 w-4.5 text-cyan-500" />, perm: true },
    { id: "campaigns", label: "Campanhas Ads", icon: <Megaphone className="h-4.5 w-4.5" />, perm: currentUser?.role !== "Financeiro" && currentUser?.role !== "Editor" },
    { id: "multimedia", label: "Editores Multimídia", icon: <Video className="h-4.5 w-4.5" />, perm: currentUser?.role !== "Financeiro" && currentUser?.role !== "Cliente" },
    { id: "chatInterno", label: "Chat Equipe", icon: <MessageSquare className="h-4.5 w-4.5" />, perm: true },
    { id: "chatIA", label: "Assistente IA", icon: <Sparkles className="h-4.5 w-4.5 text-cyan-400" />, perm: true },
    { id: "diretoria", label: "🔒 Diretoria", icon: <ShieldAlert className="h-4.5 w-4.5" />, perm: currentUser?.role === "Super Admin" || currentUser?.role === "Diretoria" },
    { id: "relatorios", label: "Relatórios & IA", icon: <FileText className="h-4.5 w-4.5" />, perm: currentUser?.role !== "Editor" },
    { id: "financeiro", label: "Financeiro & PIX", icon: <DollarSign className="h-4.5 w-4.5" />, perm: currentUser?.role === "Super Admin" || currentUser?.role === "Financeiro" || currentUser?.role === "Diretoria" || currentUser?.role === "Gerente" },
    { id: "configuracoes", label: "Configurações", icon: <Settings className="h-4.5 w-4.5" />, perm: true }
  ];

  const allowedNavs = navigationItems.filter(item => item.perm);

  // Authenticator Screen Render
  if (!loggedIn) {
    return (
      <div className={`min-h-screen flex flex-col justify-center items-center p-4 transition-all duration-300 font-sans ${
        darkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"
      }`}>
        
        {/* UTC Clock top layout */}
        <div className="absolute top-4 right-4 text-[11px] font-mono opacity-65 flex items-center gap-1.5 border border-slate-705 px-3 py-1 rounded-full">
          <span>{clockTime || "2026-05-29 16:00:00 UTC"}</span>
        </div>

        {/* Corporate Header logo inside portal */}
        <div className="text-center mb-8 max-w-sm space-y-2">
          <div className="w-14 h-14 bg-linear-to-tr from-blue-600 to-cyan-400 rounded-2xl flex items-center justify-center mx-auto shadow-xl shadow-blue-500/20 glow-blue">
            <Sparkles className="h-7 w-7 text-white" />
          </div>
          <h2 className="text-2xl font-black tracking-tight">{appName}</h2>
          <p className="text-xs text-slate-400 dark:text-slate-350">Plataforma Web & Mobile tudo-em-um de Marketing Digital.</p>
        </div>

        {/* Auth card container */}
        <div className="w-full max-w-md bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl border border-slate-200 dark:border-blue-500/15 p-8 rounded-3xl shadow-xl space-y-6">
          <div className="text-center">
            <h3 className="text-lg font-bold">Portal de Acesso Seguro</h3>
            <p className="text-xs text-slate-400 mt-1">Insira suas credenciais corporativas salvas.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {loginError && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-xs text-center font-bold">
                ⚠️ {loginError}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">Usuário / ID</label>
              <input
                type="text"
                required
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                placeholder="Ex: adminsuper"
                className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-800 dark:text-white placeholder:text-slate-500 focus:outline-hidden focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">Senha Corporativa</label>
              <input
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Insira senha"
                className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-800 dark:text-white placeholder:text-slate-500 focus:outline-hidden focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <button
              id="btn-login-submit"
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white rounded-xl text-xs font-black tracking-wider transition-all shadow-lg shadow-blue-600/20 pointer-events-auto cursor-pointer"
            >
              Autenticar Credencial
            </button>
          </form>

          {/* Quick simulator bypass buttons for audit evaluation ease */}
          <div className="border-t border-slate-200 dark:border-slate-800/80 pt-5 text-center space-y-3">
            <p className="text-[10px] text-slate-400 font-bold">🧪 AMBIENTE DE DEMONSTRAÇÃO - ATALHOS DE CARGO:</p>
            <div className="flex flex-wrap gap-1.5 justify-center">
              <button 
                onClick={() => bypassAsRole("adminsuper")}
                className="px-2.5 py-1 text-[9px] bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-md font-bold hover:bg-blue-500/20 transition-all cursor-pointer"
              >
                Super Admin Master
              </button>
              <button 
                onClick={() => bypassAsRole("beatriz")}
                className="px-2.5 py-1 text-[9px] bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 rounded-md font-bold hover:bg-cyan-500/20 transition-all cursor-pointer"
              >
                Beatriz (Diretora)
              </button>
              <button 
                onClick={() => bypassAsRole("diego")}
                className="px-2.5 py-1 text-[9px] bg-pink-500/10 border border-pink-500/20 text-pink-400 rounded-md font-bold hover:bg-pink-500/20 transition-all cursor-pointer"
              >
                Diego (Editor Mídias)
              </button>
              <button 
                onClick={() => bypassAsRole("fernanda")}
                className="px-2.5 py-1 text-[9px] bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-md font-bold hover:bg-amber-500/20 transition-all cursor-pointer"
              >
                Fernanda (Marketing)
              </button>
            </div>
            <p className="text-[9px] text-slate-500">Qualquer atalho simula a senha corporativa correspondente vinculada.</p>
          </div>
        </div>

        {/* Theme toggler at login bottom */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="mt-6 p-2 rounded-full border border-slate-750 hover:bg-slate-700/10 text-slate-500 cursor-pointer"
          id="btn-toggle-theme-login"
        >
          {darkMode ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5 text-blue-500" />}
        </button>
      </div>
    );
  }

  // Active Screen Layout
  return (
    <div className={`min-h-screen flex font-sans transition-all duration-300 ${
      darkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-800"
    }`}>
      
      {/* 1. Sidebar desktop navigation Panel */}
      <aside className={`hidden lg:flex flex-col justify-between w-64 border-r shrink-0 ${
        darkMode ? "bg-slate-900/60 border-slate-800/80" : "bg-white border-slate-200"
      }`}>
        <div className="p-5 space-y-6">
          {/* Logo brand */}
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-linear-to-tr from-blue-600 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-600/10 glow-blue">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="text-sm font-black tracking-tight">{appName}</h2>
              <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider">SaaS Premium</span>
            </div>
          </div>

          {/* Navigation link items */}
          <nav className="space-y-1">
            {allowedNavs.map((item) => {
              const isSelected = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveModule(item.id)}
                  className={`relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors border ${
                    isSelected 
                      ? "text-white border-blue-500/10" 
                      : darkMode 
                        ? "border-transparent text-slate-400 hover:text-white hover:bg-slate-850/40" 
                        : "border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100/40"
                  }`}
                  id={`nav-btn-${item.id}`}
                >
                  {isSelected && (
                    <motion.div
                      layoutId="active-nav-bg"
                      className="absolute inset-0 bg-blue-650 rounded-xl shadow-md border border-blue-500 glow-blue animate-pulse"
                      style={{ zIndex: 0 }}
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-3 w-full">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Logout bottom trigger */}
        <div className="p-5 border-t border-slate-805/40 space-y-4">
          <div className="flex items-center gap-3">
            <img 
              src={currentUser?.avatarUrl} 
              alt={currentUser?.name} 
              className="w-10 h-10 rounded-full object-cover ring-2 ring-blue-600/20"
            />
            <div className="min-w-0">
              <h5 className="text-xs font-bold text-slate-800 dark:text-white truncate">{currentUser?.name}</h5>
              <span className="text-[10px] text-slate-400 font-mono truncate block">@{currentUser?.username}</span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full py-2.5 border border-red-500/25 hover:bg-red-500/10 text-red-400 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
            id="btn-logout"
          >
            <LogOut className="h-4 w-4" /> Finalizar Sessão
          </button>
        </div>
      </aside>

      {/* 2. Responsive Mobile Drawer Side panel */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-45 lg:hidden" onClick={() => setMobileMenuOpen(false)}>
          <aside 
            className={`w-64 h-full p-5 flex flex-col justify-between transition-transform duration-300 ${
              darkMode ? "bg-slate-900 text-slate-100" : "bg-white text-slate-850"
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">G</div>
                  <h4 className="text-xs font-bold">{appName}</h4>
                </div>
                <button onClick={() => setMobileMenuOpen(false)} className="p-1 rounded-md text-slate-500 cursor-pointer">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="space-y-1">
                {allowedNavs.map((item) => {
                  const isSelected = activeModule === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveModule(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                        isSelected ? "text-white" : "text-slate-400 hover:bg-slate-800/40"
                      }`}
                      id={`mobile-nav-btn-${item.id}`}
                    >
                      {isSelected && (
                        <motion.div
                          layoutId="active-mobile-nav-bg"
                          className="absolute inset-0 bg-blue-600 rounded-xl"
                          style={{ zIndex: 0 }}
                          transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        />
                      )}
                      <span className="relative z-10 flex items-center gap-3 w-full">
                        {item.icon}
                        <span>{item.label}</span>
                      </span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <button
              onClick={handleLogout}
              className="w-full py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <LogOut className="h-4.5 w-4.5" /> Logout
            </button>
          </aside>
        </div>
      )}

      {/* 3. Main Workspace Area */}
      <main className="flex-1 flex flex-col min-w-0 relative">
        
        {/* Main top header bar with search/notifications */}
        <header className={`h-16 px-6 border-b flex items-center justify-between z-10 shrink-0 ${
          darkMode ? "bg-slate-905/80 border-slate-800/60" : "bg-white/80 border-slate-200"
        } backdrop-blur-md`}>
          
          <div className="flex items-center gap-4">
            {/* Burger mobile menu action */}
            <button 
              onClick={() => setMobileMenuOpen(true)}
              className="p-1.5 rounded-lg border border-slate-700/25 hover:bg-slate-700/10 text-slate-500 lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Micro branding header path */}
            <span className="text-xs font-bold text-slate-400 hidden sm:inline-block">
              SaaS Pro <span className="font-mono text-cyan-400 font-bold ml-1.5">/ {activeModule.toUpperCase()}</span>
            </span>
          </div>

          <div className="flex items-center gap-4">
            {/* Accurate UTC time schedule ticker */}
            <span className="text-[11px] font-mono opacity-60 hidden md:inline-block border border-slate-705 px-3 py-1 rounded-full text-slate-350 bg-slate-900/40">
              {clockTime || "2026-05-29 16:40:11 UTC"}
            </span>

            {/* Notification drop-down icon */}
            <div className="relative">
              <button 
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="p-1.5 rounded-lg border border-slate-700/25 hover:bg-slate-700/10 text-slate-500 relative cursor-pointer"
                id="btn-notifications-toggle"
              >
                <Bell className="h-4.5 w-4.5" />
                <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-cyan-400"></span>
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-blue-500/15 p-4 rounded-2xl shadow-xl z-20 space-y-2.5">
                  <h4 className="text-xs font-bold border-b border-slate-100 dark:border-slate-800 pb-2 flex justify-between">
                    <span>Notificações Recentes</span>
                    <button onClick={() => setNotifications(prev => prev.map(n => ({...n, read: true})))} className="text-[10px] text-cyan-400 font-bold cursor-pointer">Marcar lidas</button>
                  </h4>
                  <div className="space-y-1.5 max-h-48 overflow-y-auto">
                    {notifications.map(n => (
                      <div key={n.id} className="p-2 bg-slate-50 dark:bg-slate-950 rounded-lg text-[11px] leading-tight flex justify-between items-start gap-1.5 border border-slate-100 dark:border-slate-800">
                        <span className={n.read ? "text-slate-400" : "text-slate-800 dark:text-white font-bold"}>{n.text}</span>
                        {!n.read && <span className="h-1.5 w-1.5 bg-cyan-400 rounded-full shrink-0 mt-1"></span>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Theme switcher */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-1.5 rounded-lg border border-slate-705 hover:bg-slate-700/10 text-slate-500 cursor-pointer"
              id="header-theme-toggle"
            >
              {darkMode ? <Sun className="h-4.5 w-4.5 text-amber-400" /> : <Moon className="h-4.5 w-4.5 text-blue-500" />}
            </button>
          </div>
        </header>

        {/* Primary Screen Display Router */}
        <section className="flex-1 p-6 overflow-y-auto space-y-6">
          {activeModule === "dashboard" && (
            <Dashboard 
              campaigns={campaigns} 
              projects={projects} 
              financials={financials} 
              onNavigateTo={(target) => setActiveModule(target)}
            />
          )}

          {activeModule === "users" && (
            <UsersModule 
              currentUser={currentUser}
              onUpdateUser={syncDatabase}
            />
          )}

          {activeModule === "projects" && (
            <ProjectsModule 
              projects={projects} 
              users={users} 
              onUpdateProject={handleUpdateProject} 
              onAddProject={handleAddProject}
            />
          )}

          {activeModule === "centralProjetos" && (
            <CentralProjetosModule 
              projects={projects}
              users={users}
              currentUser={currentUser}
              onUpdateProject={handleUpdateProject}
              onAddProject={handleAddProject}
            />
          )}

          {activeModule === "reuniaoOnline" && (
            <ReuniaoOnlineModule 
              users={users}
              currentUser={currentUser}
            />
          )}

          {activeModule === "campaigns" && (
            <CampaignsModule 
              campaigns={campaigns}
              onAddCampaign={handleAddCampaign}
              onUpdateCampaign={handleUpdateCampaign}
            />
          )}

          {activeModule === "multimedia" && (
            <MultimediaModule />
          )}

          {activeModule === "chatInterno" && (
            <ChatInternoModule 
              currentUser={currentUser} 
              users={users}
            />
          )}

          {activeModule === "chatIA" && (
            <ChatIAModule />
          )}

          {activeModule === "diretoria" && (
            <DiretoriaModule 
              currentUserRole={currentUser?.role || "Cliente"} 
              financials={financials}
            />
          )}

          {activeModule === "relatorios" && (
            <RelatoriosModule />
          )}

          {activeModule === "financeiro" && (
            <FinanceiroModule 
              financials={financials} 
              onAddTransaction={handleAddTransaction} 
              onUpdateTransaction={handleUpdateTransaction}
            />
          )}

          {activeModule === "configuracoes" && (
            <ConfiguracoesModule 
              appName={appName} 
              onChangeAppName={setAppName} 
              darkMode={darkMode} 
              onToggleDarkMode={() => setDarkMode(!darkMode)}
            />
          )}
        </section>
      </main>
    </div>
  );
}
