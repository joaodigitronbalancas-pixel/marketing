import React, { useState, useEffect } from "react";
import { 
  Users, 
  ShieldAlert, 
  UserPlus, 
  Trash2, 
  Edit, 
  Check, 
  Lock, 
  Activity,
  UserCheck,
  Search,
  Key,
  ShieldAlert as ShieldIcon
} from "lucide-react";
import { UserDB, UserRole, SecurityLog } from "../types";

interface UsersModuleProps {
  currentUser: any;
  onUpdateUser: () => void;
}

export default function UsersModule({ currentUser, onUpdateUser }: UsersModuleProps) {
  const [users, setUsers] = useState<UserDB[]>([]);
  const [logs, setLogs] = useState<SecurityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<"list" | "logs">("list");

  // Edit / Create States
  const [isEditing, setIsEditing] = useState(false);
  const [editingUser, setEditingUser] = useState<Partial<UserDB> | null>(null);
  
  // New User Template
  const baseNewUser: Partial<UserDB> = {
    username: "",
    name: "",
    role: "Marketing",
    avatarUrl: "",
    email: "",
    active: true,
    permissions: {
      dashboard: true,
      users: false,
      projects: true,
      campaigns: true,
      editorVideo: false,
      editorImagem: true,
      editorAudio: false,
      chatInterno: true,
      chatIA: true,
      diretoria: false,
      relatorios: true,
      financeiro: false,
      seguranca: false,
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchLogs();
  }, []);

  const fetchUsers = async () => {
    try {
      const resp = await fetch("/api/users");
      const data = await resp.json();
      setUsers(data);
    } catch (e) {
      console.error("Erro ao obter usuários", e);
    } finally {
      setLoading(false);
    }
  };

  const fetchLogs = async () => {
    try {
      const resp = await fetch("/api/logs");
      const data = await resp.json();
      setLogs(data);
    } catch (e) {
      console.error("Erro ao obter logs de segurança", e);
    }
  };

  const handleRoleChangeTemplate = (role: UserRole) => {
    // Fill standard permissions based on user's role choice
    const perms = {
      dashboard: true,
      users: role === "Super Admin" || role === "Diretoria",
      projects: true,
      campaigns: role !== "Financeiro" && role !== "Editor",
      editorVideo: role === "Super Admin" || role === "Editor" || role === "Diretoria",
      editorImagem: role !== "Financeiro",
      editorAudio: role === "Super Admin" || role === "Editor" || role === "Diretoria",
      chatInterno: true,
      chatIA: true,
      diretoria: role === "Super Admin" || role === "Diretoria",
      relatorios: role !== "Editor",
      financeiro: role === "Super Admin" || role === "Financeiro" || role === "Diretoria",
      seguranca: role === "Super Admin",
    };

    setEditingUser(prev => ({
      ...prev,
      role,
      permissions: perms,
      // Default placeholder avatar based on role choice
      avatarUrl: prev?.avatarUrl || (role === "Super Admin" || role === "Diretoria"
        ? "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150"
        : "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150")
    }));
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser?.username || !editingUser?.name || !editingUser?.email) {
      alert("Por favor preencha todos os campos obrigatórios.");
      return;
    }

    try {
      const url = editingUser.id ? `/api/users/${editingUser.id}` : "/api/users";
      const method = editingUser.id ? "PUT" : "POST";
      
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingUser)
      });
      
      if (response.ok) {
        setIsEditing(false);
        setEditingUser(null);
        fetchUsers();
        fetchLogs();
        onUpdateUser();
      } else {
        const errorData = await response.json();
        alert(errorData.message || "Erro para salvar usuário.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (id === "adminsuper") {
      alert("ERRO DE SEGURANÇA CRÍTICO: Usuário MASTER SUPER ADMIN possui proteções invioláveis de núcleo e nunca pode ser eliminado!");
      return;
    }

    if (confirm("Você tem certeza de que deseja eliminar este usuário do sistema SaaS?")) {
      try {
        const response = await fetch(`/api/users/${id}`, { method: "DELETE" });
        if (response.ok) {
          fetchUsers();
          fetchLogs();
          onUpdateUser();
        } else {
          const err = await response.json();
          alert(err.message || "Não foi possível remover o usuário.");
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  const startEdit = (user: UserDB) => {
    setEditingUser(user);
    setIsEditing(true);
  };

  const startCreate = () => {
    setEditingUser({ ...baseNewUser });
    setIsEditing(true);
  };

  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const isMasterUser = currentUser?.id === "adminsuper";

  return (
    <div className="space-y-6" id="users-module">
      {/* Tab Navigation & Status */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex gap-2 p-1 bg-slate-150 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
          <button
            onClick={() => setActiveTab("list")}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
              activeTab === "list" 
                ? "bg-purple-600 text-white shadow-xs" 
                : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            <Users className="h-4 w-4 inline mr-1.5" /> Colaboradores
          </button>
          <button
            onClick={() => setActiveTab("logs")}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
              activeTab === "logs" 
                ? "bg-purple-600 text-white shadow-xs" 
                : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            <Activity className="h-4 w-4 inline mr-1.5" /> Auditoria Geral
          </button>
        </div>

        {activeTab === "list" && !isEditing && (
          <button
            onClick={startCreate}
            className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs flex items-center gap-1.5 self-stretch sm:self-auto justify-center shadow-lg shadow-purple-600/20 transition-all"
          >
            <UserPlus className="h-4 w-4" /> Cadastrar Colaborador
          </button>
        )}
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-500">Buscando base de usuários...</div>
      ) : activeTab === "list" ? (
        isEditing && editingUser ? (
          /* Create / Edit Form UI */
          <div className="bg-white/50 dark:bg-slate-900/60 backdrop-blur-lg rounded-2xl border border-purple-500/10 p-6 shadow-xs max-w-4xl mx-auto">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <UserCheck className="h-5 w-5 text-purple-400" />
              {editingUser.id ? `Editar Dados: ${editingUser.name}` : "Cadastrar Novo Colaborador"}
            </h3>

            <form onSubmit={handleSaveUser} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-450 mb-1.5">Usuário (Username)</label>
                  <input 
                    type="text" 
                    required
                    disabled={editingUser.id === "adminsuper"}
                    value={editingUser.username || ""}
                    onChange={(e) => setEditingUser(prev => ({ ...prev, username: e.target.value }))}
                    placeholder="Ex: diegolima"
                    className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-white disabled:opacity-50"
                  />
                  {editingUser.id === "adminsuper" && (
                    <span className="text-[10px] text-pink-400 font-mono mt-1 block">Proteção de Nome de Usuário Master Ativa</span>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-450 mb-1.5">Nome Completo</label>
                  <input 
                    type="text" 
                    required
                    value={editingUser.name || ""}
                    onChange={(e) => setEditingUser(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Ex: Diego de Souza Lima"
                    className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-450 mb-1.5">E-mail Corporativo</label>
                  <input 
                    type="email" 
                    required
                    value={editingUser.email || ""}
                    onChange={(e) => setEditingUser(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="Ex: diego@growthhq.com"
                    className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-450 mb-1.5">Cargo Comercial</label>
                  <select
                    disabled={editingUser.id === "adminsuper"}
                    value={editingUser.role || "Marketing"}
                    onChange={(e) => handleRoleChangeTemplate(e.target.value as UserRole)}
                    className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-white"
                  >
                    <option value="Super Admin">Super Admin</option>
                    <option value="Diretoria">Diretoria</option>
                    <option value="Gerente">Gerente</option>
                    <option value="Editor">Editor</option>
                    <option value="Marketing">Marketing / Tráfego</option>
                    <option value="Financeiro">Financeiro</option>
                    <option value="Cliente">Cliente Externo</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-450 mb-1.5">URL do Avatar (Foto de Perfil)</label>
                  <input 
                    type="text" 
                    value={editingUser.avatarUrl || ""}
                    onChange={(e) => setEditingUser(prev => ({ ...prev, avatarUrl: e.target.value }))}
                    placeholder="https://exemplo.com/foto.jpg"
                    className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-white"
                  />
                </div>
              </div>

              {/* Advanced Permission Panel */}
              <div className="border-t border-slate-250 dark:border-slate-800 pt-5">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Check className="h-4 w-4 text-purple-400" />
                    Permissões de Módulo Personalizadas {editingUser.id === "adminsuper" && "(Inalteráveis)"}
                  </h4>
                  <span className="text-[10px] bg-purple-500/10 text-purple-400 font-mono px-2 py-0.5 rounded">
                    Perfil Auto-Configurado
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 bg-slate-100/40 dark:bg-slate-950/40 p-4 rounded-xl">
                  {editingUser.permissions && Object.keys(editingUser.permissions).map((moduleKey) => {
                    const typedKey = moduleKey as keyof UserDB["permissions"];
                    const isAllowed = editingUser.permissions?.[typedKey];
                    return (
                      <label 
                        key={moduleKey} 
                        className={`flex items-center gap-2 p-2.5 rounded-lg border text-xs font-semibold cursor-pointer select-none transition-all ${
                          isAllowed 
                            ? "bg-purple-500/15 border-purple-500/30 text-purple-400" 
                            : "bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500"
                        }`}
                      >
                        <input
                          type="checkbox"
                          disabled={editingUser.id === "adminsuper"}
                          checked={!!isAllowed}
                          onChange={(e) => {
                            if (editingUser.id === "adminsuper") return;
                            setEditingUser(prev => ({
                              ...prev,
                              permissions: {
                                ...prev.permissions!,
                                [typedKey]: e.target.checked
                              }
                            }));
                          }}
                          className="rounded text-purple-600 focus:ring-purple-500 h-3.5 w-3.5"
                        />
                        <span className="capitalize">{moduleKey.replace(/([A-Z])/g, ' $1')}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-250 dark:border-slate-800 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setEditingUser(null);
                  }}
                  className="px-4 py-2 border border-slate-250 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-350 rounded-xl text-xs font-bold transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-semibold transition-all shadow-md shadow-purple-650/10"
                >
                  Salvar Alterações
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* Users List UI */
          <div className="space-y-4">
            <div className="flex bg-white/50 dark:bg-slate-900/60 p-4 rounded-xl border border-slate-200 dark:border-purple-500/10 backdrop-blur-md">
              <div className="relative flex-1 max-w-md">
                <Search className="h-4 w-4 text-slate-500 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Pesquise por nome, e-mail, cargo..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl py-1.5 pl-9 pr-4 text-xs text-slate-800 dark:text-white placeholder:text-slate-500 focus:outline-hidden"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredUsers.map((user) => {
                const isItemMaster = user.id === "adminsuper";
                return (
                  <div 
                    key={user.id} 
                    className="bg-white/50 dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-purple-500/10 p-5 relative flex flex-col justify-between shadow-xs transition-all hover:border-purple-500/30"
                  >
                    {isItemMaster && (
                      <span className="absolute top-4 right-4 bg-purple-500/20 text-purple-400 text-[9px] font-black tracking-widest uppercase px-2 py-0.5 rounded-full border border-purple-500/30 flex items-center gap-1 animate-pulse">
                        <Lock className="h-2.5 w-2.5" /> Master Protect
                      </span>
                    )}

                    <div className="flex gap-3">
                      <img 
                        src={user.avatarUrl} 
                        alt={user.name} 
                        className="w-12 h-12 rounded-xl object-cover ring-2 ring-purple-500/20"
                      />
                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-slate-800 dark:text-white truncate">{user.name}</h4>
                        <p className="text-[11px] text-slate-400 font-mono mt-0.5">@{user.username}</p>
                        <p className="text-[10px] text-purple-400 font-bold mt-1.5 bg-purple-500/15 px-2 py-0.5 rounded-full w-fit">
                          {user.role}
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-slate-100 dark:border-slate-850 my-4 pt-3 space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <p className="truncate"><strong>E-mail:</strong> {user.email}</p>
                      <p className="flex items-center gap-1">
                        <strong>Acesso do Módulo:</strong> 
                        <span className="text-[11px] font-bold text-emerald-400 font-mono">
                          {Object.values(user.permissions).filter(Boolean).length} / {Object.keys(user.permissions).length} ativados
                        </span>
                      </p>
                    </div>

                    <div className="flex gap-2 justify-end border-t border-slate-100 dark:border-slate-855 pt-3">
                      <button
                        onClick={() => startEdit(user)}
                        className="p-1 px-2.5 rounded-lg border border-slate-250 dark:border-slate-800 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-105 dark:hover:bg-slate-800 transition-all flex items-center gap-1"
                        id={`edit-btn-${user.username}`}
                      >
                        <Edit className="h-3 w-3" /> Configurar
                      </button>
                      <button
                        onClick={() => handleDeleteUser(user.id)}
                        disabled={isItemMaster}
                        className={`p-1 px-2.5 rounded-lg text-[11px] font-semibold transition-all flex items-center gap-1 ${
                          isItemMaster 
                            ? "bg-slate-200 dark:bg-slate-800/40 text-slate-400 cursor-not-allowed opacity-30" 
                            : "border border-red-500/20 text-red-400 hover:bg-red-500/10"
                        }`}
                        id={`delete-btn-${user.username}`}
                      >
                        <Trash2 className="h-3 w-3" /> Remover
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )
      ) : (
        /* Auditoria logs UI */
        <div className="bg-white/50 dark:bg-slate-900/60 border border-slate-200 dark:border-purple-500/10 p-5 rounded-2xl backdrop-blur-md">
          <div className="flex justify-between items-center border-b border-slate-150 dark:border-slate-800 pb-3 mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                <ShieldIcon className="h-4.5 w-4.5 text-pink-400" />
                Registros de Auditoria & Firewall SaaS (Últimos Eventos)
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Auditoria de segurança em tempo real das atividades comerciais.
              </p>
            </div>
            <button
              onClick={fetchLogs}
              className="text-xs text-purple-400 hover:text-purple-300"
            >
              Forçar Recarga ⟳
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-150 dark:border-slate-800 text-slate-500 font-semibold bg-slate-100/50 dark:bg-slate-950/40">
                  <th className="p-3">Data e Hora</th>
                  <th className="p-3">Username</th>
                  <th className="p-3">Cargo</th>
                  <th className="p-3">Ação Efetuada</th>
                  <th className="p-3">Endereço IP</th>
                  <th className="p-3 text-right">Escala</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150 dark:divide-slate-800/50">
                {logs.map((log) => {
                  const badgeColor = 
                    log.status === "danger" ? "bg-red-500/15 text-red-400 border border-red-500/20" :
                    log.status === "warning" ? "bg-amber-500/15 text-amber-400 border border-amber-500/20" :
                    "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20";
                  
                  return (
                    <tr key={log.id} className="hover:bg-slate-100/20 dark:hover:bg-slate-800/10">
                      <td className="p-3 font-mono text-slate-400">
                        {new Date(log.timestamp).toLocaleString("pt-BR")}
                      </td>
                      <td className="p-3 font-bold text-slate-750 dark:text-slate-200">
                        @{log.username}
                      </td>
                      <td className="p-3 text-slate-500">
                        {log.role}
                      </td>
                      <td className="p-3 text-slate-700 dark:text-slate-300 font-semibold">
                        {log.event}
                      </td>
                      <td className="p-3 font-mono text-slate-400">
                        {log.ip}
                      </td>
                      <td className="p-3 text-right">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase font-mono ${badgeColor}`}>
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
