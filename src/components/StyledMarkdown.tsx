'use client';

import React from 'react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import remarkGfm from 'remark-gfm';
import { ThemeConfig } from '@/types/theme';

interface StyledMarkdownProps {
  content: string;
  theme: ThemeConfig;
}

/**
 * 生成内联样式
 * 所有样式直接写在标签的 style 属性中，因为微信编辑器会删除 CSS class
 */
export function generateInlineStyles(theme: ThemeConfig): string {
  const { colors } = theme;
  
  return `
    <style>
      /* 基础样式 */
      .wechat-content {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
        font-size: 16px;
        line-height: 1.8;
        color: ${colors.text};
        background-color: ${colors.background};
        padding: 20px;
        max-width: 100%;
      }
      
      /* 标题样式 */
      .wechat-content h1 {
        font-size: 24px;
        font-weight: bold;
        color: ${colors.primary};
        margin: 24px 0 16px 0;
        padding-bottom: 8px;
        border-bottom: 2px solid ${colors.primary};
      }
      
      .wechat-content h2 {
        font-size: 20px;
        font-weight: bold;
        color: ${colors.primary};
        margin: 20px 0 12px 0;
        padding-left: 12px;
        border-left: 4px solid ${colors.primary};
      }
      
      .wechat-content h3 {
        font-size: 18px;
        font-weight: bold;
        color: ${colors.text};
        margin: 16px 0 10px 0;
      }
      
      .wechat-content h4, .wechat-content h5, .wechat-content h6 {
        font-size: 16px;
        font-weight: bold;
        color: ${colors.text};
        margin: 14px 0 8px 0;
      }
      
      /* 段落样式 */
      .wechat-content p {
        margin: 12px 0;
        color: ${colors.text};
      }
      
      /* 链接样式 */
      .wechat-content a {
        color: ${colors.link};
        text-decoration: none;
        border-bottom: 1px solid ${colors.link};
      }
      
      /* 加粗和斜体 */
      .wechat-content strong {
        color: ${colors.primary};
        font-weight: bold;
      }
      
      .wechat-content em {
        color: ${colors.textSecondary};
        font-style: italic;
      }
      
      /* 引用块样式 */
      .wechat-content blockquote {
        margin: 16px 0;
        padding: 12px 16px;
        background-color: ${colors.quoteBackground};
        border-left: 4px solid ${colors.quoteBorder};
        border-radius: 0 4px 4px 0;
        color: ${colors.textSecondary};
        font-style: italic;
      }
      
      .wechat-content blockquote p {
        margin: 0;
        color: ${colors.textSecondary};
      }
      
      /* 列表样式 */
      .wechat-content ul, .wechat-content ol {
        margin: 12px 0;
        padding-left: 24px;
      }
      
      .wechat-content li {
        margin: 6px 0;
        color: ${colors.text};
      }
      
      .wechat-content ul li {
        list-style-type: disc;
      }
      
      .wechat-content ul li li {
        list-style-type: circle;
      }
      
      .wechat-content ol li {
        list-style-type: decimal;
      }
      
      /* 代码样式 */
      .wechat-content code {
        font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
        font-size: 14px;
        background-color: ${colors.codeBackground};
        color: ${colors.primary};
        padding: 2px 6px;
        border-radius: 3px;
        word-break: break-word;
      }
      
      .wechat-content pre {
        background-color: ${colors.codeBackground};
        padding: 16px;
        border-radius: 8px;
        overflow-x: auto;
        margin: 16px 0;
      }
      
      .wechat-content pre code {
        background-color: transparent;
        color: ${colors.text};
        padding: 0;
        font-size: 14px;
        line-height: 1.6;
      }
      
      /* 表格样式 */
      .wechat-content table {
        width: 100%;
        border-collapse: collapse;
        margin: 16px 0;
        font-size: 14px;
      }
      
      .wechat-content th {
        background-color: ${colors.tableHeader};
        color: ${colors.background};
        padding: 12px;
        text-align: left;
        font-weight: bold;
        border: 1px solid ${colors.tableBorder};
      }
      
      .wechat-content td {
        padding: 10px 12px;
        border: 1px solid ${colors.tableBorder};
        color: ${colors.text};
      }
      
      .wechat-content tr:nth-child(even) {
        background-color: ${colors.surface};
      }
      
      /* 图片样式 */
      .wechat-content img {
        max-width: 100%;
        height: auto;
        border-radius: 8px;
        margin: 16px 0;
        display: block;
      }
      
      /* 分隔线 */
      .wechat-content hr {
        border: none;
        border-top: 2px solid ${colors.border};
        margin: 24px 0;
      }
      
      /* 任务列表 */
      .wechat-content input[type="checkbox"] {
        margin-right: 8px;
        accent-color: ${colors.primary};
      }
      
      /* 删除线 */
      .wechat-content del {
        color: ${colors.textSecondary};
        text-decoration: line-through;
      }
    </style>
  `;
}

