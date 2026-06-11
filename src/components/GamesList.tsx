/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { GeneratedGame, GroupSelection, Modalidade } from '../types';
import { BICHO_GROUPS, BICHO_EMOJIS } from '../data';
import {
  Download,
  Copy,
  Check,
  FileText,
  Search,
  ChevronLeft,
  ChevronRight,
  Printer,
  ToggleLeft,
  Sparkles,
  LayoutGrid
} from 'lucide-react';

interface GamesListProps {
  games: GeneratedGame[];
  hitsPerGame: Record<number, number>; // gameId -> hitCount
  hasCheckedResults: boolean;
  activeModalidade: Modalidade;
}

export default function GamesList({
  games,
  hitsPerGame,
  hasCheckedResults,
  activeModalidade
}: GamesListProps) {
  // Config state
  const [searchQuery, setSearchQuery] = useState('');
  const [filterWinner, setFilterWinner] = useState<'all' | 'exact' | 'partial'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [showAllGames, setShowAllGames] = useState(false);
  const [copiedAll, setCopiedAll] = useState(false);
  const [showTextModal, setShowTextModal] = useState(false);
  const [copyFormat, setCopyFormat] = useState<'dash' | 'space' | 'prefix'>('dash');

  const itemsPerPage = 15;
  const isQuadra = activeModalidade !== 'terno_1_2';

  // Filter & Search logic
  const filteredGames = useMemo(() => {
    return games.filter((game) => {
      // 1. Filter by hits status if drawing checked
      if (hasCheckedResults) {
        const hits = hitsPerGame[game.id] || 0;
        const reqHits = isQuadra ? 4 : 3;
        
        if (filterWinner === 'exact' && hits !== reqHits) return false;
        if (filterWinner === 'partial' && (hits === 0 || hits === reqHits)) return false;
      }

      // 2. Filter by search query (e.g., group numbers or animal names)
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        
        // Search in Group numbers
        const matchGroupNums = game.groupNumbers.some(
          (num) => num.toString().padStart(2, '0').includes(query) || num.toString() === query
        );
        
        // Search in animal names
        const matchNames = [
          ...game.fixedSelections,
          ...game.varSelections
        ].some((sel) => {
          const b = BICHO_GROUPS.find((g) => g.number === sel.groupNumber);
          return b && b.name.toLowerCase().includes(query);
        });

        return matchGroupNums || matchNames;
      }

      return true;
    });
  }, [games, hitsPerGame, hasCheckedResults, filterWinner, searchQuery, isQuadra]);

  // Pagination calculations
  const totalPages = showAllGames ? 1 : Math.ceil(filteredGames.length / itemsPerPage);
  
  const paginatedGames = useMemo(() => {
    if (showAllGames) return filteredGames;
    const startIdx = (currentPage - 1) * itemsPerPage;
    return filteredGames.slice(startIdx, startIdx + itemsPerPage);
  }, [filteredGames, currentPage, showAllGames]);

  // Adjust current page if filter shrinks list
  React.useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  // Generate copyable / saveable format
  const getFormattedGamesText = (format: 'dash' | 'space' | 'prefix') => {
    return games
      .map((game) => {
        const sortedGroups = [...game.groupNumbers]
          .map(num => num.toString().padStart(2, '0'));
        
        if (format === 'dash') {
          return sortedGroups.join('-');
        } else if (format === 'space') {
          return sortedGroups.join(' ');
        } else {
          const modeLabel = isQuadra ? 'Quadra' : 'Terno';
          return `${modeLabel} ${game.id.toString().padStart(3, '0')}: ${sortedGroups.join(' - ')}`;
        }
      })
      .join('\n');
  };

  const handleCopyClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  const handleDownloadTxt = () => {
    const text = getFormattedGamesText(copyFormat);
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${isQuadra ? 'quadra' : 'terno'}_de_grupo_${games.length}_jogos.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadCsv = () => {
    let csvContent = '\uFEFF'; // UTF-8 BOM
    csvContent += 'Jogo ID,Grupos Combinados,Tipo Aposta\n';
    
    games.forEach((game) => {
      const formatted = game.groupNumbers.map(n => n.toString().padStart(2, '0')).join(' - ');
      csvContent += `${game.id},"${formatted}",${isQuadra ? 'Quadra de Grupo' : 'Terno de Grupo'}\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `fechamento_${isQuadra ? 'quadra' : 'terno'}_bicho.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const currentModalText = useMemo(() => {
    return getFormattedGamesText(copyFormat);
  }, [copyFormat, games, isQuadra]);

  return (
    <div id="games-list-container" className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-5 md:p-6 transition-all">
      {/* Upper bar controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 mb-5 pb-5 border-b border-slate-100">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <LayoutGrid className="h-5 w-5 text-indigo-600" />
            Jogos Gerados (Total: {games.length} Jogos)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Lista completa das combinações matemáticas fechadas para {isQuadra ? 'Quadra de Grupo' : 'Terno de Grupo'}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Export CSV & Copy */}
          <button
            onClick={handleDownloadCsv}
            className="flex items-center gap-1.5 px-3 border border-indigo-100 hover:bg-slate-50 py-1.5 rounded-lg text-xs font-bold text-indigo-750 transition-all cursor-pointer bg-white shadow-sm"
            title="Download da planilha CSV"
          >
            <Download className="h-4 w-4" />
            Exportar CSV
          </button>

          <button
            onClick={() => setShowTextModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-all cursor-pointer shadow-sm shadow-indigo-200"
            title="Copiar no formato específico"
          >
            <FileText className="h-4 w-4" />
            Enviar p/ Whatsapp ou Copiar
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
        
        {/* Search input */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            className="w-full text-xs py-2 pl-9 pr-4 bg-slate-50 border border-slate-200 rounded-xl focus:border-slate-400 focus:outline-none placeholder-slate-405 text-slate-800"
            placeholder="Buscar por grupo (Ex: 05, Cobra, Jacaré...)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-2 px-1 text-slate-400 hover:text-slate-600 text-xs"
            >
              Limpar
            </button>
          )}
        </div>

        {/* Winner checkers if active */}
        {hasCheckedResults && (
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-slate-500 uppercase shrink-0">Filtrar:</span>
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              <button
                onClick={() => setFilterWinner('all')}
                className={`px-2.5 py-1 rounded text-[11px] font-bold transition-all cursor-pointer ${
                  filterWinner === 'all' ? 'bg-white text-slate-850 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                Todos ({games.length})
              </button>
              <button
                onClick={() => setFilterWinner('exact')}
                className={`px-2.5 py-1 rounded text-[11px] font-bold transition-all cursor-pointer ${
                  filterWinner === 'exact' ? 'bg-emerald-600 text-white shadow-sm' : 'text-emerald-700 hover:text-emerald-950'
                }`}
              >
                Ganhadores ({games.filter(g => hitsPerGame[g.id] === (isQuadra ? 4 : 3)).length})
              </button>
              <button
                onClick={() => setFilterWinner('partial')}
                className={`px-2.5 py-1 rounded text-[11px] font-bold transition-all cursor-pointer ${
                  filterWinner === 'partial' ? 'bg-amber-600 text-white shadow-sm' : 'text-amber-700 hover:text-amber-955'
                }`}
              >
                Acertos Parciais ({games.filter(g => hitsPerGame[g.id] > 0 && hitsPerGame[g.id] < (isQuadra ? 4 : 3)).length})
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Games List Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {paginatedGames.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-400 font-semibold text-sm">
            Nenhum jogo encontrado com os filtros atuais.
          </div>
        ) : (
          paginatedGames.map((game) => {
            const hits = hitsPerGame[game.id] || 0;
            const perfectMatch = hits === (isQuadra ? 4 : 3);
            const partialMatch = hits > 0 && hits < (isQuadra ? 4 : 3);

            let borderClass = 'border-slate-200/60';
            let bgClass = 'bg-slate-50/40 hover:bg-slate-50/90';
            let badgeEl = null;

            if (hasCheckedResults) {
              if (perfectMatch) {
                borderClass = 'border-emerald-500/80 ring-2 ring-emerald-500/15';
                bgClass = 'bg-emerald-50/40 hover:bg-emerald-50/80';
                badgeEl = (
                  <span className="text-[9px] font-black bg-emerald-600 text-white px-2 py-0.5 rounded-full uppercase tracking-wider scale-90 animate-bounce">
                    {isQuadra ? '🏆 Quadra!' : '🏆 Terno!'}
                  </span>
                );
              } else if (partialMatch) {
                borderClass = 'border-amber-500/60';
                bgClass = 'bg-amber-50/20 hover:bg-amber-50/40';
                badgeEl = (
                  <span className="text-[9px] font-bold bg-amber-500 text-white px-2 py-0.5 rounded-full uppercase tracking-wider scale-90">
                    {hits} Acertos
                  </span>
                );
              } else {
                bgClass = 'bg-white opacity-45 hover:opacity-100 transition-opacity';
              }
            }

            return (
              <div
                key={game.id}
                className={`p-4 rounded-xl border ${borderClass} ${bgClass} transition-all flex flex-col justify-between gap-3 shadow-xs relative overflow-hidden`}
              >
                {/* Header item */}
                <div className="flex items-center justify-between pointer-events-none">
                  <span className="text-xs font-mono font-bold text-slate-400">
                    Jogo #{game.id.toString().padStart(3, '0')}
                  </span>
                  {badgeEl}
                </div>

                {/* Groups list */}
                <div className="flex flex-wrap items-center gap-1.5 grow py-1">
                  {game.groupNumbers.map((num, i) => {
                    const b = BICHO_GROUPS.find(bg => bg.number === num);
                    const isFixed = game.fixedSelections.some(sel => sel.groupNumber === num);
                    
                    return (
                      <div
                        key={i}
                        className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg border text-xs font-semibold ${
                          isFixed
                            ? 'bg-emerald-50 border-emerald-200/70 text-emerald-905'
                            : 'bg-indigo-50/40 border-indigo-100 text-indigo-900'
                        }`}
                      >
                        <span className="font-mono text-slate-800 font-extrabold">
                          {num.toString().padStart(2, '0')}
                        </span>
                        <span className="text-sm scale-105" title={b?.name}>
                          {BICHO_EMOJIS[num] || '🌿'}
                        </span>
                        <span className="text-[10px] text-slate-500 hidden sm:inline">
                          {b?.name}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Subtle description */}
                <div className="text-[10px] text-slate-400 font-medium pt-1.5 border-t border-slate-100 flex items-center justify-between select-none">
                  <span>
                    {game.fixedSelections.length} Fixo + {game.varSelections.length} Var
                  </span>
                  
                  <button
                    onClick={() => {
                      const textToCopy = game.groupNumbers
                        .map(n => n.toString().padStart(2, '0'))
                        .join(copyFormat === 'dash' ? '-' : ' ');
                      handleCopyClipboard(textToCopy);
                    }}
                    className="p-1 px-2 rounded hover:bg-slate-100 hover:text-slate-800 text-[9px] font-bold text-slate-450 flex items-center gap-1 uppercase tracking-wider transition-colors cursor-pointer"
                    title="Copiar apenas este jogo"
                  >
                    <Copy className="h-3 w-3" />
                    Copiar
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Pagination controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 pt-4 border-t border-slate-150">
        
        {/* Toggle to view all matches */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              setShowAllGames(!showAllGames);
              setCurrentPage(1);
            }}
            className="text-xs font-semibold text-slate-600 hover:text-slate-800 flex items-center gap-1 cursor-pointer bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg transition-colors shadow-xs"
          >
            {showAllGames ? (
              <>
                <ToggleLeft className="h-4 w-4 text-emerald-500 shrink-0" />
                Ativar Paginação (15 por pág)
              </>
            ) : (
              <>
                <ToggleLeft className="h-4 w-4 text-slate-400 rotate-180 shrink-0" />
                Ver Todos os {filteredGames.length} de uma vez
              </>
            )}
          </button>
        </div>

        {!showAllGames && totalPages > 1 && (
          <div className="flex items-center gap-4">
            <span className="text-xs font-semibold text-slate-500">
              Página {currentPage} de {totalPages}
            </span>
            
            <div className="flex items-center gap-1">
              <button
                disabled={currentPage === 1}
                onClick={() => handlePageChange(currentPage - 1)}
                className={`p-2 rounded-lg border text-slate-600 transition-colors cursor-pointer ${
                  currentPage === 1
                    ? 'border-slate-100 text-slate-300 pointer-events-none'
                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <button
                disabled={currentPage === totalPages}
                onClick={() => handlePageChange(currentPage + 1)}
                className={`p-2 rounded-lg border text-slate-600 transition-colors cursor-pointer ${
                  currentPage === totalPages
                    ? 'border-slate-100 text-slate-300 pointer-events-none'
                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Export / WhatsApp Copy Dialog */}
      {showTextModal && (
        <div id="modal-copy-banca" className="fixed inset-0 bg-slate-900/40 backdrop-filter backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-all">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden border border-slate-200 flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Exportar Jogos Formatados</h3>
                <p className="text-xs text-slate-500 mt-1">Copie ou salve na estrutura preferida pelas bancas online.</p>
              </div>
              
              <button
                onClick={() => setShowTextModal(false)}
                className="p-1 px-2 text-xs font-bold bg-slate-105 hover:bg-slate-200 text-slate-600 rounded-lg cursor-pointer transition-colors"
              >
                Fechar
              </button>
            </div>

            {/* Modal Settings - formats Selector */}
            <div className="px-5 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-extrabold text-slate-450 uppercase select-none">Formato:</span>
                
                <button
                  onClick={() => setCopyFormat('dash')}
                  className={`px-2 py-1 rounded text-xs font-bold transition-all cursor-pointer ${
                    copyFormat === 'dash' ? 'bg-white text-slate-800 border border-slate-200 shadow-sm' : 'text-slate-500'
                  }`}
                  title="Separado por traço: 01-05-12"
                >
                  01-05-12
                </button>
                <button
                  onClick={() => setCopyFormat('space')}
                  className={`px-2 py-1 rounded text-xs font-bold transition-all cursor-pointer ${
                    copyFormat === 'space' ? 'bg-white text-slate-800 border border-slate-200 shadow-sm' : 'text-slate-505'
                  }`}
                  title="Separado por espaço: 01 05 12"
                >
                  01 05 12
                </button>
                <button
                  onClick={() => setCopyFormat('prefix')}
                  className={`px-2 py-1 rounded text-xs font-bold transition-all cursor-pointer ${
                    copyFormat === 'prefix' ? 'bg-white text-slate-80 border border-slate-200 shadow-sm' : 'text-slate-505'
                  }`}
                  title="Com id descritivo por linha"
                >
                  Identificado
                </button>
              </div>

              <div className="flex items-center gap-1 text-[10px] text-slate-400 font-bold uppercase select-none">
                <Sparkles className="h-3 w-3 text-amber-500 animate-pulse" />
                Apostas Prontas
              </div>
            </div>

            {/* Modal Textarea container */}
            <div className="p-5 overflow-y-auto flex-1 bg-slate-900">
              <textarea
                readOnly
                className="w-full h-64 text-slate-250 bg-slate-950/75 border border-slate-800 font-mono text-sm leading-relaxed rounded-xl p-4 resize-none focus:outline-none focus:border-indigo-500 selection:bg-indigo-600/30"
                value={currentModalText}
              />
            </div>

            {/* Modal actions */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleCopyClipboard(currentModalText)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-750 transition-all cursor-pointer shadow-md"
                >
                  {copiedAll ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                  {copiedAll ? 'Copiado para Área de Transferência!' : 'Copiar Todos os Jogos'}
                </button>

                <button
                  onClick={handleDownloadTxt}
                  className="flex items-center gap-1.5 px-3 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 rounded-xl cursor-pointer"
                  title="Salvar como arquivo de texto .txt"
                >
                  <FileText className="h-4 w-4 text-indigo-500" />
                  Salvar TXT
                </button>
              </div>

              <button
                onClick={() => {
                  window.print();
                }}
                className="flex items-center gap-1.5 px-3 py-2 border border-slate-250 bg-white hover:bg-slate-50 text-[11px] font-semibold text-slate-605 rounded-xl cursor-pointer"
                title="Imprimir ou salvar em formato PDF"
              >
                <Printer className="h-4 w-4" />
                Imprimir
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
