import { useState } from "react";
import { 
  FileText, 
  Download, 
  Sparkles, 
  ChevronRight, 
  Activity, 
  BarChart, 
  CheckCircle,
  Calendar
} from "lucide-react";

export default function RelatoriosModule() {
  const [reportType, setReportType] = useState("completo");
  const [exportProgress, setExportProgress] = useState(false);
  const [isGenerated, setIsGenerated] = useState(false);

  const triggerExport = (format: "PDF" | "Excel") => {
    setExportProgress(true);
    setTimeout(() => {
      setExportProgress(false);
      setIsGenerated(true);
      alert(`Sucesso! Seu relatório "${reportType.toUpperCase()}" foi gerado e baixado no formato ${format}.`);
    }, 1500);
  };

  return (
    <div className="space-y-6" id="relatorios-module">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-white/50 dark:bg-slate-900/60 p-5 rounded-2xl border border-slate-200 dark:border-blue-500/15 backdrop-blur-md">
        <div>
          <h3 className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
            <FileText className="h-4.5 w-4.5 text-cyan-400" />
            Central de Inteligência de Relatórios & Exportações
          </h3>
          <p className="text-xs text-slate-500 mt-1">Gere analíticos avançados de tráfego, ROI, mídias cortadas e custos operacionais.</p>
        </div>

        <div className="flex gap-2">
          <button 
            onClick={() => triggerExport("PDF")}
            disabled={exportProgress}
            className="p-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-205 rounded-xl text-xs font-bold transition-all flex items-center gap-1"
          >
            <Download className="h-4 w-4" /> Exportar PDF
          </button>
          <button 
            onClick={() => triggerExport("Excel")}
            disabled={exportProgress}
            className="p-2.5 bg-gradient-to-r from-blue-600 to-cyan-500 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer glow-blue"
          >
            <Download className="h-4 w-4" /> Baixar Planilha Excel
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Settings Parameter Panel */}
        <div className="bg-white/50 dark:bg-slate-900/60 border border-slate-200 dark:border-blue-500/15 p-5 rounded-2xl space-y-4">
          <h4 className="text-xs font-bold text-slate-805 dark:text-white uppercase tracking-wider pb-2 border-b border-slate-100 dark:border-slate-800">
            Configurar Relatório
          </h4>

          <div>
            <label className="block text-xs text-slate-400 mb-1.5">Módulo de Foco</label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-white"
            >
              <option value="completo">Relatório Completo Comercial (Tudo-em-um)</option>
              <option value="trafego">Tráfego Pago & ROI (Meta/Google Ads)</option>
              <option value="projetos">Projetos & Kanban Atividades</option>
              <option value="financeiro">Balancete Financeiro Executivo</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1.5 font-medium">Período Selecionado</label>
            <select
              className="w-full bg-slate-101 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-white"
            >
              <option>Últimos 30 dias (Maio 2026)</option>
              <option>Últimos 3 meses (Q1/Q2)</option>
              <option>Histórico Geral (2026)</option>
            </select>
          </div>

          <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs text-blue-400 font-bold space-y-1">
            <p className="flex items-center gap-1">
              <Calendar className="h-4 w-4" /> Envio Automático por E-mail
            </p>
            <p className="text-[10px] text-slate-500 font-normal">Uma cópia atualizada deste relatório será enviada à Diretoria toda segunda-feira às 08:00 AM.</p>
          </div>
        </div>

        {/* AI Analytical Insights */}
        <div className="lg:col-span-2 bg-slate-900 border border-blue-500/15 p-5 rounded-2xl flex flex-col justify-between">
          <div className="space-y-4">
            <h4 className="text-white text-xs font-bold uppercase tracking-wider pb-2 border-b border-slate-800 flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-cyan-400 animate-spin" />
              Insights Analíticos por IA (IA-Growth Summarize)
            </h4>

            {exportProgress ? (
              <div className="py-12 text-center text-slate-400 animate-pulse">
                Sincronizando banco de dados do Firestore para analisar métricas...
              </div>
            ) : (
              <div className="space-y-4 text-xs text-slate-300 leading-relaxed font-mono">
                <p>
                  📍 **MÉTRICA CHAVE**: Nossas campanhas do **Google Ads** exibiram um aumento de **14% na taxa de conversão** em comparação ao mês anterior, impulsionadas pelo rebranding tático.
                </p>
                <p>
                  📍 **RECOMENDAÇÃO DE INVESTIMENTO**: Realocar orçamentos do TikTok (ROI de 1.9x) para o Instagram Reels Orgânicos (ROI de 8.5x) para otimizar os custos gerais de marketing de tráfego.
                </p>
                <p>
                  📍 **PRODUTIVIDADE DE PROJETOS**: Editores Multimídia entregaram criativos 4 dias antes do deadline estipulado na timeline do Kanban, acelerando o tempo de aprovação.
                </p>
              </div>
            )}
          </div>

          {isGenerated && (
            <div className="mt-4 flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs">
              <CheckCircle className="h-4.5 w-4.5" /> Último Relatório Processado Prontinho para Auditoria.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
