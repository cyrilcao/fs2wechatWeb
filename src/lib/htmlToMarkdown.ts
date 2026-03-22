import TurndownService from 'turndown';

/**
 * 处理飞书HTML转Markdown
 * 特殊处理：
 * 1. 飞书图片的真实地址在 data-origin-src 属性中
 * 2. 表格内容中的竖线需要转义
 * 3. 相邻的 strong 标签需要合并，避免出现 ****
 */

export function htmlToMarkdown(html: string): string {
  // 预处理HTML（在浏览器环境中）
  let processedHtml = html;
  
  // 如果在浏览器环境中，进行DOM处理
  if (typeof window !== 'undefined' && typeof DOMParser !== 'undefined') {
    processedHtml = preprocessFeishuHtml(html);
  } else {
    // 服务端/Node环境：使用正则表达式进行简单处理
    processedHtml = preprocessFeishuHtmlServer(html);
  }
  
  // 创建turndown实例
  const turndownService = new TurndownService({
    headingStyle: 'atx',
    bulletListMarker: '-',
    codeBlockStyle: 'fenced',
    fence: '```',
    emDelimiter: '_',
    strongDelimiter: '**',
    linkStyle: 'inlined',
    linkReferenceStyle: 'full',
  });

  // 自定义规则：处理飞书图片
  turndownService.addRule('feishuImage', {
    filter: (node: HTMLElement) => {
      return node.nodeName === 'IMG';
    },
    replacement: (content, node) => {
      const imgNode = node as HTMLImageElement;
      // 优先使用 data-origin-src（飞书旧版），否则使用 src
      const src = imgNode.getAttribute('data-origin-src') || 
                  imgNode.getAttribute('src') || 
                  imgNode.getAttribute('data-src') || '';
      const alt = imgNode.getAttribute('alt') || '图片';
      return `![${alt}](${src})`;
    },
  });

  // 自定义规则：处理表格中的竖线转义
  turndownService.addRule('tableCell', {
    filter: ['th', 'td'],
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    replacement: (content, _node) => {
      const cellContent = content
        .replace(/\|/g, '\\|') // 转义竖线
        .replace(/\n/g, ' ')   // 移除换行
        .trim();
      return ` ${cellContent} |`;
    },
  });

  // 自定义规则：处理代码块
  turndownService.addRule('codeBlock', {
    filter: (node) => {
      return node.nodeName === 'PRE' &&
        node.firstChild !== null &&
        node.firstChild.nodeName === 'CODE';
    },
    replacement: (content, node) => {
      const codeNode = node.firstChild as HTMLElement;
      const language = codeNode.getAttribute('class')?.replace('language-', '') || '';
      const code = codeNode.textContent || '';
      return `\n\n\`\`\`${language}\n${code}\n\`\`\`\n\n`;
    },
  });

  // 自定义规则：处理行内代码
  turndownService.addRule('inlineCode', {
    filter: (node) => {
      return node.nodeName === 'CODE' && node.parentElement?.nodeName !== 'PRE';
    },
    replacement: (content) => {
      return `\`${content}\``;
    },
  });

  let markdown = turndownService.turndown(processedHtml);
  
  // 后处理：合并相邻的加粗标记
  markdown = postprocessMarkdown(markdown);
  
  return markdown;
}

/**
 * 预处理飞书HTML - 浏览器环境
 */
function preprocessFeishuHtml(html: string): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  
  // 处理所有图片：将 data-origin-src 复制到 src
  const images = doc.querySelectorAll('img[data-origin-src]');
  images.forEach((img) => {
    const originSrc = img.getAttribute('data-origin-src');
    if (originSrc) {
      img.setAttribute('src', originSrc);
    }
  });
  
  // 处理相邻的 strong/b 标签：合并它们
  const strongElements = doc.querySelectorAll('strong, b');
  strongElements.forEach((el) => {
    const nextSibling = el.nextSibling;
    if (nextSibling && nextSibling.nodeType === Node.ELEMENT_NODE) {
      const nextEl = nextSibling as HTMLElement;
      if (nextEl.nodeName === 'STRONG' || nextEl.nodeName === 'B') {
        // 合并内容
        el.innerHTML = el.innerHTML + nextEl.innerHTML;
        nextEl.remove();
      }
    }
  });
  
  // 处理表格：确保表格格式正确
  const tables = doc.querySelectorAll('table');
  tables.forEach((table) => {
    // 确保表头有 th
    const firstRow = table.querySelector('tr');
    if (firstRow) {
      const cells = firstRow.querySelectorAll('td');
      cells.forEach((cell) => {
        const th = doc.createElement('th');
        th.innerHTML = cell.innerHTML;
        cell.parentNode?.replaceChild(th, cell);
      });
    }
  });
  
  return doc.body.innerHTML;
}

/**
 * 预处理飞书HTML - 服务端环境（使用正则）
 */
function preprocessFeishuHtmlServer(html: string): string {
  // 处理图片：将 data-origin-src 提取为 src
  let processed = html.replace(
    /<img([^>]*?)data-origin-src="([^"]+)"([^>]*?)>/gi,
    (match, before, originSrc, after) => {
      // 如果已经有 src，替换它；否则添加 src
      if (match.includes('src="')) {
        return match.replace(/src="[^"]*"/, `src="${originSrc}"`);
      }
      return `<img${before}src="${originSrc}"${after}>`;
    }
  );
  
  // 合并相邻的 strong/b 标签
  processed = processed.replace(
    /<(strong|b)>([^<]*)<\/(strong|b)>\s*<(strong|b)>([^<]*)<\/(strong|b)>/gi,
    '<$1>$2$5</$1>'
  );
  
  // 将表格第一行的 td 转换为 th
  processed = processed.replace(
    /<table[^>]*>\s*<tr>\s*(<td[^>]*>.*?<\/td>\s*)+<\/tr>/gi,
    (match) => {
      return match.replace(/<td([^>]*)>/gi, '<th$1>').replace(/<\/td>/gi, '</th>');
    }
  );
  
  return processed;
}

/**
 * 后处理Markdown：合并相邻的加粗标记
 */
function postprocessMarkdown(markdown: string): string {
  // 合并相邻的 ** ** 为单个 **
  let result = markdown;
  
  // 处理 **** 情况（连续的加粗标记）
  result = result.replace(/\*\*\*\*/g, '**');
  
  // 处理 **text1****text2** 情况
  result = result.replace(/\*\*([^*]+)\*\*\*\*([^*]+)\*\*/g, '**$1$2**');
  
  // 处理相邻的加粗文本：`**text1** **text2**` -> `**text1 text2**`
  result = result.replace(/\*\*([^*]+)\*\*\s+\*\*([^*]+)\*\*/g, '**$1 $2**');
  
  // 清理多余的空行
  result = result.replace(/\n{3,}/g, '\n\n');
  
  return result.trim();
}

/**
 * 检测是否为飞书HTML
 */
export function isFeishuHtml(html: string): boolean {
  return html.includes('data-origin-src') ||
    html.includes('feishu.cn') ||
    html.includes('larksuite.com') ||
    html.includes('feishucdn.com');
}
