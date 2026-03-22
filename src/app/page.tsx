'use client';

import React, { useState, useCallback } from 'react';
import { MdAutoFixHigh } from 'react-icons/md';
import { PreviewPanel } from '@/components/PreviewPanel';
import { EditorPanel } from '@/components/EditorPanel';
import { ThemeSelector } from '@/components/ThemeSelector';
import { ThemeName, themes } from '@/types/theme';

type PreviewMode = 'mobile' | 'desktop';

export default function Home() {
  const [content, setContent] = useState<string>('');
  const [currentTheme, setCurrentTheme] = useState<ThemeName>('deepsea');
  const [previewMode, setPreviewMode] = useState<PreviewMode>('mobile');

  const theme = themes[currentTheme];

  const handleContentChange = useCallback((newContent: string) => {
    setContent(newContent);
  }, []);

  const handleCopySuccess = useCallback(() => {
    // 复制成功后的回调
    console.log('已复制到剪贴板');
  }, []);

  return (
    <div style={{
      height: '100vh',
      backgroundColor: '#0c0a09',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    }}>
      {/* 顶部导航栏 */}
      <header style={{
        backgroundColor: '#1c1917',
        borderBottom: '1px solid #292524',
        padding: '12px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        {/* Logo */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            backgroundColor: theme.colors.primary,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <MdAutoFixHigh size={20} color="#0c0a09" />
          </div>
          <div>
            <h1 style={{
              fontSize: '18px',
              fontWeight: 600,
              color: '#fafaf9',
              margin: 0,
              lineHeight: 1.2,
            }}>
              文档转公众号排版
            </h1>
            <p style={{
              fontSize: '12px',
              color: '#a8a29e',
              margin: 0,
              lineHeight: 1.2,
            }}>
              飞书文档 → 微信公众号
            </p>
          </div>
        </div>

        {/* 主题选择器 */}
        <ThemeSelector
          currentTheme={currentTheme}
          onThemeChange={setCurrentTheme}
        />
      </header>

      {/* 主内容区 - 左右双栏 */}
      <main style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'row',
        gap: '1px',
        backgroundColor: '#292524',
        overflow: 'hidden',
        minHeight: 0,
      }}>
        {/* 左侧：预览面板 */}
        <div style={{ flex: 1, minWidth: 0, minHeight: 0, overflow: 'hidden' }}>
          <PreviewPanel
            content={content}
            theme={theme}
            mode={previewMode}
            onModeChange={setPreviewMode}
          />
        </div>

        {/* 右侧：编辑器面板 */}
        <div style={{ flex: 1, minWidth: 0, minHeight: 0, overflow: 'hidden' }}>
          <EditorPanel
            value={content}
            onChange={handleContentChange}
            theme={theme}
            onCopySuccess={handleCopySuccess}
          />
        </div>
      </main>
    </div>
  );
}
