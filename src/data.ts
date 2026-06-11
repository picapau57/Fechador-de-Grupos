/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BichoGroup } from './types';

export const BICHO_GROUPS: BichoGroup[] = [
  { number: 1, name: 'Avestruz', dezenas: ['01', '02', '03', '04'] },
  { number: 2, name: 'Águia', dezenas: ['05', '06', '07', '08'] },
  { number: 3, name: 'Burro', dezenas: ['09', '10', '11', '12'] },
  { number: 4, name: 'Borboleta', dezenas: ['13', '14', '15', '16'] },
  { number: 5, name: 'Cachorro', dezenas: ['17', '18', '19', '20'] },
  { number: 6, name: 'Cabra', dezenas: ['21', '22', '23', '24'] },
  { number: 7, name: 'Carneiro', dezenas: ['25', '26', '27', '28'] },
  { number: 8, name: 'Camelo', dezenas: ['29', '30', '31', '32'] },
  { number: 9, name: 'Cobra', dezenas: ['33', '34', '35', '36'] },
  { number: 10, name: 'Coelho', dezenas: ['37', '38', '39', '40'] },
  { number: 11, name: 'Cavalo', dezenas: ['41', '42', '43', '44'] },
  { number: 12, name: 'Elefante', dezenas: ['45', '46', '47', '48'] },
  { number: 13, name: 'Galo', dezenas: ['49', '50', '51', '52'] },
  { number: 14, name: 'Gato', dezenas: ['53', '54', '55', '56'] },
  { number: 15, name: 'Jacaré', dezenas: ['57', '58', '59', '60'] },
  { number: 16, name: 'Leão', dezenas: ['61', '62', '63', '64'] },
  { number: 17, name: 'Macaco', dezenas: ['65', '66', '67', '68'] },
  { number: 18, name: 'Porco', dezenas: ['69', '70', '71', '72'] },
  { number: 19, name: 'Pavão', dezenas: ['73', '74', '75', '76'] },
  { number: 20, name: 'Peru', dezenas: ['77', '78', '79', '80'] },
  { number: 21, name: 'Touro', dezenas: ['81', '82', '83', '84'] },
  { number: 22, name: 'Tigre', dezenas: ['85', '86', '87', '88'] },
  { number: 23, name: 'Urso', dezenas: ['89', '90', '91', '92'] },
  { number: 24, name: 'Veado', dezenas: ['93', '94', '95', '96'] },
  { number: 25, name: 'Vaca', dezenas: ['97', '98', '99', '00'] }
];

// Associated animal emojis to make the UI look spectacular
export const BICHO_EMOJIS: Record<number, string> = {
  1: '🦅', // Ostrich/Avestruz -> usando emoji similar ou avestruz
  2: '🦅', // Eagle/Águia
  3: '🐴', // Donkey/Burro
  4: '🦋', // Butterfly/Borboleta
  5: '🐶', // Dog/Cachorro
  6: '🐐', // Goat/Cabra
  7: '🐑', // Ram/Carneiro
  8: '🐪', // Camel/Camelo
  9: '🐍', // Snake/Cobra
  10: '🐰', // Rabbit/Coelho
  11: '🐴', // Horse/Cavalo
  12: '🐘', // Elephant/Elefante
  13: '🐓', // Rooster/Galo
  14: '🐱', // Cat/Gato
  15: '🐊', // Alligator/Jacaré
  16: '🦁', // Lion/Leão
  17: '🐒', // Monkey/Macaco
  18: '🐷', // Pig/Porco
  19: '🦚', // Peacock/Pavão
  20: '🦃', // Turkey/Peru
  21: '🐂', // Bull/Touro
  22: '🐅', // Tiger/Tigre
  23: '🐻', // Bear/Urso
  24: '🦌', // Deer/Veado
  25: '🐄'  // Cow/Vaca
};

/**
 * Gets the Jogo do Bicho group number (1 to 25) from a given 2-digit tens (dezena) string.
 * Example: '22' -> 6 (Cabra, since Cabra has 21, 22, 23, 24)
 * Example: '00' -> 25 (Vaca, since Vaca has 97, 98, 99, 00)
 */
export function getGroupFromDezena(dezenaStr: string): number {
  const dVal = parseInt(dezenaStr, 10);
  if (isNaN(dVal) || dVal < 0 || dVal > 99) return 0;
  const val = dVal === 0 ? 100 : dVal;
  return Math.ceil(val / 4);
}

/**
 * Validates whether a string is a valid 2-digit decimal number (00-99).
 */
export function isValidDezena(val: string): boolean {
  return /^[0-9]{2}$/.test(val) || (val.length === 1 && /^[0-9]$/.test(val));
}

/**
 * Formats a single number or string into a 2-digit zero-padded string.
 */
export function formatDezena(val: string | number): string {
  const num = typeof val === 'number' ? val : parseInt(val, 10);
  if (isNaN(num) || num < 0 || num > 99) return '00';
  return num.toString().padStart(2, '0');
}

/**
 * Generate standard mathematical combinations of k elements out of n elements.
 * Returns arrays of indices.
 */
export function getCombinations<T>(array: T[], k: number): T[][] {
  const result: T[][] = [];
  
  function combine(temp: T[], start: number) {
    if (temp.length === k) {
      result.push([...temp]);
      return;
    }
    for (let i = start; i < array.length; i++) {
      temp.push(array[i]);
      combine(temp, i + 1);
      temp.pop();
    }
  }
  
  combine([], 0);
  return result;
}
