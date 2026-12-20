/*
 * SPDX-License-Identifier: LicenseRef-Efolusi-Reference-License
 * Copied from efolusi/efolusi at 1f9b9f802ce95589740dd1c6f91ae54112341180. Copyright (c) 2026 PT Efolusi Dunia Teknologi.
 * Licensed under the Efolusi Reference License, https://github.com/efolusi/efolusi/blob/1f9b9f802ce95589740dd1c6f91ae54112341180/LICENSE,
 * not under the license of this repository. It may stay, unchanged, in this repository and its forks;
 * it may not be used for another product, site or service.
 */
/*
 * One legal page from the base text and the part of one product site (docs/legal-base.md).
 *
 * The base (app/dictionaries/legal-base-*.js) holds, per document, `before` and `after`: the sections every
 * product shares. A part holds `links` ({ terms, privacy }: where this site serves the two documents), `scope`
 * (blocks added to the end of the base section "scope"), `sections` (placed between `before` and `after`) and
 * the page's own `meta` and `title`. Any other key of the part (for example `newsletter`) is kept.
 *
 * In every string, {terms} and {privacy} become the part's links; {lang} is left for the page (legal-inline.js).
 */

const LINK = /\{(terms|privacy)\}/g;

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
  const { links, scope, sections, ...own } = part;
  for (const [key, value] of [['scope', scope], ['sections', sections]]) {
    if (!Array.isArray(value)) throw new Error(`The part has no ${key}: give a list, empty if the page adds none`);
  }
  const before = base.before.map((section) => (section.id === 'scope' ? { ...section, blocks: [...section.blocks, ...scope] } : section));
  const all = [...before, ...sections, ...base.after];
  const seen = new Set();
  for (const { id } of all) {
    if (seen.has(id)) throw new Error(`Two sections use the id "${id}"`);
    seen.add(id);
  }
  return fill({ metaLine: base.metaLine, contentsHead: base.contentsHead, intro: base.intro, ...own, sections: all }, links ?? {});
}
