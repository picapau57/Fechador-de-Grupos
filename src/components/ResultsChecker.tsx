/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { GroupSelection, Modalidade } from '../types';
import { Trophy, CheckCircle, Sparkles } from 'lucide-react';
import { BICHO_GROUPS, BICHO_EMOJIS } from '../data';

interface ResultsCheckerProps {
  checkerGroups: [string, string, string, string, string]; // string representation for input state
  onGroupChange: (idx: number, val: string) => void;
  fixedSelections: GroupSelection[];
  varSelections: GroupSelection[];
  onClearChecker: () => void;
  activeModalidade: Modalidade;
  stats: {
    quadras: number;
    ternos: number;
    duques: number;
    hitsPerGame: Record<number, number>;
    isInterpreting: boolean;
  };
}

export default function ResultsChecker({
  checkerGroups,
  onGroupChange,
  fixedSelections,
  varSelections,
  onClearChecker,
  activeModalidade,
  stats
}: ResultsCheckerProps) {

  // Check if any of these drawn groups match our configured 12 groups
  const getMatchLabel = (gNum: number) => {
    if (gNum <= 0 || isNaN(gNum)) return null;
    
    const fixedMatch = fixedSelections.find(s => s.groupNumber === gNum);
    if (fixedMatch) {
      return { label: `Fixo F${fixedMatch.index + 1}`, color: 'bg-emerald-100 text-emerald-800 border-emerald-300' };
    }
    
    const varMatch = varSelections.find(s => s.groupNumber === gNum);
    if (varMatch) {
      return { label: `Var V${varMatch.index + 1}`, color: 'bg-indigo-100 text-indigo-850 border-indigo-300' };
    }
    
    return null;
  };

  const hasAnyNumber = checkerGroups.some(g => g.trim() !== '');
  const isQuadraMode = activeModalidade !== 'terno_1_2';

  return (
    <div id="results-checker-container" className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-5 md:p-6 transition-all">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
            <Trophy className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-950 tracking-tight">Conferidor de Resultados (01 a 25)</h2>
            <p className="text-xs text-slate-500 mt-0.5">Informe os 5 grupos sorteados para conferir seus jogos de forma simultânea.</p>
          </div>
        </div>

        {hasAnyNumber && (
          <button
            id="clear-checker-btn"
            onClick={onClearChecker}
            className="text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-3 py-1.5 rounded-lg border border-rose-100 transition-colors cursor-pointer shrink-0"
          >
            Limpar Conferidor
          </button>
        )}
      </div>

      {/* Main inputs section */}
      <div className="space-y-6">
        <div>
          <h3 className="text-xs font-bold text-slate-600 uppercase tracking-widest mb-3.5">
            Insira os Grupos Sorteados (01 a 25) do 1º ao 5º prêmio
          </h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3.5">
            {checkerGroups.map((groupVal, idx) => {
              const gNum = parseInt(groupVal, 10);
              const bicho = BICHO_GROUPS.find(g => g.number === gNum);
              const matchedInfo = getMatchLabel(gNum);
              const emoji = BICHO_EMOJIS[gNum] || '';

              return (
                <div
                  key={idx}
                  className={`p-3 rounded-xl border transition-all flex flex-row sm:flex-col items-center justify-between sm:justify-center gap-2 relative ${
                    matchedInfo
                      ? 'bg-amber-50/45 border-amber-200 shadow-xs'
                      : 'bg-slate-50 border-slate-200/60 hover:border-slate-350'
                  }`}
                >
                  <div className="text-center">
                    <span className="text-[10px] font-bold text-slate-400 block mb-1 uppercase">
                      {idx + 1}º Prêmio
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      className="w-14 h-11 text-center text-lg font-mono font-bold leading-normal focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white border border-slate-250 rounded-lg shadow-inner text-slate-900"
                      value={groupVal}
                      placeholder="00"
                      maxLength={2}
                      onChange={(e) => {
                        const val = e.target.value.replace(/[^0-9]/g, '');
                        const parsed = parseInt(val, 10);
                        if (val === '' || (parsed >= 1 && parsed <= 25)) {
                          onGroupChange(idx, val);
                        }
                      }}
                    />
                  </div>

                  {/* Group translation result */}
                  <div className="flex flex-col items-center text-center justify-center min-h-[40px]">
                    {bicho ? (
                      <>
                        <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1">
                          {emoji} Gr. {bicho.number.toString().padStart(2, '0')}
                        </span>
                        <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider scale-95 leading-tight">
                          {bicho.name}
                        </span>
                      </>
                    ) : (
                      <span className="text-xs text-slate-400 font-medium">--</span>
                    )}
                  </div>

                  {/* Match alert badge */}
                  {matchedInfo && (
                    <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-full border shadow-sm ${matchedInfo.color} uppercase tracking-wider`}>
                      {matchedInfo.label}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Checked statistics banner */}
        {hasAnyNumber && (
          <div className="p-4 rounded-xl bg-slate-900 text-white border border-slate-800 shadow mt-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3.5 block">
              📊 Placar Consolidado das Combinações
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              
              {/* Conditional Quadras if quadra mode */}
              {isQuadraMode && (
                <div className="p-3 bg-gradient-to-br from-emerald-950/40 to-emerald-900/10 border border-emerald-500/30 rounded-lg flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-emerald-400 font-extrabold uppercase tracking-widest block mb-0.5">Quadras (4 acertos)</span>
                    <div className="text-2xl font-mono font-bold text-white flex items-baseline gap-1">
                      {stats.quadras} <span className="text-xs font-normal text-slate-400">jgs</span>
                    </div>
                  </div>
                  <div className={`p-1.5 rounded-full ${stats.quadras > 0 ? 'bg-emerald-500 text-white animate-bounce' : 'bg-slate-800 text-slate-500'}`}>
                    <CheckCircle className="h-4 w-4" />
                  </div>
                </div>
              )}

              {/* Ternos */}
              <div className="p-3 bg-gradient-to-br from-emerald-950/40 to-emerald-900/10 border border-emerald-500/30 rounded-lg flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-emerald-300 font-extrabold uppercase tracking-widest block mb-0.5">Ternos (3 acertos)</span>
                  <div className="text-2xl font-mono font-bold text-white flex items-baseline gap-1">
                    {stats.ternos} <span className="text-xs font-normal text-slate-400">jgs</span>
                  </div>
                </div>
                <div className={`p-1.5 rounded-full ${!isQuadraMode && stats.ternos > 0 ? 'bg-emerald-500 text-white animate-bounce' : 'bg-slate-800 text-slate-500'}`}>
                  <CheckCircle className="h-4 w-4" />
                </div>
              </div>

              {/* Duques */}
              <div className="p-3 bg-gradient-to-br from-indigo-950/40 to-indigo-900/10 border border-indigo-500/30 rounded-lg flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-indigo-300 font-extrabold uppercase tracking-widest block mb-0.5">Duques (2 acertos)</span>
                  <div className="text-2xl font-mono font-bold text-white flex items-baseline gap-1">
                    {stats.duques} <span className="text-xs font-normal text-slate-400">jgs</span>
                  </div>
                </div>
                <div className="p-1.5 bg-slate-800 text-indigo-400 rounded-full">
                  <Sparkles className="h-4 w-4" />
                </div>
              </div>

              {/* Conditions assessment */}
              <div className={`${isQuadraMode ? 'col-span-1 md:col-span-3' : 'col-span-1'} p-3 bg-slate-800/40 border border-slate-700/50 rounded-lg flex flex-col justify-center text-xs`}>
                <span className="font-extrabold text-slate-300 uppercase tracking-widest block mb-1">Status do Fechamento:</span>
                <div>
                  {isQuadraMode ? (
                    stats.quadras > 0 ? (
                      <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                        🏆 FECHAMENTO COMPROVADO! Obteve {stats.quadras} prêmios de Quadra de Grupo!
                      </span>
                    ) : (
                      <span className="text-slate-300">
                        Nenhuma quadra ainda. Acerte as condições matemáticas fixas e variáveis estabelecidas na explicação para obter a garantia blindada.
                      </span>
                    )
                  ) : (
                    stats.ternos > 0 ? (
                      <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                        🏆 FECHAMENTO COMPROVADO! Obteve {stats.ternos} prêmios de Terno de Grupo!
                      </span>
                    ) : (
                      <span className="text-slate-300">
                        Nenhum terno ainda. Acerte 1 fixo e 2 variáveis dentre os 5 sorteados para garantir o Terno!
                      </span>
                    )
                  )}
                </div>
              </div>

            </div>
          </div>
        )}
      </div>
    </div>
  );
}
