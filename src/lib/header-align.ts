import type { HeaderLine, HorizontalAlign } from '@/config/layout';
import type { HeaderTextStyle, Profile, ResumeDocument, ResumeLayout } from '@/schema/resume';

/**
 * How the name, headline and contact line are aligned. Start and end follow
 * the resume's direction, so "start" is left in LTR and right in RTL. A resume
 * that sets nothing keeps the old behaviour: centred under a centred photo,
 * otherwise at the start.
 */
export function headerAlignOf(
  layout: Pick<ResumeLayout, 'headerAlign'>,
  photoAlign?: HorizontalAlign,
): HorizontalAlign {
  return layout.headerAlign ?? (photoAlign === 'center' ? 'center' : 'start');
}

/** The physical side ("left" or "right") a logical alignment lands on. */
export function physicalAlign(
  align: HorizontalAlign,
  direction: 'ltr' | 'rtl',
): 'left' | 'center' | 'right' {
  if (align === 'center') return 'center';
  return (align === 'start') === (direction === 'ltr') ? 'left' : 'right';
}

/** The profile field that holds each header line's style. */
export const HEADER_STYLE_KEYS = {
  name: 'nameStyle',
  headline: 'headlineStyle',
  contact: 'contactStyle',
} as const satisfies Record<HeaderLine, keyof Profile>;

/** The style a resume sets for one header line, if any. */
export function headerLineStyle(
  doc: Pick<ResumeDocument, 'profile'>,
  line: HeaderLine,
): HeaderTextStyle | undefined {
  return doc.profile[HEADER_STYLE_KEYS[line]];
}

/** Alignment of one header line: its own, otherwise the whole header's. */
export function headerLineAlign(
  doc: Pick<ResumeDocument, 'profile' | 'layout' | 'photo'>,
  line: HeaderLine,
): HorizontalAlign {
  return headerLineStyle(doc, line)?.align ?? headerAlignOf(doc.layout, doc.photo?.align);
}
