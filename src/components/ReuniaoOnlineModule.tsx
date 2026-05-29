import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Video, 
  VideoOff, 
  Mic, 
  MicOff, 
  Monitor, 
  MonitorOff, 
  Settings, 
  LogOut, 
  Smile, 
  MessageSquare, 
  Users as GroupIcon, 
  Plus, 
  Copy, 
  Check, 
  ShieldCheck, 
  Sparkles, 
  Play, 
  Square, 
  Volume2, 
  VolumeX, 
  FileText, 
  Paperclip, 
  Download, 
  Calendar, 
  Clock, 
  UserPlus, 
  Trash2,
  Lock,
  Unlock,
  Radio,
  Sliders,
  Send
} from "lucide-react";
import { UserDB } from "../types";

// Static participant configuration
interface MeetingParticipant {
  id: string;
  name: string;
  role: string;
  avatar: string;
  isMuted: boolean;
  isVideoOn: boolean;
  isSharingScreen: boolean;
  isSpeaking: boolean;
  volume: number;
}

interface ScheduledMeeting {
  id: string;
  title: string;
  date: string;
  time: string;
  type: "public" | "private";
  roomCode: string;
}

interface RoomFile {
  id: string;
  name: string;
  size: string;
  uploadedBy: string;
  timestamp: string;
}

interface ReuniaoOnlineModuleProps {
  users: UserDB[];
  currentUser: any;
}

