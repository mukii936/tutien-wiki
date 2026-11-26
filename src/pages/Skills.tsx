import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Badge, Callout, Chips, DataTable, PageHeader, Section, Stat, StatGrid, type Column } from '../components/ui';
import { fmt, game, manualOf, realmName, schoolName, skillList, sourcesOf, type WeaponLv } from '../lib/data';
import { fold } from '../lib/search';
import NotFound from './NotFound';

type Row = (typeof skillList)[number];
const SLOT_ORDER = ['vo', 'phap', 'than', 'tuyet', 'tam'] as const;
const origin = (s: Row) => (s.hero ? 'Độc quyền nhân vật' : s.gacha ? 'Cầu duyên' : 'Bí kíp');

// ---------------------------------------------------------------- Danh sách công pháp
export function Skills() {
  const [slot, setSlot] = useState<string>('all');
  const [school, setSchool] = useState('all');
  const [q, setQ] = useState('');
  const rows = useMemo(() => {
    const k = fold(q.trim());
    return skillList.filter((s) => (slot === 'all' || s.slot === slot) && (school === 'all' || s.school === school) && (!k || fold(s.name).includes(k) || fold(s.desc || '').includes(k)));
  }, [slot, school, q]);
  const cols: Column<Row>[] = [
    { key: 'name', header: 'Công pháp', cell: (s) => <Link to={`/cong-phap/${s.id}`} className="font-medium">{s.name}</Link>, sort: (s) => s.name },
    { key: 'slot', header: 'Loại', cell: (s) => game.slotNames[s.slot], sort: (s) => SLOT_ORDER.indexOf(s.slot) },
    { key: 'school', header: 'Hệ', cell: (s) => schoolName(s.school) || '—', sort: (s) => schoolName(s.school) },
    { key: 'realm', header: 'Cần cảnh giới', cell: (s) => realmName(game.skillRealm[s.id] ?? 0), sort: (s) => game.skillRealm[s.id] ?? 0 },
    { key: 'src', header: 'Nguồn', cell: (s) => origin(s), sort: (s) => origin(s) },
    { key: 'desc', header: 'Mô tả', cell: (s) => s.desc || '—', className: 'max-w-md whitespace-normal' },
  ];
  return (
    <div>
      <PageHeader title="Công pháp" lead={`${skillList.length} công pháp chia năm loại ô và ${Object.keys(game.schools).length} hệ. Bấm vào tên để xem chỉ số từng cấp và nơi kiếm bí kíp.`} />

      <Section id="loai-o" title="Năm loại ô">
        <div className="prose-wiki">
          <ul>
            <li><strong>Võ kỹ</strong> và <strong>Pháp bảo</strong>: tự ra chiêu trong trận. Đây là nguồn sát thương chính.</li>
            <li><strong>Thân pháp</strong>: chiêu lướt bấm Space.</li>
            <li><strong>Tuyệt kỹ</strong>: chiêu lớn bấm Q, mở ô khi đạt {realmName(game.realms.findIndex((r) => r.stages.some((st) => st.stats.tuyet)))}.</li>
            <li><strong>Tâm pháp</strong>: hiệu ứng bị động có sẵn từ đầu trận.</li>
          </ul>
          <p>Số ô mỗi loại tăng theo <Link to="/canh-gioi">cảnh giới</Link>. Công pháp có yêu cầu cảnh giới riêng: chưa đủ thì chưa tham ngộ được bí kíp.</p>
        </div>
      </Section>

      <Section id="pham" title="Phẩm của công pháp">
        <p className="max-w-prose text-muted-fg">Tham ngộ thêm bí kíp của công pháp đã học sẽ nâng phẩm. Phẩm càng cao, sát thương của công pháp đó nhân càng lớn.</p>
        <DataTable
          rows={game.grades}
          rowKey={(g) => g.name}
          caption="Các phẩm của công pháp"
          columns={[
            { key: 'n', header: 'Phẩm', cell: (g) => <span className="font-medium">{g.name}</span> },
            { key: 'm', header: 'Hệ số sát thương', align: 'right', cell: (g) => `×${g.mul}` },
            { key: 'need', header: 'Bí kíp để lên phẩm kế', align: 'right', cell: (g) => (g.need ? fmt(g.need) : 'cao nhất') },
          ]}
        />
      </Section>

      <Section id="danh-sach" title="Danh sách">
        <div className="space-y-3">
          <label className="block max-w-md">
            <span className="mb-1 block text-sm font-medium">Tìm theo tên hoặc mô tả</span>
            <input className="input w-full" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ví dụ: kiếm, hồi máu…" />
          </label>
          <Chips label="Lọc theo loại ô" value={slot} onChange={setSlot} options={[['all', 'Tất cả'], ...SLOT_ORDER.map((k) => [k, game.slotNames[k]] as [string, string])]} />
          <Chips label="Lọc theo hệ" value={school} onChange={setSchool} options={[['all', 'Mọi hệ'], ...Object.entries(game.schools).map(([k, v]) => [k, v.name] as [string, string])]} />
          <p className="text-sm text-muted-fg" aria-live="polite">{rows.length} công pháp</p>
        </div>
        <DataTable rows={rows} columns={cols} caption="Danh sách công pháp" rowKey={(s) => s.id} />
      </Section>
    </div>
  );
}

