import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Callout, DataTable, PageHeader, Section, Stat, StatGrid } from '../components/ui';
import { fmt, game, itemName, mapList, pct } from '../lib/data';

const S = game.realmRules.STAGES;
const num = (v: string) => Math.max(0, Number(v.replace(/[^\d.]/g, '')) || 0);
const hours = (h: number) => (!isFinite(h) ? '—' : h < 1 ? `${Math.ceil(h * 60)} phút` : h < 48 ? `${h.toLocaleString('vi-VN', { maximumFractionDigits: 1 })} giờ` : `${(h / 24).toLocaleString('vi-VN', { maximumFractionDigits: 1 })} ngày`);

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-sm text-muted-fg">{hint}</span>}
    </label>
  );
}

// ---------------------------------------------------------------- Đường lên cảnh giới
function RealmPlanner() {
  const maxR = game.realmRules.SEAL_MAX_REALM;
  const steps = useMemo(() => game.realms.slice(0, maxR + 1).flatMap((r, ri) => r.stages.map((st, si) => ({ ri, si, st, label: `${r.name} ${S[si]}` }))), [maxR]);
  const [at, setAt] = useState(0);
  const [have, setHave] = useState('0');
  const [rate, setRate] = useState('40000');
  const perHour = num(rate);
  let carry = num(have);
  let cum = 0;
  const rows = steps.slice(at, steps.length - 1).map((s, i) => {
    const next = steps[at + i + 1];
    const need = Math.max(0, s.st.need - carry);
    carry = Math.max(0, carry - s.st.need);
    cum += need;
    const nextRealm = game.realms[s.ri + 1];
    const extra = s.st.cost ? `${fmt(s.st.cost.herbN)} ${itemName(s.st.cost.herb)}, ${fmt(s.st.cost.lingshi)} linh thạch` : nextRealm?.pill ? `${nextRealm.pillCount} ${itemName(nextRealm.pill)}` : '—';
    const chance = s.si < 2 ? game.realms[s.ri].stageRate[s.si] : game.realms[s.ri].breakRate;
    return { key: s.label, to: next.label, need, cum, extra, chance };
  });
  const total = rows.length ? rows[rows.length - 1].cum : 0;
  return (
    <>
      <div className="grid gap-4 rounded-lg border border-border bg-card p-4 sm:grid-cols-3">
        <Field label="Cảnh giới hiện tại">
          <select className="input w-full" value={at} onChange={(e) => setAt(Number(e.target.value))}>
            {steps.slice(0, -1).map((s, i) => (
              <option key={s.label} value={i}>{s.label}</option>
            ))}
          </select>
        </Field>
        <Field label="Tu vi đang có">
          <input className="input w-full" inputMode="numeric" value={have} onChange={(e) => setHave(e.target.value)} />
        </Field>
        <Field label="Tu vi mỗi giờ" hint="Xem trong game sau một giờ chơi, hoặc ước lượng.">
          <input className="input w-full" inputMode="numeric" value={rate} onChange={(e) => setRate(e.target.value)} />
        </Field>
      </div>
      <StatGrid>
        <Stat label="Tu vi còn thiếu cho bậc kế" value={fmt(rows[0]?.need ?? 0)} note={perHour ? hours((rows[0]?.need ?? 0) / perHour) : undefined} />
        <Stat label={`Tới ${steps[steps.length - 1].label}`} value={fmt(total)} note={perHour ? hours(total / perHour) : undefined} />
      </StatGrid>
      <DataTable
        rows={rows}
        rowKey={(r) => r.key}
        caption="Các bước còn lại tới cảnh giới cao nhất đang mở"
        columns={[
          { key: 'to', header: 'Lên', cell: (r) => <span className="font-medium">{r.to}</span> },
          { key: 'need', header: 'Tu vi còn thiếu', align: 'right', cell: (r) => fmt(r.need) },
          { key: 'time', header: 'Thời gian cày', align: 'right', cell: (r) => (perHour ? hours(r.need / perHour) : '—') },
          { key: 'cum', header: 'Cộng dồn', align: 'right', cell: (r) => (perHour ? hours(r.cum / perHour) : fmt(r.cum)) },
          { key: 'extra', header: 'Cần thêm', cell: (r) => r.extra },
          { key: 'ch', header: 'Tỉ lệ thành công', align: 'right', cell: (r) => pct(r.chance) },
        ]}
      />
      <Callout kind="warn" title="Đây là trường hợp không trượt lần nào">
        <p>Mỗi lần thất bại mất thêm nguyên liệu và một phần tu vi (xem <Link to="/canh-gioi#cach-len">Cảnh giới</Link>), nên thời gian thật thường dài hơn. Bảng cũng chưa tính thời gian gom linh thảo, linh thạch và đan.</p>
      </Callout>
    </>
  );
}

