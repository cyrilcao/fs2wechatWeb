'use client';

import React from 'react';
import { ThemeName, themes } from '@/types/theme';

interface ThemeSelectorProps {
  currentTheme: ThemeName;
  onThemeChange: (theme: ThemeName) => void;
}

export function ThemeSelector({ currentTheme, onThemeChange }: ThemeSelectorProps) {
  return (
    <div style={{
      display: 'flex',
      gap: '8px',
      padding: '4px',
      backgroundColor: '#1e293b',
      borderRadius: '10px',
    }}>
      {(Object.keys(themes) as ThemeName[]).map((themeName) => {
        const theme = themes[themeName];
        const isActive = currentTheme === themeName;
        
        return (
          <button
            key={themeName}
            onClick={() => onThemeChange(themeName)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: isActive ? theme.colors.primary : 'transparent',
              color: isActive ? '#0f172a' : theme.colors.primary,
              fontSize: '13px',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              whiteSpace: 'nowrap',
            }}
          >
            {/* 颜色指示点 */}
            <span style={{
              width: '10px',
              height: '10px',
              borderRadius: '50%',
              backgroundColor: theme.colors.primary,
              boxShadow: isActive ? '0 0 0 2px rgba(255,255,255,0.3)' : 'none',
            }} />
            <span>{theme.label}</span>
          </button>
        );
      })}
    </div>
  );
}
