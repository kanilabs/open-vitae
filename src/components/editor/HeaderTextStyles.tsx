import { useId, useState } from 'react';

import { FontPicker } from '@/components/fonts/FontPicker';
import { ColorControl, Field, controlClass } from '@/components/ui/field';
import { Select } from '@/components/ui/select';
import {
  HEADER_LINE_DEFAULTS,
  HEADER_LINES,
  HORIZONTAL_ALIGNS,
  LIMITS,
  type HeaderLine,
  type HorizontalAlign,
} from '@/config/layout';
import { updateProfile } from '@/lib/document-ops';
import { HEADER_STYLE_KEYS, headerLineStyle, physicalAlign } from '@/lib/header-align';
import type { HeaderTextStyle, Profile, ResumeDocument } from '@/schema/resume';
import { useResumeStore } from '@/stores';
import { useT, type MessageKey } from '@/i18n';

const LINE_LABELS: Readonly<Record<HeaderLine, MessageKey>> = {
  name: 'profile.styleName',
  headline: 'profile.styleHeadline',
  contact: 'profile.styleContact',
};

const SIDE_LABELS: Readonly<Record<'left' | 'center' | 'right', MessageKey>> = {
  left: 'page.alignLeft',
  center: 'tb.centre',
  right: 'page.alignRight',
};

/** Select value for "no alignment of its own": the line follows Page setup. */
const FOLLOW = 'follow';

function isHorizontalAlign(value: string): value is HorizontalAlign {
  return (HORIZONTAL_ALIGNS as readonly string[]).includes(value);
}

/** Drops unset fields; a style with nothing left is removed altogether. */
function cleanStyle(style: HeaderTextStyle): HeaderTextStyle | undefined {
  const entries = Object.entries(style).filter(([, value]) => value !== undefined);
  return entries.length === 0 ? undefined : (Object.fromEntries(entries) as HeaderTextStyle);
}

/** Font, size, colour, alignment, bold and italic for the name, headline and contact line. */
export function HeaderTextStyles({ doc }: { readonly doc: ResumeDocument }) {
  const t = useT();
  const updateActive = useResumeStore((s) => s.updateActive);
  const anySet = HEADER_LINES.some((line) => headerLineStyle(doc, line) !== undefined);

  const setStyle = (line: HeaderLine, patch: Partial<HeaderTextStyle> | null) => {
    const key = HEADER_STYLE_KEYS[line];
    updateActive(
      (d) => {
        const next = patch === null ? undefined : cleanStyle({ ...d.profile[key], ...patch });
        const profilePatch: Partial<Omit<Profile, 'links'>> = {};
        profilePatch[key] = next;
        return updateProfile(d, profilePatch);
      },
      { group: `profile.${key}` },
    );
  };

  return (
    <details className="group rounded-md border border-stone-200" open={anySet || undefined}>
      <summary className="hover:bg-hover cursor-pointer rounded-md px-3 py-2 text-sm font-semibold text-stone-700">
        {t('profile.textStyles')}
      </summary>
      <div className="flex flex-col gap-4 px-3 pt-1 pb-3">
        <p className="text-xs text-stone-500">{t('profile.textStylesHint')}</p>
        {HEADER_LINES.map((line) => (
          <LineStyleFields
            key={line}
            doc={doc}
            line={line}
            onChange={(patch) => setStyle(line, patch)}
          />
        ))}
      </div>
    </details>
  );
}

interface LineStyleFieldsProps {
  readonly doc: ResumeDocument;
  readonly line: HeaderLine;
  /** A partial style to merge, or null to reset the line to its default look. */
  readonly onChange: (patch: Partial<HeaderTextStyle> | null) => void;
}