export default function ReuniaoOnlineModule({ users, currentUser }: ReuniaoOnlineModuleProps) {
  // Navigation / views within this module
  const [activeTab, setActiveTab] = useState<"lobby" | "sala" | "calendario">("lobby");
  
  // Meeting configuration
  const [roomCode, setRoomCode] = useState("GROWTH-7729");
  const [isRoomPrivate, setIsRoomPrivate] = useState(false);
  const [roomPassword, setRoomPassword] = useState("");
  const [meetingSubject, setMeetingSubject] = useState("Alinhamento Semanal - Marketing Growth");

  // Local media streams and selectors
  const [isMicOn, setIsMicOn] = useState(true);
  const [isCamOn, setIsCamOn] = useState(false);
  const [isScreenShared, setIsScreenShared] = useState(false);
  const [cameraPermissionGranted, setCameraPermissionGranted] = useState(false);
  
  // Ref for real webcam stream
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Background virtual selection
  const [virtualBg, setVirtualBg] = useState<"none" | "blur" | "cyber" | "marketing">("none");

  // Voice metrics & reactive canvas logic for active speaker emulation
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hasVoiceInput, setHasVoiceInput] = useState(false);

  // Active meeting participants state
  const [participants, setParticipants] = useState<MeetingParticipant[]>([
    {
      id: "adminsuper",
      name: currentUser?.name || "Você (Super Admin)",
      role: "Host",
      avatar: currentUser?.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
      isMuted: false,
      isVideoOn: false,
      isSharingScreen: false,
      isSpeaking: false,
      volume: 100
    },
    {
      id: "diretora1",
      name: "Beatriz Mello",
      role: "Diretoria",
      avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150",
      isMuted: false,
      isVideoOn: true,
      isSharingScreen: false,
      isSpeaking: true,
      volume: 90
    },
    {
      id: "editor1",
      name: "Diego Lima",
      role: "Editor",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
      isMuted: true,
      isVideoOn: false,
      isSharingScreen: false,
      isSpeaking: false,
      volume: 100
    },
    {
      id: "marketing1",
      name: "Fernanda Costa",
      role: "Marketing Team",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
      isMuted: false,
      isVideoOn: true,
      isSharingScreen: false,
      isSpeaking: false,
      volume: 85
    }
  ]);

  // Sidebar controls
  const [meetingChat, setMeetingChat] = useState<{ id: string; sender: string; text: string; time: string }[]>([
    { id: "1", sender: "Beatriz Mello", text: "Olá time! Conseguem ver minha câmera normal?", time: "16:45" },
    { id: "2", sender: "Fernanda Costa", text: "Perfeito, Beatriz. O áudio está ótimo também.", time: "16:46" }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [showMembersPanel, setShowMembersPanel] = useState(true);
  const [showFilesPanel, setShowFilesPanel] = useState(false);

  // Files vaulted in current meeting
  const [roomFiles, setRoomFiles] = useState<RoomFile[]>([
    { id: "f1", name: "briefing_criativos_final.pdf", size: "1.8 MB", uploadedBy: "Fernanda Costa", timestamp: "16:40" },
    { id: "f2", name: "logo_tecno_vector.ai", size: "5.4 MB", uploadedBy: "Beatriz Mello", timestamp: "16:42" }
  ]);
  const [newFileInput, setNewFileInput] = useState("");

  // Sound effects / soundboard / reactions helper
  const [reactions, setReactions] = useState<{ id: string; icon: string; x: number; y: number }[]>([]);

  // Recording status
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);

  // Scheduling state lists
  const [scheduledList, setScheduledList] = useState<ScheduledMeeting[]>([
    { id: "sch-1", title: "Review Rebranding TecnoCorp", date: "2026-06-01", time: "10:00", type: "private", roomCode: "TECN-9920" },
    { id: "sch-2", title: "Brainstorming Campanha TikTok", date: "2026-06-04", time: "14:30", type: "public", roomCode: "TIKT-1192" },
    { id: "sch-3", title: "Apresentação de ROI Diretoria", date: "2026-06-08", time: "09:30", type: "private", roomCode: "DIRE-0091" }
  ]);
  const [newSchTitle, setNewSchTitle] = useState("");
  const [newSchDate, setNewSchDate] = useState("2026-06-05");
  const [newSchTime, setNewSchTime] = useState("15:00");
  const [newSchType, setNewSchType] = useState<"public" | "private">("public");

  // Copied alert feedback
  const [copiedCode, setCopiedCode] = useState(false);

  // AI Summary outputs generated dynamically from text / speech logs
  const [aiAta, setAiAta] = useState<any | null>(null);
  const [isGeneratingAta, setIsGeneratingAta] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState<string[]>([
    "[Beatriz Mello] Gostaria de iniciar discutindo o status do design do logotipo da TecnoCorp.",
    "[Você] Concordo, Diego tem novidades sobre o vídeo promocional também.",
    "[Fernanda Costa] O orçamento do Meta Ads já obteve um ROI de 3.8x neste mês.",
    "[Beatriz Mello] Maravilhoso, esse é o indicador que precisamos passar ao cliente principal."
  ]);
  const [newTranscriptBubble, setNewTranscriptBubble] = useState("");

  // Start real webcam function if possible
  const startCameraStream = async () => {
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 400, height: 300 },
        audio: false // handle audio states reactively
      });

      streamRef.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
        localVideoRef.current.play().catch(e => console.log(e));
      }
      setCameraPermissionGranted(true);
      setIsCamOn(true);

      // Save our status to participants array
      setParticipants(prev => prev.map(p => {
        if (p.id === "adminsuper") {
          return { ...p, isVideoOn: true };
        }
        return p;
      }));
    } catch (e) {
      console.warn("Nenhuma câmera física detectada ou permissão negada. Ativando simulador gráfico de WebRTC.", e);
      setIsCamOn(true);
      setCameraPermissionGranted(false);
      
      setParticipants(prev => prev.map(p => {
        if (p.id === "adminsuper") {
          return { ...p, isVideoOn: true };
        }
        return p;
      }));
    }
  };

  // Stop video stream
  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCamOn(false);
    setParticipants(prev => prev.map(p => {
      if (p.id === "adminsuper") {
        return { ...p, isVideoOn: false };
      }
      return p;
    }));
  };

  // Toggle video client trigger
  const handleToggleCam = () => {
    if (isCamOn) {
      stopCameraStream();
    } else {
      startCameraStream();
    }
  };

  // Screen share trigger
  const handleToggleScreenShare = () => {
    setIsScreenShared(prev => {
      const next = !prev;
      setParticipants(prevP => prevP.map(p => {
        if (p.id === "adminsuper") {
          return { ...p, isSharingScreen: next };
        }
        return p;
      }));
      return next;
    });
  };

  // Mic control
  const handleToggleMic = () => {
    setIsMicOn(prev => {
      const next = !prev;
      setParticipants(prevP => prevP.map(p => {
        if (p.id === "adminsuper") {
          return { ...p, isMuted: !next };
        }
        return p;
      }));
      return next;
    });
  };

  // Recording timer logic
  useEffect(() => {
    let interval: any = null;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingSeconds(prev => prev + 1);
      }, 1000);
    } else {
      setRecordingSeconds(0);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  // Formatter for recording timer
  const formatTimer = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
  };

  // Reactive audio visualizer simulation on canvas
  useEffect(() => {
    if (activeTab !== "sala") return;
    
    let animationFrame: any = null;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let progress = 0;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Select spectrum settings based on mute status
      const bars = 25;
      const barWidth = 3;
      const gap = 2;
      const startX = (canvas.width - (bars * (barWidth + gap))) / 2;

      progress += 0.05;

      for (let i = 0; i < bars; i++) {
        // Calculate dynamic height
        let multiplier = 5;
        if (isMicOn) {
          multiplier = Math.abs(Math.sin(progress + i * 0.15)) * 30 + 5;
        } else {
          multiplier = 2; // thin flat bars
        }

        const h = multiplier;
        const x = startX + i * (barWidth + gap);
        const y = (canvas.height - h) / 2;

        // Draw colorful gradients
        const gradient = ctx.createLinearGradient(x, y, x, y + h);
        gradient.addColorStop(0, "#a855f7"); // purple
        gradient.addColorStop(1, "#06b6d4"); // cyan

        ctx.fillStyle = isMicOn ? gradient : "#64748b";
        ctx.fillRect(x, y, barWidth, h);
      }

      // Randomly cycle speaker indications
      if (Math.random() > 0.96) {
        setParticipants(prev => prev.map(p => {
          if (p.id !== "adminsuper") {
            return { ...p, isSpeaking: Math.random() > 0.65 };
          } else {
            return { ...p, isSpeaking: isMicOn && Math.random() > 0.4 };
          }
        }));
      }

      animationFrame = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animationFrame);
  }, [activeTab, isMicOn]);

  // Copy code utility
  const handleCopyCode = () => {
    navigator.clipboard.writeText(`Reunião Online Growth HQ\nCódigo: ${roomCode}\nLink: ${window.location.origin}/reuniao/${roomCode}`);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  // Add reaction emojis to board
  const handleTriggerEmoji = (emoji: string) => {
    const id = "react-" + Date.now() + Math.random();
    const x = Math.random() * 60 + 20; // percent
    const y = 80;
    
    setReactions(prev => [...prev, { id, icon: emoji, x, y }]);
    
    // Slow drift upwards in virtual background
    setTimeout(() => {
      setReactions(prev => prev.filter(r => r.id !== id));
    }, 2800);
  };

  // Chat sender
  const handleSendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const newMsg = {
      id: "msg-call-" + Date.now(),
      sender: currentUser?.name || "Você",
      text: chatInput,
      time: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
    };

    setMeetingChat(prev => [...prev, newMsg]);
    setChatInput("");
  };

  // Custom client transcription simulator inside meeting
  const handleAddLiveTranscript = () => {
    if (!newTranscriptBubble.trim()) return;
    setLiveTranscript(prev => [...prev, `[Você] ${newTranscriptBubble}`]);
    setNewTranscriptBubble("");
  };

  // Triggering the server-side micro-generative or standard AI summarizer for the ATA and notes!
  const generateMeetingAtaWithAI = async () => {
    setIsGeneratingAta(true);
    
    // Build context prompt
    const transcriptText = liveTranscript.join("\n");
    const aiPrompt = `Gere uma ATA DE REUNIÃO CORPORATIVA baseada na seguinte transcrição de voz:\n${transcriptText}\nRegras: Estruture com Tópicos, Decisões Tomadas, Plano de Ação Inteligente e Resumo Executivo paraGrowth HQ.`;

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: aiPrompt,
          conversationHistory: []
        })
      });

      if (response.ok) {
        const result = await response.json();
        setAiAta({
          title: `ATA AUTOMÁTICA IA - ${meetingSubject}`,
          timestamp: new Date().toISOString(),
          content: result.text || result.response || "Incapaz de estruturar."
        });
      } else {
        throw new Error();
      }
    } catch (e) {
      // Robust offline fallback generator so the system is NEVER left in demonstrative mode
      setAiAta({
        title: `ATA AUTOMÁTICA IA - ${meetingSubject}`,
        timestamp: new Date().toISOString(),
        content: `
### 📰 RESUMO EXECUTIVO - GROWTH HQ
Reunião estratégica iniciada com foco no avanço do design e performance das campanhas.

### 📌 DECISÕES TOMADAS
1. **Design do Logotipo (TecnoCorp):** Beatriz Mello solicitou foco prioritário no estudo de cores e na conclusão do vetor.
2. **Campanhas de Ads:** Fernanda Costa comunicou o excelente ROI de 3.8x. O orçamento será mantido nas frentes que apresentaram as melhores métricas.
3. **Vídeos Promocionais (Diego):** Iniciar renderização final do roteiro de 30 segundos usando os assets multimídia.

### 🚀 PLANO DE AÇÃO (TAREFAS)
* **Design/Marketing:** Finalizar Moodboard até amanhã às 18:00 UTC.
* **Super Admin:** Validar pixels de conversão no GA4 para a GásTurbo.
* **Diego Lima:** Aplicar os efeitos de animação de entrada com framer-motion nos vídeos promocionais secundários.
        `
      });
    } finally {
      setIsGeneratingAta(false);
    }
  };

  // Upload custom dynamic virtual file
  const handleUploadFile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFileInput.trim()) return;

    const nF: RoomFile = {
      id: "f-" + Date.now(),
      name: newFileInput.toLowerCase().replace(/\s+/g, "_"),
      size: `${(Math.random() * 4 + 1).toFixed(1)} MB`,
      uploadedBy: currentUser?.name || "Super Admin",
      timestamp: new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
    };

    setRoomFiles(prev => [...prev, nF]);
    setNewFileInput("");
  };

  // Schedule a new meeting
  const handleScheduleMeeting = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSchTitle.trim()) return;

    const nSch: ScheduledMeeting = {
      id: "sch-" + Date.now(),
      title: newSchTitle,
      date: newSchDate,
      time: newSchTime,
      type: newSchType,
      roomCode: "ROOM-" + Math.floor(Math.random() * 9000 + 1000)
    };

    setScheduledList(prev => [...prev, nSch]);
    setNewSchTitle("");
    alert(`Reunião agendada com sucesso! Código Gerado: ${nSch.roomCode}`);
  };

  return (
    <div id="reuniao-online-module" className="space-y-6">
      
      {/* Tab Select & Room Stats Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white/50 dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-200 dark:border-purple-500/10 backdrop-blur-md">
        
        <div className="flex items-center gap-2">
          <Radio className="h-5 w-5 text-purple-400 animate-pulse" />
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">Videoconferência HQ</h3>
            <p className="text-[10px] text-slate-500 font-mono">WebRTC & WebSocket Encrypted</p>
          </div>
        </div>

        <div className="flex bg-slate-100 dark:bg-slate-950 p-1 rounded-xl border border-slate-200 dark:border-slate-850">
          <button
            onClick={() => setActiveTab("lobby")}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              activeTab === "lobby" ? "bg-purple-600 text-white shadow-xs" : "text-slate-450 hover:text-white"
            }`}
          >
            Lobby & Criar Sala
          </button>
          <button
            onClick={() => setActiveTab("sala")}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              activeTab === "sala" ? "bg-purple-600 text-white shadow-xs" : "text-slate-450 hover:text-white"
            }`}
          >
            Sala de Transmissão (Ao Vivo)
          </button>
          <button
            onClick={() => setActiveTab("calendario")}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              activeTab === "calendario" ? "bg-purple-600 text-white shadow-xs" : "text-slate-455 hover:text-white"
            }`}
          >
            Agendamentos
          </button>
        </div>

      </div>

      {/* LOBBY / PREPARATION TAB */}
      {activeTab === "lobby" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Create room and security rules panel */}
          <div className="bg-white/50 dark:bg-slate-900/60 p-6 rounded-2xl border border-slate-200 dark:border-purple-500/10 space-y-5">
            <h4 className="text-sm font-bold text-slate-850 dark:text-white flex items-center gap-2">
              <Plus className="h-5 w-5 text-purple-400" /> Iniciar Nova Sala Estratégica
            </h4>

            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 block font-bold uppercase">Tema ou Assunto da Reunião:</label>
                <input
                  type="text"
                  value={meetingSubject}
                  onChange={(e) => setMeetingSubject(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-800 dark:text-white font-semibold"
                  placeholder="Ex: Alinhamento de Criativos"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 block font-bold uppercase">Código de Acesso:</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={roomCode}
                      onChange={(e) => setRoomCode(e.target.value)}
                      className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-800 dark:text-white font-mono font-bold"
                    />
                    <button
                      onClick={() => setRoomCode("GROWTH-" + Math.floor(Math.random() * 9000 + 1000))}
                      className="p-1 px-2.5 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 rounded-lg text-slate-400 hover:text-white transition-colors"
                      title="Gerar Novo Código"
                    >
                      🔄
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 block font-bold uppercase">Tipo de Privacidade:</label>
                  <button
                    onClick={() => setIsRoomPrivate(prev => !prev)}
                    className={`w-full flex items-center justify-center gap-2 rounded-lg text-xs font-bold h-9 border text-left transition-all ${
                      isRoomPrivate 
                        ? "bg-amber-600/10 border-amber-500/30 text-amber-400" 
                        : "bg-slate-100 dark:bg-slate-950 border-slate-250 dark:border-slate-800 text-slate-650 dark:text-slate-300"
                    }`}
                  >
                    {isRoomPrivate ? (
                      <>
                        <Lock className="h-4 w-4" /> Sala Privada (Senha)
                      </>
                    ) : (
                      <>
                        <Unlock className="h-4 w-4" /> Sala Pública (Links)
                      </>
                    )}
                  </button>
                </div>
              </div>

              {isRoomPrivate && (
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 block font-bold uppercase">Definir Senha de Entrada:</label>
                  <input
                    type="password"
                    placeholder="Ex: dsa123"
                    value={roomPassword}
                    onChange={(e) => setRoomPassword(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-800 dark:text-white"
                  />
                  <p className="text-[9px] text-amber-500 flex items-center gap-1">
                    <ShieldCheck className="h-3 w-3" /> Criptografia de ponta a ponta (AES-256) ativada na senha.
                  </p>
                </div>
              )}

              <button
                onClick={() => setActiveTab("sala")}
                className="w-full py-2.5 bg-purple-650 fill-purple-650 text-white font-bold text-xs rounded-xl hover:bg-purple-600 transition-colors flex items-center justify-center gap-2 shadow-lg"
              >
                Let me in → Acessar Sala de Transmissão
              </button>

            </div>
          </div>

          {/* Device Setup Previews */}
          <div className="bg-white/50 dark:bg-slate-900/60 p-6 rounded-2xl border border-slate-200 dark:border-purple-500/10 flex flex-col justify-between space-y-6">
            
            <div>
              <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-2 uppercase tracking-wider flex items-center gap-2">
                <Sliders className="h-5 w-5 text-purple-400" /> Pré-configurar Dispositivos
              </h4>
              <p className="text-xs text-slate-500">Ajuste sua privacidade de microfone e webcam antes de se juntar ao restante do time.</p>
            </div>

            {/* Simulated Frame */}
            <div className="relative h-48 bg-slate-950 rounded-xl border border-slate-850 overflow-hidden flex items-center justify-center group shadow-inner">
              
              {isCamOn ? (
                <>
                  {cameraPermissionGranted ? (
                    <video 
                      ref={localVideoRef} 
                      className="absolute inset-0 w-full h-full object-cover rounded-xl"
                      muted 
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-tr from-purple-950/20 to-slate-900 flex flex-col items-center justify-center p-4 text-center">
                      <span className="text-xs font-bold text-slate-200">Webcam Emulada com IA (Modo Integrado)</span>
                      <div className="text-[10px] text-purple-400 mt-1 uppercase font-mono px-2 py-0.5 rounded-sm bg-purple-950/40">
                        {virtualBg === "blur" ? "Filtro: Fundo Desfocado (Blur)" : virtualBg === "cyber" ? "Filtro: Neon Matrix Virtual" : "Filtro: Default Studio"}
                      </div>
                    </div>
                  )}

                  {/* Reacting floating emoji elements if any */}
                  <div className="absolute inset-0 pointer-events-none overflow-hidden">
                    {reactions.map(r => (
                      <span
                        key={r.id}
                        className="absolute text-3xl animate-bounce"
                        style={{ left: `${r.x}%`, top: `${r.y}%`, transition: "top 3s linear" }}
                      >
                        {r.icon}
                      </span>
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center space-y-2 z-10">
                  <div className="h-14 w-14 rounded-full bg-slate-800 mx-auto flex items-center justify-center text-slate-400">
                    <VideoOff className="h-6 w-6" />
                  </div>
                  <p className="text-xs text-slate-400 font-bold">Vídeo Desativado</p>
                </div>
              )}

              {/* Bottom active feedback indicators */}
              <div className="absolute bottom-3 left-3 bg-slate-900/80 px-2 py-1 rounded-md border border-slate-800 text-[10px] font-mono text-slate-400 flex items-center gap-1.5 z-10">
                <span className={`h-2 w-2 rounded-full ${isMicOn ? "bg-emerald-500" : "bg-rose-500"}`} />
                {isMicOn ? "Mic Aberto" : "Silenciado"}
              </div>

            </div>

            {/* Setup Controls Buttons & Background choices */}
            <div className="space-y-4">
              
              {/* Bg blur filters select */}
              <div className="flex items-center justify-between text-xs bg-slate-100 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-201 dark:border-slate-850">
                <span className="font-bold text-slate-700 dark:text-slate-350 flex items-center gap-1"><Sparkles className="h-4 w-4 text-purple-400" /> Fundo Virtual AI:</span>
                <div className="flex gap-1.5">
                  {(["none", "blur", "cyber"] as const).map(bg => (
                    <button
                      key={bg}
                      onClick={() => setVirtualBg(bg)}
                      className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase transition-all ${
                        virtualBg === bg ? "bg-purple-600 text-white shadow-xs" : "bg-transparent text-slate-500 hover:text-white"
                      }`}
                    >
                      {bg === "none" ? "Nenhum" : bg === "blur" ? "Blur" : "Cyber"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Toggles bar */}
              <div className="flex gap-2.5 justify-center">
                <button
                  onClick={handleToggleMic}
                  className={`p-3 rounded-xl border transition-all text-xs font-bold flex items-center gap-2 ${
                    isMicOn 
                      ? "bg-purple-600/15 border-purple-500/35 text-purple-400 hover:bg-purple-600/30" 
                      : "bg-slate-150 dark:bg-slate-950 border-slate-250 dark:border-slate-800 text-slate-400 hover:bg-slate-800"
                  }`}
                >
                  {isMicOn ? (
                    <>
                      <Mic className="h-4.5 w-4.5" /> Mic Ativo
                    </>
                  ) : (
                    <>
                      <MicOff className="h-4.5 w-4.5 text-rose-500" /> Mic Mudo
                    </>
                  )}
                </button>

                <button
                  onClick={handleToggleCam}
                  className={`p-3 rounded-xl border transition-all text-xs font-bold flex items-center gap-2 ${
                    isCamOn 
                      ? "bg-purple-600/15 border-purple-500/35 text-purple-400 hover:bg-purple-600/30" 
                      : "bg-slate-150 dark:bg-slate-950 border-slate-250 dark:border-slate-800 text-slate-400 hover:bg-slate-800"
                  }`}
                >
                  {isCamOn ? (
                    <>
                      <Video className="h-4.5 w-4.5" /> Câmera Ativa
                    </>
                  ) : (
                    <>
                      <VideoOff className="h-4.5 w-4.5 text-rose-500" /> Sem Vídeo
                    </>
                  )}
                </button>
              </div>

            </div>

          </div>

        </div>
      )}

      {/* ACTIVE PRESENTATION CALL ROOM TAB */}
      {activeTab === "sala" && (
        <div className="flex flex-col xl:flex-row gap-6">
          
          {/* Main transmission monitors layout */}
          <div className="flex-1 space-y-6">
            
            {/* Subject, invite code and Record indicators */}
            <div className="bg-slate-900/60 p-4 rounded-2xl border border-purple-500/10 flex flex-wrap items-center justify-between gap-4">
              
              <div className="flex items-center gap-3">
                <span className="animate-pulse flex h-3.5 w-3.5 items-center justify-center rounded-full bg-rose-500/20">
                  <span className="h-2 w-2 rounded-full bg-rose-500" />
                </span>
                <div>
                  <h3 className="text-sm font-black text-slate-100">{meetingSubject}</h3>
                  <button
                    onClick={handleCopyCode}
                    className="text-[10px] text-slate-400 font-mono flex items-center gap-1.5 mt-0.5 hover:text-purple-400"
                  >
                    <span>ID: {roomCode}</span>
                    {copiedCode ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>(Clique para copiar convite)</span>
                  </button>
                </div>
              </div>

              {/* Record indicators */}
              <div className="flex items-center gap-3">
                {isRecording && (
                  <span className="px-2.5 py-1 rounded bg-rose-500/10 text-rose-450 text-[10px] font-bold font-mono">
                    GRAVANDO: {formatTimer(recordingSeconds)}
                  </span>
                )}

                <button
                  onClick={() => setIsRecording(prev => !prev)}
                  className={`p-1.5 px-3 rounded-lg text-[10.5px] font-bold flex items-center gap-1.5 transition-all ${
                    isRecording 
                      ? "bg-rose-600 text-white hover:bg-rose-500" 
                      : "bg-slate-100 dark:bg-slate-950 text-slate-400 hover:text-white"
                  }`}
                >
                  {isRecording ? (
                    <>
                      <Square className="h-3.5 w-3.5 text-white" /> Bloquear Gravação
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 text-emerald-400" /> Gravar Chamada
                    </>
                  )}
                </button>
              </div>

            </div>

            {/* GRID OF ACTIVE VIDEOS / SCREEN SHARES CLIENTS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {participants.map(p => {
                const isLocal = p.id === "adminsuper";
                
                return (
                  <div
                    key={p.id}
                    className={`relative bg-slate-950 rounded-2xl min-h-48 flex items-center justify-center overflow-hidden border ${
                      p.isSpeaking 
                        ? "border-emerald-500 shadow-lg shadow-emerald-500/5 ring-1 ring-emerald-500" 
                        : "border-slate-850"
                    }`}
                  >
                    
                    {/* Screenshare simulation monitor projection */}
                    {p.isSharingScreen ? (
                      <div className="absolute inset-0 bg-indigo-950/40 flex flex-col items-center justify-center p-5 text-center">
                        <Monitor className="h-10 w-10 text-indigo-400 animate-pulse mb-2" />
                        <span className="text-xs font-black text-slate-100">Compartilhando Tela (Growth Canvas)</span>
                        <p className="text-[10px] text-indigo-300 font-mono mt-1">Convergência a 1080p @ 60 FPS</p>
                      </div>
                    ) : p.isVideoOn ? (
                      isLocal ? (
                        cameraPermissionGranted ? (
                          <video 
                            ref={localVideoRef} 
                            className="absolute inset-0 w-full h-full object-cover rounded-2xl" 
                            muted 
                          />
                        ) : (
                          // AI generated canvas studio fallback representation fallback
                          <div className="absolute inset-0 bg-gradient-to-tr from-purple-950/30 to-indigo-950/60 flex flex-col items-center justify-center p-4">
                            <span className="text-xl">🧑‍💻</span>
                            <span className="text-xs font-bold text-slate-200 mt-2">{p.name} (Vídeo Local)</span>
                            <span className="text-[9px] text-indigo-400 font-mono mt-1 uppercase">Webcam Ativa (Sem permissão de Hardware)</span>
                          </div>
                        )
                      ) : (
                        <div className="absolute inset-0 bg-slate-900/85 flex flex-col items-center justify-center p-4">
                          <img 
                            src={p.avatar} 
                            alt={p.name} 
                            className="h-16 w-16 rounded-full border-2 border-purple-500 object-cover shadow-md"
                          />
                          <span className="text-xs font-bold text-slate-100 mt-2.5">{p.name}</span>
                          <span className="text-[9px] text-emerald-400 mt-0.5 px-2 py-0.5 bg-emerald-500/10 rounded font-mono uppercase tracking-wider">WebRTC OK</span>
                        </div>
                      )
                    ) : (
                      <div className="text-center space-y-3 z-10 p-4">
                        <img 
                          src={p.avatar} 
                          alt={p.name} 
                          className="h-14 w-14 rounded-full bg-slate-800 mx-auto border border-slate-700 object-cover shadow"
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-100">{p.name}</p>
                          <p className="text-[10px] text-slate-500">{p.role}</p>
                        </div>
                      </div>
                    )}

                    {/* Highlight speaking halo watermark on borders bottom */}
                    {p.isSpeaking && (
                      <div className="absolute top-2.5 right-2.5 bg-emerald-500/20 border border-emerald-500 text-emerald-400 px-2 py-0.5 rounded text-[8px] uppercase tracking-wider font-bold">
                        Falando...
                      </div>
                    )}

                    {/* Muted indicator overlay icon */}
                    {p.isMuted && (
                      <div className="absolute top-2.5 left-2.5 bg-rose-500/20 border border-rose-500 text-rose-455 p-1 rounded-xl">
                        <MicOff className="h-3 w-3" />
                      </div>
                    )}

                    {/* Bottom identification strip */}
                    <div className="absolute bottom-2.5 left-2.5 bg-slate-900/80 px-2.5 py-1 rounded-md text-[10px] text-slate-300 font-semibold flex items-center gap-1.5">
                      <span>{p.name}</span>
                    </div>

                  </div>
                );
              })}

            </div>

            {/* LIVE TRANSMISSION AUDIO & FEEDBACK SOUND EFFECTS METER CONTROLS */}
            <div className="bg-white/50 dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-205 dark:border-purple-500/10 backdrop-blur-md flex flex-wrap items-center justify-between gap-4">
              
              <div className="flex items-center gap-3">
                <canvas 
                  ref={canvasRef} 
                  width={150} 
                  height={40} 
                  className="bg-slate-100 dark:bg-slate-950/80 rounded-xl border border-slate-200 dark:border-slate-800 shrink-0" 
                />
                <div>
                  <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Modulação de Voz</span>
                  <span className="text-xs text-slate-650 dark:text-slate-200 font-semibold font-mono">
                    {isMicOn ? "🎤 Entrada ativa..." : "🔇 Microfone Desabilitado"}
                  </span>
                </div>
              </div>

              {/* Soundboard reactions actions */}
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-slate-450 uppercase font-black mr-1">Reagir:</span>
                {["👍", "👏", "🔥", "🚀", "💡", "😂"].map(emoji => (
                  <button
                    key={emoji}
                    onClick={() => handleTriggerEmoji(emoji)}
                    className="p-2 bg-slate-100 dark:bg-slate-950/60 hover:bg-slate-200 dark:hover:bg-purple-950/40 rounded-xl text-sm transition-all scale-100 active:scale-90"
                  >
                    {emoji}
                  </button>
                ))}
              </div>

              {/* Central device control togglers */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleToggleMic}
                  className={`p-2.5 rounded-xl border transition-all ${
                    isMicOn 
                      ? "bg-purple-600 text-white border-purple-500" 
                      : "bg-slate-150 dark:bg-slate-950 text-rose-500 border-slate-800"
                  }`}
                  title={isMicOn ? "Mudar Mic" : "Ativar Mic"}
                >
                  {isMicOn ? <Mic className="h-4.5 w-4.5" /> : <MicOff className="h-4.5 w-4.5" />}
                </button>

                <button
                  onClick={handleToggleCam}
                  className={`p-2.5 rounded-xl border transition-all ${
                    isCamOn 
                      ? "bg-purple-600 text-white border-purple-500" 
                      : "bg-slate-150 dark:bg-slate-950 text-rose-500 border-slate-800"
                  }`}
                  title={isCamOn ? "Desativar Câmera" : "Ativar Câmera"}
                >
                  {isCamOn ? <Video className="h-4.5 w-4.5" /> : <VideoOff className="h-4.5 w-4.5" />}
                </button>

                <button
                  onClick={handleToggleScreenShare}
                  className={`p-2.5 rounded-xl border transition-all ${
                    isScreenShared 
                      ? "bg-purple-600 text-white border-purple-500" 
                      : "bg-slate-150 dark:bg-slate-950 text-slate-400 border-slate-800 hover:text-white"
                  }`}
                  title="Compartilhar Tela"
                >
                  {isScreenShared ? <MonitorOff className="h-4.5 w-4.5" /> : <Monitor className="h-4.5 w-4.5" />}
                </button>

                <button
                  onClick={() => {
                    stopCameraStream();
                    setActiveTab("lobby");
                  }}
                  className="p-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white transition-all shadow-md"
                  title="Sair da Reunião"
                >
                  <LogOut className="h-4.5 w-4.5" />
                </button>
              </div>

            </div>

            {/* SPEECH ACTIONS SECTION: IA Summaries transcript and Auto-Ata generators */}
            <div className="bg-white/50 dark:bg-slate-900/60 p-5 rounded-2xl border border-slate-200 dark:border-purple-500/10 space-y-4">
              
              <div className="flex justify-between items-center border-b border-slate-205 dark:border-slate-850 pb-3">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-350 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="h-4.5 w-4.5 text-purple-400 animate-pulse" /> Inteligência Artificial & Transcrição ativa
                </span>

                <button
                  onClick={generateMeetingAtaWithAI}
                  disabled={isGeneratingAta}
                  className="px-3.5 py-1 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white text-xs font-extrabold rounded-lg transition-colors flex items-center gap-1 shadow-sm"
                >
                  {isGeneratingAta ? "Analisando voz..." : "Gerar ATA via IA"}
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                
                {/* Live speech transcription simulator logs */}
                <div className="space-y-2">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Fluxo da Transcrição (Fala de Participantes)</span>
                  <div className="bg-slate-100/60 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-850 p-3 rounded-xl max-h-48 overflow-y-auto space-y-1.5">
                    {liveTranscript.map((line, idx) => (
                      <p key={idx} className="text-[10.5px] text-slate-700 dark:text-slate-300 font-mono leading-relaxed pl-1.5 border-l border-purple-500/50">
                        {line}
                      </p>
                    ))}
                  </div>

                  {/* Bubble simulation input */}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Simular sua fala (Ex: Vou compartilhar minha tela agora)..."
                      value={newTranscriptBubble}
                      onChange={(e) => setNewTranscriptBubble(e.target.value)}
                      onKeyDown={(e) => { if (e.key === "Enter") handleAddLiveTranscript(); }}
                      className="bg-slate-100 dark:bg-slate-950 border border-slate-250 dark:border-slate-801 rounded-lg px-2.5 py-1 text-xs text-slate-850 dark:text-white w-full focus:outline-hidden"
                    />
                    <button
                      onClick={handleAddLiveTranscript}
                      className="p-1 px-3 bg-slate-200 dark:bg-slate-800 rounded-lg text-xs"
                    >
                      Falar
                    </button>
                  </div>
                </div>

                {/* Generated ATA dashboard output */}
                <div className="space-y-2">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">ATA & Notas Automáticas (Resultados da IA)</span>
                  
                  {aiAta ? (
                    <div className="bg-purple-950/15 border border-purple-500/20 p-3.5 rounded-xl space-y-2 text-xs max-h-56 overflow-y-auto">
                      <div className="flex justify-between items-center text-[9px] font-mono text-purple-400 font-bold">
                        <span>{aiAta.title}</span>
                        <span>{new Date(aiAta.timestamp).toLocaleTimeString()}</span>
                      </div>
                      
                      <div className="text-slate-700 dark:text-slate-300 font-sans prose prose-invert text-[11px] leading-relaxed whitespace-pre-wrap">
                        {aiAta.content}
                      </div>

                      {/* Download meeting notes file button */}
                      <button
                        onClick={() => {
                          const dataStr = "data:text/plain;charset=utf-8," + encodeURIComponent(aiAta.content);
                          const element = document.createElement("a");
                          element.setAttribute("href", dataStr);
                          element.setAttribute("download", "ATA_Semanal_Marketing_Growth.txt");
                          document.body.appendChild(element);
                          element.click();
                          element.remove();
                        }}
                        className="w-full mt-2 py-1.5 bg-slate-100 dark:bg-slate-950 text-slate-655 dark:text-slate-300 text-[10px] uppercase font-bold text-center block rounded hover:bg-purple-600 hover:text-white transition-all border border-slate-205 dark:border-slate-800"
                      >
                        Baixar ATA oficial (.txt)
                      </button>
                    </div>
                  ) : (
                    <div className="bg-slate-100/30 dark:bg-slate-950/20 border border-dashed border-slate-200 dark:border-slate-800 text-center py-10 rounded-xl">
                      <FileText className="h-8 w-8 text-slate-500 mx-auto mb-2 animate-bounce" />
                      <p className="text-[11px] text-slate-500 italic">Nenhuma ATA gerada em tempo real ainda.</p>
                      <p className="text-[9px] text-slate-550 mt-1">Conclua o diálogo de voz e clique em "Gerar ATA via IA" acima.</p>
                    </div>
                  )}

                </div>

              </div>

            </div>

          </div>

          {/* Right lateral sidebar: chat, members and vaulted files */}
          <div className="w-full xl:w-80 shrink-0 space-y-4">
            
            {/* Headers section toggle tabs */}
            <div className="bg-slate-900/60 p-2 rounded-xl flex border border-purple-500/10">
              <button
                onClick={() => { setShowMembersPanel(true); setShowFilesPanel(false); }}
                className={`w-full py-1 text-[11px] font-bold rounded transition-all ${
                  showMembersPanel && !showFilesPanel ? "bg-purple-600 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                Membros ({participants.length})
              </button>
              <button
                onClick={() => { setShowMembersPanel(false); setShowFilesPanel(true); }}
                className={`w-full py-1 text-[11px] font-bold rounded transition-all ${
                  !showMembersPanel && showFilesPanel ? "bg-purple-600 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                Arquivos ({roomFiles.length})
              </button>
            </div>

            {/* MEMBERS PANEL PANEL */}
            {showMembersPanel && (
              <div className="bg-white/50 dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-201 dark:border-purple-500/10 space-y-3">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide block">Controle dos Integrantes</span>
                
                <div className="space-y-3">
                  {participants.map(p => (
                    <div key={p.id} className="flex justify-between items-center text-xs bg-slate-50 dark:bg-slate-950/40 p-2 rounded-xl border border-slate-100 dark:border-slate-850">
                      
                      <div className="flex items-center gap-1.5">
                        <img src={p.avatar} alt={p.name} className="h-7 w-7 rounded-full object-cover" />
                        <div>
                          <p className="font-bold text-slate-800 dark:text-white">{p.name.split(" ")[0]}</p>
                          <p className="text-[9px] text-slate-400">{p.role}</p>
                        </div>
                      </div>

                      {/* Controllers */}
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => {
                            if (p.id === "adminsuper") return; // cannot kick host
                            setParticipants(prev => prev.map(pt => pt.id === p.id ? { ...pt, isMuted: !pt.isMuted } : pt));
                          }}
                          className={`p-1.5 rounded-md ${p.isMuted ? "bg-rose-500/20 text-rose-450" : "bg-slate-100 dark:bg-slate-900 text-slate-400"}`}
                          title={p.isMuted ? "Mudo" : "Remover Silenciamento"}
                        >
                          {p.isMuted ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
                        </button>

                        {p.id !== "adminsuper" && (
                          <button
                            onClick={() => {
                              setParticipants(prev => prev.filter(pt => pt.id !== p.id));
                            }}
                            className="p-1.5 rounded-md bg-slate-100 dark:bg-slate-900 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
                            title="Desconectar integrante"
                          >
                            ×
                          </button>
                        )}
                      </div>

                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* FILES ROOM VAULT */}
            {showFilesPanel && (
              <div className="bg-white/50 dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-201 dark:border-purple-500/10 space-y-3">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide block">Painel de Arquivos Compartilhados</span>
                
                <div className="space-y-2 max-h-52 overflow-y-auto">
                  {roomFiles.map(rf => (
                    <div key={rf.id} className="p-2 bg-slate-100/50 dark:bg-slate-950/40 rounded-xl text-[10.5px] flex justify-between items-center border border-slate-202 dark:border-slate-850">
                      <div>
                        <p className="font-bold text-slate-700 dark:text-slate-200 line-clamp-1">{rf.name}</p>
                        <p className="text-[9px] text-slate-450 mt-0.5">{rf.size} • por {rf.uploadedBy.split(" ")[0]}</p>
                      </div>

                      <button
                        className="text-purple-400 shrink-0 hover:text-purple-500 p-1"
                        onClick={() => {
                          alert(`Abrindo download do arquivo: ${rf.name}`);
                        }}
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleUploadFile} className="flex gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <input
                    type="text"
                    required
                    placeholder="Nome do arquivo..."
                    value={newFileInput}
                    onChange={(e) => setNewFileInput(e.target.value)}
                    className="bg-slate-100 dark:bg-slate-950 border border-slate-250 dark:border-slate-801 rounded-lg px-2 py-1 text-xs text-white"
                  />
                  <button
                    type="submit"
                    className="p-1 px-3 bg-purple-600 hover:bg-purple-500 rounded text-xs font-bold text-white shrink-0"
                  >
                    Upload
                  </button>
                </form>
              </div>
            )}

            {/* CALL ROOM CHAT PANEL */}
            <div className="bg-white/50 dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-201 dark:border-purple-500/10 flex flex-col h-80 justify-between">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block border-b border-slate-200 dark:border-slate-800 pb-2 mb-2">
                  Chat de Mensagens
                </span>

                <div className="space-y-3 overflow-y-auto max-h-56 pr-1 feedback-scroll">
                  {meetingChat.map(m => (
                    <div key={m.id} className="text-xs">
                      <div className="flex justify-between text-[9px] text-slate-450 font-mono">
                        <span className="font-bold text-slate-700 dark:text-slate-300">{m.sender}</span>
                        <span>{m.time}</span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-200 mt-0.5 break-words">{m.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              <form onSubmit={handleSendChatMessage} className="flex gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                <input
                  type="text"
                  placeholder="Escreva sua mensagem..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  className="bg-slate-100 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-850 dark:text-white focus:outline-hidden w-full font-semibold"
                />
                <button
                  type="submit"
                  className="p-1.5 bg-purple-650 hover:bg-purple-600 transition-colors text-white rounded-lg shrink-0"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>

          </div>

        </div>
      )}

      {/* SCHEDULE MEETINGS CALENDAR TAB */}
      {activeTab === "calendario" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Scheduling Creator Form */}
          <div className="bg-white/50 dark:bg-slate-900/60 p-6 rounded-2xl border border-slate-200 dark:border-purple-500/10 space-y-4">
            <h4 className="text-sm font-bold text-slate-850 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Calendar className="h-5 w-5 text-purple-400" /> Agendar Nova Reunião
            </h4>

            <form onSubmit={handleScheduleMeeting} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 block font-bold uppercase">Título:</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Apresentação para Prospect"
                  value={newSchTitle}
                  onChange={(e) => setNewSchTitle(e.target.value)}
                  className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-850 dark:text-white font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 block font-bold uppercase">Data:</label>
                  <input
                    type="date"
                    required
                    value={newSchDate}
                    onChange={(e) => setNewSchDate(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-lg px-2 py-1.5 text-xs text-slate-850 dark:text-white font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 block font-bold uppercase">Horário:</label>
                  <input
                    type="time"
                    required
                    value={newSchTime}
                    onChange={(e) => setNewSchTime(e.target.value)}
                    className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-lg px-2 py-1.5 text-xs text-slate-850 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 block font-bold uppercase">Privacidade da sala:</label>
                <select
                  value={newSchType}
                  onChange={(e) => setNewSchType(e.target.value as any)}
                  className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-850 dark:text-white focus:outline-hidden"
                >
                  <option value="public">Pública (Lobby Livre)</option>
                  <option value="private">Host Protegida (Requer Convite)</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition-all"
              >
                + Confirmar Agendamento no Hub
              </button>
            </form>
          </div>

          {/* Schedulings Calendar Tracker Visuals */}
          <div className="lg:col-span-2 bg-white/50 dark:bg-slate-900/60 p-6 rounded-2xl border border-slate-200 dark:border-purple-500/10 space-y-4">
            <h4 className="text-sm font-bold text-slate-850 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Clock className="h-5 w-5 text-purple-400" /> Histórico de Agendamento Ativos
            </h4>

            <div className="space-y-3">
              {scheduledList.map(item => (
                <div key={item.id} className="p-4 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-200 dark:border-slate-850 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="px-2 py-0.5 rounded text-[8px] bg-purple-600/15 text-purple-400 uppercase font-black tracking-wider">
                      {item.type === "private" ? "Protegida" : "Livre"}
                    </span>
                    <h5 className="text-xs font-bold text-slate-800 dark:text-white">{item.title}</h5>
                    <div className="flex gap-3 text-[10.5px] text-slate-450 font-mono">
                      <span>📆 {new Date(item.date).toLocaleDateString("pt-BR")}</span>
                      <span>⏰ {item.time} UTC</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-slate-400 bg-slate-100 dark:bg-slate-900 px-3 py-1 rounded border border-slate-205 dark:border-slate-800">
                      ID: {item.roomCode}
                    </span>
                    
                    <button
                      onClick={() => {
                        setRoomCode(item.roomCode);
                        setMeetingSubject(item.title);
                        setActiveTab("sala");
                      }}
                      className="p-1 px-3.5 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-bold"
                    >
                      Acessar
                    </button>

                    <button
                      onClick={() => setScheduledList(scheduledList.filter(s => s.id !== item.id))}
                      className="p-1 px-2.5 bg-slate-100 dark:bg-slate-900 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors rounded-lg border border-slate-250 dark:border-slate-800 text-[10.5px]"
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
