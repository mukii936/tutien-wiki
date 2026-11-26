import raw from '../data/game.json';

// ---- kiểu dữ liệu (khớp với scripts/build-data.mjs)
export type Item = { name: string; type: 'mat' | 'pill' | 'manual' | 'buff'; price: number; desc?: string; use?: { tuvi?: number }; skill?: string; buff?: string; tier?: number; val?: number; dur?: number; gachaOnly?: boolean };
export type Skill = { name: string; slot: 'vo' | 'phap' | 'than' | 'tuyet' | 'tam'; school?: string; kind?: string; desc?: string; weapon?: string; passive?: string; lv?: number; cd?: number; dmg?: number; n?: number; r?: number; dash?: number; charges?: number; heal?: number; gacha?: boolean; hero?: string; rarity?: string };
export type WeaponLv = { cd?: number; n?: number; dmg?: number; pierce?: number; r?: number; dur?: number; tick?: number; range?: number; desc?: string };
export type Weapon = { name: string; desc?: string; evo: boolean; lv: WeaponLv[] };
export type Enemy = { name: string; hp: number; spd: number; dmg: number; xp: number; elite?: boolean; boss?: boolean; ai?: string; range?: number };
export type Stage = { need: number; cost: { herb: string; herbN: number; lingshi: number } | null; stats: { atk: number; def: number; hp: number; speed: number; crit: number; regen: number; points: number; vo: number; phap: number; tam: number; tuyet: boolean } };
export type Realm = { name: string; color: string; sealed: boolean; pill: string | null; pillCount: number; stageRate: number[]; breakRate: number; stages: Stage[] };
export type GameMap = {
  name: string; realm: number; desc?: string; hpMul: number; dmgMul: number; tuviMul: number; coinMul?: number; locked?: boolean;
  waves: [number, string[], number][]; elites: [number, string][]; eliteEvery?: number; bossEvery?: number;
  bosses: { k: string; dan?: string }[]; drops: [string, number][];
  elite?: { items?: [string, number][]; chance?: [string, number][] };
  bossDrop?: { lingshi?: { base: number; per: number; chance?: number }; items?: [string, number, number?][]; chance?: [string, number][] };
  field?: { boss?: Partial<FieldCfg['boss']> };
};
export type FieldCfg = {
  safeR: number; secPerUnit: number; cap: number; rewardPerMin: number; lootLife: number; pkDelay: number; pkLen: number;
  pk: { lingshi: number; linhkhi: number; keep: number };
  punish: { after: number; pct0: number; pctMax: number };
  boss: { every: number; life: number; warn: number; dist: number; arenaR: number; blastR: number; blastPct: number; hpBase: number; hpPerPlayer: number; dmgMul: number; def: number; danPerPlayers: number; traits: Record<string, { name?: string; desc?: string; perPlayer?: number; max?: number } | number>; stages: { gateS: number; list: { name: string; dmg: number; def: number; spd: number }[] } };
};
export type Recipe = { out: string; in: Record<string, number>; cost: number; realm?: number; rate?: number; need?: string };
export type Passive = { name: string; stat?: string; school?: string; special?: boolean; per: number; max: number; desc: string };

type Game = {
  at: string; realms: Realm[];
  realmRules: { STAGES: string[]; POINTS: number; POINTS_STEP: number; STAGE_FAIL_LOSS: number; FAIL_LOSS: number; PITY_STEP: number; PITY_MAX: number; STAGE_PITY_STEP: number; STAGE_PITY_MAX: number; SEAL_MAX_REALM: number };
  items: Record<string, Item>; recipes: Recipe[]; shop: Record<string, number>; shopRealm: Record<string, number>;
  buffs: Record<string, { name: string; vals: number[] }>;
  skills: Record<string, Skill>; skillRealm: Record<string, number>; grades: { name: string; mul: number; need: number }[];
  slotNames: Record<string, string>; schools: Record<string, { name: string; color: string }>;
  weapons: Record<string, Weapon>; passives: Record<string, Passive>; maxWeapons: number; maxPassives: number; xpNeed: number[];
  evolutions: Record<string, { need: string; to: string }>; evoMinT: number; hero: { hp: number; speed: number; magnet: number };
  enemies: Record<string, Enemy>; maps: Record<string, GameMap>; field: FieldCfg; bossDrop: Record<string, number>; danChance: number;
  attrs: { STATS: { k: string; name: string; per: number; max?: number; desc: string }[]; SCHOOL_PER: number };
  ngoc: { SOCKETS: number; MAX: number; MERGE: number; GEMS: { c: string; name: string; s: string; per: number; cap: number; school?: string }[]; STAT_NAME?: Record<string, string> };
  tranMa: { bosses: { id: string; name: string; title: string; element: string; lore: string; skills: string[] }[]; tiers: { tier: number; name: string; realmReq: number; soloHp: number; soloDmg: number; def: number; timeLimit: number; lingshi: number; tuvi: number; pills: { id: string; n: number }[]; manualChance: number; manuals: string[] }[] };
  titles: { cats: { id: string; label: string; unit: string; names: string[] }[]; milestones: { id: string; stat: string; need: number; name: string; desc: string }[] };
  beasts: { rarities: Record<string, { name: string; refund: number }>; roles: Record<string, string>; mounts: Record<string, { name: string; rarity: string; fly?: boolean; speed?: number }>; pets: Record<string, { name: string; rarity: string; role: string; elem?: string; cd?: number; dmg?: number; heal?: number; r?: number }> };
};

