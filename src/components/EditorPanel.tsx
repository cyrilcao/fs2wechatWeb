'use client';

import React, { useCallback, useState } from 'react';
import dynamic from 'next/dynamic';
import { MdContentPaste, MdOutlineContentCopy, MdCheck } from 'react-icons/md';
import { ThemeConfig } from '@/types/theme';
import { htmlToMarkdown, isFeishuHtml } from '@/lib/htmlToMarkdown';
import { copyToWechat } from '@/lib/clipboard';
import { processMarkdownImages, extractImageUrls, isProxyRequiredImage } from '@/lib/imageProcessor';

// 动态导入 MDEditor 以避免 SSR 问题
const MDEditor = dynamic(
  () => import('@uiw/react-md-editor').then((mod) => mod.default),
  { ssr: false }
);

interface EditorPanelProps {
  value: string;
  onChange: (value: string) => void;
  theme: ThemeConfig;
  onCopySuccess?: () => void;
}

export function EditorPanel({ value, onChange, theme, onCopySuccess }: EditorPanelProps) {
  const { colors } = theme;
  const [copied, setCopied] = useState(false);
  const [pasted, setPasted] = useState(false);
  const [processingImages, setProcessingImages] = useState(false);

  // 处理粘贴
  const handlePaste = useCallback(async () => {
    try {
      // 尝试读取剪贴板的多种格式
      const clipboardItems = await navigator.clipboard.read();
      let htmlContent = '';
      let textContent = '';
      
      for (const item of clipboardItems) {
        // 尝试获取 HTML 格式
        if (item.types.includes('text/html')) {
          const blob = await item.getType('text/html');
          htmlContent = await blob.text();
        }
        // 同时获取纯文本作为备用
        if (item.types.includes('text/plain')) {
          const blob = await item.getType('text/plain');
          textContent = await blob.text();
        }
      }
      
      // 优先使用 HTML 内容
      const contentToProcess = htmlContent || textContent;
      
      if (!contentToProcess) {
        alert('剪贴板为空');
        return;
      }
      
      // 检测是否为飞书 HTML 或包含 HTML 标签
      if (isFeishuHtml(contentToProcess) || contentToProcess.includes('<')) {
        // 尝试转换为 Markdown
        const markdown = htmlToMarkdown(contentToProcess);
        
        // 检查是否有需要处理的飞书图片
        const imageUrls = extractImageUrls(markdown);
        const proxyImages = imageUrls.filter(isProxyRequiredImage);
        
        if (proxyImages.length > 0) {
          // 有飞书图片需要处理
          setProcessingImages(true);
          
          // 先显示 Markdown 内容（带原链接）
          onChange(markdown);
          
          // 异步处理图片
          processMarkdownImages(markdown).then((processedMarkdown) => {
            onChange(processedMarkdown);
            setProcessingImages(false);
            setPasted(true);
            setTimeout(() => setPasted(false), 2000);
          });
        } else {
          // 没有飞书图片，直接显示
          onChange(markdown);
          setPasted(true);
          setTimeout(() => setPasted(false), 2000);
        }
      } else {
        // 普通文本，直接追加
        onChange(value ? value + '\n\n' + contentToProcess : contentToProcess);
        setPasted(true);
        setTimeout(() => setPasted(false), 2000);
      }
    } catch (error) {
      console.error('粘贴失败:', error);
      // 降级方案：尝试读取纯文本
      try {
        const text = await navigator.clipboard.readText();
        if (text) {
          if (isFeishuHtml(text) || text.includes('<')) {
            const markdown = htmlToMarkdown(text);
            onChange(markdown);
          } else {
            onChange(value ? value + '\n\n' + text : text);
          }
          setPasted(true);
          setTimeout(() => setPasted(false), 2000);
        }
      } catch (fallbackError) {
        console.error('降级粘贴也失败:', fallbackError);
        alert('粘贴失败，请手动粘贴');
      }
    }
  }, [onChange, value]);

  // 处理复制到公众号
  const handleCopyToWechat = useCallback(async () => {
    if (!value) return;
    
    const success = await copyToWechat('wechat-preview-content', theme);
    
    if (success) {
      setCopied(true);
      onCopySuccess?.();
      setTimeout(() => setCopied(false), 2000);
    } else {
      alert('复制失败，请重试');
    }
  }, [value, theme, onCopySuccess]);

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
          Markdown 编辑器
        </span>
        
        <div style={{
          display: 'flex',
          gap: '8px',
        }}>
          {/* 粘贴按钮 */}
          <button
            onClick={handlePaste}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              borderRadius: '8px',
              border: `1px solid ${colors.border}`,
              backgroundColor: colors.background,
              color: pasted ? colors.primary : colors.text,
              fontSize: '13px',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            {pasted ? <MdCheck size={16} /> : <MdContentPaste size={16} />}
            <span>{pasted ? '已粘贴' : '粘贴飞书'}</span>
          </button>
          
          {/* 复制到公众号按钮 */}
          <button
            onClick={handleCopyToWechat}
            disabled={!value}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 14px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: copied ? colors.primary : colors.primary,
              color: colors.background,
              fontSize: '13px',
              fontWeight: 500,
              cursor: value ? 'pointer' : 'not-allowed',
              opacity: value ? 1 : 0.5,
              transition: 'all 0.2s',
            }}
          >
            {copied ? <MdCheck size={16} /> : <MdOutlineContentCopy size={16} />}
            <span>{copied ? '已复制' : '复制到公众号'}</span>
          </button>
        </div>
      </div>

      {/* 编辑器区域 */}
      <div
        style={{
          flex: 1,
          overflow: 'hidden',
          minHeight: 0,
          position: 'relative',
        }}
        onPaste={async (e) => {
          // 拦截 Ctrl+V 原生粘贴事件，走飞书粘贴处理逻辑
          const htmlContent = e.clipboardData?.getData('text/html') || '';
          const textContent = e.clipboardData?.getData('text/plain') || '';
          const contentToProcess = htmlContent || textContent;

          // 只有当内容包含 HTML 标签时才拦截（飞书内容通常含有大量 HTML）
          if (contentToProcess && (isFeishuHtml(contentToProcess) || htmlContent.includes('<'))) {
            e.preventDefault(); // 阻止默认粘贴行为
            e.stopPropagation();

            const markdown = htmlToMarkdown(contentToProcess);
            const imageUrls = extractImageUrls(markdown);
            const proxyImages = imageUrls.filter(isProxyRequiredImage);

            if (proxyImages.length > 0) {
              setProcessingImages(true);
              onChange(markdown);
              processMarkdownImages(markdown).then((processedMarkdown) => {
                onChange(processedMarkdown);
                setProcessingImages(false);
                setPasted(true);
                setTimeout(() => setPasted(false), 2000);
              });
            } else {
              onChange(markdown);
              setPasted(true);
              setTimeout(() => setPasted(false), 2000);
            }
          }
          // 普通文本内容（无 HTML 标签）不拦截，让编辑器正常处理
        }}
      >
        <MDEditor
          value={value}
          onChange={(val) => onChange(val || '')}
          height="100%"
          visibleDragbar={false}
          hideToolbar={false}
          textareaProps={{
            placeholder: '在此输入 Markdown...\n\n支持从飞书直接粘贴 HTML，会自动转换为 Markdown 格式',
          }}
          data-color-mode="dark"
          style={{
            backgroundColor: colors.background,
            height: '100%',
          }}
        />
      </div>
      
      {/* 底部提示 */}
      <div style={{
        padding: '8px 16px',
        backgroundColor: colors.surface,
        borderTop: `1px solid ${colors.border}`,
        fontSize: '12px',
        color: colors.textSecondary,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <span>
          {processingImages ? (
            <span style={{ color: colors.primary }}>
              正在下载飞书图片... ⏳
            </span>
          ) : (
            '支持 Markdown 语法 · 自动识别飞书格式'
          )}
        </span>
        <span>{value.length} 字符</span>
      </div>
    </div>
  );
}
