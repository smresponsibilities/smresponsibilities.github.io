/** Display cleanup for imported archive prose. Original export stays untouched. */
export function normalizeArchiveText(value) {
  if (typeof value !== 'string') return value;
  const text = value.replace(/[\u{1D400}-\u{1D7FF}]/gu, letter => letter.normalize('NFKC'));
  // A legacy export joined quoted lines into one string. Recognize the day
  // marker AND LeetCode field before removing boundaries; leave prose quotes alone.
  const fields = text.match(/^([\s\S]*?)"[ \t]+"(#day\d+[ \t]+of[ \t]+#\d+daysofcode)"[ \t]+""[ \t]+"(leetcode:)(?="[ \t]+")([\s\S]*)$/i);
  if (!fields) {
    // Early posts used a different serialization: blank CSV fields between
    // prose and challenge fields. Keep literal quotes and all code untouched.
    if (/[\r\n`]/.test(text) || !/#\d+daysofcode\b/i.test(text)) return text;
    if (!/"[ \t]+(?:"[ \t]*){2,}"/.test(text)) return text;
    return text.replace(/"[ \t]+(?:"[ \t]*){2,}"/g, '\n\n')
      .replace(/^(#day\d+[ \t\u00a0]+of[ \t\u00a0]+#\d+daysofcode[^"\r\n]*)"[ \t]+"/i, '$1\n')
      .replace(/"[ \t]+"(?=(?:#day\d+\b|leetcode:|\d{1,5}\.\s))/gi, '\n');
  }
  const [, prose, day, marker, tail] = fields;
  const lines = tail.slice(1).trimStart().replace(/^"/, '').split(/"[ \t]+"/);
  return [prose.trim(), day, '', marker, ...lines].join('\n');
}

/** Truncate without splitting a UTF-16 surrogate pair into a replacement glyph. */
export function clipArchiveText(text, length) {
  const end = text.charCodeAt(length - 1);
  const next = text.charCodeAt(length);
  return text.slice(0, end >= 0xD800 && end <= 0xDBFF && next >= 0xDC00 && next <= 0xDFFF ? length - 1 : length);
}
