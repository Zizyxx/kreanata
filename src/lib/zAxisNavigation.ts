export const Z_SECTION_IDS = ['home', 'about', 'expertise', 'projects', 'contact'] as const;

export type ZSectionId = (typeof Z_SECTION_IDS)[number];

export function navigateToSection(href: string): void {
  if (typeof window === 'undefined') return;
  const id = href.replace(/^#/, '');
  window.dispatchEvent(new CustomEvent('zaxis:navigate', { detail: { id } }));
}

export function emitActiveSection(index: number): void {
  if (typeof window === 'undefined') return;
  const clamped = Math.min(Z_SECTION_IDS.length - 1, Math.max(0, index));
  window.dispatchEvent(
    new CustomEvent('zaxis:active', {
      detail: { index: clamped, id: Z_SECTION_IDS[clamped] },
    })
  );
}
