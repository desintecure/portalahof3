export function cleanPostLink(rawLink: string): string {
  if (!rawLink) return '';
  let cleaned = rawLink.trim();

  // Remove tracking parameters
  const queryIndex = cleaned.indexOf('?');
  if (queryIndex !== -1) {
    cleaned = cleaned.substring(0, queryIndex);
  }

  // Remove trailing slashes if desired, but keep path clean
  cleaned = cleaned.replace(/\/+$/, '');

  // Remove https://, http://, www.
  cleaned = cleaned.replace(/^https?:\/\//i, '');
  cleaned = cleaned.replace(/^www\./i, '');

  return cleaned;
}

export interface PostFormatParams {
  memberName: string;
  memberEmoji: string;
  network: 'Instagram' | 'TikTok';
  caption: string;
  link: string;
}

export function generatePostText({ memberName, memberEmoji, network, caption, link }: PostFormatParams): string {
  const cleanedLink = cleanPostLink(link);
  const trimmedCaption = caption ? caption.trim() : '';

  let parts: string[] = [];
  parts.push(`Atualização de ${memberName} no ${network} ${memberEmoji}`.trim());

  if (trimmedCaption) {
    const formattedCaption = trimmedCaption.startsWith('"') && trimmedCaption.endsWith('"')
      ? trimmedCaption
      : `"${trimmedCaption}"`;
    parts.push(formattedCaption);
  }

  if (cleanedLink) {
    parts.push(`🔗 ${cleanedLink}`);
  }

  parts.push('#AHOF #아홉\n@AHOF_official');

  return parts.join('\n\n');
}

