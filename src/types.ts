/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface BichoGroup {
  number: number;
  name: string;
  dezenas: string[];
}

export interface GroupSelection {
  id: string; // e.g., 'F1'..'F5' or 'V1'..'V7'
  type: 'fixed' | 'variable';
  index: number; // 0-based
  groupNumber: number; // 1 to 25
}

export interface GeneratedGame {
  id: number;
  fixedSelections: GroupSelection[]; // 1 or 2 fixed selections
  varSelections: GroupSelection[];   // 2 or 3 variable selections
  groupNumbers: number[];            // length 3 (terno) or 4 (quadra)
}

export type Modalidade = 'terno_1_2' | 'quadra_1_3' | 'quadra_2_2';

export interface DailyDraw {
  id: string;
  date: string;
  period: string; // e.g. "PTM", "PT", "PTV", "FED", "COR"
  // Draw contains 5 values, which can be custom groups (01-25) or standard 2-digit dezenas (which we parse to groups)
  groups: [number, number, number, number, number]; 
  notes?: string;
}
