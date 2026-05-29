import React, { useState } from "react";
import { 
  DollarSign, 
  Plus, 
  CheckCircle, 
  XCircle, 
  Activity, 
  TrendingUp, 
  QrCode,
  CreditCard,
  Target
} from "lucide-react";
import { FinancialTransaction } from "../types";

interface FinanceiroModuleProps {
  financials: FinancialTransaction[];
  onAddTransaction: (newTrans: FinancialTransaction) => void;
  onUpdateTransaction: (id: string, updatedTrans: FinancialTransaction) => void;
}

export default function FinanceiroModule({ financials, onAddTransaction, onUpdateTransaction }: FinanceiroModuleProps) {
  const [filterType, setFilterType] = useState<"all" | "receivable" | "payable">("all");
  const [isAddingInvoice, setIsAddingInvoice] = useState(false);
  const [showPixModal, setShowPixModal] = useState(false);
  const [selectedTx, setSelectedTx] = useState<FinancialTransaction | null>(null);

  // New Transaction Form states
  const [desc, setDesc] = useState("");
  const [value, setValue] = useState(2500);
  const [type, setType] = useState<"receivable" | "payable">("receivable");
  const [category, setCategory] = useState("Assinatura");
  const [dueDate, setDueDate] = useState("2026-06-10");

  const handleCreateTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!desc.trim()) return;

    const newTx: FinancialTransaction = {
      id: "fin-" + Date.now(),
      type,
      description: desc,
      category,
      value,
      status: "pending",
      dueDate
    };

    onAddTransaction(newTx);
    setDesc("");
    setIsAddingInvoice(false);
  };

  const markAsPaid = (id: string, method?: string) => {
    const found = financials.find(f => f.id === id);
    if (found) {
      onUpdateTransaction(id, { 
        ...found, 
        status: "paid",
        paymentMethod: method || "Transferência Bancária" 
      });
      alert(`Sucesso! Transação "${found.description}" foi liquidada e dada como PAGA no caixa.`);
    }
  };

  const filtered = filterType === "all" 
    ? financials 
    : financials.filter(f => f.type === filterType);

  return (
    <div className="space-y-6" id="financeiro-module">
      {/* Filtering and Actions header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white/50 dark:bg-slate-900/60 p-4 rounded-xl border border-slate-205 dark:border-purple-500/10 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-xs font-bold text-slate-500 dark:text-slate-450">Listar Transações:</label>
          <div className="flex gap-1">
            <button
              onClick={() => setFilterType("all")}
              className={`px-3 py-1 text-xs rounded-lg transition-all ${
                filterType === "all" ? "bg-purple-600 text-white" : "text-slate-500 hover:text-white"
              }`}
            >
              Todas
            </button>
            <button
              onClick={() => setFilterType("receivable")}
              className={`px-3 py-1 text-xs rounded-lg transition-all ${
                filterType === "receivable" ? "bg-purple-600 text-white" : "text-slate-500 hover:text-white"
              }`}
            >
              Contas a Receber
            </button>
            <button
              onClick={() => setFilterType("payable")}
              className={`px-3 py-1 text-xs rounded-lg transition-all ${
                filterType === "payable" ? "bg-purple-600 text-white" : "text-slate-500 hover:text-white"
              }`}
            >
              Contas a Pagar
            </button>
          </div>
        </div>

        <button
          onClick={() => setIsAddingInvoice(true)}
          className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-lg shadow-purple-650/20"
        >
          <Plus className="h-4 w-4" /> Registrar Lançamento
        </button>
      </div>

      {/* Ledger Table */}
      <div className="bg-white/50 dark:bg-slate-900/60 border border-slate-205 dark:border-purple-500/10 rounded-2xl p-5 backdrop-blur-md">
        <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-1.5 pb-2 border-b border-slate-100 dark:border-slate-800">
          <TrendingUp className="h-4.5 w-4.5 text-purple-400" />
          Livro Razão & Transações Ativas do Módulo Financeiro
        </h4>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-150 dark:border-slate-800 text-slate-505 font-bold bg-slate-100/40 dark:bg-slate-950/40">
                <th className="p-3">Descrição do Lançamento</th>
                <th className="p-3">Categoria</th>
                <th className="p-3">Vencimento</th>
                <th className="p-3">Natureza</th>
                <th className="p-3">Valor</th>
                <th className="p-3">Status Caixa</th>
                <th className="p-3 text-right">Método / Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150 dark:divide-slate-800/40">
              {filtered.map((tx) => {
                const isPaid = tx.status === "paid";
                const isReceivable = tx.type === "receivable";
                const badgeColor = isPaid 
                  ? "bg-emerald-500/15 text-emerald-400" 
                  : "bg-amber-500/15 text-amber-400";
                
                return (
                  <tr key={tx.id} className="hover:bg-slate-100/20 dark:hover:bg-slate-850/20">
                    <td className="p-3 font-semibold text-slate-800 dark:text-slate-200">
                      {tx.description}
                    </td>
                    <td className="p-3 text-slate-500">
                      {tx.category}
                    </td>
                    <td className="p-3 font-mono text-slate-400">
                      {tx.dueDate}
                    </td>
                    <td className="p-3 font-semibold">
                      <span className={isReceivable ? "text-cyan-400" : "text-rose-400"}>
                        {isReceivable ? "Entrada (+)" : "Saída (-)"}
                      </span>
                    </td>
                    <td className="p-3 font-bold text-slate-800 dark:text-white font-mono">
                      R$ {tx.value.toLocaleString()}
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${badgeColor}`}>
                        {tx.status === "paid" ? "Concluído / Pago" : "Pendente"}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      {isPaid ? (
                        <span className="text-[10px] text-slate-400 font-medium">Liquidado via: {tx.paymentMethod}</span>
                      ) : (
                        <div className="flex gap-1.5 justify-end">
                          <button
                            onClick={() => {
                              setSelectedTx(tx);
                              setShowPixModal(true);
                            }}
                            className="p-1 px-2.5 rounded-md border border-purple-500/20 text-[10px] hover:bg-purple-600/15 text-purple-400 font-bold transition-all flex items-center gap-1"
                          >
                            <QrCode className="h-3 w-3" /> Pagar com PIX
                          </button>
                          <button
                            onClick={() => markAsPaid(tx.id, "Cartão de Crédito")}
                            className="p-1 px-2.5 rounded-md border border-cyan-500/20 text-[10px] hover:bg-cyan-550/15 text-cyan-404 font-bold transition-all flex items-center gap-1"
                          >
                            <CreditCard className="h-3 w-3" /> Pagar com Cartão
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Adding Bill / Entry Modal */}
      {isAddingInvoice && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-purple-500/20 p-6 max-w-md w-full space-y-4">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Registrar Lançamento de Caixa</h3>
            <form onSubmit={handleCreateTransaction} className="space-y-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Descrição</label>
                <input 
                  type="text" 
                  required
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  placeholder="Ex: Assinatura Anual Servidor Vercel Enterprise"
                  className="w-full bg-slate-105 dark:bg-slate-950 border border-slate-205 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-850 dark:text-white focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Natureza do Fluxo</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as any)}
                    className="w-full bg-slate-105 dark:bg-slate-950 border border-slate-205 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-800 dark:text-white"
                  >
                    <option value="receivable">Entrada de Receita (Contas a Receber)</option>
                    <option value="payable">Saída de Gasto (Contas a Pagar)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Categoria de Lançamento</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-slate-105 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-800 dark:text-white"
                  >
                    <option value="Assinatura">Assinatura Mensal SaaS</option>
                    <option value="Serviço">Serviço de Tráfego / Setup</option>
                    <option value="Infraestrutura">Infraestrutura em Nuvem</option>
                    <option value="Recursos Humanos">Equipe Interna / Recursos Humanos</option>
                    <option value="Ferramental">Ferramentas de Multimídia</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Valor Unitário (R$)</label>
                  <input 
                    type="number" 
                    required
                    value={value}
                    onChange={(e) => setValue(Number(e.target.value))}
                    className="w-full bg-slate-105 dark:bg-slate-950 border border-slate-205 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-850 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Prazo de Vencimento</label>
                  <input 
                    type="date" 
                    required
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full bg-slate-105 dark:bg-slate-950 border border-slate-205 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-850 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddingInvoice(false)}
                  className="px-4 py-2 hover:bg-slate-100 text-slate-500 rounded-lg text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-650 text-white rounded-lg text-xs font-bold"
                >
                  Confirmar Lançamento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PIX Payment Simulation Modal */}
      {showPixModal && selectedTx && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-purple-500/20 p-6 max-w-sm w-full text-center space-y-4">
            <h3 className="text-base font-bold text-slate-810 dark:text-white">Pagamento Instantâneo PIX</h3>
            <p className="text-xs text-slate-500">Escaneie o QR Code abaixo no aplicativo do seu banco para pagar o valor de:</p>
            
            <p className="text-lg font-black text-purple-400 font-mono">R$ {selectedTx.value.toLocaleString()}</p>

            {/* Simulated interactive QR Code */}
            <div className="w-40 h-40 bg-white p-3 rounded-xl border border-slate-200 mx-auto flex items-center justify-center">
              <div className="w-full h-full bg-slate-100 flex flex-col justify-center items-center text-xs text-slate-400 border border-dashed border-slate-300 font-mono">
                <QrCode className="h-10 w-10 text-purple-650 animate-pulse" />
                <span>QR CODE PIX ATIVO</span>
              </div>
            </div>

            <p className="text-[10px] text-slate-400 font-mono break-all leading-relaxed p-2 bg-slate-100 dark:bg-slate-950 rounded border border-slate-200 dark:border-slate-850">
              00020101021226850014BR.GOV.BCB.PIX2563faturamento.saas.agency.growthhq.com
            </p>

            <div className="flex flex-col gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowPixModal(false);
                  markAsPaid(selectedTx.id, "PIX Instantâneo");
                }}
                className="w-full py-2 bg-purple-650 hover:bg-purple-600 text-white font-bold rounded-lg text-xs"
              >
                Simular Pagamento Confirmado
              </button>
              <button
                type="button"
                onClick={() => setShowPixModal(false)}
                className="w-full py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 rounded-lg text-xs"
              >
                Fechar / Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
