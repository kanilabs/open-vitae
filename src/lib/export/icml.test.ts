// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';

import { createResumeFromSample } from '@/samples';

import { buildIcml } from './icml';

const parse = (xml: string) => new DOMParser().parseFromString(xml, 'application/xml');

describe('ICML export', () => {
  it('writes well-formed ICML with styled paragraphs and links', () => {
    const doc = createResumeFromSample('tech', 'Tech');
    const xml = buildIcml(doc);
    const dom = parse(xml);
    expect(dom.getElementsByTagName('parsererror')).toHaveLength(0);
    expect(xml).toContain('<?aid SnippetType="InCopyInterchange"?>');

    const styles = Array.from(dom.getElementsByTagName('ParagraphStyleRange')).map((p) =>
      p.getAttribute('AppliedParagraphStyle'),
    );
    expect(styles[0]).toBe('ParagraphStyle/Name');
    expect(styles).toContain('ParagraphStyle/Section title');
    expect(styles).toContain('ParagraphStyle/Bullet 1');

    const content = Array.from(dom.getElementsByTagName('Content'))
      .map((c) => c.textContent)
      .join('');
    expect(content).toContain(doc.profile.fullName);
    expect(content).toContain(doc.sections[0]?.title ?? '');

    // Every hyperlink points at a destination that exists, and every source exists in the story.
    const destinations = new Set(
      Array.from(dom.getElementsByTagName('HyperlinkURLDestination')).map((d) =>
        d.getAttribute('Self'),
      ),
    );
    const sources = new Set(
      Array.from(dom.getElementsByTagName('HyperlinkTextSource')).map((s) =>
        s.getAttribute('Self'),
      ),
    );
    const links = Array.from(dom.getElementsByTagName('Hyperlink'));
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      expect(sources.has(link.getAttribute('Source'))).toBe(true);
      expect(destinations.has(link.getElementsByTagName('Destination')[0]?.textContent ?? '')).toBe(
        true,
      );
    }
  });

  it('marks a right-to-left story and escapes text', () => {
    const doc = createResumeFromSample('kurdish', 'Kurdish');
    const xml = buildIcml({ ...doc, profile: { ...doc.profile, headline: 'A & B <c>' } });
    expect(parse(xml).getElementsByTagName('parsererror')).toHaveLength(0);
    expect(xml).toContain('StoryDirection="RightToLeftDirection"');
    expect(xml).toContain('ParagraphDirection="RightToLeftDirection"');
    expect(xml).toContain('A &amp; B &lt;c&gt;');
    expect(xml).toContain('ئاوات کەریم');
  });

  it('aligns the name, headline and contact line on the physical side', () => {
    const doc = createResumeFromSample('tech', 'Tech');
    const justification = (xml: string, style: string) =>
      new RegExp(`Self="ParagraphStyle/${style}"[^>]*Justification="(\\w+)"`).exec(xml)?.[1];
    const ltrEnd = buildIcml({ ...doc, layout: { ...doc.layout, headerAlign: 'end' } });
    expect(justification(ltrEnd, 'Name')).toBe('RightAlign');
    expect(justification(ltrEnd, 'Contact')).toBe('RightAlign');
    const rtlEnd = buildIcml({
      ...doc,
      layout: { ...doc.layout, direction: 'rtl', headerAlign: 'end' },
    });
    expect(justification(rtlEnd, 'Headline')).toBe('LeftAlign');
    const centre = buildIcml({ ...doc, layout: { ...doc.layout, headerAlign: 'center' } });
    expect(justification(centre, 'Name')).toBe('CenterAlign');
    expect(justification(centre, 'Body')).toBeUndefined();
  });

  it('applies each header line its own font, size, weight and alignment', () => {
    const doc = createResumeFromSample('tech', 'Tech');
    const xml = buildIcml({
      ...doc,
      profile: {
        ...doc.profile,
        headlineStyle: { bold: true, italic: true, fontSizePt: 15, align: 'end' },
        contactStyle: { fontFamily: 'Lora' },
      },
    });
    const styleOf = (name: string) =>
      new RegExp(
        `<ParagraphStyle Self="ParagraphStyle/${name}"[^>]*>[\\s\\S]*?</ParagraphStyle>`,
      ).exec(xml)?.[0] ?? '';
    const headline = styleOf('Headline');
    expect(headline).toContain('Justification="RightAlign"');
    expect(headline).toContain('PointSize="15.0"');
    expect(headline).toContain('FontStyle="Bold Italic"');
    expect(styleOf('Contact')).toContain('Lora');
    expect(styleOf('Quote')).toContain('FontStyle="Italic"');
  });
});
