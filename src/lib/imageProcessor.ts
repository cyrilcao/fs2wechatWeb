/**
 * 图片处理工具
 * 用于下载飞书图片并转换为可显示的格式
 */

// 图片缓存，避免重复下载
const imageCache = new Map<string, string>();

/**
 * 检测是否为需要代理的飞书图片
 */
export function isProxyRequiredImage(url: string): boolean {
  return url.includes('internal-api-drive-stream.feishu.cn') ||
         url.includes('internal-api-drive-stream.larksuite.com');
}

/**
 * 从 Markdown 内容中提取所有图片 URL
 */
export function extractImageUrls(markdown: string): string[] {
  const urls: string[] = [];
  const regex = /!\[.*?\]\((.*?)\)/g;
  let match;
  while ((match = regex.exec(markdown)) !== null) {
    urls.push(match[1]);
  }
  return urls;
}

/**
 * 下载图片并转换为 Base64
 * 使用 fetch 和 canvas 来处理跨域图片
 */
export async function downloadImageAsBase64(url: string): Promise<string | null> {
  // 检查缓存
  if (imageCache.has(url)) {
    return imageCache.get(url)!;
  }

  try {
    // 尝试直接获取图片
    const response = await fetch(url, {
      method: 'GET',
      credentials: 'include', // 尝试携带 cookies
      mode: 'cors',
    });

    if (!response.ok) {
      console.warn(`无法下载图片: ${url}, status: ${response.status}`);
      return null;
    }

    const blob = await response.blob();
    const base64 = await blobToBase64(blob);
    
    // 缓存结果
    imageCache.set(url, base64);
    return base64;
  } catch (error) {
    console.warn(`下载图片失败: ${url}`, error);
    return null;
  }
}

/**
 * 将 Blob 转换为 Base64
 */
function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * 使用 canvas 将图片转换为 base64（处理跨域）
 */
export async function convertImageToBase64(url: string): Promise<string | null> {
  // 检查缓存
  if (imageCache.has(url)) {
    return imageCache.get(url)!;
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0);
        const base64 = canvas.toDataURL('image/png');
        imageCache.set(url, base64);
        resolve(base64);
      } catch (e) {
        console.warn('Canvas 转换失败:', e);
        resolve(null);
      }
    };
    
    img.onerror = () => {
      console.warn(`图片加载失败: ${url}`);
      resolve(null);
    };
    
    img.src = url;
  });
}

/**
 * 处理 Markdown 内容中的所有飞书图片
 * 将需要代理的图片转换为 base64
 */
export async function processMarkdownImages(markdown: string): Promise<string> {
  const imageUrls = extractImageUrls(markdown);
  let processedMarkdown = markdown;

  for (const url of imageUrls) {
    // 只处理需要代理的飞书图片
    if (isProxyRequiredImage(url)) {
      // 尝试多种方式获取图片
      let base64 = await downloadImageAsBase64(url);
      
      if (!base64) {
        // 如果直接下载失败，尝试 canvas 方式
        base64 = await convertImageToBase64(url);
      }

      if (base64) {
        // 替换 Markdown 中的图片 URL
        const escapedUrl = url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`!\\[(.*?)\\]\\(${escapedUrl}\\)`, 'g');
        processedMarkdown = processedMarkdown.replace(regex, `![$1](${base64})`);
      }
    }
  }

  return processedMarkdown;
}

/**
 * 清空图片缓存
 */
export function clearImageCache(): void {
  imageCache.clear();
}
