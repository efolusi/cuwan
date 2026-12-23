/*
 * SPDX-License-Identifier: LicenseRef-Efolusi-Reference-License
 * Copied from efolusi/efolusi at dbab8599a17146f9ec6ff49d80ab1f8d98e04681. Copyright (c) 2026 PT Efolusi Dunia Teknologi.
 * Licensed under the Efolusi Reference License, https://github.com/efolusi/efolusi/blob/dbab8599a17146f9ec6ff49d80ab1f8d98e04681/LICENSE,
 * not under the license of this repository. It may stay, unchanged, in this repository and its forks;
 * it may not be used for another product, site or service.
 */
/*
 * One legal page from the base text and the part of one product site (docs/legal-base.md).
 *
 * The base (app/dictionaries/legal-base-*.js) holds, per document, `before` and `after`: the sections every
 * product shares. A part holds `links` ({ terms, privacy }: where this site serves the two documents), `scope`
 * (blocks added to the end of the base section "scope"), `sections` (placed between `before` and `after`),
 * `updated` (the day the part last changed, YYYY-MM-DD) and the page's own `meta` and `title`. Any other key of
 * the part (for example `newsletter`) is kept.
 *
 * The page's date is the later of the base's `updated` and the part's; the version in the meta line stays the
 * base's (docs/legal-base.md, "Version").
 *
 * In every string, {terms} and {privacy} become the part's links; {lang} is left for the page (legal-inline.js).
 */

const LINK = /\{(terms|privacy)\}/g;
const DAY = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

function fill(value, links) {
  if (typeof value === 'string') {
    return value.replace(LINK, (_, key) => {
      if (typeof links[key] !== 'string') throw new Error(`The part gives no link for {${key}}`);
      return links[key];
    });
  }
  if (Array.isArray(value)) return value.map((item) => fill(item, links));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, fill(item, links)]));
  return value;
}

export function composeLegal(base, part) {
  const { links, scope, sections, updated: partUpdated, ...own } = part;
  for (const [key, value] of [['scope', scope], ['sections', sections]]) {
    if (!Array.isArray(value)) throw new Error(`The part has no ${key}: give a list, empty if the page adds none`);
  }
  if (typeof partUpdated !== 'string' || !DAY.test(partUpdated)) {
    throw new Error('The part has no updated date: give the day the part last changed as YYYY-MM-DD');
  }
  // ISO dates of one form sort as text.
  const updated = partUpdated > base.updated ? partUpdated : base.updated;
  const before = base.before.map((section) => (section.id === 'scope' ? { ...section, blocks: [...section.blocks, ...scope] } : section));
  const all = [...before, ...sections, ...base.after];
  const seen = new Set();
  for (const { id } of all) {
    if (seen.has(id)) throw new Error(`Two sections use the id "${id}"`);
    seen.add(id);
  }
  return fill({ metaLine: base.metaLine(updated), updated, contentsHead: base.contentsHead, intro: base.intro, ...own, sections: all }, links ?? {});
}
