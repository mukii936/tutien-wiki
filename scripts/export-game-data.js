/*
 * Xuất dữ liệu cấu hình của Tu Tiên Survivor thành file raw.json cho wiki.
 *
 * Cách dùng:
 *   1. Mở https://tutien-survivor.pages.dev/ , đăng nhập, vào tới sảnh.
 *   2. Bấm F12 → thẻ Console. Dán TOÀN BỘ nội dung file này vào rồi Enter.
 *      (Chrome có thể bắt gõ "allow pasting" trước lần dán đầu tiên.)
 *   3. Trình duyệt tải về file raw.json. Chép nó đè lên tutien-wiki/data/raw.json.
 *   4. Trong thư mục tutien-wiki chạy: npm run build
 *
 * Script chỉ ĐỌC các bảng cấu hình game đã tải sẵn trong trang (window.G).
 * Nó không sửa gì trong game, không đọc tài khoản hay dữ liệu lưu, và không gửi gì ra mạng.
 */
(() => {
  const G = window.G;
  if (!G || !G.Realms || !G.Items || !G.Skills || !G.Data || !G.Maps) {
    console.error('[wiki] Chưa thấy dữ liệu game. Hãy mở đúng trang game, đăng nhập, vào tới sảnh rồi chạy lại.');
    return;
  }

  // Giữ lại số, chữ, mảng, đối tượng thuần; bỏ hàm, ảnh và phần tử trang.
  const clean = (v, depth = 0) => {
    if (v == null || typeof v === 'number' || typeof v === 'string' || typeof v === 'boolean') return v;
    if (typeof v === 'function' || depth > 7) return undefined;
    if (Array.isArray(v)) return v.map((x) => clean(x, depth + 1)).filter((x) => x !== undefined);
    if (v instanceof Element || v instanceof Image) return undefined;
    const o = {};
    for (const [k, x] of Object.entries(v)) {
      const c = clean(x, depth + 1);
      if (c !== undefined) o[k] = c;
    }
    return o;
  };

  // Mỗi mục được bọc riêng: game đổi tên một bảng thì chỉ mục đó thiếu, các mục khác vẫn xuất được.
  const missing = [];
  const out = { at: new Date().toISOString() };
  const put = (key, fn) => {
    try {
      const v = fn();
      if (v === undefined) throw new Error('không có');
      out[key] = v;
    } catch (e) {
      missing.push(key);
    }
  };

  const R = G.Realms, I = G.Items, S = G.Skills, D = G.Data, M = G.Maps;

  put('realms', () =>
    R.NAMES.map((name, r) => ({
      name,
      color: R.color(r),
      sealed: R.isSealed(r),
      pill: R.PILL[r] || null,
      pillCount: R.pillCount(r),
      stageRate: [0, 1].map((s) => R.stageRate(r, s)),
      breakRate: R.breakBaseRate(r),
      stages: [0, 1, 2].map((s) => ({ need: R.need(r, s), cost: s < 2 ? R.stageCost(r, s) : null, stats: clean(R.stats(r, s)) })),
    })),
  );
  put('realmRules', () =>
    clean({ STAGES: R.STAGES, POINTS: R.POINTS, POINTS_STEP: R.POINTS_STEP, STAGE_FAIL_LOSS: R.STAGE_FAIL_LOSS, FAIL_LOSS: R.FAIL_LOSS, PITY_STEP: R.PITY_STEP, PITY_MAX: R.PITY_MAX, STAGE_PITY_STEP: R.STAGE_PITY_STEP, STAGE_PITY_MAX: R.STAGE_PITY_MAX, SEAL_MAX_REALM: R.SEAL_MAX_REALM }),
  );

  put('items', () => clean(I.ITEMS));
  put('recipes', () => clean(I.RECIPES));
  put('shop', () => clean(I.SHOP));
  put('shopRealm', () => clean(I.SHOP_REALM));
  put('buffs', () => clean(I.BUFFS));

  put('skills', () => clean(S.SKILLS));
  put('grades', () => clean(S.GRADES));
  put('slotNames', () => clean(S.SLOT_NAMES));
  put('schools', () => clean(S.SCHOOLS));
  put('heroNeed', () => clean(S.HERO_NEED));
  put('skillRealm', () => Object.fromEntries(Object.keys(S.SKILLS).map((k) => [k, I.skillRealm(k)])));
  put('gradeNeed', () =>
    Object.fromEntries(
      Object.keys(S.SKILLS).map((k) => [
        k,
        S.GRADES.map((_, g) => {
          try {
            return S.gradeNeed(g, k);
          } catch (e) {
            return null;
          }
        }),
      ]),
    ),
  );

  put('hero', () => clean(D.HERO));
  put('enemies', () => clean(D.ENEMIES));
  put('weapons', () => clean(D.WEAPONS));
  put('passives', () => clean(D.PASSIVES));
  put('maxWeapons', () => D.MAX_WEAPONS);
  put('maxPassives', () => D.MAX_PASSIVES);
  put('xpNeed', () => Array.from({ length: 60 }, (_, i) => D.xpNeed(i + 1)));
  put('evolutions', () => clean(G.Evolutions.RECIPES));
  put('evoMinT', () => G.Evolutions.MIN_T);

  put('maps', () => clean(M.MAPS));
  put('field', () => clean(M.FIELD));
  put('bossDrop', () => clean(M.BOSS_DROP));
  put('danChance', () => M.DAN_CHANCE);

  put('attrs', () => clean({ STATS: G.Attrs.STATS, SCHOOL_PER: G.Attrs.SCHOOL_PER }));
  put('ngoc', () => clean({ SOCKETS: G.Ngoc.SOCKETS, MAX: G.Ngoc.MAX, MERGE: G.Ngoc.MERGE, GEMS: G.Ngoc.GEMS, STAT_NAME: G.Ngoc.STAT_NAME }));
  put('bossData', () => clean({ BOSSES: G.BossData.BOSSES, SOLO_TIERS: G.BossData.SOLO_TIERS, WORLD: G.BossData.WORLD }));
  put('titles', () => clean({ CATS: G.TitleData.CATS, MILESTONE: G.TitleData.MILESTONE, RANK: G.TitleData.RANK }));
  put('gacha', () => clean({ RARITIES: G.Gacha.RARITIES, MOUNTS: G.Gacha.MOUNTS, PETS: G.Gacha.PETS, BANNERS: G.Gacha.BANNERS, ROLE_NAMES: G.Gacha.ROLE_NAMES }));
  put('pvp', () => clean(G.PvpData));
  put('auction', () => clean(G.AuctionData));

  const count = (v) => (v && typeof v === 'object' ? Object.keys(v).length : 0);
  const summary = { 'vật phẩm': count(out.items), 'công pháp': count(out.skills), 'yêu thú': count(out.enemies), 'bí cảnh': count(out.maps), 'cảnh giới': count(out.realms), 'công thức đan': count(out.recipes) };
  const json = JSON.stringify(out);
  window.__ttWikiData = out; // để xem lại trong Console nếu cần

  // Các mục wiki bắt buộc phải có; thiếu thì không tải file để khỏi ghi đè bản tốt bằng bản hỏng.
  const REQUIRED = ['realms', 'realmRules', 'items', 'recipes', 'shop', 'skills', 'grades', 'schools', 'weapons', 'passives', 'enemies', 'maps', 'field', 'attrs', 'ngoc', 'bossData', 'titles', 'gacha'];
  const fatal = REQUIRED.filter((k) => missing.includes(k));
  console.table(summary);
  if (missing.length) console.warn('[wiki] Không đọc được các mục: ' + missing.join(', ') + '. Có thể game đã đổi tên bảng dữ liệu.');
  if (fatal.length) {
    console.error('[wiki] Thiếu mục bắt buộc (' + fatal.join(', ') + ') nên KHÔNG tải file. Cần sửa script cho khớp bản game mới.');
    return { ok: false, missing, summary };
  }

  if (!window.__ttWikiNoDownload) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    a.download = 'raw.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    console.log('[wiki] Đã tải raw.json (' + Math.round(json.length / 1024) + ' KB). Chép đè lên tutien-wiki/data/raw.json rồi chạy: npm run build');
  }
  return { ok: true, missing, bytes: json.length, summary };
})();
