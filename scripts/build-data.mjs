// Biến data/raw.json (dữ liệu xuất thẳng từ game) thành src/data/game.json gọn hơn cho wiki.
// Chạy: npm run data. Cách lấy raw.json mới khi game cập nhật: xem README.md.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const raw = JSON.parse(fs.readFileSync(path.join(root, 'data/raw.json'), 'utf8'));
const pick = (o, keys) => Object.fromEntries(keys.filter((k) => o[k] !== undefined).map((k) => [k, o[k]]));
const mapObj = (o, fn) => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k, fn(v, k)]));

// Vật phẩm: bỏ 320 dòng ngọc (sinh từ công thức, trang Ngọc tự tính), bỏ tên icon.
const items = mapObj(
  Object.fromEntries(Object.entries(raw.items).filter(([, it]) => it.type !== 'gem')),
  (it) => pick(it, ['name', 'type', 'price', 'desc', 'use', 'skill', 'buff', 'tier', 'val', 'dur', 'gachaOnly'])
);

// Công pháp: giữ phần người chơi cần đọc, bỏ hiệu ứng hình ảnh và âm thanh.
const skills = mapObj(raw.skills, (s) => pick(s, ['name', 'slot', 'school', 'kind', 'desc', 'weapon', 'passive', 'lv', 'cd', 'dmg', 'n', 'r', 'dash', 'charges', 'heal', 'gacha', 'hero', 'rarity']));

// Bảng cấp của chiêu thức: chỉ các chiêu có công pháp trỏ tới, cộng các dạng tiến hóa.
const LV_KEYS = ['cd', 'n', 'dmg', 'pierce', 'r', 'dur', 'tick', 'range', 'desc'];
const used = new Set([...Object.values(raw.skills).map((s) => s.weapon).filter(Boolean), ...Object.values(raw.evolutions).map((e) => e.to)]);
const weapons = {};
for (const id of used) {
  const w = raw.weapons[id];
  if (!w) continue;
  weapons[id] = { name: w.name, desc: w.desc, evo: !!w.evo, lv: (w.lv || []).map((r) => pick(r, LV_KEYS)) };
}

const enemies = mapObj(raw.enemies, (e) => pick(e, ['name', 'hp', 'spd', 'dmg', 'xp', 'elite', 'boss', 'ai', 'range']));
const maps = mapObj(raw.maps, (m) => pick(m, ['name', 'realm', 'desc', 'hpMul', 'dmgMul', 'tuviMul', 'coinMul', 'grow', 'waves', 'elites', 'eliteEvery', 'bossEvery', 'bosses', 'drops', 'elite', 'bossDrop', 'field', 'locked']));

const out = {
  at: raw.at,
  realms: raw.realms,
  realmRules: raw.realmRules,
  items,
  recipes: raw.recipes,
  shop: raw.shop,
  shopRealm: raw.shopRealm,
  buffs: mapObj(raw.buffs, (b) => pick(b, ['name', 'vals'])),
  skills,
  skillRealm: raw.skillRealm,
  grades: raw.grades.map((g) => pick(g, ['name', 'mul', 'need'])),
  slotNames: raw.slotNames,
  schools: mapObj(raw.schools, (s) => pick(s, ['name', 'color'])),
  weapons,
  passives: mapObj(raw.passives, (p) => pick(p, ['name', 'stat', 'school', 'special', 'per', 'max', 'desc'])),
  maxWeapons: raw.maxWeapons,
  maxPassives: raw.maxPassives,
  xpNeed: raw.xpNeed,
  evolutions: raw.evolutions,
  evoMinT: raw.evoMinT,
  hero: raw.hero,
  enemies,
  maps,
  field: raw.field,
  bossDrop: raw.bossDrop,
  danChance: raw.danChance,
  attrs: raw.attrs,
  ngoc: raw.ngoc,
  tranMa: {
    bosses: raw.bossData.BOSSES.map((b) => pick(b, ['id', 'name', 'title', 'element', 'lore', 'skills'])),
    tiers: raw.bossData.SOLO_TIERS.map((t) => pick(t, ['tier', 'name', 'realmReq', 'soloHp', 'soloDmg', 'def', 'timeLimit', 'lingshi', 'tuvi', 'pills', 'manualChance', 'manuals'])),
  },
  titles: {
    cats: raw.titles.CATS.map((c) => pick(c, ['id', 'label', 'unit', 'names'])),
    milestones: raw.titles.MILESTONE.map((m) => pick(m, ['id', 'stat', 'need', 'name', 'desc'])),
  },
  beasts: {
    rarities: mapObj(raw.gacha.RARITIES, (r) => pick(r, ['name', 'refund'])),
    roles: raw.gacha.ROLE_NAMES,
    mounts: mapObj(raw.gacha.MOUNTS, (m) => pick(m, ['name', 'rarity', 'fly', 'speed', 'hp', 'def', 'atk', 'magnet', 'regen'])),
    pets: mapObj(raw.gacha.PETS, (p) => pick(p, ['name', 'rarity', 'role', 'elem', 'cd', 'dmg', 'heal', 'r'])),
  },
};

const file = path.join(root, 'src/data/game.json');
fs.writeFileSync(file, JSON.stringify(out));
const kb = (fs.statSync(file).size / 1024).toFixed(0);
console.log(`game.json: ${kb} KB · ${Object.keys(items).length} vật phẩm · ${Object.keys(skills).length} công pháp · ${Object.keys(weapons).length} bảng cấp · ${Object.keys(enemies).length} yêu thú · dữ liệu lấy lúc ${raw.at}`);
