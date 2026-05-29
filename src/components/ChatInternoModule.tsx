import React, { useState, useEffect, useRef } from "react";
import { 
  Send, 
  Hash, 
  CornerDownRight, 
  Paperclip, 
  Image as ImgIcon, 
  FileText,
  Lock,
  MessageSquare
} from "lucide-react";
import { ChatRoom, ChatMessage, UserDB } from "../types";

interface ChatInternoModuleProps {
  currentUser: any;
  users: UserDB[];
}

export default function ChatInternoModule({ currentUser, users }: ChatInternoModuleProps) {
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState("room-geral");
  const [newMessageText, setNewMessageText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchChatInit();
  }, []);

  useEffect(() => {
    // Scroll to bottom on updates
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, selectedRoomId]);

  const fetchChatInit = async () => {
    try {
      const resp = await fetch("/api/chat");
      const data = await resp.json();
      setRooms(data.rooms);
      setMessages(data.messages);
    } catch(e) {
      console.error(e);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessageText.trim()) return;

    const newMsg: ChatMessage = {
      id: "msg-" + Date.now(),
      senderId: currentUser?.id || "adminsuper",
      senderName: currentUser?.name || "Super Admin Master",
      senderRole: currentUser?.role || "Super Admin",
      senderAvatar: currentUser?.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
      roomId: selectedRoomId,
      text: newMessageText,
      timestamp: new Date().toISOString()
    };

    try {
      const resp = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newMsg)
      });
      if (resp.ok) {
        setMessages(prev => [...prev, newMsg]);
        setNewMessageText("");

        // Simulated reply from matching channel colleagues
        triggerTeamResponse();
      }
    } catch(err) {
      console.error(err);
    }
  };

  const triggerTeamResponse = () => {
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      const responses: Record<string, string[]> = {
        "room-geral": [
          "Incrível! Esse fluxo está dando resultados fantásticos no tráfego.",
          "O cliente do tráfego pago adorou o relatório de ROI enviado pela manhã!",
          "Confirmado, já organizei as tarefas no quadro de Kanban também."
        ],
        "room-diretoria": [
          "Excelente andamento dos custos. Vamos manter essa projeção para obter margem líquida superior a 35%.",
          "Acabei de aprovar a liberação de orçamentos extras para novos criativos no Meta Ads."
        ],
        "room-criativos": [
          "Processando as imagens do novo logo no illustrator agora, vou exportar PNG.",
          "Vou cortar o áudio do podcast para remover respirações na timeline IA.",
          "Dica para o criativo dos Stories: o template de 9:16 converte muito melhor."
        ]
      };

      const possible = responses[selectedRoomId] || ["Excelente mensagem, vamos alinhar!"];
      const replyText = possible[Math.floor(Math.random() * possible.length)];

      const colleague = users.find(u => u.id !== currentUser?.id) || {
        id: "colleague",
        name: "Beatriz Mello",
        role: "Diretoria",
        avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150"
      };

      const colleagueMsg: ChatMessage = {
        id: "msg-sim-" + Date.now(),
        senderId: colleague.id,
        senderName: colleague.name,
        senderRole: colleague.role,
        senderAvatar: colleague.avatarUrl,
        roomId: selectedRoomId,
        text: replyText,
        timestamp: new Date().toISOString()
      };

      // Save reply to backend as well to make it dynamic
      fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(colleagueMsg)
      });

      setMessages(prev => [...prev, colleagueMsg]);
    }, 1500);
  };

  const activeRoom = rooms.find(r => r.id === selectedRoomId);
  const filteredMessages = messages.filter(m => m.roomId === selectedRoomId);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[580px]" id="chat-interno-module">
      {/* Channels Sidebar List */}
      <div className="bg-slate-905 text-white p-4 rounded-2xl border border-slate-800 flex flex-col justify-between">
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
            <MessageSquare className="h-4 w-4 text-purple-400" />
            Canais de Comunicação
          </h3>

          <div className="space-y-1.5">
            {rooms.map((room) => {
              const isSelected = room.id === selectedRoomId;
              const isPrivate = room.id === "room-diretoria";

              // Safeguard visibility for Diretoria room
              if (isPrivate && currentUser?.role !== "Super Admin" && currentUser?.role !== "Diretoria") {
                return null;
              }

              return (
                <div
                  key={room.id}
                  onClick={() => setSelectedRoomId(room.id)}
                  className={`p-3 rounded-xl cursor-pointer transition-all flex items-center justify-between text-xs ${
                    isSelected 
                      ? "bg-purple-600/30 text-white font-bold border border-purple-500/40" 
                      : "bg-slate-900 border border-slate-850 hover:border-slate-800 text-slate-350"
                  }`}
                >
                  <span className="flex items-center gap-1.5 truncate">
                    {isPrivate ? <Lock className="h-3 w-3 text-pink-400 shrink-0" /> : <Hash className="h-4 w-4 text-purple-400 shrink-0" />}
                    {room.name}
                  </span>
                  {!isPrivate && isSelected && (
                    <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* User Identity Banner at bottom of panel */}
        <div className="p-3 bg-slate-950 border border-slate-850 rounded-xl flex items-center gap-3">
          <img 
            src={currentUser?.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"} 
            alt="Eu" 
            className="w-8 h-8 rounded-full object-cover ring-1 ring-purple-550/30"
          />
          <div className="min-w-0">
            <p className="text-xs font-bold truncate leading-tight">{currentUser?.name}</p>
            <p className="text-[10px] text-purple-400 font-bold truncate mt-0.5">{currentUser?.role}</p>
          </div>
        </div>
      </div>

      {/* Messages Canvas Frame */}
      <div className="lg:col-span-3 bg-white/50 dark:bg-slate-900/60 rounded-2xl border border-slate-205 dark:border-purple-500/10 p-5 flex flex-col justify-between backdrop-blur-md">
        
        {/* Active room header */}
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3 mb-4 flex justify-between items-center text-xs">
          <div>
            <h4 className="text-sm font-bold text-slate-800 dark:text-white">{activeRoom?.name}</h4>
            <p className="text-[11px] text-slate-500 mt-0.5">{activeRoom?.description}</p>
          </div>

          <span className="text-[10px] text-slate-400 italic">Chat Corporativo Seguro</span>
        </div>

        {/* Messages list container */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1 mb-4 h-[350px]">
          {filteredMessages.map((msg) => {
            const isMe = msg.senderId === currentUser?.id;
            return (
              <div key={msg.id} className={`flex items-start gap-3 max-w-[85%] ${isMe ? "ml-auto flex-row-reverse" : ""}`}>
                <img 
                  src={msg.senderAvatar} 
                  alt={msg.senderName} 
                  className="w-8 h-8 rounded-lg object-cover ring-2 ring-purple-500/10 shrink-0"
                />
                
                <div className="space-y-1">
                  <div className={`flex items-center gap-1.5 text-[10px] ${isMe ? "justify-end text-right" : ""}`}>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{msg.senderName}</span>
                    <span className="text-purple-400 px-1 rounded-sm bg-purple-500/10 font-bold">{msg.senderRole}</span>
                    <span className="text-slate-400 font-mono">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <div className={`p-3 rounded-2xl leading-relaxed text-xs max-w-full ${
                    isMe 
                      ? "bg-purple-600 text-white rounded-tr-none" 
                      : "bg-slate-100 dark:bg-slate-850 text-slate-800 dark:text-slate-200 rounded-tl-none border border-slate-200 dark:border-slate-800"
                  }`}>
                    {msg.text}
                  </div>
                </div>
              </div>
            );
          })}

          {isTyping && (
            <div className="flex items-center gap-2 text-xs text-slate-400 italic font-medium anim-pulse pl-4">
              <span className="inline-block h-1.5 w-1.5 bg-purple-400 rounded-full animate-bounce"></span>
              <span className="inline-block h-1.5 w-1.5 bg-purple-400 rounded-full animate-bounce delay-75"></span>
              <span className="inline-block h-1.5 w-1.5 bg-purple-400 rounded-full animate-bounce delay-150"></span>
              <span>Colega digitando resposta tática...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* TextInput controls */}
        <form onSubmit={handleSendMessage} className="flex gap-2 border-t border-slate-200 dark:border-slate-800 pt-4">
          <input 
            type="text" 
            value={newMessageText}
            onChange={(e) => setNewMessageText(e.target.value)}
            placeholder={`Conversar em ${activeRoom?.name || "canal" }...`}
            className="flex-1 bg-slate-100 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-800 dark:text-white placeholder:text-slate-500 focus:outline-hidden"
          />

          <button 
            type="button"
            onClick={() => {
              // Simulate file selection
              alert("Anexo carregado no chat: index_growthhead_meta.png (2.4 MB)");
              setNewMessageText(prev => prev + " [Anexado: index_growthhead_meta.png] ");
            }}
            className="p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-850 text-slate-500 transition-all border border-slate-250 dark:border-slate-800"
            title="Anexar criativo de marketing"
          >
            <Paperclip className="h-4.5 w-4.5" />
          </button>

          <button 
            type="submit"
            className="p-3 bg-purple-650 hover:bg-purple-600 text-white rounded-xl transition-all shadow-xs"
          >
            <Send className="h-4.5 w-4.5" />
          </button>
        </form>
      </div>
    </div>
  );
}
