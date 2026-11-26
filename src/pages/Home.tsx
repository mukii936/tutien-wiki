import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { dataDate, enemyList, game, itemList, mapList, skillList } from '../lib/data';
import { NAV } from '../lib/nav';

const START = [
  { to: '/bat-dau', step: '1', title: 'Đọc hướng dẫn tân thủ', text: 'Mười phút để hiểu một buổi chơi: vào bí cảnh, nhặt linh khí, về sảnh, tu luyện.' },
  { to: '/linh-vuc', step: '2', title: 'Nắm luật Linh Vực', text: 'Vì sao đi xa và ở lâu được thưởng nhiều hơn, và mất gì khi chết.' },
  { to: '/canh-gioi', step: '3', title: 'Xem đường lên cảnh giới', text: 'Cần bao nhiêu tu vi, nguyên liệu và đan dược cho từng bậc.' },
];

export default function Home() {
  const counts = [
    [skillList.length, 'công pháp'],
    [itemList.length, 'vật phẩm'],
    [enemyList.length, 'yêu thú'],
    [mapList.length, 'bí cảnh'],
    [game.realms.length, 'cảnh giới'],
  ] as const;
  return (
    <div>
      <section className="border-b border-border pb-10">
        <p className="font-heading text-sm font-semibold uppercase tracking-wider text-primary">Cộng Đồng D-TEAM đóng góp</p>
        <h1 className="mt-2 max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">Mọi thứ cần biết để tu tiên trong Tu Tiên Survivor</h1>
        <p className="mt-4 max-w-prose text-lg text-muted-fg">
          Hướng dẫn cho người mới, bảng tra cảnh giới, bí cảnh, công pháp, luyện đan và phần hỏi đáp. Số liệu lấy thẳng từ dữ liệu của game ngày {dataDate}.
        </p>
        <p className="mt-6 text-sm text-muted-fg">
          Bấm <kbd className="rounded border border-border bg-card px-1.5">Ctrl K</kbd> hoặc <kbd className="rounded border border-border bg-card px-1.5">/</kbd> để tìm bất cứ thứ gì trong wiki.
        </p>
        <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
          {counts.map(([n, label]) => (
            <div key={label}>
              <dd className="font-heading text-3xl font-bold tabular-nums">{n}</dd>
              <dt className="text-sm text-muted-fg">{label}</dt>
            </div>
          ))}
        </dl>
      </section>

      <section className="py-10" aria-labelledby="bat-dau-tu-dau">
        <h2 id="bat-dau-tu-dau" className="text-2xl font-semibold tracking-tight">Mới chơi thì bắt đầu từ đâu</h2>
        <ol className="mt-5 grid gap-4 md:grid-cols-3">
          {START.map((s) => (
            <li key={s.to}>
              <Link to={s.to} className="group flex h-full flex-col rounded-xl border border-border bg-card p-5 text-fg no-underline transition-colors duration-150 hover:border-primary hover:no-underline">
                <span className="font-heading text-sm font-semibold text-primary">Bước {s.step}</span>
                <span className="mt-1 font-heading text-lg font-semibold">{s.title}</span>
                <span className="mt-2 flex-1 text-muted-fg">{s.text}</span>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-link">
                  Mở trang <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {NAV.map((g) => (
        <section key={g.title} className="border-t border-border py-8" aria-label={g.title}>
          <h2 className="font-heading text-sm font-semibold uppercase tracking-wider text-muted-fg">{g.title}</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {g.items.map((it) => (
              <li key={it.to}>
                <Link to={it.to} className="flex h-full gap-3 rounded-lg border border-transparent p-3 text-fg no-underline transition-colors duration-150 hover:border-border hover:bg-card hover:no-underline">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                    <it.icon className="h-5 w-5" aria-hidden />
                  </span>
                  <span>
                    <span className="block font-heading font-semibold">{it.label}</span>
                    <span className="block text-sm text-muted-fg">{it.desc}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
