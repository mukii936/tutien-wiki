import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Callout, Chips, DataTable, PageHeader, Section, type Column } from '../components/ui';
import { fmt, game, ITEM_TYPE, itemList, itemName, pct, realmName, sourcesOf, type Recipe } from '../lib/data';
import { fold } from '../lib/search';

/** Ô tìm kiếm đồng bộ với ?q= trên đường dẫn, để kết quả tìm kiếm toàn trang dẫn thẳng tới đúng dòng. */
export function useQuery(): [string, (v: string) => void] {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  useEffect(() => setQ(params.get('q') || ''), [params]);
  return [q, (v) => (setQ(v), setParams(v ? { q: v } : {}, { replace: true }))];
}

// ---------------------------------------------------------------- Vật phẩm
export function Items() {
  type Row = (typeof itemList)[number] & { src: string[] };
  const all = useMemo<Row[]>(() => itemList.map((it) => ({ ...it, src: sourcesOf(it.id) })), []);
  const [q, setQ] = useQuery();
  const [type, setType] = useState<string>('all');
  const rows = useMemo(() => {
    const k = fold(q.trim());
    return all.filter((it) => (type === 'all' || it.type === type) && (!k || fold(it.name).includes(k)));
  }, [all, q, type]);
  const cols: Column<Row>[] = [
    { key: 'name', header: 'Vật phẩm', cell: (it) => (it.skill ? <Link to={`/cong-phap/${it.skill}`} className="font-medium">{it.name}</Link> : <span className="font-medium">{it.name}</span>), sort: (it) => it.name },
    { key: 'type', header: 'Loại', cell: (it) => ITEM_TYPE[it.type], sort: (it) => it.type },
    { key: 'price', header: 'Giá bán', align: 'right', cell: (it) => fmt(it.price), sort: (it) => it.price },
    { key: 'shop', header: 'Giá mua ở Phường Thị', align: 'right', cell: (it) => (game.shop[it.id] ? fmt(game.shop[it.id]) : '—'), sort: (it) => game.shop[it.id] || 0 },
    { key: 'desc', header: 'Công dụng', cell: (it) => it.desc || '—', className: 'max-w-xs whitespace-normal' },
    {
      key: 'src',
      header: 'Kiếm ở đâu',
      className: 'max-w-sm whitespace-normal',
      cell: (it) =>
        it.src.length ? (
          <ul className="space-y-0.5">
            {it.src.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        ) : it.gachaOnly ? (
          'Cầu duyên'
        ) : (
          '—'
        ),
    },
  ];
  return (
    <div>
      <PageHeader title="Vật phẩm" lead={`${itemList.length} vật phẩm: giá bán, giá mua và nơi kiếm. Giá tính bằng linh thạch.`} />
      <Section id="tra-cuu" title="Tra cứu">
        <div className="space-y-3">
          <label className="block max-w-md">
            <span className="mb-1 block text-sm font-medium">Tìm theo tên</span>
            <input className="input w-full" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ví dụ: linh thảo, trúc cơ…" />
          </label>
          <Chips label="Lọc theo loại" value={type} onChange={setType} options={[['all', 'Tất cả'], ...Object.entries(ITEM_TYPE)]} />
          <p className="text-sm text-muted-fg" aria-live="polite">{rows.length} vật phẩm</p>
        </div>
        <DataTable rows={rows} columns={cols} caption="Danh sách vật phẩm" rowKey={(it) => it.id} />
        <p className="max-w-prose text-sm text-muted-fg">Ngọc khảm không nằm trong bảng này, xem trang <Link to="/ngoc">Ngọc khảm</Link>. Cột “Kiếm ở đâu” chỉ liệt kê những nguồn có ghi trong dữ liệu game; rương và Đấu giá có thể cho thêm.</p>
      </Section>
    </div>
  );
}

// ---------------------------------------------------------------- Luyện đan
const shopCost = (r: Recipe) => {
  let sum = r.cost;
  for (const [id, n] of Object.entries(r.in)) {
    if (!game.shop[id]) return null;
    sum += game.shop[id] * n;
  }
  return sum;
};

export function Recipes() {
  const main = game.recipes.filter((r) => game.items[r.out]?.type !== 'buff');
  const buff = game.recipes.filter((r) => game.items[r.out]?.type === 'buff');
  const cols: Column<Recipe>[] = [
    { key: 'out', header: 'Đan', cell: (r) => <span className="font-medium">{itemName(r.out)}</span>, sort: (r) => itemName(r.out) },
    {
      key: 'in',
      header: 'Nguyên liệu',
      className: 'whitespace-normal',
      cell: (r) => (
        <ul className="space-y-0.5">
          {Object.entries(r.in).map(([id, n]) => (
            <li key={id}>
              {fmt(n)} × {itemName(id)}
            </li>
          ))}
        </ul>
      ),
    },
    { key: 'cost', header: 'Phí luyện', align: 'right', cell: (r) => fmt(r.cost), sort: (r) => r.cost },
    { key: 'rate', header: 'Tỉ lệ thành', align: 'right', cell: (r) => pct(r.rate ?? 1), sort: (r) => r.rate ?? 1 },
    { key: 'realm', header: 'Cần cảnh giới', cell: (r) => (r.realm != null ? realmName(r.realm) : '—'), sort: (r) => r.realm ?? 0 },
    { key: 'buy', header: 'Nếu mua hết nguyên liệu', align: 'right', cell: (r) => { const c = shopCost(r); return c == null ? 'không mua được hết' : fmt(c); }, sort: (r) => shopCost(r) ?? Infinity },
    { key: 'use', header: 'Công dụng', cell: (r) => game.items[r.out]?.desc || '—', className: 'max-w-xs whitespace-normal' },
  ];
  return (
    <div>
      <PageHeader title="Luyện đan" lead="Luyện ở Đan Lô trong Động Phủ. Phí luyện và giá đều tính bằng linh thạch." />
      <Section id="dot-pha" title="Đan đột phá và đan tu vi">
        <DataTable rows={main} columns={cols} caption="Công thức đan đột phá và đan tu vi" rowKey={(r) => r.out} />
        <Callout kind="info" title="Yêu đan lấy ở đâu">
          <p>
            Đan đột phá cần yêu đan của các đại yêu ở bí cảnh tương ứng. Mỗi lần hạ đại yêu có {pct(game.bossDrop.dan ?? game.danChance)} rơi yêu đan của con đó, nên phải săn đủ các loại đại yêu chứ không chỉ một con. Trang từng <Link to="/bi-canh">bí cảnh</Link> ghi con nào rơi đan nào.
          </p>
        </Callout>
        <Callout kind="warn" title="Giữ nguyên liệu cho đan đột phá">
          <p>Linh thảo và linh thạch còn dùng cho các bước tu luyện. Trước khi luyện đan bổ trợ hàng loạt, hãy tính xem còn đủ cho bước <Link to="/canh-gioi">cảnh giới</Link> sắp tới không. <Link to="/cong-cu">Công cụ tính</Link> làm việc này giúp bạn.</p>
        </Callout>
      </Section>
      <Section id="bo-tro" title="Đan bổ trợ dùng trong trận">
        <p className="max-w-prose text-muted-fg">Uống bằng phím 1 đến 6 khi đang trong bí cảnh. Phẩm càng cao tác dụng càng mạnh và càng lâu, nhưng từ tam phẩm trở lên việc luyện có thể thất bại.</p>
        <DataTable rows={buff} columns={cols} caption="Công thức đan bổ trợ" rowKey={(r) => r.out} />
      </Section>
    </div>
  );
}
