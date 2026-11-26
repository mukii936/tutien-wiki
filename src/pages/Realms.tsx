import { Link } from 'react-router-dom';
import { Badge, Callout, DataTable, PageHeader, Section, type Column } from '../components/ui';
import { fmt, game, itemName, pct, type Realm } from '../lib/data';

type Row = { key: string; realm: Realm; ri: number; si: number };
const S = game.realmRules.STAGES;

export default function Realms() {
  const rr = game.realmRules;
  const rows: Row[] = game.realms.flatMap((realm, ri) => realm.stages.map((_, si) => ({ key: `${ri}-${si}`, realm, ri, si })));
  const cols: Column<Row>[] = [
    { key: 'name', header: 'Cảnh giới', cell: (r) => <span className="font-medium">{r.realm.name} {S[r.si]}</span> },
    { key: 'need', header: 'Tu vi để lên bậc kế', align: 'right', cell: (r) => fmt(r.realm.stages[r.si].need) },
    {
      key: 'cost',
      header: 'Cần thêm',
      cell: (r) => {
        const c = r.realm.stages[r.si].cost;
        if (c) return `${fmt(c.herbN)} ${itemName(c.herb)}, ${fmt(c.lingshi)} linh thạch`;
        const next = game.realms[r.ri + 1];
        return next?.pill ? `${next.pillCount} ${itemName(next.pill)}` : '—';
      },
    },
    { key: 'rate', header: 'Tỉ lệ thành công', align: 'right', cell: (r) => (r.si < 2 ? pct(r.realm.stageRate[r.si]) : game.realms[r.ri + 1] ? pct(r.realm.breakRate) : '—') },
    { key: 'atk', header: 'Công', align: 'right', cell: (r) => r.realm.stages[r.si].stats.atk },
    { key: 'hp', header: 'Sinh mệnh', align: 'right', cell: (r) => r.realm.stages[r.si].stats.hp },
    { key: 'def', header: 'Thủ', align: 'right', cell: (r) => r.realm.stages[r.si].stats.def },
    { key: 'pts', header: 'Điểm thuộc tính', align: 'right', cell: (r) => r.realm.stages[r.si].stats.points },
    {
      key: 'slots',
      header: 'Ô công pháp',
      cell: (r) => {
        const s = r.realm.stages[r.si].stats;
        return `${s.vo} võ kỹ · ${s.phap} pháp bảo · ${s.tam} tâm pháp${s.tuyet ? ' · tuyệt kỹ' : ''}`;
      },
    },
  ];
  const maxName = `${game.realms[rr.SEAL_MAX_REALM].name} ${S[2]}`;
  return (
    <div>
      <PageHeader title="Cảnh giới" lead={`${game.realms.length} đại cảnh giới, mỗi cái ba tiểu cảnh giới: ${S.join(', ')}. Lên bậc bằng tu vi, nguyên liệu và một chút may mắn.`} />

      <Section id="cach-len" title="Cách lên cảnh giới">
        <div className="prose-wiki">
          <p>Mỗi đại cảnh giới có ba bước, làm trong Động Phủ (Tu Sĩ → Tu Luyện):</p>
          <ol>
            <li>
              <strong>{S[0]} → {S[1]} → {S[2]} (tu luyện).</strong> Cần đủ tu vi, linh thảo và linh thạch, cộng một điều kiện thí luyện: lần đầu là trảm đủ số yêu thú, lần sau là hạ một đại yêu ở bí cảnh tương ứng.
            </li>
            <li>
              <strong>{S[2]} → cảnh giới kế (đột phá).</strong> Cần đủ tu vi và đan đột phá của cảnh giới sắp lên.
            </li>
          </ol>
          <p>
            Mỗi tiểu cảnh giới đạt được cho thêm {rr.POINTS_STEP} <Link to="/thuoc-tinh">điểm thuộc tính</Link>. Tu vi của bước vừa xong bị trừ đi, rồi đếm lại cho bước sau.
          </p>
        </div>
        <Callout kind="warn" title="Thất bại thì mất gì">
          <p>
            <strong>Tu luyện thất bại:</strong> mất nguyên liệu và {pct(rr.STAGE_FAIL_LOSS)} tu vi đang có. Bù lại, mỗi lần trượt cộng {pct(rr.STAGE_PITY_STEP)} tỉ lệ cho lần sau (tối đa {pct(rr.STAGE_PITY_MAX)}).
          </p>
          <p>
            <strong>Đột phá thất bại:</strong> mất đan, tụt một tiểu cảnh giới và mất {pct(rr.FAIL_LOSS)} tu vi. Mỗi lần trượt cộng {pct(rr.PITY_STEP)} cho lần sau (tối đa {pct(rr.PITY_MAX)}).
          </p>
        </Callout>
        <Callout kind="info" title={`Hiện game khóa ở ${maxName}`}>
          <p>Các cảnh giới cao hơn đã có trong dữ liệu nhưng chưa mở. Bảng dưới đánh dấu chúng là “chưa mở”.</p>
        </Callout>
      </Section>

      <Section id="bang" title="Bảng tra toàn bộ">
        <DataTable rows={rows} columns={cols} caption="Yêu cầu và chỉ số của từng tiểu cảnh giới" rowKey={(r) => r.key} />
        <p className="text-sm text-muted-fg">Cột “Cần thêm” ở dòng {S[2]} là số đan đột phá để sang cảnh giới kế. Công thức đan nằm ở trang <Link to="/luyen-dan">Luyện đan</Link>.</p>
      </Section>

      <Section id="tung-canh-gioi" title="Từng cảnh giới">
        <div className="grid gap-4 md:grid-cols-2">
          {game.realms.map((r, i) => {
            const total = r.stages.reduce((a, s) => a + s.need, 0);
            return (
              <article key={r.name} id={`r${i}`} className="rounded-lg border border-border bg-card p-4">
                <h3 className="flex items-center gap-2 text-lg font-semibold">
                  <span aria-hidden className="h-3 w-3 rounded-full border border-border" style={{ background: r.color }} />
                  {r.name}
                  {r.sealed && <Badge tone="warn">chưa mở</Badge>}
                </h3>
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-[0.95rem]">
                  <dt className="text-muted-fg">Tổng tu vi cả ba bước</dt>
                  <dd className="text-right tabular-nums">{fmt(total)}</dd>
                  <dt className="text-muted-fg">Đan để đột phá vào</dt>
                  <dd className="text-right">{r.pill ? `${r.pillCount} ${itemName(r.pill)}` : 'không cần'}</dd>
                  <dt className="text-muted-fg">Công ở {S[0]} → {S[2]}</dt>
                  <dd className="text-right tabular-nums">{r.stages[0].stats.atk} → {r.stages[2].stats.atk}</dd>
                  <dt className="text-muted-fg">Sinh mệnh ở {S[0]} → {S[2]}</dt>
                  <dd className="text-right tabular-nums">{r.stages[0].stats.hp} → {r.stages[2].stats.hp}</dd>
                </dl>
              </article>
            );
          })}
        </div>
      </Section>
    </div>
  );
}
