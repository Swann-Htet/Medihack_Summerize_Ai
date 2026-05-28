/**
 * Prompt engineering: build a final prompt by injecting JSON data
 * into a user-configured template.
 *
 * Template tokens:
 *   {{data}}          → JSON.stringify of the record
 *   {{system_prompt}} → optional system instruction passed in `extras`
 *   {{rules}}         → optional summary rules
 *   {{format}}        → optional output format spec
 *   {{instructions}}  → optional custom user instructions
 */

const DEFAULT_TEMPLATE = `You are a professional data summarization assistant.

System prompt:
{{system_prompt}}

Summary rules:
{{rules}}

Output format (must be valid JSON):
{{format}}

Custom instructions:
{{instructions}}

Input record (JSON):
{{data}}

Return ONLY the JSON summary object. Do not add markdown fences or commentary.`;

export function buildPrompt(template, record, extras = {}) {
  const tpl = template && template.trim().length ? template : DEFAULT_TEMPLATE;
  const data = typeof record === 'string' ? record : JSON.stringify(record, null, 2);
  return tpl
    .replaceAll('{{data}}', data)
    .replaceAll('{{system_prompt}}', extras.system_prompt || '')
    .replaceAll('{{rules}}', extras.rules || '')
    .replaceAll('{{format}}', extras.format || '')
    .replaceAll('{{instructions}}', extras.instructions || '');
}

export { DEFAULT_TEMPLATE };
