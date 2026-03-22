export type ThemeName = 'deepsea' | 'flame' | 'inkstone' | 'bamboo' | 'frost' | 'sakura';

export interface ThemeConfig {
  name: ThemeName;
  label: string;
  colors: {
    primary: string;
    secondary: string;
    background: string;
    surface: string;
    text: string;
    textSecondary: string;
    border: string;
    codeBackground: string;
    quoteBackground: string;
    quoteBorder: string;
    link: string;
    tableHeader: string;
    tableBorder: string;
  };
}

export const themes: Record<ThemeName, ThemeConfig> = {
  deepsea: {
    name: 'deepsea',
    label: '深海',
    colors: {
      primary: '#0ea5e9',
      secondary: '#0284c7',
      background: '#0f172a',
      surface: '#1e293b',
      text: '#f1f5f9',
      textSecondary: '#94a3b8',
      border: '#334155',
      codeBackground: '#1e293b',
      quoteBackground: 'rgba(14, 165, 233, 0.1)',
      quoteBorder: '#0ea5e9',
      link: '#38bdf8',
      tableHeader: '#0ea5e9',
      tableBorder: '#334155',
    },
  },
  flame: {
    name: 'flame',
    label: '烈焰',
    colors: {
      primary: '#f97316',
      secondary: '#ea580c',
      background: '#1a0f0a',
      surface: '#2d1f16',
      text: '#fef3e2',
      textSecondary: '#fdba74',
      border: '#451a03',
      codeBackground: '#2d1f16',
      quoteBackground: 'rgba(249, 115, 22, 0.1)',
      quoteBorder: '#f97316',
      link: '#fb923c',
      tableHeader: '#f97316',
      tableBorder: '#451a03',
    },
  },
  inkstone: {
    name: 'inkstone',
    label: '墨石',
    colors: {
      primary: '#78716c',
      secondary: '#57534e',
      background: '#0c0a09',
      surface: '#1c1917',
      text: '#fafaf9',
      textSecondary: '#a8a29e',
      border: '#292524',
      codeBackground: '#1c1917',
      quoteBackground: 'rgba(120, 113, 108, 0.1)',
      quoteBorder: '#78716c',
      link: '#a8a29e',
      tableHeader: '#78716c',
      tableBorder: '#292524',
    },
  },
  bamboo: {
    name: 'bamboo',
    label: '竹林',
    colors: {
      primary: '#22c55e',
      secondary: '#16a34a',
      background: '#052e16',
      surface: '#14532d',
      text: '#f0fdf4',
      textSecondary: '#86efac',
      border: '#166534',
      codeBackground: '#14532d',
      quoteBackground: 'rgba(34, 197, 94, 0.1)',
      quoteBorder: '#22c55e',
      link: '#4ade80',
      tableHeader: '#22c55e',
      tableBorder: '#166534',
    },
  },
  frost: {
    name: 'frost',
    label: '星霜',
    colors: {
      primary: '#8b5cf6',
      secondary: '#7c3aed',
      background: '#0f0720',
      surface: '#1e1b4b',
      text: '#faf5ff',
      textSecondary: '#c4b5fd',
      border: '#312e81',
      codeBackground: '#1e1b4b',
      quoteBackground: 'rgba(139, 92, 246, 0.1)',
      quoteBorder: '#8b5cf6',
      link: '#a78bfa',
      tableHeader: '#8b5cf6',
      tableBorder: '#312e81',
    },
  },
  sakura: {
    name: 'sakura',
    label: '樱花',
    colors: {
      primary: '#ec4899',
      secondary: '#db2777',
      background: '#2a0a1a',
      surface: '#4a1a32',
      text: '#fdf2f8',
      textSecondary: '#f9a8d4',
      border: '#831843',
      codeBackground: '#4a1a32',
      quoteBackground: 'rgba(236, 72, 153, 0.1)',
      quoteBorder: '#ec4899',
      link: '#f472b6',
      tableHeader: '#ec4899',
      tableBorder: '#831843',
    },
  },
};
