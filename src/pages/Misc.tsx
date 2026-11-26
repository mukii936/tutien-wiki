import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Callout, Chips, DataTable, PageHeader, Section, Stat, StatGrid, type Column } from '../components/ui';
import { enemyList, fmt, game, itemName, mapList, mmss, pct, realmName } from '../lib/data';
import { fold } from '../lib/search';
import { useQuery } from './Items';

// ---------------------------------------------------------------- Trấn Ma Đài
export function TranMa() {
  const T = game.tranMa;
  type Tier = (typeof T.tiers)[number];
  const cols: Column<Tier>[] = [
    { key: 'name', header: 'Tầng', cell: (t) => <span className="font-medium">{t.name}</span> },
    { key: 'realm', header: 'Cần cảnh giới', cell: (t) => realmName(t.realmReq) },
    { key: 'hp', header: 'Máu boss', align: 'right', cell: (t) => fmt(t.soloHp) },
    { key: 'dmg', header: 'Sát thương', align: 'right', cell: (t) => t.soloDmg },
    { key: 'def', header: 'Giáp', align: 'right', cell: (t) => pct(t.def) },
    { key: 'time', header: 'Giới hạn', align: 'right', cell: (t) => `${mmss(t.timeLimit)} phút` },
    { key: 'tuvi', header: 'Tu vi', align: 'right', cell: (t) => fmt(t.tuvi) },
    { key: 'ls', header: 'Linh thạch', align: 'right', cell: (t) => fmt(t.lingshi) },
    { key: 'pills', header: 'Đan', cell: (t) => t.pills.map((p) => `${p.n} ${itemName(p.id)}`).join(', ') },
    { key: 'book', header: 'Bí kíp', align: 'right', cell: (t) => `${pct(t.manualChance)} · ${t.manuals.length} loại` },
  ];
  return (
    <div>
      <PageHeader title="Trấn Ma Đài" lead="Đấu một mình với boss thử luyện trong thời gian giới hạn. Thắng thì nhận tu vi, linh thạch, đan và có cơ hội nhận bí kíp." />
      <Section id="tang" title="Các tầng và phần thưởng">
        <DataTable rows={T.tiers} columns={cols} caption="Các tầng Trấn Ma Đài" rowKey={(t) => String(t.tier)} />
        <Callout kind="tip" title="Nguồn đan đột phá không cần yêu đan">
          <p>Từ tầng II trở lên, mỗi lần thắng cho thẳng đan đột phá của cảnh giới đó. Đây là cách kiếm đan đều đặn nhất bên cạnh <Link to="/luyen-dan">luyện đan</Link>.</p>
        </Callout>
      </Section>
      <Section id="boss" title="Các boss">
        <ul className="grid gap-4 md:grid-cols-2">
          {T.bosses.map((b) => (
            <li key={b.id} className="rounded-lg border border-border bg-card p-4">
              <p className="flex flex-wrap items-center gap-2 font-heading text-lg font-semibold">
                {b.name} <Badge tone="primary">{b.element}</Badge>
              </p>
              <p className="text-sm text-muted-fg">{b.title}</p>
              <p className="mt-2 text-[0.95rem]">{b.lore}</p>
              <p className="mt-3 text-sm font-medium">Chiêu thức</p>
              <ul className="mt-1 flex flex-wrap gap-1.5">
                {b.skills.map((s) => (
                  <li key={s}><Badge>{s}</Badge></li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </Section>
      <Section id="bi-kip" title="Bí kíp có thể rơi theo tầng">
        {T.tiers.map((t) => (
          <details key={t.tier} className="rounded-lg border border-border bg-card">
            <summary className="flex min-h-[44px] cursor-pointer items-center px-4 font-medium">{t.name}: {t.manuals.length} bí kíp</summary>
            <ul className="flex flex-wrap gap-2 border-t border-border p-4">
              {t.manuals.map((id) => {
                const sk = game.items[id]?.skill;
                const name = itemName(id).replace(/^Bí kíp: /, '');
                return <li key={id}>{sk ? <Link className="chip no-underline" to={`/cong-phap/${sk}`}>{name}</Link> : <span className="chip">{name}</span>}</li>;
              })}
            </ul>
          </details>
        ))}
      </Section>
    </div>
  );
}

// ---------------------------------------------------------------- Tọa kỵ và linh sủng
const RAR = ['N', 'R', 'SR', 'SSR', 'UR'];
const ELEM: Record<string, string> = { poison: 'Độc', fire: 'Hỏa', ice: 'Băng', lei: 'Lôi', thunder: 'Lôi', wind: 'Phong' };
export function Beasts() {
  const B = game.beasts;
  const mounts = Object.entries(B.mounts).map(([id, m]) => ({ id, ...m }));
  const pets = Object.entries(B.pets).map(([id, p]) => ({ id, ...p }));
  const rar = (r: string) => B.rarities[r]?.name || r;
  return (
    <div>
      <PageHeader title="Tọa kỵ và linh sủng" lead="Tọa kỵ tăng tốc độ di chuyển. Linh sủng đi theo và tự đánh, nhặt đồ hoặc hồi máu cho bạn. Cả hai đến từ Cầu duyên." />
      <Section id="toa-ky" title="Tọa kỵ">
        <DataTable
          rows={mounts}
          rowKey={(m) => m.id}
          caption="Danh sách tọa kỵ"
          initialSort={{ key: 'rar', dir: -1 }}
          columns={[
            { key: 'name', header: 'Tọa kỵ', cell: (m) => <span className="font-medium">{m.name}</span>, sort: (m) => m.name },
            { key: 'rar', header: 'Phẩm', cell: (m) => rar(m.rarity), sort: (m) => RAR.indexOf(m.rarity) },
            { key: 'spd', header: 'Tốc độ', align: 'right', cell: (m) => (m.speed ? `+${pct(m.speed)}` : '—'), sort: (m) => m.speed || 0 },
            { key: 'fly', header: 'Kiểu', cell: (m) => (m.fly ? 'Bay' : 'Chạy') },
          ]}
        />
      </Section>
      <Section id="linh-sung" title="Linh sủng">
        <DataTable
          rows={pets}
          rowKey={(p) => p.id}
          caption="Danh sách linh sủng"
          initialSort={{ key: 'rar', dir: -1 }}
          columns={[
            { key: 'name', header: 'Linh sủng', cell: (p) => <span className="font-medium">{p.name}</span>, sort: (p) => p.name },
            { key: 'rar', header: 'Phẩm', cell: (p) => rar(p.rarity), sort: (p) => RAR.indexOf(p.rarity) },
            { key: 'role', header: 'Vai trò', cell: (p) => B.roles[p.role] || p.role, sort: (p) => p.role },
            { key: 'elem', header: 'Hệ', cell: (p) => (p.elem ? ELEM[p.elem] || p.elem : '—') },
            { key: 'dmg', header: 'Sát thương', align: 'right', cell: (p) => p.dmg ?? '—', sort: (p) => p.dmg || 0 },
            { key: 'cd', header: 'Hồi chiêu', align: 'right', cell: (p) => (p.cd ? `${p.cd} giây` : '—'), sort: (p) => p.cd || 0 },
            { key: 'r', header: 'Tầm nhặt', align: 'right', cell: (p) => (p.r ? `${p.r} ô` : '—'), sort: (p) => p.r || 0 },
          ]}
        />
      </Section>
      <Section id="trung" title="Khi quay trùng">
        <p className="max-w-prose text-muted-fg">Con đã có mà quay ra lần nữa thì được hoàn điểm theo phẩm:</p>
        <StatGrid>
          {RAR.filter((r) => B.rarities[r]).map((r) => (
            <Stat key={r} label={B.rarities[r].name} value={fmt(B.rarities[r].refund)} note="điểm hoàn" />
          ))}
        </StatGrid>
      </Section>
    </div>
  );
}

// ---------------------------------------------------------------- Danh hiệu
export function Titles() {
  const T = game.titles;
  type M = (typeof T.milestones)[number];
  const cols: Column<M>[] = [
    { key: 'name', header: 'Danh hiệu', cell: (m) => <span className="font-medium">{m.name}</span>, sort: (m) => m.name },
    { key: 'desc', header: 'Điều kiện', cell: (m) => m.desc },
    { key: 'need', header: 'Mốc', align: 'right', cell: (m) => fmt(m.need), sort: (m) => m.need },
  ];
  return (
    <div>
      <PageHeader title="Danh hiệu" lead="Danh hiệu hiện bên tên nhân vật. Có hai loại: danh hiệu mốc ai đạt cũng có, và danh hiệu xếp hạng chỉ dành cho ba người đứng đầu." />
      <Section id="moc" title="Danh hiệu mốc">
        <p className="max-w-prose text-muted-fg">Đạt đủ con số là nhận, giữ vĩnh viễn.</p>
        <DataTable rows={T.milestones} columns={cols} caption="Danh hiệu theo mốc" rowKey={(m) => m.id} />
      </Section>
      <Section id="xep-hang" title="Danh hiệu xếp hạng">
        <p className="max-w-prose text-muted-fg">Dành cho hạng 1, 2 và 3 của từng bảng xếp hạng. Khi bị vượt thì danh hiệu chuyển sang người khác.</p>
        <DataTable
          rows={T.cats}
          rowKey={(c) => c.id}
          caption="Danh hiệu theo bảng xếp hạng"
          columns={[
            { key: 'label', header: 'Bảng xếp hạng', cell: (c) => <span className="font-medium">{c.label}</span> },
            { key: 'unit', header: 'Tính theo', cell: (c) => c.unit },
            { key: '1', header: 'Hạng 1', cell: (c) => c.names[0] },
            { key: '2', header: 'Hạng 2', cell: (c) => c.names[1] },
            { key: '3', header: 'Hạng 3', cell: (c) => c.names[2] },
          ]}
        />
      </Section>
    </div>
  );
}

// ---------------------------------------------------------------- Yêu thú
export function Enemies() {
  type Row = (typeof enemyList)[number] & { where: string[] };
  const all = useMemo<Row[]>(
    () =>
      enemyList.map((e) => ({
        ...e,
        where: mapList.filter((m) => m.waves.some((w) => w[1].includes(e.id)) || m.elites.some((x) => x[1] === e.id) || m.bosses.some((b) => b.k === e.id)).map((m) => m.name),
      })),
    [],
  );
  const [q, setQ] = useQuery();
  const [kind, setKind] = useState<string>('all');
  const kindOf = (e: Row) => (e.boss ? 'boss' : e.elite ? 'elite' : 'normal');
  const rows = useMemo(() => {
    const k = fold(q.trim());
    return all.filter((e) => (kind === 'all' || kindOf(e) === kind) && (!k || fold(e.name).includes(k)));
  }, [all, q, kind]);
  const cols: Column<Row>[] = [
    { key: 'name', header: 'Yêu thú', cell: (e) => <span className="font-medium">{e.name}</span>, sort: (e) => e.name },
    { key: 'kind', header: 'Loại', cell: (e) => (e.boss ? <Badge tone="danger">Đại yêu</Badge> : e.elite ? <Badge tone="warn">Tinh anh</Badge> : <Badge>Thường</Badge>), sort: kindOf },
    { key: 'hp', header: 'Máu gốc', align: 'right', cell: (e) => fmt(e.hp), sort: (e) => e.hp },
    { key: 'dmg', header: 'Sát thương gốc', align: 'right', cell: (e) => fmt(e.dmg), sort: (e) => e.dmg },
    { key: 'spd', header: 'Tốc độ', align: 'right', cell: (e) => e.spd, sort: (e) => e.spd },
    { key: 'xp', header: 'Linh khí', align: 'right', cell: (e) => fmt(e.xp), sort: (e) => e.xp },
    { key: 'where', header: 'Xuất hiện ở', cell: (e) => e.where.join(', ') || '—' },
  ];
  return (
    <div>
      <PageHeader title="Yêu thú" lead={`${enemyList.length} loại yêu thú. Chỉ số ở đây là chỉ số gốc; mỗi bí cảnh nhân thêm hệ số máu và sát thương riêng, và quái mạnh dần theo mức nguy hiểm.`} />
      <Section id="tra-cuu" title="Tra cứu">
        <div className="space-y-3">
          <label className="block max-w-md">
            <span className="mb-1 block text-sm font-medium">Tìm theo tên</span>
            <input className="input w-full" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ví dụ: viên, hổ…" />
          </label>
          <Chips label="Lọc theo loại" value={kind} onChange={setKind} options={[['all', 'Tất cả'], ['normal', 'Thường'], ['elite', 'Tinh anh'], ['boss', 'Đại yêu']]} />
          <p className="text-sm text-muted-fg" aria-live="polite">{rows.length} yêu thú</p>
        </div>
        <DataTable rows={rows} columns={cols} caption="Danh sách yêu thú" rowKey={(e) => e.id} />
        <p className="max-w-prose text-sm text-muted-fg">Hệ số của từng bí cảnh nằm ở trang <Link to="/bi-canh">Bí cảnh</Link>. Máu của đại yêu chung còn tăng theo số người trong bản đồ, xem <Link to="/linh-vuc#dai-yeu">luật Linh Vực</Link>.</p>
      </Section>
    </div>
  );
}
