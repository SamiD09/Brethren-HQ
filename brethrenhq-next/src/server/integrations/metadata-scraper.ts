import { safeFetch } from '@/server/safe-fetch';

export interface ScrapedMetadata {
  title?: string;
  description?: string;
  image?: string;
  embedAllowed: boolean;
  finalUrl: string;
}

/**
 * Checks if response headers permit embedding in an iframe on third-party origins.
 */
export function checkEmbedAllowed(headers: Record<string, string>): boolean {
  const xFrame = (headers['x-frame-options'] || '').toLowerCase();
  if (xFrame === 'deny' || xFrame === 'sameorigin') {
    return false;
  }

  const csp = (headers['content-security-policy'] || '').toLowerCase();
  if (csp.includes('frame-ancestors')) {
    // If frame-ancestors is present and does not explicitly allow all ('*'), assume restricted
    if (!csp.includes("frame-ancestors *") && !csp.includes("frame-ancestors https://*")) {
      return false;
    }
  }

  return true;
}

/**
 * Extracts meta tags (og:title, og:description, og:image, standard title/desc) from HTML.
 */
export function extractHtmlMetadata(html: string): { title?: string; description?: string; image?: string } {
  let title: string | undefined;
  let description: string | undefined;
  let image: string | undefined;

  // Open Graph Title
  const ogTitleMatch = html.match(/<meta[^>]*property=["']og:title["'][^>]*content=["']([^"']*)["']/i) ||
                       html.match(/<meta[^>]*content=["']([^"']*)["'][^>]*property=["']og:title["']/i);
  if (ogTitleMatch && ogTitleMatch[1]) {
    title = ogTitleMatch[1].trim();
  }

  // Fallback to standard <title>
  if (!title) {
    const titleTagMatch = html.match(/<title[^>]*>([^<]*)<\/title>/i);
    if (titleTagMatch && titleTagMatch[1]) {
      title = titleTagMatch[1].trim();
    }
  }

  // Open Graph Description
  const ogDescMatch = html.match(/<meta[^>]*property=["']og:description["'][^>]*content=["']([^"']*)["']/i) ||
                      html.match(/<meta[^>]*content=["']([^"']*)["'][^>]*property=["']og:description["']/i);
  if (ogDescMatch && ogDescMatch[1]) {
    description = ogDescMatch[1].trim();
  }

  // Fallback to standard meta description
  if (!description) {
    const descMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i) ||
                      html.match(/<meta[^>]*content=["']([^"']*)["'][^>]*name=["']description["']/i);
    if (descMatch && descMatch[1]) {
      description = descMatch[1].trim();
    }
  }

  // Open Graph Image
  const ogImageMatch = html.match(/<meta[^>]*property=["']og:image["'][^>]*content=["']([^"']*)["']/i) ||
                       html.match(/<meta[^>]*content=["']([^"']*)["'][^>]*property=["']og:image["']/i);
  if (ogImageMatch && ogImageMatch[1]) {
    image = ogImageMatch[1].trim();
  }

  return { title, description, image };
}

/**
 * Scrapes metadata from a given HTTPS URL with SSRF protection and header evaluation.
 */
export async function scrapeUrlMetadata(url: string): Promise<ScrapedMetadata> {
  if (!url.startsWith('https://')) {
    throw new Error('SCRAPE_ERROR: Only HTTPS URLs can be scraped');
  }

  const result = await safeFetch(url, {
    timeoutMs: 6000,
    maxSizeBytes: 1024 * 1024, // 1MB HTML cap
    headers: {
      'User-Agent': 'BrethrenHQ-Bot/1.0 (+https://brethrenhq.xyz)',
      Accept: 'text/html,application/xhtml+xml',
    },
  });

  const embedAllowed = checkEmbedAllowed(result.headers);
  const { title, description, image } = extractHtmlMetadata(result.body);

  // If no image found, generate Microlink fallback preview URL
  let resolvedImage = image;
  if (!resolvedImage) {
    resolvedImage = `https://api.microlink.io/?url=${encodeURIComponent(url)}&screenshot=true&meta=false&embed=screenshot.url`;
  } else if (resolvedImage.startsWith('/')) {
    // Relative URL resolution
    try {
      const parsedBase = new URL(result.finalUrl);
      resolvedImage = `${parsedBase.origin}${resolvedImage}`;
    } catch {
      // Leave as is
    }
  }

  return {
    title,
    description,
    image: resolvedImage,
    embedAllowed,
    finalUrl: result.finalUrl,
  };
}
