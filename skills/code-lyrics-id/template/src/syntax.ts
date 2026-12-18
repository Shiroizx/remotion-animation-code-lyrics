export type Token = {text: string; color: string; italic?: boolean};

const KEYWORDS = new Set(['async', 'function', 'await', 'let', 'const', 'return', 'if', 'else', 'while', 'but', 'and', 'new', 'import', 'from', 'def', 'class', 'fn', 'pub', 'use', 'mut']);
const CREAM = '#fff1dc';
const PUNCT = '#b9b2de';

export const tokenize = (code: string): Token[] => {
  const parts = code.match(/\/\/.*|#(?!\[).*|"[^"]*"?|\w+|\s+|./g) ?? [];
  return parts.map((text, i) => {
    if (text.startsWith('//') || (text.startsWith('#') && text.length > 1)) return {text, color: '#938bb4', italic: true};
    if (text.startsWith('"')) return {text, color: '#ff7aa8'};
    if (/^\d+$/.test(text)) return {text, color: '#ff9e3d'};
    if (/^\w+$/.test(text)) {
      if (parts[i + 1] === '(') return {text, color: '#ffc41f'};
      // `else` sebagai nama method tetap diwarnai sebagai method di atas
      if (KEYWORDS.has(text)) return {text, color: '#ff5a26'};
      return {text, color: parts[i - 1] === '.' && parts[i - 2] === ')' ? '#2fe3c0' : CREAM};
    }
    return {text, color: PUNCT};
  });
};
