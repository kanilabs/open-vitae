import type { HorizontalAlign } from '@/config/layout';
import type { ResumeLayout } from '@/schema/resume';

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
