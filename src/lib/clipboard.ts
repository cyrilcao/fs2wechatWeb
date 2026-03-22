import { ThemeConfig } from '@/types/theme';

/**
 * 核心复制函数：
 * 直接抓取页面上预览区域已渲染好的 DOM 节点的 outerHTML，
 * 套上外层内联样式后写入剪贴板的 text/html 类型。
 * 
 * @param previewElementId  预览区域容器的 DOM id
 * @param theme             当前主题
 */
export async function copyToWechat(
  previewElementId: string,
  theme: ThemeConfig
): Promise<boolean> {
  const { colors } = theme;

  try {
    // 1. 找到预览区域的 DOM 节点
    const previewEl = document.getElementById(previewElementId);
    if (!previewEl) {
      console.error('找不到预览区域 DOM 节点:', previewElementId);
      return false;
    }

    // 2. 克隆节点，避免修改原始 DOM
    const clone = previewEl.cloneNode(true) as HTMLElement;

    // 3. 移除所有 class（微信编辑器会忽略 class）
    clone.querySelectorAll('[class]').forEach(el => el.removeAttribute('class'));

    // 4. 用外层容器包裹
    const wrapper = `<div style="font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif;font-size:16px;line-height:1.8;color:${colors.text};background:${colors.background};padding:20px;max-width:677px;">${clone.innerHTML}</div>`;

    // 5. 写入剪贴板
    const clipboardItem = new ClipboardItem({
      'text/html': new Blob([wrapper], { type: 'text/html' }),
      'text/plain': new Blob([previewEl.innerText ?? ''], { type: 'text/plain' }),
    });
    await navigator.clipboard.write([clipboardItem]);

    return true;
  } catch (error) {
    console.error('复制到剪贴板失败:', error);
    return false;
  }
}
