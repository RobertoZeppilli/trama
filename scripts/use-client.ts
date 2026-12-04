// Only comments that start a line: a "/*" inside a string (e.g. "image/*") must not hide code.
const comments = /^\s*(?:\/\*[\s\S]*?\*\/|\/\/.*)/gm;
const needsClient = /\b(?:use[A-Z]\w*|createContext)\s*[(<]/;
const directive = /^\s*["']use client["']/;

/** Returns the file name when the file calls a hook or creates a context without declaring "use client" first. */
export function missingUseClient(fileName: string, content: string): string | null {
  const code = content.replace(comments, "");
  return needsClient.test(code) && !directive.test(code) ? fileName : null;
}