export const game = raw as unknown as Game;

// ---- tiện ích hiển thị
export const fmt = (n: number | undefined | null) => (n == null ? '—' : n.toLocaleString('vi-VN'));
export const pct = (v: number, digits = 0) => `${(v * 100).toLocaleString('vi-VN', { maximumFractionDigits: digits })}%`;
export const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
export const dataDate = new Date(game.at).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });

/** Tên một vật phẩm theo mã; ngọc không nằm trong bảng vật phẩm nên dựng tên từ mã (gem_hong_1 → Hồng Ngọc cấp 1). */
export function itemName(id: string): string {
  const it = game.items[id];
  if (it) return it.name;
  const m = /^gem_(\w+?)_(\d+)$/.exec(id);
  if (m) {
    const g = game.ngoc.GEMS.find((x) => x.c === m[1]);
    if (g) return `${g.name} cấp ${m[2]}`;
  }
  return id;
}
export const enemyName = (k: string) => game.enemies[k]?.name || k;
export const schoolName = (k?: string) => (k && game.schools[k]?.name) || '';
export const realmName = (r: number) => game.realms[r]?.name || `Cảnh giới ${r + 1}`;
export const ITEM_TYPE: Record<string, string> = { mat: 'Nguyên liệu', pill: 'Đan dược', manual: 'Bí kíp', buff: 'Đan bổ trợ' };
export const mapList = Object.entries(game.maps).map(([id, m]) => ({ id, ...m }));
export const skillList = Object.entries(game.skills).map(([id, s]) => ({ id, ...s }));
export const itemList = Object.entries(game.items).map(([id, it]) => ({ id, ...it }));
export const enemyList = Object.entries(game.enemies).map(([id, e]) => ({ id, ...e }));

/** Bí kíp nào dạy công pháp này (để biết giá và nơi rơi). */
export const manualOf = (skillId: string) => itemList.find((it) => it.type === 'manual' && it.skill === skillId);

/** Một vật phẩm rơi ở đâu: quái thường, tinh anh, boss của bí cảnh nào; thưởng Trấn Ma tầng nào. */
export function sourcesOf(id: string): string[] {
  const out: string[] = [];
  for (const m of mapList) {
    const d = m.drops.find(([x]) => x === id);
    if (d) out.push(`Quái thường ở ${m.name} (${pct(d[1], 1)} mỗi con)`);
    if (m.elite?.items?.some(([x]) => x === id)) out.push(`Tinh anh ở ${m.name}`);
    const ec = m.elite?.chance?.find(([x]) => x === id);
    if (ec) out.push(`Tinh anh ở ${m.name} (${pct(ec[1])})`);
    const bi = m.bossDrop?.items?.find(([x]) => x === id);
    if (bi) out.push(`Đại yêu ở ${m.name}${bi[2] != null ? ` (${pct(bi[2])})` : ''}`);
    const bc = m.bossDrop?.chance?.find(([x]) => x === id);
    if (bc) out.push(`Đại yêu ở ${m.name} (${pct(bc[1] * (game.bossDrop.bookMul ?? 1), 1)})`);
    const b = m.bosses.find((x) => x.dan === id);
    if (b) out.push(`${enemyName(b.k)} ở ${m.name} (${pct(game.bossDrop.dan ?? game.danChance)} mỗi lần hạ)`);
  }
  for (const t of game.tranMa.tiers) {
    if (t.pills.some((p) => p.id === id)) out.push(`Thưởng Trấn Ma ${t.name}`);
    if (t.manuals.includes(id)) out.push(`Trấn Ma ${t.name} (${pct(t.manualChance)} rơi một bí kíp trong danh sách)`);
  }
  if (game.recipes.some((r) => r.out === id)) out.push('Luyện đan');
  if (game.shop[id]) out.push(`Phường Thị (${fmt(game.shop[id])} linh thạch)`);
  return out;
}
