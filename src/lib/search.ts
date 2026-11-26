import { enemyList, game, ITEM_TYPE, itemList, mapList, schoolName, skillList } from './data';
import { NAV_FLAT } from './nav';

export type Hit = { title: string; sub: string; to: string; group: string };

/** Bỏ dấu tiếng Việt và viết thường, để gõ "kiem" vẫn tìm ra "Kiếm". */
export const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();

type Entry = Hit & { key: string };
let index: Entry[] | null = null;

function build(): Entry[] {
  const out: Hit[] = [];
  for (const n of NAV_FLAT) out.push({ title: n.label, sub: n.desc, to: n.to, group: 'Trang' });
  game.realms.forEach((r, i) => out.push({ title: r.name, sub: r.sealed ? 'Cảnh giới (đang bị khóa)' : 'Cảnh giới', to: `/canh-gioi#r${i}`, group: 'Cảnh giới' }));
  for (const m of mapList) out.push({ title: m.name, sub: `Bí cảnh · tu vi ×${m.tuviMul}`, to: `/bi-canh/${m.id}`, group: 'Bí cảnh' });
  for (const s of skillList) out.push({ title: s.name, sub: [game.slotNames[s.slot], schoolName(s.school)].filter(Boolean).join(' · '), to: `/cong-phap/${s.id}`, group: 'Công pháp' });
  for (const it of itemList) if (it.type !== 'manual') out.push({ title: it.name, sub: ITEM_TYPE[it.type], to: `/vat-pham?q=${encodeURIComponent(it.name)}`, group: 'Vật phẩm' });
  for (const e of enemyList) out.push({ title: e.name, sub: e.boss ? 'Đại yêu' : e.elite ? 'Tinh anh' : 'Yêu thú', to: `/yeu-thu?q=${encodeURIComponent(e.name)}`, group: 'Yêu thú' });
  for (const p of Object.values(game.passives)) out.push({ title: p.name, sub: `Tâm pháp · ${p.desc}`, to: '/ngo-dao', group: 'Tâm pháp' });
  for (const b of game.tranMa.bosses) out.push({ title: b.name, sub: `Trấn Ma · ${b.element}`, to: '/tran-ma', group: 'Trấn Ma' });
  for (const t of game.titles.milestones) out.push({ title: t.name, sub: `Danh hiệu · ${t.desc}`, to: '/danh-hieu', group: 'Danh hiệu' });
  return out.map((h) => ({ ...h, key: fold(h.title + ' ' + h.sub) }));
}

/** Tìm theo mọi từ khóa (không dấu cũng được). Tên khớp từ đầu xếp trước. */
export function search(q: string, limit = 30): Hit[] {
  const words = fold(q).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  index ??= build();
  const scored: { h: Entry; s: number }[] = [];
  for (const h of index) {
    if (!words.every((w) => h.key.includes(w))) continue;
    const t = fold(h.title);
    scored.push({ h, s: (t.startsWith(words[0]) ? 0 : t.includes(words[0]) ? 1 : 2) + (h.group === 'Trang' ? -0.5 : 0) + t.length / 1000 });
  }
  return scored.sort((a, b) => a.s - b.s).slice(0, limit).map((x) => x.h);
}
