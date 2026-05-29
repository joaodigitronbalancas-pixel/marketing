import { useState } from "react";
import { 
  Settings, 
  Moon, 
  Sun, 
  Globe, 
  ExternalLink,
  ShieldCheck,
  Zap,
  Key,
  Smartphone
} from "lucide-react";

interface ConfiguracoesProps {
  appName: string;
  onChangeAppName: (newName: string) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export default function ConfiguracoesModule({ appName, onChangeAppName, darkMode, onToggleDarkMode }: ConfiguracoesProps) {
  const [lang, setLang] = useState("PT-BR");
  const [apiKeySimulated, setApiKeySimulated] = useState("************************_meta2026");
  const [backupDate, setBackupDate] = useState("2026-05-29 16:00 (Automático)");
  const [pwaInstalled, setPwaInstalled] = useState(false);

  const triggerManualBackup = () => {
    alert("Backup efetuado com sucesso! Exportamos o banco Firestore (db.json) e o histórico de auditoria para o Bucket Cloud Storage.");
    const now = new Date().toLocaleString("pt-BR");
    setBackupDate(now + " (Manual)");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn" id="configuracoes-module">
      {/* Visual Customization settings Panel */}
      <div className="bg-white/50 dark:bg-slate-900/60 border border-slate-200 dark:border-purple-500/10 rounded-2xl p-5 space-y-4 backdrop-blur-md">
        <h4 className="text-xs font-bold text-slate-805 dark:text-white uppercase tracking-wider pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-1.5">
          <Sun className="h-4.5 w-4.5 text-purple-400" /> Customização de Interface
        </h4>

        <div>
          <label className="block text-xs text-slate-400 mb-1.5 font-bold">Título da Plataforma</label>
          <input
            type="text"
            value={appName}
            onChange={(e) => onChangeAppName(e.target.value)}
            className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-white font-semibold"
          />
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1.5 font-bold">Idioma Principal</label>
          <div className="flex gap-1 bg-slate-100 dark:bg-slate-950 rounded-lg p-1">
            {["PT-BR", "EN-US", "ES-ES"].map((langCode) => (
              <button
                key={langCode}
                onClick={() => setLang(langCode)}
                className={`flex-1 py-1 text-[10px] font-bold rounded-md transition-all ${
                  lang === langCode 
                    ? "bg-purple-600 text-white" 
                    : "text-slate-500 hover:text-white"
                }`}
              >
                {langCode}
              </button>
            ))}
          </div>
        </div>

        {/* Dark/Light mode switcher */}
        <div>
          <label className="block text-xs text-slate-400 mb-1.5 font-bold">Tema da Interface</label>
          <button
            onClick={onToggleDarkMode}
            className="w-full py-2.5 rounded-xl border border-slate-250 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold transition-all text-slate-700 dark:text-slate-300 flex items-center justify-center gap-2"
          >
            {darkMode ? <Sun className="h-4.5 w-4.5 text-amber-400" /> : <Moon className="h-4.5 w-4.5 text-purple-400" />}
            Ativar Modo {darkMode ? "Claro (Sun Light)" : "Escuro (Cyber Dark)"}
          </button>
        </div>
      </div>

      {/* API Integrations and Security tokens Panel */}
      <div className="bg-white/50 dark:bg-slate-900/60 border border-slate-205 dark:border-purple-500/10 rounded-2xl p-5 space-y-4 backdrop-blur-md">
        <h4 className="text-xs font-bold text-slate-805 dark:text-white uppercase tracking-wider pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-1.5">
          <Key className="h-4.5 w-4.5 text-purple-400" /> Integrações & APIs Externas
        </h4>

        <div>
          <label className="block text-xs text-slate-405 mb-1.5">Token API Meta Ads Developer</label>
          <input 
            type="password"
            value={apiKeySimulated}
            onChange={(e)=>setApiKeySimulated(e.target.value)}
            className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-801 dark:text-white"
          />
        </div>

        <div className="p-3 rounded-xl bg-slate-100/50 dark:bg-slate-950/40 border border-slate-205 dark:border-slate-800 text-xs space-y-1">
          <div className="flex justify-between font-bold text-slate-700 dark:text-slate-300">
            <span>Google Analytics:</span>
            <span className="text-emerald-400 uppercase">Conectado</span>
          </div>
          <p className="text-[10px] text-slate-500">Fluxos de conversões coletados continuamente em tempo real.</p>
        </div>

        <div className="p-3 rounded-xl bg-slate-100/50 dark:bg-slate-950/40 border border-slate-205 dark:border-slate-800 text-xs space-y-1">
          <div className="flex justify-between font-bold text-slate-700 dark:text-slate-300">
            <span>Stripe Payments SDK:</span>
            <span className="text-emerald-400 uppercase">Em Produção</span>
          </div>
          <p className="text-[10px] text-slate-500">Webhook de recorrência de assinaturas SaaS validado.</p>
        </div>
      </div>

      {/* Enterprise Reliability / Backup Panel */}
      <div className="bg-white/50 dark:bg-slate-900/60 border border-slate-205 dark:border-purple-500/10 rounded-2xl p-5 space-y-4 backdrop-blur-md flex flex-col justify-between">
        <div className="space-y-4">
          <h4 className="text-xs font-bold text-slate-805 dark:text-white uppercase tracking-wider pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-1.5">
            <ShieldCheck className="h-4.5 w-4.5 text-purple-400" /> Confiabilidade & Nuvem SaaS
          </h4>

          <div className="space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
            <p><strong>Último Backup:</strong> <span className="font-mono text-slate-800 dark:text-slate-250 text-[11px]">{backupDate}</span></p>
            <p className="text-[10px] text-slate-500 leading-relaxed">
              O sistema mantém backups lógicos rotativos de 12 horas salvas em nosso cluster Firestore principal de alta performance.
            </p>
          </div>

          <button
            type="button"
            onClick={triggerManualBackup}
            className="w-full py-2 bg-purple-600 hover:bg-purple-550 text-white font-bold rounded-xl text-xs flex justify-center items-center gap-1 shadow-md shadow-purple-600/10"
          >
            <Zap className="h-3.5 w-3.5" /> Forçar Backup Manual
          </button>
        </div>

        {/* PWA / App Install Simulator */}
        <div className="border-t border-slate-200 dark:border-slate-800 pt-4 text-center">
          <p className="text-[10px] text-slate-550 mb-2">Configure o painel em seu telemóvel Android/iOS:</p>
          <button
            onClick={() => {
              setPwaInstalled(true);
              alert("Sucesso! O SaaS Corporativo Growth HQ foi adicionado como aplicativo em sua tela de início!");
            }}
            disabled={pwaInstalled}
            className={`w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
              pwaInstalled 
                ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20" 
                : "bg-slate-800 hover:bg-slate-700 text-white border border-slate-700"
            }`}
          >
            <Smartphone className="h-4 w-4" /> 
            {pwaInstalled ? "Aplicativo Instalado (PWA)" : "Instalar no Celular"}
          </button>
        </div>
      </div>
    </div>
  );
}
