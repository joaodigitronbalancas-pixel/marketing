/**
 * TSX types for Digital Marketing Hub SaaS platform
 */

export type UserRole =
  | "Super Admin"
  | "Diretoria"
  | "Gerente"
  | "Editor"
  | "Marketing"
  | "Financeiro"
  | "Cliente";

export interface LoggedUser {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  avatarUrl?: string;
  email: string;
  active: boolean;
  twoFactorEnabled?: boolean;
}

export interface UserDB {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  avatarUrl: string;
  email: string;
  active: boolean;
  permissions: {
    dashboard: boolean;
    users: boolean;
    projects: boolean;
    campaigns: boolean;
    editorVideo: boolean;
    editorImagem: boolean;
    editorAudio: boolean;
    chatInterno: boolean;
    chatIA: boolean;
    diretoria: boolean;
    relatorios: boolean;
    financeiro: boolean;
    seguranca: boolean;
  };
}

export interface ProjectTask {
  id: string;
  title: string;
  description: string;
  status: "todo" | "doing" | "review" | "done";
  assignedTo: string; // User ID
  dueDate: string;
  priority: "low" | "medium" | "high";
  attachments: { name: string; size: string; url: string }[];
}

export interface Project {
  id: string;
  name: string;
  description: string;
  client: string;
  tasks: ProjectTask[];
  teamMembers: string[]; // User IDs
  createdAt: string;
}

export interface Campaign {
  id: string;
  name: string;
  platform: "Meta Ads" | "Google Ads" | "TikTok Ads" | "Instagram" | "YouTube";
  status: "active" | "paused" | "completed" | "draft";
  budget: number;
  spent: number;
  roi: number;
  leads: number;
  clicks: number;
  impressions: number;
  conversions: number;
  startDate: string;
  endDate: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  senderAvatar: string;
  roomId: string;
  text: string;
  timestamp: string;
  attachment?: {
    name: string;
    type: string;
    size: string;
  };
}

export interface ChatRoom {
  id: string;
  name: string;
  description: string;
  type: "team" | "direct" | "project";
}

export interface FinancialTransaction {
  id: string;
  type: "receivable" | "payable";
  description: string;
  category: string;
  value: number;
  status: "pending" | "paid" | "overdue";
  dueDate: string;
  paymentMethod?: string;
}

export interface SecurityLog {
  id: string;
  timestamp: string;
  username: string;
  role: UserRole;
  event: string;
  ip: string;
  status: "success" | "warning" | "danger";
}
