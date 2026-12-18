import { describe, expect, it } from 'vitest';

import { headerAlignOf, physicalAlign } from '@/lib/header-align';
import { createBlankResume } from '@/lib/resume-factory';

describe('headerAlignOf', () => {
  it('defaults to start, or centre under a centred photo', () => {
    const doc = createBlankResume('Test');
    expect(headerAlignOf(doc.layout)).toBe('start');
    expect(headerAlignOf(doc.layout, 'end')).toBe('start');
    expect(headerAlignOf(doc.layout, 'center')).toBe('center');
  });

  it('uses the alignment the resume sets', () => {
    expect(headerAlignOf({ headerAlign: 'end' }, 'center')).toBe('end');
  });
});

describe('physicalAlign', () => {
  it('maps start and end to left and right by direction', () => {
    expect(physicalAlign('start', 'ltr')).toBe('left');
    expect(physicalAlign('end', 'ltr')).toBe('right');
    expect(physicalAlign('start', 'rtl')).toBe('right');
    expect(physicalAlign('end', 'rtl')).toBe('left');
    expect(physicalAlign('center', 'rtl')).toBe('center');
  });
});
