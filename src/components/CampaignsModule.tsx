import React, { useState } from "react";
import { 
  TrendingUp, 
  Plus, 
  BarChart4, 
  ExternalLink, 
  DollarSign, 
  Flame, 
  Sparkles, 
  Activity, 
  Target,
  Play,
  Pause,
  Shuffle
} from "lucide-react";
import { Campaign } from "../types";

interface CampaignsModuleProps {
  campaigns: Campaign[];
  onAddCampaign: (newCamp: Campaign) => void;
  onUpdateCampaign: (id: string, updatedCamp: Campaign) => void;
}

export default function CampaignsModule({ campaigns, onAddCampaign, onUpdateCampaign }: CampaignsModuleProps) {
  const [platformFilter, setPlatformFilter] = useState<string>("all");
  const [isAddingCampaign, setIsAddingCampaign] = useState(false);

  // New Campaign state
  const [newName, setNewName] = useState("");
  const [newPlatform, setNewPlatform] = useState<Campaign["platform"]>("Meta Ads");
  const [newBudget, setNewBudget] = useState(5000);
  const [newRoi, setNewRoi] = useState(3.5);

  // Calculator states
  const [calcBudget, setCalcBudget] = useState(2500);
  const [calcCPL, setCalcCPL] = useState(6.50);
  const [calcCVR, setCalcCVR] = useState(12); // e.g. 12% lead-to-client conversion

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const newCamp: Campaign = {
      id: "camp-" + Date.now(),
      name: newName,
      platform: newPlatform,
      status: "active",
      budget: newBudget,
      spent: 0,
      roi: newRoi,
      leads: 0,
      clicks: 0,
      impressions: 0,
      conversions: 0,
      startDate: new Date().toISOString().split("T")[0],
      endDate: "2026-06-30"
    };

    onAddCampaign(newCamp);
    setNewName("");
    setIsAddingCampaign(false);
  };

  const toggleCampaignStatus = (id: string, currentStatus: Campaign["status"]) => {
    const nextStatus: Campaign["status"] = currentStatus === "active" ? "paused" : "active";
    const found = campaigns.find(c => c.id === id);
    if (found) {
      onUpdateCampaign(id, { ...found, status: nextStatus });
    }
  };

  const optimizeCampaignRoi = (id: string) => {
    const found = campaigns.find(c => c.id === id);
    if (found) {
      const currentRoi = found.roi;
      // Growth optimization boost
      const optimizedRoi = Number((currentRoi * 1.15).toFixed(2));
      const optimizedLeads = Math.round(found.leads * 1.08);
      onUpdateCampaign(id, { 
        ...found, 
        roi: optimizedRoi,
        leads: optimizedLeads
      });
      alert(`Otimizador IA: Campanha "${found.name}" analisada! Realocamos lances dinâmicos. ROI otimizado de ${currentRoi}x para ${optimizedRoi}x!`);
    }
  };

  const filteredCampaigns = platformFilter === "all" 
    ? campaigns 
    : campaigns.filter(c => c.platform === platformFilter);

  // Totals calculations
  const totalBudget = filteredCampaigns.reduce((acc, c) => acc + c.budget, 0);
  const totalSpent = filteredCampaigns.reduce((acc, c) => acc + c.spent, 0);
  const averageRoi = filteredCampaigns.length > 0 
    ? Number((filteredCampaigns.reduce((acc, c) => acc + c.roi, 0) / filteredCampaigns.length).toFixed(2)) 
    : 0;

  // Lead Conversion calculator
  const calcEstimatedLeads = Math.round(calcBudget / calcCPL);
  const calcEstimatedSales = Math.round(calcEstimatedLeads * (calcCVR / 100));

  return (
    <div className="space-y-6" id="campaigns-module">
      {/* Filtering and Actions header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white/50 dark:bg-slate-900/60 p-4 rounded-xl border border-slate-205 dark:border-purple-500/10 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Filtrar por Rede:</label>
          <div className="flex flex-wrap gap-1">
            {["all", "Meta Ads", "Google Ads", "TikTok Ads", "Instagram", "YouTube"].map((plat) => (
              <button
                key={plat}
                onClick={() => setPlatformFilter(plat)}
                className={`px-3 py-1 text-xs rounded-lg transition-all ${
                  platformFilter === plat 
                    ? "bg-purple-600 text-white font-semibold" 
                    : "bg-slate-100 dark:bg-slate-950 text-slate-500 dark:text-slate-400 hover:text-white"
                }`}
              >
                {plat === "all" ? "Todas as Redes" : plat}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={() => setIsAddingCampaign(true)}
          className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-lg shadow-purple-600/20 transition-all"
        >
          <Plus className="h-4 w-4" /> Criar anúncio
        </button>
      </div>

      {/* Campaigns Grid Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 text-white p-5 rounded-2xl border border-purple-500/10 flex items-center justify-between">
          <div>
            <h4 className="text-xs text-purple-300 font-mono tracking-wider font-bold">ORÇAMENTO DE CAMPANHA</h4>
            <h3 className="text-2xl font-black mt-2">R$ {totalBudget.toLocaleString()}</h3>
            <p className="text-[10px] text-slate-400 mt-1">Gasto total: R$ {totalSpent.toLocaleString()}</p>
          </div>
          <div className="p-3 bg-purple-500/10 text-purple-400 rounded-xl">
            <DollarSign className="h-6 w-6" />
          </div>
        </div>

        <div className="bg-slate-900 text-white p-5 rounded-2xl border border-purple-500/10 flex items-center justify-between">
          <div>
            <h4 className="text-xs text-cyan-300 font-mono tracking-wider font-bold">RETORNO MÉDIO (ROI)</h4>
            <h3 className="text-2xl font-black mt-2">{averageRoi}x</h3>
            <p className="text-[10px] text-slate-400 mt-1">Eficiência de conversor de criativo</p>
          </div>
          <div className="p-3 bg-cyan-500/10 text-cyan-400 rounded-xl">
            <TrendingUp className="h-6 w-6 animate-pulse" />
          </div>
        </div>

        <div className="bg-slate-900 text-white p-5 rounded-2xl border border-purple-500/10 flex items-center justify-between">
          <div>
            <h4 className="text-xs text-rose-300 font-mono tracking-wider font-bold">TOTAL LEADS B2B/B2C</h4>
            <h3 className="text-2xl font-black mt-2">
              {filteredCampaigns.reduce((acc, c) => acc + c.leads, 0).toLocaleString()}
            </h3>
            <p className="text-[10px] text-slate-400 mt-1">Conversões diretas integradas</p>
          </div>
          <div className="p-3 bg-rose-500/10 text-rose-400 rounded-xl">
            <Target className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Campaign cards container */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredCampaigns.map((camp) => {
          const cpc = camp.clicks > 0 ? Number((camp.spent / camp.clicks).toFixed(2)) : 0;
          const ctr = camp.impressions > 0 ? Number(((camp.clicks / camp.impressions) * 100).toFixed(2)) : 0;
          
          return (
            <div 
              key={camp.id} 
              className="bg-white/50 dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-purple-500/10 p-5 space-y-4 hover:border-purple-500/30 transition-all shadow-xs"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                    {camp.name}
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-0.5 font-mono">ID da Campanha: {camp.id}</p>
                </div>
                <span className={`px-2 py-0.5 rounded-md text-[9px] font-black tracking-wider uppercase bg-purple-500/10 text-purple-400 border border-purple-500/20`}>
                  {camp.platform}
                </span>
              </div>

              {/* Stats parameters */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-100/50 dark:bg-slate-1000/40 p-3 rounded-xl border border-slate-150 dark:border-slate-850">
                <div>
                  <p className="text-[10px] text-slate-400 font-semibold uppercase">Orçamento</p>
                  <p className="text-xs font-bold text-slate-800 dark:text-white mt-1">R$ {camp.budget.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-semibold uppercase">Gasto</p>
                  <p className="text-xs font-bold text-slate-800 dark:text-white mt-1">R$ {camp.spent.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-semibold uppercase">ROI</p>
                  <p className="text-xs font-bold text-emerald-400 font-mono mt-1">{camp.roi}x</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 font-semibold uppercase">CTR</p>
                  <p className="text-xs font-bold text-slate-800 dark:text-white font-mono mt-1">{ctr}%</p>
                </div>
              </div>

              {/* Progress visual bar */}
              <div>
                <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                  <span>Execução do Budget (Orçamento consumido)</span>
                  <span className="font-mono">{Math.round((camp.spent / (camp.budget || 1)) * 100)}%</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-950 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-linear-to-r from-purple-600 to-cyan-405 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, Math.round((camp.spent / (camp.budget || 1)) * 100))}%` }}
                  ></div>
                </div>
              </div>

              {/* Detailed metrics box */}
              <div className="grid grid-cols-3 gap-2 text-center text-[10px] text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-850 pt-3">
                <div>
                  <p className="font-bold text-slate-800 dark:text-slate-350">{camp.impressions.toLocaleString() || "12.000"}</p>
                  <p className="text-[9px]">Impressões</p>
                </div>
                <div>
                  <p className="font-bold text-slate-800 dark:text-slate-355">{camp.clicks.toLocaleString() || "1.240"}</p>
                  <p className="text-[9px]">Cliques</p>
                </div>
                <div>
                  <p className="font-bold text-slate-800 dark:text-slate-305 font-mono">R$ {cpc}</p>
                  <p className="text-[9px]">CPC Médio</p>
                </div>
              </div>

              {/* Operational campaign action buttons */}
              <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-950/40 p-2.5 rounded-lg border border-slate-100 dark:border-slate-850">
                <div className="flex items-center gap-2">
                  <span className={`inline-block h-2 w-2 rounded-full ${camp.status === "active" ? "bg-emerald-400 animate-pulse" : "bg-slate-500"}`}></span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 capitalize">Campanha {camp.status === "active" ? "Ativa" : "Pausada"}</span>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => toggleCampaignStatus(camp.id, camp.status)}
                    className="p-1 px-2 text-[10px] font-bold rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-550 dark:text-slate-300 transition-all flex items-center gap-1"
                  >
                    {camp.status === "active" ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                    {camp.status === "active" ? "Pausar" : "Reativar"}
                  </button>
                  <button
                    onClick={() => optimizeCampaignRoi(camp.id)}
                    className="p-1 px-2.5 text-[10px] font-bold rounded-md bg-purple-600 hover:bg-purple-550 text-white transition-all flex items-center gap-1 shadow-md shadow-purple-600/10"
                  >
                    <Sparkles className="h-3 w-3 animate-bounce" /> Otimizar IA
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Simulator / Lead Calculator ROI Widget */}
      <div className="bg-slate-900 border border-purple-500/10 p-6 rounded-2xl">
        <div className="flex flex-col lg:flex-row gap-6 justify-between items-start lg:items-center">
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
              <Activity className="h-4 w-4 text-purple-400 animate-pulse" />
              Simulador Inteligente Predictor de ROI & Clientes
            </h4>
            <p className="text-xs text-slate-400 max-w-lg">
              Insira o orçamento alocado simulado e custos para prever a atratividade comercial de contatos na sua agência.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full lg:w-auto">
            <div>
              <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1">Budget Previsto</label>
              <input 
                type="number" 
                value={calcBudget}
                onChange={(e)=>setCalcBudget(Number(e.target.value))}
                className="w-full sm:w-28 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1">Custo por Lead (CPL)</label>
              <input 
                type="number" 
                step="0.5"
                value={calcCPL}
                onChange={(e)=>setCalcCPL(Number(e.target.value))}
                className="w-full sm:w-28 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1">CVR Comercial (%)</label>
              <input 
                type="number" 
                value={calcCVR}
                onChange={(e)=>setCalcCVR(Number(e.target.value))}
                className="w-full sm:w-28 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
              />
            </div>
          </div>
        </div>

        {/* Dynamic calculation results */}
        <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-slate-800">
          <div className="bg-slate-950 p-3 rounded-xl">
            <p className="text-[10px] text-slate-500 uppercase font-mono">Leads Estimados</p>
            <h5 className="text-lg font-black text-purple-400 mt-1">{calcEstimatedLeads} contatos</h5>
          </div>
          <div className="bg-slate-950 p-3 rounded-xl">
            <p className="text-[10px] text-slate-500 uppercase font-mono font-bold">Vendas Projetadas</p>
            <h5 className="text-lg font-black text-cyan-405 mt-1">{calcEstimatedSales} assinantes</h5>
          </div>
          <div className="bg-slate-950 p-3 rounded-xl">
            <p className="text-[10px] text-slate-500 uppercase font-mono">Custo de Aquisição (CAC)</p>
            <h5 className="text-lg font-black text-slate-200 mt-1">R$ {(calcBudget / (calcEstimatedSales || 1)).toFixed(2)}</h5>
          </div>
          <div className="bg-slate-950 p-3 rounded-xl">
            <p className="text-[10px] text-slate-500 uppercase font-mono">Potencial de Faturamento</p>
            <h5 className="text-lg font-black text-emerald-400 mt-1">R$ {(calcEstimatedSales * 1800).toLocaleString()}</h5>
          </div>
        </div>
      </div>

      {/* Campaign adding modal */}
      {isAddingCampaign && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-purple-500/20 p-6 max-w-md w-full space-y-4">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Criar Anúncio / Campanha Comercial</h3>
            <form onSubmit={handleCreateCampaign} className="space-y-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Nome da Campanha</label>
                <input 
                  type="text" 
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Ex: Lançamento E-commerce de Inverno"
                  className="w-full bg-slate-105 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-850 dark:text-white focus:outline-hidden"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Plataforma de Rede</label>
                <select
                  value={newPlatform}
                  onChange={(e) => setNewPlatform(e.target.value as any)}
                  className="w-full bg-slate-105 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-800 dark:text-white"
                >
                  <option value="Meta Ads">Meta Ads</option>
                  <option value="Google Ads">Google Ads</option>
                  <option value="TikTok Ads">TikTok Ads</option>
                  <option value="Instagram">Instagram (Orgânico / Influencer)</option>
                  <option value="YouTube">YouTube Ads</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Orçamento Alocado</label>
                  <input 
                    type="number" 
                    required
                    value={newBudget}
                    onChange={(e) => setNewBudget(Number(e.target.value))}
                    className="w-full bg-slate-105 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-850 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">ROI Alvo da Lançadora (ex: 3.5)</label>
                  <input 
                    type="number" 
                    step="0.1"
                    required
                    value={newRoi}
                    onChange={(e) => setNewRoi(Number(e.target.value))}
                    className="w-full bg-slate-105 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-850 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddingCampaign(false)}
                  className="px-4 py-2 hover:bg-slate-100 text-slate-500 rounded-lg text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-650 text-white rounded-lg text-xs font-bold"
                >
                  Confirmar Campanha
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