function LineStyleFields({ doc, line, onChange }: LineStyleFieldsProps) {
  const t = useT();
  const id = useId();
  const { layout } = doc;
  const style = headerLineStyle(doc, line);
  const defaults = HEADER_LINE_DEFAULTS[line];
  const defaultSize = Math.round(layout.baseFontSizePt * defaults.sizeEm * 10) / 10;
  const bold = style?.bold ?? defaults.bold;

  return (
    <fieldset
      aria-labelledby={`${id}-title`}
      className="grid grid-cols-2 gap-3 border-t border-stone-200 pt-3 sm:grid-cols-6"
    >
      <div className="col-span-full flex min-h-7 items-center justify-between gap-2">
        <span id={`${id}-title`} className="text-xs font-semibold text-stone-700">
          {t(LINE_LABELS[line])}
        </span>
        {style ? (
          <button
            type="button"
            className="hover:bg-hover rounded-md px-2 py-1 text-xs text-stone-600"
            onClick={() => onChange(null)}
          >
            {t('profile.styleReset')}
          </button>
        ) : null}
      </div>

      <Field label={t('page.font')} htmlFor={`${id}-font`} className="col-span-2 sm:col-span-4">
        <div className="flex items-center gap-1.5">
          <div className="min-w-0 flex-1">
            <FontPicker
              id={`${id}-font`}
              value={style?.fontFamily ?? layout.fontFamily}
              preferArabic={layout.direction === 'rtl'}
              onChange={(fontFamily) =>
                onChange({ fontFamily: fontFamily === layout.fontFamily ? undefined : fontFamily })
              }
            />
          </div>
          {style?.fontFamily ? (
            <button
              type="button"
              className="hover:bg-hover h-9 shrink-0 rounded-md px-2 text-xs text-stone-600"
              onClick={() => onChange({ fontFamily: undefined })}
            >
              {t('profile.stylePageFont')}
            </button>
          ) : null}
        </div>
      </Field>

      <Field label={t('profile.styleSize')} htmlFor={`${id}-size`} className="sm:col-span-2">
        <SizeInput
          id={`${id}-size`}
          value={style?.fontSizePt}
          placeholder={String(defaultSize)}
          onChange={(fontSizePt) => onChange({ fontSizePt })}
        />
      </Field>

      <Field label={t('profile.styleColour')} htmlFor={`${id}-colour`} className="sm:col-span-2">
        <ColorControl
          id={`${id}-colour`}
          value={style?.color}
          fallback={defaults.color ?? layout.accentColor}
          resetLabel={t('profile.styleDefault')}
          onChange={(color) => onChange({ color })}
        />
      </Field>

      <Field label={t('profile.styleAlign')} htmlFor={`${id}-align`} className="sm:col-span-2">
        <Select
          id={`${id}-align`}
          value={style?.align ?? FOLLOW}
          onValueChange={(value) =>
            onChange({ align: isHorizontalAlign(value) ? value : undefined })
          }
          items={[
            { value: FOLLOW, label: t('profile.styleAlignFollow') },
            ...(['left', 'center', 'right'] as const).map((side) => ({
              value:
                HORIZONTAL_ALIGNS.find((a) => physicalAlign(a, layout.direction) === side) ??
                'start',
              label: t(SIDE_LABELS[side]),
            })),
          ]}
        />
      </Field>

      <div className="col-span-2 flex items-end gap-4 pb-2 sm:col-span-2">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="accent-brand size-4"
            checked={bold}
            onChange={(e) =>
              onChange({ bold: e.target.checked === defaults.bold ? undefined : e.target.checked })
            }
          />
          {t('tb.bold')}
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="accent-brand size-4"
            checked={style?.italic === true}
            onChange={(e) => onChange({ italic: e.target.checked || undefined })}
          />
          {t('tb.italic')}
        </label>
      </div>
    </fieldset>
  );
}

interface SizeInputProps {
  readonly id: string;
  /** Size in points; absent means the default, shown as the placeholder. */
  readonly value: number | undefined;
  readonly placeholder: string;
  readonly onChange: (value: number | undefined) => void;
}

/**
 * A point size typed freely: partial values such as "1" on the way to "14" are
 * kept as typed and saved only once they are within the allowed range.
 */
function SizeInput({ id, value, placeholder, onChange }: SizeInputProps) {
  // What the user is typing; null when not editing, so the stored value shows.
  const [draft, setDraft] = useState<string | null>(null);
  const { min, max } = LIMITS.styleFontSizePt;

  return (
    <input
      id={id}
      type="number"
      inputMode="decimal"
      className={controlClass}
      min={min}
      max={max}
      step={0.5}
      value={draft ?? (value === undefined ? '' : String(value))}
      placeholder={placeholder}
      onChange={(e) => {
        const raw = e.target.value;
        setDraft(raw);
        if (raw === '') return onChange(undefined);
        const size = Number(raw);
        if (!Number.isNaN(size) && size >= min && size <= max) onChange(size);
      }}
      onBlur={() => setDraft(null)}
    />
  );
}
