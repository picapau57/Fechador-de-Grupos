/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { DailyDraw } from '../types';
import { Calendar, Trash2, PlusCircle, Check, HelpCircle, Trophy } from 'lucide-react';
import { BICHO_GROUPS, BICHO_EMOJIS } from '../data';

interface SorteiosManagerProps {
  savedDraws: DailyDraw[];
  selectedDrawId: string | null;
  onSelectDraw: (draw: DailyDraw) => void;
  onSaveDraw: (draw: Omit<DailyDraw, 'id'>) => void;
  onDeleteDraw: (id: string) => void;
}

export default function SorteiosManager({
  savedDraws,
  selectedDrawId,
  onSelectDraw,
  onSaveDraw,
  onDeleteDraw
}: SorteiosManagerProps) {
  
  // State for registering a new draw using Group numbers (01-25)
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [period, setPeriod] = useState<string>('PTM');
  const [winningGroups, setWinningGroups] = useState<[string, string, string, string, string]>([
    '05', '06', '12', '13', '17' // nice sample preset
  ]);
  const [notes, setNotes] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  const periodsPreset = ['PTM', 'PT', 'PTV', 'FED', 'COR', 'Custom'];

  const handleGroupChange = (idx: number, val: string) => {
    // Only digits, length <= 2
    const cleaned = val.replace(/[^0-9]/g, '').slice(0, 2);
    const parsed = parseInt(cleaned, 10);
    
    if (cleaned === '' || (parsed >= 1 && parsed <= 25)) {
      const updated = [...winningGroups] as [string, string, string, string, string];
      updated[idx] = cleaned;
      setWinningGroups(updated);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    
    const parsedGroups: number[] = [];
    
    // Validate each winning group is between 1 and 25
    for (let i = 0; i < 5; i++) {
      const val = winningGroups[i];
      if (!val || val.trim().length === 0) {
        setErrorMsg(`Por favor, preencha o ${i + 1}º grupo do prêmio.`);
        return;
      }
      const num = parseInt(val, 10);
      if (isNaN(num) || num < 1 || num > 25) {
        setErrorMsg(`O grupo do ${i + 1}º prêmio deve ser de 01 a 25.`);
        return;
      }
      parsedGroups.push(num);
    }

    onSaveDraw({
      date,
      period,
      groups: parsedGroups as [number, number, number, number, number],
      notes: notes.trim() || undefined
    });

    // Reset notes
    setNotes('');
    setErrorMsg('');
  };

  return (
    <div id="sorteios-manager-container" className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-5 md:p-6 transition-all">
      <div className="flex items-center gap-2.5 mb-5 pb-4 border-b border-slate-100">
        <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
          <Calendar className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">Histórico de Sorteios Diários</h2>
          <p className="text-xs text-slate-500">Salve os resultados oficiais do dia e confira seus jogos com 1 clique.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Save Draw Form - Col span 5 */}
        <div className="xl:col-span-12 xl:lg:col-span-5 bg-slate-50/70 rounded-xl p-4 border border-slate-200/60 h-fit">
          <h3 className="text-xs uppercase font-extrabold text-slate-600 tracking-wider mb-3.5 flex items-center gap-1.5">
            <PlusCircle className="h-4 w-4 text-emerald-600" />
            Lançar Novo Resultado
          </h3>

          <form onSubmit={handleSave} className="space-y-4">
            
            {/* Date & Period */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Data</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full text-xs font-semibold py-1.5 px-2 bg-white border border-slate-250 rounded-lg focus:outline-none focus:border-indigo-500 cursor-pointer text-slate-705"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Horário/Filtro</label>
                <select
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                  className="w-full text-xs font-semibold py-1.5 px-2 bg-white border border-slate-250 rounded-lg focus:outline-none focus:border-indigo-500 cursor-pointer text-slate-705"
                >
                  {periodsPreset.map(p => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Note space */}
            {period === 'Custom' && (
              <div>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full text-xs py-1.5 px-2 bg-white border border-slate-300 rounded-lg focus:outline-none placeholder-slate-400 font-semibold"
                  placeholder="Ex: Look, Alvorada, etc."
                />
              </div>
            )}

            {/* 5 Prize inputs */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-2">Grupos Sorteados (01 a 25)</label>
              
              <div className="grid grid-cols-5 gap-2">
                {[0, 1, 2, 3, 4].map((idx) => {
                  const val = winningGroups[idx];
                  const parsedGroup = parseInt(val, 10);
                  const bicho = BICHO_GROUPS.find(g => g.number === parsedGroup);
                  
                  return (
                    <div key={idx} className="flex flex-col items-center gap-1Title">
                      <span className="text-[10px] text-slate-400 font-bold block text-center mb-0.5">{idx + 1}º</span>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={val}
                        onChange={(e) => handleGroupChange(idx, e.target.value)}
                        className="w-full text-center font-mono font-bold text-sm h-9 bg-white border border-slate-250 rounded-lg focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-slate-900 outline-none"
                        placeholder="00"
                        maxLength={2}
                        required
                      />
                      <div className="text-[9px] text-slate-405 text-center select-none truncate max-w-full h-3 mt-1 font-medium">
                        {bicho ? `${BICHO_EMOJIS[bicho.number] || ''} ${bicho.name}` : ''}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {errorMsg && (
              <p className="text-xs text-rose-600 font-semibold">{errorMsg}</p>
            )}

            <button
              type="submit"
              className="w-full py-2 px-4 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-850 focus:outline-none active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Check className="h-4 w-4 text-emerald-400" />
              Salvar Sorteio no Histórico
            </button>

          </form>
        </div>

        {/* Saved list - Col span 7 */}
        <div className="xl:col-span-12 xl:lg:col-span-7 flex flex-col justify-between">
          <div>
            <h3 className="text-xs uppercase font-extrabold text-slate-600 tracking-wider mb-2 flex items-center gap-1.5">
              <Trophy className="h-4 w-4 text-amber-500" />
              Todos os Sorteios Salvos
            </h3>

            {savedDraws.length === 0 ? (
              <div className="flex flex-col items-center justify-center text-center p-8 bg-slate-50 border border-dashed border-slate-200 rounded-xl my-2">
                <HelpCircle className="h-8 w-8 text-slate-300 mb-1" />
                <p className="text-xs font-medium text-slate-500">Nenhum sorteio registrado previamente.</p>
                <p className="text-[10px] text-slate-400 mt-0.5 max-w-[240px]">Registre um sorteio oficial ou use os exemplos para testar a conferência automática.</p>
              </div>
            ) : (
              <div className="max-h-[240px] overflow-y-auto space-y-2 pr-1.5 mt-2 custom-scrollbar">
                {savedDraws.map((draw) => {
                  const isSelected = selectedDrawId === draw.id;
                  
                  return (
                    <div
                      key={draw.id}
                      className={`p-3 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        isSelected
                          ? 'bg-indigo-50/80 border-indigo-200 shadow-sm relative'
                          : 'bg-white border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {/* Left: Date & Period & Selector click */}
                      <div
                        onClick={() => onSelectDraw(draw)}
                        className="cursor-pointer flex-1 group"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded group-hover:bg-indigo-100 group-hover:text-indigo-850 transition-all">
                            {draw.date.split('-').reverse().join('/')}
                          </span>
                          <span className="text-xs font-extrabold text-indigo-705 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100/40">
                            {draw.period === 'Custom' ? (draw.notes || 'OUTRO') : draw.period}
                          </span>
                          {isSelected && (
                            <span className="text-[9px] bg-emerald-600 text-white font-extrabold px-1.5 py-0.5 rounded-full uppercase tracking-wider scale-95 opacity-90 animate-pulse">
                              Carregado
                            </span>
                          )}
                        </div>
 
                        {/* Middle: Groups bullets representation */}
                        <div className="flex flex-wrap items-center gap-2 mt-2">
                          {(draw.groups || []).map((groupNum, index) => {
                            const bicho = BICHO_GROUPS.find(g => g.number === groupNum);
                            const emoji = BICHO_EMOJIS[groupNum] || '🌿';
                            return (
                              <div
                                key={index}
                                className="flex items-center gap-1.5 px-2 py-1 bg-slate-900 text-white rounded-lg border border-slate-850 hover:bg-slate-800 transition-colors"
                                title={`Sorteio ${index + 1}º prêmio - Grupo ${groupNum}: ${bicho?.name}`}
                              >
                                <span className="text-xs select-none">{emoji}</span>
                                <span className="font-mono font-bold text-xs text-white">
                                  {groupNum.toString().padStart(2, '0')}
                                </span>
                                <span className="text-[9px] text-indigo-200 font-semibold uppercase tracking-wider truncate max-w-[50px]">
                                  {bicho?.name}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Right: Actions */}
                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <button
                          onClick={() => onSelectDraw(draw)}
                          className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                            isSelected
                              ? 'bg-emerald-600 text-white shadow-sm'
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                          }`}
                        >
                          {isSelected ? 'Verificando' : 'Conferir'}
                        </button>

                        <button
                          onClick={() => onDeleteDraw(draw.id)}
                          className="p-1 px-1.5 text-rose-650 hover:bg-rose-50 rounded-lg cursor-pointer border border-transparent hover:border-rose-100 transition-colors"
                          title="Excluir do Histórico"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          
          <div className="text-[10px] text-slate-500 font-semibold bg-slate-50 p-2.5 rounded-lg border border-slate-205/50 mt-4 leading-relaxed">
            💡 <span className="font-bold">Dica:</span> Selecione qualquer sorteio registrado à esquerda para carregar seus dados na tela principal do conferidor de forma automática.
          </div>
        </div>
      </div>
    </div>
  );
}