// ---------------------------------------------------------------- Tu vi mỗi giờ theo bí cảnh
function TuviCompare() {
  const [base, setBase] = useState(mapList[0].id);
  const [rate, setRate] = useState('40000');
  const b = game.maps[base];
  return (
    <>
      <div className="grid gap-4 rounded-lg border border-border bg-card p-4 sm:grid-cols-2">
        <Field label="Bí cảnh đang cày">
          <select className="input w-full" value={base} onChange={(e) => setBase(e.target.value)}>
            {mapList.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Tu vi mỗi giờ ở đó">
          <input className="input w-full" inputMode="numeric" value={rate} onChange={(e) => setRate(e.target.value)} />
        </Field>
      </div>
      <DataTable
        rows={mapList}
        rowKey={(m) => m.id}
        caption="Ước tính tu vi mỗi giờ nếu nhặt cùng lượng linh khí ở bí cảnh khác"
        columns={[
          { key: 'n', header: 'Bí cảnh', cell: (m) => <Link to={`/bi-canh/${m.id}`} className="font-medium">{m.name}</Link> },
          { key: 'mul', header: 'Hệ số tu vi', align: 'right', cell: (m) => `×${m.tuviMul}` },
          { key: 'est', header: 'Nếu nhặt cùng lượng linh khí', align: 'right', cell: (m) => `${fmt(Math.round((num(rate) * m.tuviMul) / b.tuviMul))} / giờ` },
          { key: 'hp', header: 'Quái trâu hơn', align: 'right', cell: (m) => `×${(m.hpMul / b.hpMul).toLocaleString('vi-VN', { maximumFractionDigits: 2 })}` },
        ]}
      />
      <p className="max-w-prose text-sm text-muted-fg">Con số giả định bạn giết quái nhanh như ở bí cảnh đang cày. Quái ở bí cảnh cao trâu hơn, nên lúc mới lên thường nhặt được ít linh khí hơn; khi dọn quái đủ nhanh thì mới đạt mức này.</p>
    </>
  );
}

// ---------------------------------------------------------------- Nguyên liệu luyện đan
function RecipeCalc() {
  const [idx, setIdx] = useState(0);
  const [qty, setQty] = useState('1');
  const r = game.recipes[idx];
  const n = Math.max(1, Math.floor(num(qty)) || 1);
  const tries = Math.ceil(n / (r.rate ?? 1));
  const rows = Object.entries(r.in).map(([id, c]) => ({ id, need: c * tries, buy: game.shop[id] ? game.shop[id] * c * tries : null }));
  const buyAll = rows.every((x) => x.buy != null) ? rows.reduce((a, x) => a + (x.buy || 0), 0) : null;
  return (
    <>
      <div className="grid gap-4 rounded-lg border border-border bg-card p-4 sm:grid-cols-2">
        <Field label="Đan muốn luyện">
          <select className="input w-full" value={idx} onChange={(e) => setIdx(Number(e.target.value))}>
            {game.recipes.map((x, i) => (
              <option key={x.out} value={i}>{itemName(x.out)}</option>
            ))}
          </select>
        </Field>
        <Field label="Số viên cần" hint={r.rate && r.rate < 1 ? `Tỉ lệ thành ${pct(r.rate)}: tính trung bình ${tries} lần luyện.` : undefined}>
          <input className="input w-full" inputMode="numeric" value={qty} onChange={(e) => setQty(e.target.value)} />
        </Field>
      </div>
      <StatGrid>
        <Stat label="Phí luyện" value={fmt(r.cost * tries)} note="linh thạch" />
        <Stat label="Nếu mua hết nguyên liệu" value={buyAll == null ? '—' : fmt(buyAll + r.cost * tries)} note={buyAll == null ? 'có món không bán ở Phường Thị' : 'linh thạch, gồm cả phí'} />
      </StatGrid>
      <DataTable
        rows={rows}
        rowKey={(x) => x.id}
        caption="Nguyên liệu cần"
        columns={[
          { key: 'n', header: 'Nguyên liệu', cell: (x) => <Link to={`/vat-pham?q=${encodeURIComponent(itemName(x.id))}`} className="font-medium">{itemName(x.id)}</Link> },
          { key: 'need', header: 'Cần', align: 'right', cell: (x) => fmt(x.need) },
          { key: 'buy', header: 'Giá nếu mua', align: 'right', cell: (x) => (x.buy == null ? 'không bán' : fmt(x.buy)) },
        ]}
      />
    </>
  );
}

export default function Tools() {
  return (
    <div>
      <PageHeader title="Công cụ tính" lead="Ba phép tính hay cần: còn bao lâu tới cảnh giới kế, đổi bí cảnh thì được bao nhiêu tu vi, và luyện đan cần gom những gì." />
      <Section id="canh-gioi" title="Còn bao lâu tới cảnh giới kế">
        <RealmPlanner />
      </Section>
      <Section id="bi-canh" title="Đổi bí cảnh thì tu vi thay đổi thế nào">
        <TuviCompare />
      </Section>
      <Section id="luyen-dan" title="Nguyên liệu để luyện đan">
        <RecipeCalc />
      </Section>
    </div>
  );
}
