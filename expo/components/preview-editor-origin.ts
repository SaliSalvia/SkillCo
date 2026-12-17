// Origins a dev preview parent is trusted from (local development servers only);
// a parent is not trusted merely for being the parent.
export const EDITOR_ORIGINS: string[] = [];
const EDITOR_ORIGIN_PATTERNS = [
  /^http:\/\/([a-z0-9-]+\.)?localhost(:\d+)?$/,
];

export function isEditorOrigin(origin: string): boolean {
  return EDITOR_ORIGINS.includes(origin) || EDITOR_ORIGIN_PATTERNS.some((pattern) => pattern.test(origin));
}