/**
 * 生成用于复制到公众号的纯内联样式HTML
 * 所有样式都直接写在标签上，不使用 class
 */
export function generateWechatHtml(content: string, theme: ThemeConfig): string {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { colors } = theme;
  
  const styledContent = `
    <div class="wechat-content">
      ${content}
    </div>
  `;
  
  return generateInlineStyles(theme) + styledContent;
}

export function StyledMarkdown({ content, theme }: StyledMarkdownProps) {
  const { colors } = theme;

  return (
    <div
      style={{
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif",
        fontSize: '16px',
        lineHeight: '1.8',
        color: colors.text,
      }}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code({ node, className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || '');
            const language = match ? match[1] : '';
            const isInline = node?.position ? false : true;
            
            if (language && !isInline) {
              return (
                <SyntaxHighlighter
                  style={oneDark}
                  language={language}
                  PreTag="div"
                  customStyle={{
                    margin: '16px 0',
                    borderRadius: '8px',
                    fontSize: '14px',
                    lineHeight: '1.6',
                    backgroundColor: colors.codeBackground,
                  }}
                >
                  {String(children).replace(/\n$/, '')}
                </SyntaxHighlighter>
              );
            }
            
            return (
              <code
                {...props}
                style={{
                  fontFamily: "'Consolas', 'Monaco', 'Courier New', monospace",
                  fontSize: '14px',
                  backgroundColor: colors.codeBackground,
                  color: colors.primary,
                  padding: '2px 6px',
                  borderRadius: '3px',
                  wordBreak: 'break-word',
                }}
              >
                {children}
              </code>
            );
          },
          h1: ({ children }) => (
            <h1 style={{
              fontSize: '24px',
              fontWeight: 'bold',
              color: colors.primary,
              margin: '24px 0 16px 0',
              paddingBottom: '8px',
              borderBottom: `2px solid ${colors.primary}`,
            }}>
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 style={{
              fontSize: '20px',
              fontWeight: 'bold',
              color: colors.primary,
              margin: '20px 0 12px 0',
              paddingLeft: '12px',
              borderLeft: `4px solid ${colors.primary}`,
            }}>
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 style={{
              fontSize: '18px',
              fontWeight: 'bold',
              color: colors.text,
              margin: '16px 0 10px 0',
            }}>
              {children}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 style={{
              fontSize: '16px',
              fontWeight: 'bold',
              color: colors.text,
              margin: '14px 0 8px 0',
            }}>
              {children}
            </h4>
          ),
          p: ({ children }) => (
            <p style={{
              margin: '12px 0',
              color: colors.text,
              lineHeight: '1.8',
            }}>
              {children}
            </p>
          ),
          a: ({ children, href }) => (
            <a
              href={href}
              style={{
                color: colors.link,
                textDecoration: 'none',
                borderBottom: `1px solid ${colors.link}`,
              }}
            >
              {children}
            </a>
          ),
          strong: ({ children }) => (
            <strong style={{
              color: colors.primary,
              fontWeight: 'bold',
            }}>
              {children}
            </strong>
          ),
          em: ({ children }) => (
            <em style={{
              color: colors.textSecondary,
              fontStyle: 'italic',
            }}>
              {children}
            </em>
          ),
          blockquote: ({ children }) => (
            <blockquote style={{
              margin: '16px 0',
              padding: '12px 16px',
              backgroundColor: colors.quoteBackground,
              borderLeft: `4px solid ${colors.quoteBorder}`,
              borderRadius: '0 4px 4px 0',
              color: colors.textSecondary,
              fontStyle: 'italic',
            }}>
              {children}
            </blockquote>
          ),
          ul: ({ children }) => (
            <ul style={{
              margin: '12px 0',
              paddingLeft: '24px',
              color: colors.text,
            }}>
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol style={{
              margin: '12px 0',
              paddingLeft: '24px',
              color: colors.text,
            }}>
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li style={{
              margin: '6px 0',
              color: colors.text,
            }}>
              {children}
            </li>
          ),
          table: ({ children }) => (
            <table style={{
              width: '100%',
              borderCollapse: 'collapse',
              margin: '16px 0',
              fontSize: '14px',
            }}>
              {children}
            </table>
          ),
          thead: ({ children }) => <thead>{children}</thead>,
          tbody: ({ children }) => <tbody>{children}</tbody>,
          tr: ({ children }) => <tr>{children}</tr>,
          th: ({ children }) => (
            <th style={{
              backgroundColor: colors.tableHeader,
              color: colors.background,
              padding: '12px',
              textAlign: 'left',
              fontWeight: 'bold',
              border: `1px solid ${colors.tableBorder}`,
            }}>
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td style={{
              padding: '10px 12px',
              border: `1px solid ${colors.tableBorder}`,
              color: colors.text,
            }}>
              {children}
            </td>
          ),
          img: ({ src, alt }) => {
            // 检测是否为 base64 图片
            const isBase64 = src && src.startsWith('data:');
            // 检测是否为需要认证的飞书图片（原始链接）
            const isFeishuInternalImage = src && (
              src.includes('internal-api-drive-stream.feishu.cn') ||
              src.includes('internal-api-drive-stream.larksuite.com')
            );
            
            return (
              <div style={{ margin: '16px 0' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={alt || ''}
                  style={{
                    maxWidth: '100%',
                    height: 'auto',
                    borderRadius: '8px',
                    display: 'block',
                  }}
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    const parent = target.parentElement;
                    if (parent) {
                      const errorDiv = document.createElement('div');
                      errorDiv.style.cssText = `
                        padding: 20px;
                        background: ${colors.surface};
                        border: 2px dashed ${colors.border};
                        border-radius: 8px;
                        text-align: center;
                        color: ${colors.textSecondary};
                      `;
                      errorDiv.innerHTML = `
                        <div style="font-size: 24px; margin-bottom: 8px;">🖼️</div>
                        <div>图片无法加载</div>
                        <div style="font-size: 12px; margin-top: 8px; opacity: 0.7;">
                          请手动下载图片后上传到公众号
                        </div>
                      `;
                      parent.appendChild(errorDiv);
                    }
                  }}
                />
                {isFeishuInternalImage && (
                  <div style={{
                    marginTop: '8px',
                    padding: '8px 12px',
                    background: colors.surface,
                    borderRadius: '4px',
                    fontSize: '12px',
                    color: colors.textSecondary,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}>
                    <span>⚠️</span>
                    <span>此图片需要飞书认证，复制到公众号后请手动替换为本地图片</span>
                  </div>
                )}
                {isBase64 && (
                  <div style={{
                    marginTop: '8px',
                    padding: '6px 12px',
                    background: `${colors.primary}20`,
                    borderRadius: '4px',
                    fontSize: '11px',
                    color: colors.primary,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}>
                    <span>✓</span>
                    <span>图片已缓存（base64）</span>
                  </div>
                )}
              </div>
            );
          },
          hr: () => (
            <hr style={{
              border: 'none',
              borderTop: `2px solid ${colors.border}`,
              margin: '24px 0',
            }} />
          ),
          del: ({ children }) => (
            <del style={{
              color: colors.textSecondary,
              textDecoration: 'line-through',
            }}>
              {children}
            </del>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
