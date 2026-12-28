/** Tiny class-name combiner used by the QuickCover UI kit. */
export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}
