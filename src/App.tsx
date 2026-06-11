/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { GroupSelection, DailyDraw, GeneratedGame, Modalidade } from './types';
import { BICHO_GROUPS, BICHO_EMOJIS } from './data';
import GroupSelectorCard from './components/GroupSelectorCard';
import MathExplanation from './components/MathExplanation';
import ResultsChecker from './components/ResultsChecker';
import SorteiosManager from './components/SorteiosManager';
import GamesList from './components/GamesList';
import { Trophy, HelpCircle, Flame, Layers, Award, Sparkles, LayoutGrid } from 'lucide-react';

// Seed sample data matching our new Group model (integers 1 to 25)
const SAMPLE_DRAWS: DailyDraw[] = [
  {
    id: 'seed-ptm',
    date: new Date().toISOString().split('T')[0],
    period: 'PTM',
    groups: [1, 2, 6, 7, 12], // Matches Group 1, 2, 6, 7, 12
    notes: 'Exemplo de Terno Garantido (Gr. 1 Fixo + Var Gr. 6 e 7)'
  },
  {
    id: 'seed-fed',
    date: new Date().toISOString().split('T')[0],
    period: 'FED',
    groups: [3, 8, 11, 25, 1], // Matches Group 3, 8, 11, 25, 1
    notes: 'Exemplo de Múltiplos Acertos'
  }
];

