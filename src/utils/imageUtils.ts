/**
 * Utilities for normalizing image URLs, particularly handling Google Drive,
 * Dropbox, OneDrive, and Direct Cloud Storage links.
 */

/**
 * Extracts Google Drive File ID from various URL patterns
 */
export function extractGoogleDriveFileId(url: string): string | null {
  if (!url || typeof url !== 'string') return null;

  // Patterns:
  // 1. https://drive.google.com/file/d/1abcXYZ_123/view?usp=sharing
  // 2. https://drive.google.com/open?id=1abcXYZ_123
  // 3. https://drive.google.com/uc?id=1abcXYZ_123
  // 4. https://drive.google.com/uc?export=view&id=1abcXYZ_123
  // 5. https://docs.google.com/file/d/1abcXYZ_123
  // 6. https://lh3.googleusercontent.com/d/1abcXYZ_123
  const fileDMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/i);
  if (fileDMatch && fileDMatch[1]) return fileDMatch[1];

  const lh3Match = url.match(/googleusercontent\.com\/d\/([a-zA-Z0-9_-]+)/i);
  if (lh3Match && lh3Match[1]) return lh3Match[1];

  const idParamMatch = url.match(/[?&]id=([a-zA-Z0-9_-]+)/i);
  if (idParamMatch && idParamMatch[1]) return idParamMatch[1];

  // If it's a raw Drive ID (typically 25-45 alphanumeric chars with dashes/underscores)
  if (/^[a-zA-Z0-9_-]{25,50}$/.test(url.trim())) {
    return url.trim();
  }

  return null;
}

/**
 * Converts any image URL (Google Drive, Dropbox, etc.) to a direct, renderable image source URL.
 */
export function normalizeImageUrl(url: string | undefined | null): string {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();

  // If it's a base64 Data URL or blob URL, return directly
  if (trimmed.startsWith('data:image/') || trimmed.startsWith('blob:')) {
    return trimmed;
  }

  // Google Drive conversion
  if (
    trimmed.includes('drive.google.com') ||
    trimmed.includes('docs.google.com') ||
    trimmed.includes('googleusercontent.com')
  ) {
    const fileId = extractGoogleDriveFileId(trimmed);
    if (fileId) {
      // High-performance Google User Content CDN for direct Drive image serving
      return `https://lh3.googleusercontent.com/d/${fileId}`;
    }
  }

  // Dropbox conversion (dl=0 -> raw=1)
  if (trimmed.includes('dropbox.com')) {
    return trimmed.replace(/\?dl=0/g, '?raw=1').replace(/&dl=0/g, '&raw=1');
  }

  // GitHub blob -> raw
  if (trimmed.includes('github.com') && trimmed.includes('/blob/')) {
    return trimmed.replace('github.com', 'raw.githubusercontent.com').replace('/blob/', '/');
  }

  return trimmed;
}

/**
 * Returns alternative fallback URLs for Google Drive if the primary CDN fails
 */
export function getGoogleDriveFallbacks(url: string): string[] {
  const fileId = extractGoogleDriveFileId(url);
  if (!fileId) return [];

  return [
    `https://drive.google.com/thumbnail?id=${fileId}&sz=w1600`,
    `https://drive.google.com/uc?export=view&id=${fileId}`,
    `https://lh3.googleusercontent.com/d/${fileId}=s1600`,
  ];
}
