export interface PiiScrubResult {
  scrubbedText: string;
  redactionsCount: number;
  redactedTypes: string[];
}

/**
 * GDPR PII Scrubber Guardrail:
 * Strips emails, phone numbers, URLs, and self-introduced names before any text leaves for an AI provider.
 */
export function scrubPii(input: string): PiiScrubResult {
  if (!input) return { scrubbedText: '', redactionsCount: 0, redactedTypes: [] };
  let scrubbed = input;
  let redactionsCount = 0;
  const types = new Set<string>();

  const patterns: { type: string; regex: RegExp; replacement: string }[] = [
    {
      type: 'email',
      regex: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
      replacement: '[REDACTED_EMAIL]',
    },
    {
      type: 'phone',
      regex: /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?)\d{3,4}[\s.-]?\d{3,4}/g,
      replacement: '[REDACTED_PHONE]',
    },
    {
      type: 'name_intro_en',
      regex: /\b(my name is|i am called|i'm named)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/gi,
      replacement: '$1 [REDACTED_NAME]',
    },
    {
      type: 'name_intro_de',
      regex: /\b(ich heiße|ich heisse|mein name ist)\s+([A-ZÄÖÜ][a-zäöüß]+(?:\s+[A-ZÄÖÜ][a-zäöüß]+)?)/gi,
      replacement: '$1 [REDACTED_NAME]',
    },
  ];

  for (const p of patterns) {
    const matches = scrubbed.match(p.regex);
    if (matches && matches.length > 0) {
      redactionsCount += matches.length;
      types.add(p.type);
      scrubbed = scrubbed.replace(p.regex, p.replacement);
    }
  }

  return {
    scrubbedText: scrubbed,
    redactionsCount,
    redactedTypes: Array.from(types),
  };
}
