'use client';

import React from 'react';
import { MdPhoneIphone, MdComputer } from 'react-icons/md';
import { StyledMarkdown } from './StyledMarkdown';
import { ThemeConfig } from '@/types/theme';

type PreviewMode = 'mobile' | 'desktop';

interface PreviewPanelProps {
  content: string;
  theme: ThemeConfig;
  mode: PreviewMode;
  onModeChange: (mode: PreviewMode) => void;
}

export function PreviewPanel({ content, theme, mode, onModeChange }: PreviewPanelProps) {
  const { colors } = theme;

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      backgroundColor: colors.background,
    }}>
      {/* 工具栏 */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '12px 16px',
        borderBottom: `1px solid ${colors.border}`,
        backgroundColor: colors.surface,
      }}>
        <span style={{
          fontSize: '14px',
          fontWeight: 500,
          color: colors.text,
        }}>
          预览
        </span>
        
        {/* 切换按钮 */}
        <div style={{
          display: 'flex',
          gap: '8px',
          backgroundColor: colors.background,
          padding: '4px',
          borderRadius: '8px',
        }}>
          <button
            onClick={() => onModeChange('mobile')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '6px',
              border: 'none',
              backgroundColor: mode === 'mobile' ? colors.primary : 'transparent',
              color: mode === 'mobile' ? colors.background : colors.textSecondary,
              fontSize: '13px',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            <MdPhoneIphone size={16} />
            <span>手机</span>
          </button>
          <button
            onClick={() => onModeChange('desktop')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '6px',
              border: 'none',
              backgroundColor: mode === 'desktop' ? colors.primary : 'transparent',
              color: mode === 'desktop' ? colors.background : colors.textSecondary,
              fontSize: '13px',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            <MdComputer size={16} />
            <span>电脑</span>
          </button>
        </div>
      </div>

      {/* 预览内容区 */}
      <div
        style={{
          flex: 1,
          overflow: 'auto',
          padding: '20px',
          scrollBehavior: 'smooth',
          minHeight: 0,
        }}
      >
        <div style={{
          width: mode === 'mobile' ? '375px' : '100%',
          maxWidth: mode === 'mobile' ? '375px' : '800px',
          margin: '0 auto',
          backgroundColor: colors.surface,
          borderRadius: '12px',
          padding: '24px',
          boxShadow: `0 4px 20px rgba(0, 0, 0, 0.3)`,
          overflow: 'auto',
          transition: 'all 0.3s ease',
        }}>
          {content ? (
            <div id="wechat-preview-content">
              <StyledMarkdown content={content} theme={theme} />
            </div>
          ) : (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              color: colors.textSecondary,
              textAlign: 'center',
            }}>
              <div style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                backgroundColor: colors.background,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '16px',
              }}>
                <MdComputer size={32} color={colors.textSecondary} />
              </div>
              <p style={{ margin: 0, fontSize: '14px' }}>
                在右侧编辑器输入 Markdown
              </p>
              <p style={{ margin: '8px 0 0 0', fontSize: '13px', opacity: 0.7 }}>
                或粘贴飞书 HTML 自动转换
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