export default function App() {
  // --- STATE FOR GAME MODALITY ---
  const [modalidade, setModalidade] = useState<Modalidade>('terno_1_2');

  // --- STATE FOR 12 SLOTS ---
  const [fixedSelections, setFixedSelections] = useState<GroupSelection[]>([]);
  const [varSelections, setVarSelections] = useState<GroupSelection[]>([]);

  // --- STATE FOR DAILY DRAWS & CONFERIDOR ---
  const [savedDraws, setSavedDraws] = useState<DailyDraw[]>([]);
  const [selectedDrawId, setSelectedDrawId] = useState<string | null>(null);
  const [checkerGroups, setCheckerGroups] = useState<[string, string, string, string, string]>(['', '', '', '', '']);

  // --- INITIALIZATION (LOCAL STORAGE PERSISTENCE) ---
  useEffect(() => {
    // Load config states
    const savedModalidade = localStorage.getItem('ternobicho_modalidade');
    if (savedModalidade) {
      setModalidade(savedModalidade as Modalidade);
    }

    const savedFixed = localStorage.getItem('ternobicho_fixed');
    const savedVar = localStorage.getItem('ternobicho_var');

    // Default sequential presets F1..F5 (1..5)
    const defaultFixed: GroupSelection[] = Array.from({ length: 5 }, (_, idx) => {
      return {
        id: `F${idx + 1}`,
        type: 'fixed',
        index: idx,
        groupNumber: idx + 1
      };
    });

    // Default sequential presets V1..V7 (6..12)
    const defaultVar: GroupSelection[] = Array.from({ length: 7 }, (_, idx) => {
      return {
        id: `V${idx + 1}`,
        type: 'variable',
        index: idx,
        groupNumber: idx + 6
      };
    });

    if (savedFixed) {
      try {
        const parsed = JSON.parse(savedFixed);
        if (Array.isArray(parsed) && parsed.length === 5 && parsed.every(item => typeof item === 'object' && item !== null && 'groupNumber' in item)) {
          setFixedSelections(parsed);
        } else {
          setFixedSelections(defaultFixed);
        }
      } catch (e) {
        setFixedSelections(defaultFixed);
      }
    } else {
      setFixedSelections(defaultFixed);
    }

    if (savedVar) {
      try {
        const parsed = JSON.parse(savedVar);
        if (Array.isArray(parsed) && parsed.length === 7 && parsed.every(item => typeof item === 'object' && item !== null && 'groupNumber' in item)) {
          setVarSelections(parsed);
        } else {
          setVarSelections(defaultVar);
        }
      } catch (e) {
        setVarSelections(defaultVar);
      }
    } else {
      setVarSelections(defaultVar);
    }

    // Load draws history
    const savedHistory = localStorage.getItem('ternobicho_history');
    if (savedHistory) {
      try {
        const parsed = JSON.parse(savedHistory);
        if (Array.isArray(parsed)) {
          const validHistory = parsed.map((item: any) => {
            let groupsToUse: [number, number, number, number, number] = [1, 2, 3, 4, 5];
            
            if (Array.isArray(item.groups) && item.groups.length >= 5) {
              groupsToUse = item.groups.slice(0, 5).map((g: any) => {
                const parsedVal = parseInt(g, 10);
                return isNaN(parsedVal) || parsedVal < 1 || parsedVal > 25 ? 1 : parsedVal;
              }) as [number, number, number, number, number];
            } else if (Array.isArray(item.dezenas) && item.dezenas.length >= 5) {
              groupsToUse = item.dezenas.slice(0, 5).map((dez: any) => {
                const val = parseInt(dez, 10);
                if (val >= 1 && val <= 25) return val;
                return 1;
              }) as [number, number, number, number, number];
            }
            
            return {
              id: item.id || `draw-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
              date: item.date || new Date().toISOString().split('T')[0],
              period: item.period || 'PTM',
              groups: groupsToUse,
              notes: item.notes || ''
            };
          });
          setSavedDraws(validHistory);
          localStorage.setItem('ternobicho_history', JSON.stringify(validHistory));
        } else {
          setSavedDraws(SAMPLE_DRAWS);
        }
      } catch (e) {
        setSavedDraws(SAMPLE_DRAWS);
      }
    } else {
      setSavedDraws(SAMPLE_DRAWS);
      localStorage.setItem('ternobicho_history', JSON.stringify(SAMPLE_DRAWS));
    }
  }, []);

  // --- PERSIST MODALIDADE ---
  const handleModalidadeChange = (mode: Modalidade) => {
    setModalidade(mode);
    localStorage.setItem('ternobicho_modalidade', mode);
  };

  // --- SAVE GROUP SELECTIONS TO LOCAL STORAGE WHEN CHANGED ---
  const saveGroupsToStorage = (fixed: GroupSelection[], variables: GroupSelection[]) => {
    localStorage.setItem('ternobicho_fixed', JSON.stringify(fixed));
    localStorage.setItem('ternobicho_var', JSON.stringify(variables));
  };

  // --- COMPONENT HANDLERS ---
  const handleFixedChange = (index: number, groupNumber: number) => {
    const updated = [...fixedSelections];
    updated[index] = {
      ...updated[index],
      groupNumber
    };
    setFixedSelections(updated);
    saveGroupsToStorage(updated, varSelections);
  };

  const handleVarChange = (index: number, groupNumber: number) => {
    const updated = [...varSelections];
    updated[index] = {
      ...updated[index],
      groupNumber
    };
    setVarSelections(updated);
    saveGroupsToStorage(fixedSelections, updated);
  };

  // Preset quick fill 1-12
  const handleSetSequential = () => {
    const updatedFixed = fixedSelections.map((sel, idx) => {
      return { ...sel, groupNumber: idx + 1 };
    });
    const updatedVar = varSelections.map((sel, idx) => {
      return { ...sel, groupNumber: idx + 6 };
    });
    setFixedSelections(updatedFixed);
    setVarSelections(updatedVar);
    saveGroupsToStorage(updatedFixed, updatedVar);
  };

  // Preset random distinct 12 groups (1-25)
  const handleSetRandom = () => {
    const pool = Array.from({ length: 25 }, (_, i) => i + 1);
    const selected: number[] = [];
    
    while (selected.length < 12) {
      const randIdx = Math.floor(Math.random() * pool.length);
      selected.push(pool.splice(randIdx, 1)[0]);
    }

    const updatedFixed = fixedSelections.map((sel, idx) => {
      return { ...sel, groupNumber: selected[idx] };
    });

    const updatedVar = varSelections.map((sel, idx) => {
      return { ...sel, groupNumber: selected[idx + 5] };
    });

    setFixedSelections(updatedFixed);
    setVarSelections(updatedVar);
    saveGroupsToStorage(updatedFixed, updatedVar);
  };

  const handleClear = () => {
    // Reset to index filling or first group (all distinct or sequential defaults as backup)
    const updatedFixed = fixedSelections.map((sel, idx) => {
      return { ...sel, groupNumber: 1 };
    });
    const updatedVar = varSelections.map((sel, idx) => {
      return { ...sel, groupNumber: 2 };
    });
    setFixedSelections(updatedFixed);
    setVarSelections(updatedVar);
    saveGroupsToStorage(updatedFixed, updatedVar);
  };

  // --- DRAWS HISTORIC CONTROLLER ---
  const handleSelectDraw = (draw: DailyDraw) => {
    setSelectedDrawId(draw.id);
    const groups = draw?.groups || [];
    setCheckerGroups([
      groups[0]?.toString() || '',
      groups[1]?.toString() || '',
      groups[2]?.toString() || '',
      groups[3]?.toString() || '',
      groups[4]?.toString() || ''
    ]);
  };

  const handleSaveDraw = (newDrawData: Omit<DailyDraw, 'id'>) => {
    const newDraw: DailyDraw = {
      ...newDrawData,
      id: `draw-${Date.now()}-${Math.floor(Math.random() * 1000)}`
    };
    const updatedDraws = [newDraw, ...savedDraws];
    setSavedDraws(updatedDraws);
    localStorage.setItem('ternobicho_history', JSON.stringify(updatedDraws));
    
    // Auto-load in checker too
    handleSelectDraw(newDraw);
  };

  const handleDeleteDraw = (id: string) => {
    const updatedDraws = savedDraws.filter(d => d.id !== id);
    setSavedDraws(updatedDraws);
    localStorage.setItem('ternobicho_history', JSON.stringify(updatedDraws));
    
    if (selectedDrawId === id) {
      setSelectedDrawId(null);
      setCheckerGroups(['', '', '', '', '']);
    }
  };

  const handleGroupChangeInChecker = (idx: number, val: string) => {
    const updated = [...checkerGroups] as [string, string, string, string, string];
    updated[idx] = val;
    setCheckerGroups(updated);
    // Unlink selected historical draw if inputs are modified manually
    setSelectedDrawId(null);
  };

  const handleClearChecker = () => {
    setSelectedDrawId(null);
    setCheckerGroups(['', '', '', '', '']);
  };

  // --- CORE SYSTEM: MATHEMATICAL COMBINATIONS ENGINE (Dynamic mod) ---
  const generatedGames = useMemo<GeneratedGame[]>(() => {
    if (fixedSelections.length === 0 || varSelections.length === 0) return [];
    
    const list: GeneratedGame[] = [];
    let id = 1;

    // Mode A: Terno de Grupo (1 Fixo + 2 Variáveis) -> C(5, 1) * C(7, 2) = 5 * 21 = 105 Games
    if (modalidade === 'terno_1_2') {
      for (let f = 0; f < fixedSelections.length; f++) {
        const fixedSel = fixedSelections[f];
        
        for (let i = 0; i < varSelections.length; i++) {
          for (let j = i + 1; j < varSelections.length; j++) {
            const varSel1 = varSelections[i];
            const varSel2 = varSelections[j];

            list.push({
              id,
              fixedSelections: [fixedSel],
              varSelections: [varSel1, varSel2],
              groupNumbers: [fixedSel.groupNumber, varSel1.groupNumber, varSel2.groupNumber]
            });
            id++;
          }
        }
      }
    } 
    // Mode B: Quadra de Grupo (1 Fixo + 3 Variáveis) -> C(5, 1) * C(7, 3) = 5 * 35 = 175 Games
    else if (modalidade === 'quadra_1_3') {
      for (let f = 0; f < fixedSelections.length; f++) {
        const fixedSel = fixedSelections[f];
        
        for (let i = 0; i < varSelections.length; i++) {
          for (let j = i + 1; j < varSelections.length; j++) {
            for (let k = j + 1; k < varSelections.length; k++) {
              const varSel1 = varSelections[i];
              const varSel2 = varSelections[j];
              const varSel3 = varSelections[k];

              list.push({
                id,
                fixedSelections: [fixedSel],
                varSelections: [varSel1, varSel2, varSel3],
                groupNumbers: [fixedSel.groupNumber, varSel1.groupNumber, varSel2.groupNumber, varSel3.groupNumber]
              });
              id++;
            }
          }
        }
      }
    } 
    // Mode C: Quadra de Grupo (2 Fixos + 2 Variáveis) -> C(5, 2) * C(7, 2) = 10 * 21 = 210 Games
    else if (modalidade === 'quadra_2_2') {
      for (let f1 = 0; f1 < fixedSelections.length; f1++) {
        for (let f2 = f1 + 1; f2 < fixedSelections.length; f2++) {
          const fixedSel1 = fixedSelections[f1];
          const fixedSel2 = fixedSelections[f2];

          for (let i = 0; i < varSelections.length; i++) {
            for (let j = i + 1; j < varSelections.length; j++) {
              const varSel1 = varSelections[i];
              const varSel2 = varSelections[j];

              list.push({
                id,
                fixedSelections: [fixedSel1, fixedSel2],
                varSelections: [varSel1, varSel2],
                groupNumbers: [
                  fixedSel1.groupNumber, 
                  fixedSel2.groupNumber, 
                  varSel1.groupNumber, 
                  varSel2.groupNumber
                ]
              });
              id++;
            }
          }
        }
      }
    }

    return list;
  }, [fixedSelections, varSelections, modalidade]);

  // --- AUTOMATIC LIVE SCORE CHECKER STATS (Adapts dynamically to modalidade) ---
  const checkerStats = useMemo(() => {
    let quadras = 0;
    let ternos = 0;
    let duques = 0;
    const hitsPerGame: Record<number, number> = {};

    const isInterpreting = checkerGroups.some(g => g.trim() !== '');

    if (isInterpreting) {
      // Parse integers 1-25 entered
      const drawnNumSet = new Set<number>();
      checkerGroups.forEach((g) => {
        if (g.trim() !== '') {
          const num = parseInt(g, 10);
          if (num >= 1 && num <= 25) {
            drawnNumSet.add(num);
          }
        }
      });

      const uniqueDrawnGroups = Array.from(drawnNumSet);

      generatedGames.forEach((game) => {
        let matches = 0;
        game.groupNumbers.forEach((gNum) => {
          if (uniqueDrawnGroups.includes(gNum)) {
            matches++;
          }
        });

        hitsPerGame[game.id] = matches;
        if (matches === 4) {
          quadras++;
        } else if (matches === 3) {
          ternos++;
        } else if (matches === 2) {
          duques++;
        }
      });
    }

    return { quadras, ternos, duques, hitsPerGame, isInterpreting };
  }, [generatedGames, checkerGroups]);

  // Loading indicator
  if (fixedSelections.length === 0 || varSelections.length === 0) {
    return (
      <div id="loading" className="min-h-screen bg-slate-50 flex items-center justify-center p-8 text-center">
        <div className="flex flex-col items-center gap-2">
          <div className="w-12 h-12 rounded-full border-4 border-emerald-500 border-t-transparent animate-spin"></div>
          <span className="text-sm font-semibold text-slate-500 mt-2">Construindo fechamento combinatório...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col antialiased selection:bg-emerald-600/10 transition-colors">
      
      {/* Header Visual Bar */}
      <header className="bg-gradient-to-r from-teal-900 via-emerald-900 to-indigo-950 text-white shadow-md relative">
        <div className="absolute inset-0 bg-radial-gradient from-transparent to-black/30 pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 pb-20 relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl select-none animate-pulse">🍀</span>
                <span className="bg-emerald-500 text-white font-black text-[10px] px-2.5 py-0.5 rounded-full uppercase tracking-wider block">
                  Somente Grupos (01-25)
                </span>
              </div>
              
              <h1 id="app-title" className="text-2xl md:text-3.5xl font-extrabold text-white tracking-tight mt-1.5 font-sans">
                Fechador de Grupos do Jogo do Bicho
              </h1>
              
              <p className="text-xs text-emerald-250 mt-1 max-w-xl font-medium leading-relaxed opacity-90">
                Gere combinações matemáticas exatas em <strong>Terno de Grupo</strong> e <strong>Quadra de Grupo</strong> usando 5 grupos fixos e 7 grupos variáveis. Fechamento 100% blindado contra dezenas dispersas!
              </p>
            </div>

            {/* Premium Stat Indicator */}
            <div className="flex items-center gap-3.5 bg-white/10 px-4 py-3 rounded-2xl border border-white/10 backdrop-blur-md self-start md:self-center shrink-0">
              <Award className="h-9 w-9 text-amber-400 shrink-0" />
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 block">Grade Ativa:</span>
                <span className="text-xl font-mono font-black text-white leading-none">
                  {generatedGames.length} Combinados
                </span>
              </div>
            </div>
          </div>

          {/* Premium Selector of Modulates */}
          <div className="mt-6 bg-slate-950/40 p-1.5 rounded-xl border border-white/10 md:w-fit flex flex-col sm:flex-row gap-1">
            <button
              id="tab-terno"
              onClick={() => handleModalidadeChange('terno_1_2')}
              className={`flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                modalidade === 'terno_1_2'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <Layers className="h-4 w-4 text-emerald-300 shrink-0" />
              Terno de Grupo - 105 Jogos
              <span className="text-[9px] font-extrabold ml-1 px-1.5 py-0.5 rounded-full bg-slate-900/40 text-emerald-250">
                1 Fixo + 2 Var
              </span>
            </button>

            <button
              id="tab-quadra-1"
              onClick={() => handleModalidadeChange('quadra_1_3')}
              className={`flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                modalidade === 'quadra_1_3'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <LayoutGrid className="h-4 w-4 text-indigo-300 shrink-0" />
              Quadra de Grupo - 175 Jogos
              <span className="text-[9px] font-extrabold ml-1 px-1.5 py-0.5 rounded-full bg-slate-900/40 text-emerald-250">
                1 Fixo + 3 Var
              </span>
            </button>

            <button
              id="tab-quadra-2"
              onClick={() => handleModalidadeChange('quadra_2_2')}
              className={`flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                modalidade === 'quadra_2_2'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <Sparkles className="h-4 w-4 text-amber-300 shrink-0" />
              Quadra de Grupo - 210 Jogos
              <span className="text-[9px] font-extrabold ml-1 px-1.5 py-0.5 rounded-full bg-slate-900/40 text-emerald-250">
                2 Fixos + 2 Var
              </span>
            </button>
          </div>

        </div>
      </header>

      {/* Main Container Overlapping */}
      <main className="max-w-7xl mx-auto px-4 md:px-6 -mt-14 pb-16 flex-1 w-full space-y-7 relative z-20">
        
        {/* Dynamic Calculation Frame */}
        <MathExplanation activeModalidade={modalidade} />

        {/* Configurations - 12 Slots UI card */}
        <GroupSelectorCard
          fixedSelections={fixedSelections}
          varSelections={varSelections}
          onChangeFixed={handleFixedChange}
          onChangeVar={handleVarChange}
          onSetRandom={handleSetRandom}
          onSetSequential={handleSetSequential}
          onClear={handleClear}
        />

        {/* Checker Board & Historic Draws Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
          <ResultsChecker
            checkerGroups={checkerGroups}
            onGroupChange={handleGroupChangeInChecker}
            fixedSelections={fixedSelections}
            varSelections={varSelections}
            onClearChecker={handleClearChecker}
            activeModalidade={modalidade}
            stats={checkerStats}
          />

          <SorteiosManager
            savedDraws={savedDraws}
            selectedDrawId={selectedDrawId}
            onSelectDraw={handleSelectDraw}
            onSaveDraw={handleSaveDraw}
            onDeleteDraw={handleDeleteDraw}
          />
        </div>

        {/* Core Generator Output and Games view */}
        <GamesList
          games={generatedGames}
          hitsPerGame={checkerStats.hitsPerGame}
          hasCheckedResults={checkerStats.isInterpreting}
          activeModalidade={modalidade}
        />

      </main>

      {/* simple footer */}
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-400 font-medium">
        <div className="max-w-7xl mx-auto px-4">
          <p>Fechador de Grupos Blindado • Conexões Exatas de 5 Grupos Fixos e 7 Grupos Variáveis</p>
          <p className="mt-0.5 text-slate-350 select-none">Ideal para importação via Whatsapp ou colar diretamente em plataformas digitais do Jogo do Bicho.</p>
        </div>
      </footer>

    </div>
  );
}
