/**
 * Robust JSON parser for LLM outputs.
 * Handles markdown wrappers, trailing commas, trailing ellipsis, and unescaped characters.
 */
export function safeParseJson<T = any>(rawText: string | null | undefined): T | null {
  if (!rawText || typeof rawText !== 'string') return null;

  let cleaned = rawText.trim();

  // Strip markdown codeblocks like ```json ... ``` or ``` ... ```
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  }

  // Direct parse attempt
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    // Continue with resilient sanitization
  }

  // Extract from first '{' or '[' to matching end
  const firstBrace = cleaned.indexOf('{');
  const firstBracket = cleaned.indexOf('[');

  let startIndex = -1;
  let isArray = false;

  if (firstBrace !== -1 && (firstBracket === -1 || firstBrace < firstBracket)) {
    startIndex = firstBrace;
    isArray = false;
  } else if (firstBracket !== -1) {
    startIndex = firstBracket;
    isArray = true;
  }

  if (startIndex === -1) {
    return null;
  }

  const endChar = isArray ? ']' : '}';
  const lastIndex = cleaned.lastIndexOf(endChar);

  if (lastIndex === -1 || lastIndex <= startIndex) {
    return null;
  }

  let jsonCandidate = cleaned.slice(startIndex, lastIndex + 1);

  // Attempt parse candidate
  try {
    return JSON.parse(jsonCandidate) as T;
  } catch {
    // Sanitize trailing commas before closing braces/brackets
    try {
      const sanitized = jsonCandidate
        .replace(/,\s*([}\]])/g, '$1')
        // Clean single trailing ellipsis or incomplete items
        .replace(/,\s*\.\.\.\s*([}\]])/g, '$1');
      return JSON.parse(sanitized) as T;
    } catch {
      // Return null so fallback generator can take over gracefully
      return null;
    }
  }
}
