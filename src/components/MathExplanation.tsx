/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { HelpCircle, Layers, Calculator } from 'lucide-react';
import { Modalidade } from '../types';

interface MathExplanationProps {
  activeModalidade: Modalidade;
}

export default function MathExplanation({ activeModalidade }: MathExplanationProps) {
  return (
    <div id="math-explanation-container" className="bg-gradient-to-br from-slate-900 to-indigo-950 rounded-2xl p-5 md:p-6 text-white shadow-xl relative overflow-hidden transition-all">
      <div className="absolute top-0 right-0 p-8 opacity-5">
        <Calculator className="h-44 w-44 text-slate-100" />
      </div>

      <div className="relative z-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 pb-4 border-b border-indigo-900/40">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <span className="text-xs text-indigo-300 font-extrabold uppercase tracking-widest">Matemática Combinatória de Grupos (01-25)</span>
              <h2 className="text-lg font-bold tracking-tight text-white">Como Funciona a Estratégia de Fechamento?</h2>
            </div>
          </div>
          
          <div className="text-xs font-mono bg-slate-900 px-3 py-1.5 rounded-xl border border-indigo-950 text-indigo-200">
            Modo Ativo:{' '}
            <span className="text-emerald-400 font-bold">
              {activeModalidade === 'terno_1_2'
                ? 'Terno (1 Fixo + 2 Var)'
                : activeModalidade === 'quadra_1_3'
                ? 'Quadra (1 Fixo + 3 Var)'
                : 'Quadra (2 Fixo + 2 Var)'}
            </span>
          </div>
        </div>

        {/* Dynamic Condition Message based on active modality */}
        {activeModalidade === 'terno_1_2' && (
          <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/50 mb-6 text-sm text-slate-200 leading-relaxed">
            🌿 <span className="text-emerald-400 font-bold">Garantia do Terno (105 Jogos):</span> Se dentre os 5 grupos sorteados no dia você acertar ao menos <span className="text-emerald-400 font-bold">1 grupo dos seus 5 Fixos</span> e ao menos <span className="text-indigo-300 font-bold">2 dos seus 7 Variáveis</span>, você terá <span className="underline decoration-emerald-500 decoration-2 font-black text-white">100% GARANTIDO</span> no mínimo um prêmio de <span className="text-emerald-400 font-extrabold">Terno de Grupo</span>!
          </div>
        )}

        {activeModalidade === 'quadra_1_3' && (
          <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/50 mb-6 text-sm text-slate-200 leading-relaxed">
            🌿 <span className="text-emerald-400 font-bold">Garantia da Quadra 1F+3V (175 Jogos):</span> Se dentre os 5 grupos sorteados no dia você acertar ao menos <span className="text-emerald-400 font-bold">1 grupo dos seus 5 Fixos</span> e ao menos <span className="text-indigo-300 font-bold">3 dos seus 7 Variáveis</span>, você terá <span className="underline decoration-emerald-500 decoration-2 font-black text-white">100% GARANTIDO</span> no mínimo um prêmio de <span className="text-emerald-400 font-extrabold">Quadra de Grupo</span>! (E múltiplos prêmios de Terno de Grupo de brinde).
          </div>
        )}

        {activeModalidade === 'quadra_2_2' && (
          <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/50 mb-6 text-sm text-slate-200 leading-relaxed">
            🌿 <span className="text-emerald-400 font-bold">Garantia da Quadra 2F+2V (210 Jogos):</span> Se dentre os 5 grupos sorteados no dia você acertar ao menos <span className="text-emerald-400 font-bold">2 grupos dos seus 5 Fixos</span> e ao menos <span className="text-indigo-300 font-bold">2 dos seus 7 Variáveis</span>, você terá <span className="underline decoration-emerald-500 decoration-2 font-black text-white">100% GARANTIDO</span> no mínimo um prêmio de <span className="text-emerald-400 font-extrabold">Quadra de Grupo</span>!
          </div>
        )}

        {/* Combinatorics section */}
        <div className="space-y-4">
          <h3 className="text-xs uppercase tracking-widest text-slate-400 font-bold">Cálculo das Combinações Matemáticas:</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* Step 1 */}
            <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-700/30">
              <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider block mb-1">Combinação Fixo</span>
              <div className="text-xl font-mono font-bold text-white mb-1">
                {activeModalidade === 'quadra_2_2' ? 'C(5, 2) = 10' : 'C(5, 1) = 5'}
              </div>
              <p className="text-xs text-slate-400">
                {activeModalidade === 'quadra_2_2' 
                  ? 'Escolhendo 2 grupos fixos diferentes dentre os 5 definidos.'
                  : 'Escolhendo 1 grupo fixo por jogo dentre os 5 definidos.'}
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-700/30">
              <span className="text-[10px] text-indigo-300 font-bold uppercase tracking-wider block mb-1">Combinação Variável</span>
              <div className="text-xl font-mono font-bold text-white mb-1">
                {activeModalidade === 'quadra_1_3' ? 'C(7, 3) = 35' : 'C(7, 2) = 21'}
              </div>
              <p className="text-xs text-slate-400">
                {activeModalidade === 'quadra_1_3'
                  ? 'Escolhendo 3 grupos variáveis diferentes dentre os 7 definidos.'
                  : 'Escolhendo 2 grupos variáveis diferentes dentre os 7 definidos.'}
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-3.5 rounded-xl bg-emerald-950/30 border border-emerald-800/30">
              <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider block mb-1">Fórmula do Fechamento</span>
              <div className="text-xl font-mono font-bold text-emerald-400 mb-1">
                {activeModalidade === 'terno_1_2' && '5 × 21 = 105 Ternos'}
                {activeModalidade === 'quadra_1_3' && '5 × 35 = 175 Quadras'}
                {activeModalidade === 'quadra_2_2' && '10 × 21 = 210 Quadras'}
              </div>
              <p className="text-xs text-slate-300">
                Total de cartões/jogos gerados para garantir o fechamento matemático 100% blindado.
              </p>
            </div>

          </div>

          <div className="text-[11px] text-slate-400 mt-2 bg-slate-950/40 px-3 py-2 rounded-lg flex items-center gap-2">
            <HelpCircle className="h-4 w-4 shrink-0 text-amber-500" />
            <span>
              Ao invés de marcar dezenas manuais que dividem as chances, o sistema marca os grupos inteiros (01-25) com fechamento completo da grade combinatória. Uma aposta muito mais estratégica e econômica!
            </span>
          </div>

        </div>
      </div>
    </div>
  );
}
