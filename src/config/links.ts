/**
 * Public links shown in the app footer. Plain links the user chooses to open;
 * nothing is fetched from them.
 */
const REPO = 'https://github.com/kanilabs/open-vitae';

export const FOOTER_LINKS = {
  author: 'https://github.com/0xdolan',
  source: REPO,
  docs: `${REPO}/tree/main/docs`,
  story: `${REPO}/blob/main/docs/15-brand-and-story.md`,
  org: 'https://github.com/kanilabs',
  licence: `${REPO}/blob/main/LICENSE`,
} as const;

/** The project's SPDX licence identifier. */
export const LICENCE_ID = 'GPL-3.0-or-later';