// ---------------------------------------------------------------- Một công pháp
export function SkillDetail() {
  const { id = '' } = useParams();
  const s = game.skills[id];
  if (!s) return <NotFound />;
  const w = s.weapon ? game.weapons[s.weapon] : undefined;
  const p = s.passive ? game.passives[s.passive] : undefined;
  const manual = manualOf(id);
  const sources = manual ? sourcesOf(manual.id) : [];
  const evo = s.school && s.slot === 'vo' ? game.evolutions[s.school] : undefined;
  const lvCols: Column<WeaponLv & { i: number }>[] = [
    { key: 'i', header: 'Cấp', cell: (l) => l.i + 1 },
    { key: 'dmg', header: 'Sát thương', align: 'right', cell: (l) => l.dmg ?? '—' },
    { key: 'cd', header: 'Hồi chiêu', align: 'right', cell: (l) => (l.cd != null ? `${l.cd} giây` : '—') },
    { key: 'n', header: 'Số lượng', align: 'right', cell: (l) => l.n ?? '—' },
    { key: 'pierce', header: 'Xuyên', align: 'right', cell: (l) => l.pierce ?? '—' },
    { key: 'r', header: 'Phạm vi', align: 'right', cell: (l) => l.r ?? l.range ?? '—' },
    { key: 'desc', header: 'Thay đổi ở cấp này', cell: (l) => l.desc || '—', className: 'max-w-sm whitespace-normal' },
  ];
  const same = skillList.filter((x) => x.id !== id && x.slot === s.slot && x.school === s.school).slice(0, 12);
  return (
    <div>
      <PageHeader title={s.name} lead={s.desc} crumbs={[{ to: '/cong-phap', label: 'Công pháp' }]} />
      <p className="mb-6 flex flex-wrap gap-2">
        <Badge tone="primary">{game.slotNames[s.slot]}</Badge>
        {s.school && <Badge>{`Hệ ${schoolName(s.school)}`}</Badge>}
        {s.rarity && <Badge tone="warn">{s.rarity}</Badge>}
        <Badge>{origin({ id, ...s })}</Badge>
      </p>
      <StatGrid>
        <Stat label="Cần cảnh giới" value={realmName(game.skillRealm[id] ?? 0)} />
        {s.cd != null && <Stat label="Hồi chiêu" value={`${s.cd} giây`} />}
        {s.dmg != null && <Stat label="Sát thương gốc" value={s.dmg} note={s.n ? `${s.n} lần đánh` : undefined} />}
        {s.r != null && <Stat label="Phạm vi" value={`${s.r} ô`} />}
        {s.dash != null && <Stat label="Quãng lướt" value={`${s.dash} ô`} />}
        {s.charges != null && <Stat label="Số lần tích" value={s.charges} />}
        {manual && <Stat label="Giá bán bí kíp" value={fmt(manual.price)} note="linh thạch" />}
      </StatGrid>

      {w && (
        <Section id="cap" title="Chỉ số theo cấp trong trận">
          <p className="max-w-prose text-muted-fg">Mỗi chuyến đi công pháp bắt đầu ở cấp 1 và lên cấp nhờ thẻ <Link to="/ngo-dao">ngộ đạo</Link>. Con số dưới đây là chỉ số gốc, chưa nhân phẩm, điểm thuộc tính hay ngọc.</p>
          <DataTable rows={w.lv.map((l, i) => ({ ...l, i }))} columns={lvCols} caption={`Chỉ số từng cấp của ${s.name}`} rowKey={(l) => String(l.i)} />
        </Section>
      )}

      {p && (
        <Section id="tam-phap" title="Hiệu ứng tâm pháp">
          <div className="prose-wiki">
            <p>
              Trang bị tâm pháp này thì vào trận có sẵn <strong>{p.name}</strong> ở cấp {s.lv ?? 1} (tối đa cấp {p.max}): {p.desc}
            </p>
          </div>
        </Section>
      )}

      {evo && game.weapons[evo.to] && (
        <Section id="tien-hoa" title="Tiến hóa của hệ">
          <div className="prose-wiki">
            <p>
              Võ kỹ hệ {schoolName(s.school)} có thể tiến hóa thành <strong>{game.weapons[evo.to].name}</strong> khi trong trận có tâm pháp <strong>{game.passives[evo.need]?.name || evo.need}</strong>. Xem điều kiện ở trang <Link to="/ngo-dao#tien-hoa">Ngộ đạo</Link>.
            </p>
          </div>
        </Section>
      )}

      <Section id="nguon" title="Kiếm ở đâu">
        {s.hero ? (
          <Callout kind="info" title="Công pháp độc quyền">
            <p>Công pháp này gắn với một nhân vật trong Cầu duyên, không có bí kíp rơi ngoài bí cảnh.</p>
          </Callout>
        ) : sources.length ? (
          <ul className="prose-wiki list-disc pl-5">
            {sources.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        ) : s.gacha ? (
          <Callout kind="info" title="Chỉ có từ Cầu duyên">
            <p>Dữ liệu game không ghi nơi rơi bí kíp cho công pháp này.</p>
          </Callout>
        ) : manual ? (
          <p className="max-w-prose text-muted-fg">Dữ liệu game không ghi nơi rơi cụ thể cho {manual.name}. Hãy kiểm tra Phường Thị và Đấu giá trong game.</p>
        ) : (
          <p className="max-w-prose text-muted-fg">Công pháp khởi đầu, có sẵn hoặc không cần bí kíp.</p>
        )}
      </Section>

      {same.length > 0 && (
        <Section id="cung-he" title="Cùng loại, cùng hệ">
          <ul className="flex flex-wrap gap-2">
            {same.map((x) => (
              <li key={x.id}>
                <Link to={`/cong-phap/${x.id}`} className="chip no-underline">{x.name}</Link>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  );
}
