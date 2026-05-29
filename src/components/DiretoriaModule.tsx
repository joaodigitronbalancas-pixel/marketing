import { useState } from "react";
import { 
  ShieldAlert, 
  TrendingUp, 
  BarChart4, 
  DollarSign, 
  Target, 
  ChevronRight, 
  Cpu, 
  PieChart as PieIcon, 
  Coins 
} from "lucide-react";
import { FinancialTransaction, UserRole } from "../types";

interface DiretoriaModuleProps {
  currentUserRole: UserRole;
  financials: FinancialTransaction[];
}

export default function DiretoriaModule({ currentUserRole, financials }: DiretoriaModuleProps) {
  const [strategicGoals, setStrategicGoals] = useState([
    { id: 1, title: "Faturamento Mensal", target: 50000, current: 36000, unit: "R$" },
    { id: 2, title: "CAC Médio da Agência", target: 450, current: 520, unit: "R$", invert: true },
    { id: 3, title: "Taxa de Churn de Contratos", target: 2, current: 1.8, unit: "%", invert: true },
    { id: 4, title: "LTV (Lifetime Value) de Clientes", target: 15000, current: 16800, unit: "R$" }
  ]);

  const [competitorBrand, setCompetitorBrand] = useState("MarketingCorp");
  const [marketAnalysisAnswer, setMarketAnalysisAnswer] = useState("");
  const [analyzingMarket, setAnalyzingMarket] = useState(false);

  const isRestricted = currentUserRole !== "Super Admin" && currentUserRole !== "Diretoria";

  const totalRevenuePaid = financials
    .filter(f => f.type === "receivable" && f.status === "paid")
    .reduce((acc, curr) => acc + curr.value, 0);

  const totalExpensePaid = financials
    .filter(f => f.type === "payable" && f.status === "paid")
    .reduce((acc, curr) => acc + curr.value, 0);

  const netCashFlow = totalRevenuePaid - totalExpensePaid;

  const simulateMarketIntelligence = () => {
    if (!competitorBrand.trim()) return;
    setAnalyzingMarket(true);
    setTimeout(() => {
      setAnalyzingMarket(false);
      setMarketAnalysisAnswer(`### 📊 Relatório Tático de Inteligência de Mercado vs "${competitorBrand}"
      
1. **Diferencial de ROI**: Nossa agência atinge um ROI médio de 4.1x vs 3.2x estimado deles.
2. **Distribuição de Mídia**: Eles investem fortemente em TikTok Ads orgânicos. Recomendo mantermos liderança no Google Ads e Reels pagos.
3. **Ponto de Entrada**: Clientes deles reclamam de falta de automação. Vamos destacar nossa IA embarcada de criação nos próximos pitches de vendas.`);
    }, 1200);
  };

  if (isRestricted) {
    return (
      <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-8 rounded-2xl flex flex-col items-center justify-center text-center space-y-4 max-w-lg mx-auto my-12 shadow-md">
        <ShieldAlert className="h-14 w-14 text-red-500 animate-pulse" />
        <h3 className="text-lg font-black tracking-wide uppercase">🔒 ÁREA DE ACESSO RESTRITO</h3>
        <p className="text-sm leading-relaxed text-slate-400">
          Seu perfil atual de colaborador (<strong>{currentUserRole}</strong>) não possui credenciais suficientes para ingressar neste painel executivo. Entre em contato com a Diretoria ou com o Super Admin Master.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6" id="diretoria-module">
      {/* Title Header */}
      <div className="flex justify-between items-center bg-radial from-slate-900 to-slate-950 p-6 rounded-2xl border border-purple-500/20">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            📊 Sala de Situação Estratégica & Governança SaaS
          </h2>
          <p className="text-xs text-slate-400 mt-1">Dados confidenciais protegidos por criptografia de dados local.</p>
        </div>
        <span className="text-[10px] bg-purple-500/20 border border-purple-500/30 text-purple-400 font-bold px-3 py-1 rounded-full uppercase tracking-wider">
          Diretoria Executiva
        </span>
      </div>

      {/* Financial KPIs row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-slate-900/60 border border-purple-500/10 p-5 rounded-2xl">
          <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Entradas Faturadas</p>
          <h3 className="text-2xl font-black text-emerald-400 mt-2">R$ {totalRevenuePaid.toLocaleString()}</h3>
          <span className="text-[10px] text-slate-400 mt-1 block">Receitas efetivas em conta</span>
        </div>

        <div className="bg-slate-900/60 border border-purple-500/10 p-5 rounded-2xl">
          <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Despesas Efetivadas</p>
          <h3 className="text-2xl font-black text-rose-400 mt-2">R$ {totalExpensePaid.toLocaleString()}</h3>
          <span className="text-[10px] text-slate-400 mt-1 block">Custos de infraestrutura e serviços</span>
        </div>

        <div className="bg-slate-900/60 border border-purple-500/10 p-5 rounded-2xl">
          <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Saldo Líquido em Caixa</p>
          <h3 className="text-2xl font-black text-cyan-404 mt-2">R$ {netCashFlow.toLocaleString()}</h3>
          <span className="text-[10px] text-emerald-405 mt-1 font-semibold block">Margem operacional: {Math.round((netCashFlow / (totalRevenuePaid || 1)) * 100)}%</span>
        </div>

        <div className="bg-slate-900/60 border border-purple-500/10 p-5 rounded-2xl">
          <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Valuation Estimado</p>
          <h3 className="text-2xl font-black text-purple-400 mt-2">R$ {(netCashFlow * 12).toLocaleString()}</h3>
          <span className="text-[10px] text-slate-400 mt-1 block">Múltiplo de faturamento anual</span>
        </div>
      </div>

      {/* Strategic KPIs Goal Monitor */}
      <div className="bg-white/50 dark:bg-slate-900/60 border border-slate-200 dark:border-purple-500/10 p-5 rounded-2xl">
        <h4 className="text-sm font-bold text-slate-805 dark:text-white mb-4 flex items-center gap-1.5 pb-2 border-b border-slate-100 dark:border-slate-800">
          <Target className="h-4.5 w-4.5 text-purple-400" />
          Acompanhamento das Metas do Trimestre (OKR)
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {strategicGoals.map((g) => {
            let percent = 0;
            if (g.invert) {
              // Less is better (e.g. Churn, CAC)
              percent = Math.min(100, Math.round((g.target / g.current) * 100));
            } else {
              percent = Math.min(100, Math.round((g.current / g.target) * 100));
            }

            return (
              <div key={g.id} className="p-4 bg-slate-100/50 dark:bg-slate-950/40 border border-slate-205 dark:border-slate-850 rounded-xl space-y-3">
                <div className="flex justify-between items-start text-xs">
                  <div>
                    <h5 className="font-bold text-slate-800 dark:text-slate-200">{g.title}</h5>
                    <p className="text-[10px] text-slate-400">Meta: {g.unit} {g.target.toLocaleString()}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono leading-none ${percent >= 100 ? "bg-emerald-500/15 text-emerald-400" : "bg-purple-500/15 text-purple-400"}`}>
                    {percent}% Atingido
                  </span>
                </div>

                <div className="w-full bg-slate-200 dark:bg-slate-900 h-2.5 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-300 ${percent >= 100 ? "bg-emerald-500" : "bg-purple-500"}`}
                    style={{ width: `${percent}%` }}
                  ></div>
                </div>

                <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                  <span>Atual: {g.unit} {g.current.toLocaleString()}</span>
                  <span>{g.invert ? "Menor melhor" : "Maior melhor"}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Competitor Intelligence */}
      <div className="bg-slate-900 border border-purple-500/10 p-6 rounded-2xl flex flex-col md:flex-row gap-6">
        <div className="md:w-1/3 space-y-3 shrink-0">
          <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
            <Cpu className="h-4 w-4 text-purple-400 animate-pulse" />
            Análise Inteligente de Concorrência
          </h4>
          <p className="text-xs text-slate-400">
            Digite o nome de uma agência ou marca concorrente para efetuar uma varredura tática e comparar ofertas.
          </p>

          <div className="space-y-2.5">
            <input 
              type="text" 
              value={competitorBrand}
              onChange={(e)=>setCompetitorBrand(e.target.value)}
              placeholder="Ex: MarketingCorp"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
            />
            <button
              onClick={simulateMarketIntelligence}
              disabled={analyzingMarket}
              className="w-full py-2 bg-gradient-to-r from-purple-600 to-cyan-500 text-white font-bold rounded-xl text-xs"
            >
              {analyzingMarket ? "Processando lógicas..." : "Processar Benchmarking"}
            </button>
          </div>
        </div>

        <div className="flex-1 bg-slate-950/60 border border-slate-850 p-4 rounded-xl min-h-[140px] text-xs leading-relaxed text-slate-350">
          {marketAnalysisAnswer ? (
            <div className="whitespace-pre-line text-slate-300 font-mono">
              {marketAnalysisAnswer}
            </div>
          ) : (
            <div className="text-center py-8 text-slate-500 italic">
              Aguardando solicitação para benchmarking comercial de marca.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
