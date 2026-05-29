import { useState } from "react";
import { 
  Sparkles, 
  Send, 
  Lightbulb, 
  TrendingUp, 
  Share, 
  Cpu, 
  ClipboardCopy,
  BrainCircuit,
  Settings
} from "lucide-react";

export default function ChatIAModule() {
  const [messages, setMessages] = useState<{ id: string; role: "user" | "ai"; text: string; simulated?: boolean }[]>([
    {
      id: "init",
      role: "ai",
      text: "### Olá! Sou o núcleo tático de Inteligência Artificial da Growth HQ. \nComo posso turbinar suas ações de marketing digital hoje? Escolha um dos prompts rápidos abaixo ou digite sua consulta!"
    }
  ]);
  const [inputVal, setInputVal] = useState("");
  const [loading, setLoading] = useState(false);

  const presets = [
    { label: "Criação de Copy (Meta Ads)", prompt: "Crie um copy estratégico e persuasivo de Meta Ads em português focado em leads B2B para o SaaS TecnoCorp.", icon: <BrainCircuit className="h-4 w-4 text-purple-400" /> },
    { label: "Ideias de Tráfego Orgânico", prompt: "Liste 5 ideias criativas de Reels de 15 segundos no Instagram para engajar donos de e-commerce de moda.", icon: <Lightbulb className="h-4 w-4 text-cyan-404" /> },
    { label: "Análise de Métricas", prompt: "Como posso otimizar uma campanha com Custo por Clique (CPC) alto de R$ 4,50 e volume baixo de conversão?", icon: <TrendingUp className="h-4 w-4 text-emerald-400" /> }
  ];

  const handleSendPrompt = async (promptText: string) => {
    if (!promptText.trim()) return;

    const userMsg = { id: "user-" + Date.now(), role: "user" as const, text: promptText };
    setMessages(prev => [...prev, userMsg]);
    setInputVal("");
    setLoading(true);

    try {
      const resp = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: promptText })
      });
      const data = await resp.json();
      
      const aiReply = { 
        id: "ai-" + Date.now(), 
        role: "ai" as const, 
        text: data.text,
        simulated: data.isSimulated
      };
      setMessages(prev => [...prev, aiReply]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, {
        id: "ai-err",
        role: "ai",
        text: "Infelizmente ocorreu um erro ao restabelecer conexão com o servidor de Inteligência Artificial. Por favor tente novamente."
      }]);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert("Texto copiado para a área de transferência!");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[560px]" id="chat-ia-module">
      {/* Prompts Preset Guide */}
      <div className="bg-slate-905 text-white p-4 rounded-2xl border border-slate-800 flex flex-col justify-between">
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
            <Cpu className="h-4 w-4 text-purple-400" />
            Prompts Rápidos IA
          </h3>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Selecione uma tarefa guiada para receber sugestões otimizadas pela rede neural Gemini:
          </p>

          <div className="space-y-2">
            {presets.map((preset, idx) => (
              <button
                key={idx}
                onClick={() => handleSendPrompt(preset.prompt)}
                disabled={loading}
                className="w-full text-left p-3 rounded-xl bg-slate-900 border border-slate-850 hover:border-purple-500/40 text-xs transition-all hover:bg-slate-950 flex items-start gap-2.5"
              >
                <div className="shrink-0 mt-0.5">{preset.icon}</div>
                <span className="font-semibold">{preset.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* AI Health metrics */}
        <div className="p-3 bg-slate-950 border border-slate-850 rounded-xl space-y-1.5 text-[10px] text-slate-400">
          <div className="flex justify-between">
            <span>Orquestrador:</span>
            <span className="text-purple-400 font-bold font-mono">Gemini 3.5 Flash</span>
          </div>
          <div className="flex justify-between">
            <span>Latência média:</span>
            <span className="text-emerald-400 font-mono">1.1s</span>
          </div>
          <div className="flex justify-between">
            <span>Status da API:</span>
            <span className="text-cyan-400 font-bold font-mono">Ativo & Seguro</span>
          </div>
        </div>
      </div>

      {/* IA Chat Canvas */}
      <div className="lg:col-span-3 bg-white/50 dark:bg-slate-900/60 rounded-2xl border border-slate-205 dark:border-purple-500/10 p-5 flex flex-col justify-between backdrop-blur-md">
        
        {/* Chat header */}
        <div className="border-b border-slate-200 dark:border-slate-800 pb-3 mb-4 flex justify-between items-center text-xs">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-purple-400 animate-pulse" />
            <div>
              <h4 className="text-sm font-bold text-slate-800 dark:text-white">Assistente Estratégico AI-Growth</h4>
              <p className="text-[10px] text-slate-500">Desenvolva planos de mídia e copies com o cérebro artificial.</p>
            </div>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-400 font-bold font-mono">
            Projetista de ROI
          </span>
        </div>

        {/* Messages Stream list */}
        <div className="flex-1 overflow-y-auto space-y-5 pr-1 mb-4 h-[350px]">
          {messages.map((m) => {
            const isMe = m.role === "user";
            return (
              <div key={m.id} className={`flex items-start gap-3 max-w-[90%] ${isMe ? "ml-auto flex-row-reverse" : ""}`}>
                <div className={`p-2 rounded-xl text-white shrink-0 ${
                  isMe ? "bg-slate-800" : "bg-purple-600 shadow-md shadow-purple-650/10"
                }`}>
                  <Sparkles className="h-4 w-4" />
                </div>

                <div className="space-y-1.5 flex-1 select-text">
                  <p className="text-[10px] text-slate-400 font-mono">
                    {isMe ? "Você" : "Growth IA"} 
                    {m.simulated && <span className="text-[9px] text-pink-400 font-semibold ml-1.5">[Offline Mode]</span>}
                  </p>

                  <div className={`p-4 rounded-xl text-xs leading-relaxed space-y-2 whitespace-pre-line border ${
                    isMe 
                      ? "bg-slate-105 border-slate-200 dark:bg-slate-850 dark:border-slate-800 text-slate-800 dark:text-slate-200" 
                      : "bg-radial from-slate-900 via-slate-950 to-slate-950 border-purple-500/10 text-slate-200"
                  }`}>
                    {m.text}
                  </div>

                  {!isMe && (
                    <button 
                      onClick={() => copyToClipboard(m.text)}
                      className="text-[10px] text-purple-400 hover:text-purple-300 flex items-center gap-1 mt-1"
                    >
                      <ClipboardCopy className="h-3.5 w-3.5" /> Copiar resposta tática
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-purple-400 italic font-semibold pl-4 animate-pulse">
              <Settings className="h-4.5 w-4.5 animate-spin text-purple-400" />
              <span>Gemini processando lógica de marketing comercial...</span>
            </div>
          )}
        </div>

        {/* Input prompt bar */}
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            handleSendPrompt(inputVal);
          }} 
          className="flex gap-2 border-t border-slate-200 dark:border-slate-800 pt-4"
        >
          <input 
            type="text" 
            required
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder="Ex: Escreva um e-mail de prospecção fria de alto retorno para..."
            className="flex-1 bg-slate-100 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-850 dark:text-white focus:outline-hidden"
          />

          <button 
            type="submit"
            disabled={loading}
            className="p-3.5 bg-purple-650 hover:bg-purple-600 text-white rounded-xl transition-all shadow-md shrink-0 focus:outline-hidden disabled:opacity-50"
          >
            <Send className="h-4.5 w-4.5" />
          </button>
        </form>
      </div>
    </div>
  );
}
