/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { GroupSelection } from '../types';
import { BICHO_GROUPS, BICHO_EMOJIS } from '../data';
import { Sparkles, RefreshCw, Trash2, CheckCircle, AlertTriangle } from 'lucide-react';

interface GroupSelectorCardProps {
  fixedSelections: GroupSelection[];
  varSelections: GroupSelection[];
  onChangeFixed: (index: number, groupNumber: number) => void;
  onChangeVar: (index: number, groupNumber: number) => void;
  onSetRandom: () => void;
  onSetSequential: () => void;
  onClear: () => void;
}

export default function GroupSelectorCard({
  fixedSelections,
  varSelections,
  onChangeFixed,
  onChangeVar,
  onSetRandom,
  onSetSequential,
  onClear
}: GroupSelectorCardProps) {

  // Check for duplicates
  const allSelectedNumbers = [
    ...fixedSelections.map(s => s.groupNumber),
    ...varSelections.map(s => s.groupNumber)
  ].filter(num => num > 0);
  
  const duplicateNumbers = allSelectedNumbers.filter(
    (item, index) => allSelectedNumbers.indexOf(item) !== index
  );
  const uniqueDuplicates = Array.from(new Set(duplicateNumbers));

  const handleGroupChange = (
    selection: GroupSelection,
    newGroupNumStr: string
  ) => {
    const num = parseInt(newGroupNumStr, 10);
    if (selection.type === 'fixed') {
      onChangeFixed(selection.index, num);
    } else {
      onChangeVar(selection.index, num);
    }
  };

  return (
    <div id="selection-card-container" className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-5 md:p-6 transition-all">
      {/* Header operations */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-5 border-b border-slate-100">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-emerald-600 animate-pulse" />
            Configuração dos 12 Grupos do Fechamento
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Defina os 5 grupos fixos (F1 a F5) e os 7 grupos variáveis (V1 a V7) para combinar de 01 a 25.
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-2">
          <button
            id="btn-set-seq"
            onClick={onSetSequential}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100/80 rounded-xl transition-all cursor-pointer shadow-sm"
            title="Preencher com os Grupos sequenciais 01 a 12 de forma rápida"
          >
            <CheckCircle className="h-4 w-4" />
            Padrão (01 a 12)
          </button>
          
          <button
            id="btn-set-random"
            onClick={onSetRandom}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-indigo-750 bg-indigo-50 hover:bg-indigo-100/80 rounded-xl transition-all cursor-pointer shadow-sm"
            title="Escolher 12 grupos aleatórios distintos de 01 a 25"
          >
            <RefreshCw className="h-4 w-4 shrink-0 transition-transform" />
            Gerar 12 Aleatórios
          </button>

          <button
            id="btn-clear-all"
            onClick={onClear}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100/80 rounded-xl transition-all cursor-pointer shadow-sm"
            title="Reiniciar todas as seleções de grupos"
          >
            <Trash2 className="h-4 w-4" />
            Limpar
          </button>
        </div>
      </div>

      {/* Warning Duplicates */}
      {uniqueDuplicates.length > 0 && (
        <div className="mb-5 flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs shadow-sm">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
          <div>
            <span className="font-bold">Alerta de Grupos Repetidos:</span> Você possui grupos repetidos (
            {uniqueDuplicates.map(num => {
              const b = BICHO_GROUPS.find(x => x.number === num);
              return `${num.toString().padStart(2, '0')} - ${b?.name}`;
            }).join(', ')}
            ). Para maximizar o fechamento matemático perfeito e evitar apostas idênticas, recomenda-se selecionar 12 grupos distintos!
          </div>
        </div>
      )}

      {/* Grid structure */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column - 5 Fixed Groups */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between border-l-4 border-emerald-500 pl-2.5 py-0.5">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
              Grupos Fixos (5)
            </h3>
            <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full select-none">
              Em todos os cartões
            </span>
          </div>
          
          <div className="space-y-3">
            {fixedSelections.map((sel) => {
              const currentBicho = BICHO_GROUPS.find(g => g.number === sel.groupNumber);
              const emoji = BICHO_EMOJIS[sel.groupNumber] || '❓';
              
              return (
                <div
                  key={sel.id}
                  className="p-3 bg-emerald-50/30 rounded-xl border border-emerald-100/70 hover:border-emerald-200 transition-all flex items-center justify-between gap-3 shadow-xs"
                >
                  <div className="flex items-center gap-2.5 grow">
                    <span className="text-xs font-extrabold text-emerald-800 bg-emerald-100/70 w-8 h-8 flex items-center justify-center rounded-lg border border-emerald-200/50 shrink-0">
                      F{sel.index + 1}
                    </span>
                    
                    {/* Select input */}
                    <select
                      id={`select-${sel.id}`}
                      value={sel.groupNumber}
                      onChange={(e) => handleGroupChange(sel, e.target.value)}
                      className="py-1.5 px-3 text-sm bg-white border border-slate-200 rounded-lg text-slate-800 font-medium focus:outline-none focus:border-emerald-500 focus:bg-white w-full cursor-pointer shadow-xs transition-colors"
                    >
                      {BICHO_GROUPS.map((g) => (
                        <option key={g.number} value={g.number}>
                          {g.number.toString().padStart(2, '0')} - {BICHO_EMOJIS[g.number]} {g.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="text-right pr-1 shrink-0">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                      Dezenas
                    </span>
                    <span className="text-[11px] text-emerald-800 font-mono font-semibold">
                      {currentBicho?.dezenas.join(', ')}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column - 7 Variable Groups */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between border-l-4 border-indigo-500 pl-2.5 py-0.5">
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
              Grupos Variáveis (7)
            </h3>
            <span className="text-[10px] bg-indigo-100 text-indigo-850 font-bold px-2 py-0.5 rounded-full select-none">
              Minuciosamente Combinados
            </span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {varSelections.map((sel) => {
              const currentBicho = BICHO_GROUPS.find(g => g.number === sel.groupNumber);
              const emoji = BICHO_EMOJIS[sel.groupNumber] || '❓';
              
              return (
                <div
                  key={sel.id}
                  className="p-3 bg-slate-50/70 rounded-xl border border-slate-200/55 hover:border-indigo-100 hover:bg-indigo-50/10 transition-all flex flex-col justify-between gap-2.5 shadow-xs"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-indigo-750 bg-indigo-100/50 w-7.5 h-7.5 flex items-center justify-center rounded-lg min-w-7.5 shrink-0 select-none">
                      V{sel.index + 1}
                    </span>
                    
                    <select
                      id={`select-${sel.id}`}
                      value={sel.groupNumber}
                      onChange={(e) => handleGroupChange(sel, e.target.value)}
                      className="py-1 px-2.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-705 font-medium focus:outline-none focus:border-indigo-400 focus:bg-white w-full cursor-pointer text-ellipsis overflow-hidden"
                    >
                      {BICHO_GROUPS.map((g) => (
                        <option key={g.number} value={g.number}>
                          {g.number.toString().padStart(2, '0')} - {BICHO_EMOJIS[g.number]} {g.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center justify-between px-1 shrink-0 pt-1 border-t border-slate-200/40 text-[10px]">
                    <span className="text-slate-400 font-bold">DEZENAS:</span>
                    <span className="font-mono text-slate-600 font-semibold">{currentBicho?.dezenas.join(' ')}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
