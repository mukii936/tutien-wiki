import { Link, useParams } from 'react-router-dom';
import { Badge, Callout, DataTable, PageHeader, Section, Stat, StatGrid, type Column } from '../components/ui';
import { enemyName, fmt, game, itemName, mapList, mmss, pct, realmName } from '../lib/data';
import NotFound from './NotFound';

// ---------------------------------------------------------------- Danh sách bí cảnh
export function Maps() {
  type Row = (typeof mapList)[number];
  const cols: Column<Row>[] = [
    { key: 'name', header: 'Bí cảnh', cell: (m) => <Link to={`/bi-canh/${m.id}`} className="font-medium">{m.name}</Link> },
    { key: 'realm', header: 'Cần cảnh giới', cell: (m) => realmName(m.realm), sort: (m) => m.realm },
    { key: 'tuvi', header: 'Hệ số tu vi', align: 'right', cell: (m) => `×${m.tuviMul}`, sort: (m) => m.tuviMul },
    { key: 'hp', header: 'Máu quái', align: 'right', cell: (m) => `×${m.hpMul}`, sort: (m) => m.hpMul },
    { key: 'dmg', header: 'Sát thương quái', align: 'right', cell: (m) => `×${m.dmgMul}`, sort: (m) => m.dmgMul },
    { key: 'boss', header: 'Đại yêu', cell: (m) => m.bosses.map((b) => enemyName(b.k)).join(', ') },
  ];
  return (
    <div>
      <PageHeader title="Bí cảnh" lead="Mỗi bí cảnh là một Linh Vực dùng chung. Bí cảnh cao hơn cho nhiều tu vi hơn, nhưng quái cũng trâu và đau hơn." />
      <Section id="so-sanh" title="So sánh">
        <DataTable rows={mapList} columns={cols} caption="So sánh các bí cảnh" rowKey={(m) => m.id} />
        <Callout kind="info" title="Hệ số tu vi nghĩa là gì">
          <p>Khi cất đồ về sảnh, tu vi nhận được bằng linh khí đã nhặt nhân với hệ số này. Cùng một lượng linh khí, bí cảnh có hệ số gấp đôi cho tu vi gấp đôi.</p>
        </Callout>
        <Callout kind="tip" title="Vào bí cảnh thấp hơn cảnh giới của mình">
          <p>Game sẽ áp chế chỉ số, điểm thuộc tính và số ô công pháp của bạn xuống ngang cảnh giới của bí cảnh đó, nên không thể đem sức mạnh cao về “dọn” bí cảnh thấp.</p>
        </Callout>
      </Section>
    </div>
  );
}

// ---------------------------------------------------------------- Một bí cảnh
export function MapDetail() {
  const { id = '' } = useParams();
  const m = game.maps[id];
  if (!m) return <NotFound />;
  const waveCols: Column<[number, string[], number]>[] = [
    { key: 't', header: 'Từ phút', cell: (w) => mmss(w[0]) },
    { key: 'kinds', header: 'Yêu thú xuất hiện', cell: (w) => w[1].map(enemyName).join(', ') },
    { key: 'rate', header: 'Mật độ', align: 'right', cell: (w) => `×${w[2]}` },
  ];
  const dropRows = [
    ...m.drops.map(([id2, ch]) => ({ src: 'Quái thường', id: id2, text: pct(ch, 1) })),
    ...(m.elite?.items || []).map(([id2, n]) => ({ src: 'Tinh anh', id: id2, text: `chắc chắn, ${n} cái` })),
    ...(m.elite?.chance || []).map(([id2, ch]) => ({ src: 'Tinh anh', id: id2, text: pct(ch) })),
    ...(m.bossDrop?.items || []).map(([id2, n, ch]) => ({ src: 'Đại yêu', id: id2, text: `${ch != null ? pct(ch) : 'chắc chắn'}, ${n} cái` })),
    ...(m.bossDrop?.chance || []).map(([id2, ch]) => ({ src: 'Đại yêu', id: id2, text: pct(ch * (game.bossDrop.bookMul ?? 1), 1) })),
  ];
  const dropCols: Column<(typeof dropRows)[number]>[] = [
    { key: 'src', header: 'Rơi từ', cell: (r) => r.src, sort: (r) => r.src },
    { key: 'item', header: 'Vật phẩm', cell: (r) => <span className="font-medium">{itemName(r.id)}</span>, sort: (r) => itemName(r.id) },
    { key: 'ch', header: 'Tỉ lệ', align: 'right', cell: (r) => r.text },
  ];
  const fb = { ...game.field.boss, ...(m.field?.boss || {}) };
  return (
    <div>
      <PageHeader title={m.name} lead={m.desc} crumbs={[{ to: '/bi-canh', label: 'Bí cảnh' }]} />
      <StatGrid>
        <Stat label="Cần cảnh giới" value={realmName(m.realm)} />
        <Stat label="Hệ số tu vi" value={`×${m.tuviMul}`} />
        <Stat label="Máu quái" value={`×${m.hpMul}`} />
        <Stat label="Sát thương quái" value={`×${m.dmgMul}`} />
      </StatGrid>

      <Section id="dai-yeu" title="Đại yêu">
        <ul className="grid gap-3 sm:grid-cols-2">
          {m.bosses.map((b) => {
            const e = game.enemies[b.k];
            return (
              <li key={b.k} className="rounded-lg border border-border bg-card p-4">
                <p className="font-heading font-semibold">{enemyName(b.k)}</p>
                <p className="mt-1 text-sm text-muted-fg">
                  Máu gốc {fmt(e?.hp)} · Sát thương gốc {fmt(e?.dmg)}
                </p>
                {b.dan && (
                  <p className="mt-2 text-sm">
                    Rơi <strong>{itemName(b.dan)}</strong> ({pct(game.bossDrop.dan ?? game.danChance)} mỗi lần hạ)
                  </p>
                )}
              </li>
            );
          })}
        </ul>
        <p className="max-w-prose text-muted-fg">
          Mỗi chu kỳ {mmss(game.field.boss.every)} phút, game chọn một trong các đại yêu trên. Máu thật của đại yêu chung bằng máu gốc nhân {fb.hpBase}, cộng {fb.hpPerPlayer} lần máu gốc cho mỗi người chơi thêm trong bản đồ. Chi tiết ở <Link to="/linh-vuc">luật Linh Vực</Link>.
        </p>
      </Section>

      <Section id="quai" title="Yêu thú theo thời gian">
        <p className="max-w-prose text-muted-fg">“Phút” ở đây là mức độ nguy hiểm của nơi bạn đứng: càng xa vùng an toàn và càng ở ngoài lâu thì con số càng lớn, quái càng mạnh và càng đông.</p>
        <DataTable rows={m.waves} columns={waveCols} caption={`Các đợt yêu thú ở ${m.name}`} rowKey={(w) => String(w[0])} />
      </Section>

      <Section id="roi" title="Đồ rơi">
        <DataTable rows={dropRows} columns={dropCols} caption={`Đồ rơi ở ${m.name}`} rowKey={(r) => r.src + r.id} />
        <p className="max-w-prose text-sm text-muted-fg">
          Tỉ lệ của quái thường được nhân thêm hệ số thưởng của Linh Vực khi bạn ở xa và ở lâu. Khi hạ đại yêu còn có {pct(game.bossDrop.chest)} rơi rương.
        </p>
      </Section>
    </div>
  );
}

// ---------------------------------------------------------------- Luật Linh Vực
export function Field() {
  const F = game.field;
  const maxMul = 1 + F.rewardPerMin * (F.cap / 60);
  return (
    <div>
      <PageHeader title="Luật Linh Vực" lead="Vào một bí cảnh một mình nghĩa là vào bản đồ chung của mọi người đang chơi bí cảnh đó. Dưới đây là luật của bản đồ ấy." />

      <Section id="vung-an-toan" title="Vùng an toàn">
        <div className="prose-wiki">
          <p>Giữa bản đồ là một vòng tròn bán kính {F.safeR} ô. Trong đó:</p>
          <ul>
            <li>Không quái nào vào được, không ai đánh được bạn, và máu hồi rất nhanh.</li>
            <li>Bạn chọn các thẻ ngộ đạo đã tích được và mở rương nhặt ngoài bãi.</li>
            <li>Truyền Tống Sứ đứng ở đây: gặp để về sảnh và cất toàn bộ đồ vào kho.</li>
          </ul>
        </div>
        <Callout kind="warn" title="Bước vào vùng an toàn chưa phải là cất đồ">
          <p>Đồ chỉ vào kho khi bạn rời Linh Vực qua Truyền Tống Sứ. Ngoài ra, linh khí còn nằm trên đất sẽ biến mất khi bạn bước vào vùng an toàn, nên hãy nhặt trước khi về.</p>
        </Callout>
      </Section>

      <Section id="he-so-thuong" title="Hệ số thưởng: xa và lâu thì được nhiều">
        <div className="prose-wiki">
          <p>Game tính cho mỗi vị trí một “mức nguy hiểm” bằng giây:</p>
          <p className="rounded-lg border border-border bg-card p-3 font-mono text-sm">mức nguy hiểm = thời gian liên tục ở ngoài + (khoảng cách tới mép vùng an toàn × {F.secPerUnit} giây), tối đa {fmt(F.cap)} giây</p>
          <p>
            Mức nguy hiểm quyết định hai thứ cùng lúc: quái mạnh cỡ nào, và phần thưởng nhân lên bao nhiêu. Cứ mỗi phút nguy hiểm, linh khí và tỉ lệ rơi đồ tăng thêm {pct(F.rewardPerMin)}, tối đa ×{maxMul.toLocaleString('vi-VN', { maximumFractionDigits: 2 })}.
          </p>
          <p>Thời gian ở ngoài được tính lại từ 0 mỗi lần bạn bước vào vùng an toàn. Vì vậy chạy ra chạy vào liên tục sẽ làm phần thưởng luôn ở mức thấp.</p>
        </div>
      </Section>

      <Section id="dai-yeu" title="Đại yêu chung">
        <StatGrid>
          <Stat label="Chu kỳ xuất hiện" value={`${mmss(F.boss.every)} phút`} note="theo giờ thật" />
          <Stat label="Tồn tại tối đa" value={`${mmss(F.boss.life)} phút`} note="rồi tự bạo" />
          <Stat label="Báo trước" value={`${F.boss.warn} giây`} note="kèm hướng xuất hiện" />
          <Stat label="Cách tâm bản đồ" value={`${F.boss.dist} ô`} />
        </StatGrid>
        <div className="prose-wiki">
          <ul>
            <li>Cả bản đồ cùng đánh một con. Máu của nó tăng theo số người chơi trong bản đồ.</li>
            <li>
              Có ba giai đoạn theo lượng máu: {F.boss.stages.list.map((s) => `${s.name} (sát thương ×${s.dmg})`).join(', ')}. Mỗi giai đoạn kéo dài ít nhất {F.boss.stages.gateS} giây; đánh nhanh hơn thì nó hóa Bất Tử cho tới hết thời gian đó.
            </li>
            <li>
              Hết {mmss(F.boss.life)} phút mà chưa bị hạ, nó tự bạo: ai đứng trong bán kính {F.boss.blastR} ô mất {pct(F.boss.blastPct)} sinh mệnh tối đa, và không ai nhận được gì.
            </li>
            <li>Mỗi đại yêu có một nội tại mạnh lên khi nhiều người vây đánh: Hộ Thể (thêm giáp) hoặc Cuồng Công (thêm sát thương).</li>
          </ul>
        </div>
      </Section>

      <Section id="do-sat" title="Đồ rơi và Đồ Sát">
        <div className="prose-wiki">
          <ul>
            <li>Đồ của đại yêu rơi ra đất cho mọi người: ai chạm trước người đó được. Đồ nằm trên đất {F.lootLife} giây.</li>
            <li>
              {F.pkDelay} giây sau khi đại yêu chết, <strong>Đồ Sát</strong> mở trong {F.pkLen} giây: ở ngoài vùng an toàn, người chơi đánh được nhau.
            </li>
            <li>Bảo vật của đại yêu chỉ thật sự là của bạn khi bạn mang được về sảnh. Chết hoặc bị hạ trước đó thì chúng rơi ra đất.</li>
            <li>
              Bị người chơi hạ trong Đồ Sát: chỉ giữ lại {pct(F.pk.keep)} nguyên liệu, mất {pct(F.pk.lingshi)} linh thạch và {pct(F.pk.linhkhi)} linh khí đang mang; phần mất rơi ra cho người khác nhặt.
            </li>
          </ul>
        </div>
        <Callout kind="tip" title="Cách an toàn nhất khi có đồ đại yêu">
          <p>Nhặt xong thì chạy thẳng về vùng an toàn rồi gặp Truyền Tống Sứ về sảnh ngay. Truyền Tống Phù không dùng được khi đang ôm bảo vật trong Đồ Sát.</p>
        </Callout>
      </Section>

      <Section id="thien-phat" title="Thiên phạt">
        <div className="prose-wiki">
          <p>
            Mỗi chuyến chỉ được ở ngoài vùng an toàn tổng cộng {mmss(F.punish.after)} phút (đồng hồ ở cạnh trên màn hình chỉ chạy khi bạn ở ngoài). Quá thời gian đó, sét bắt đầu đuổi theo bạn, mỗi tia lấy từ {pct(F.punish.pct0)} tới {pct(F.punish.pctMax)} sinh mệnh tối đa và càng lúc càng dày.
          </p>
          <p>Chỉ có hai cách tính lại đồng hồ: về sảnh cất đồ rồi vào lại, hoặc chết.</p>
        </div>
      </Section>

      <Section id="bang-mat" title="Tóm tắt: kết thúc kiểu nào thì giữ được gì">
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full min-w-max text-left text-[0.95rem]">
            <caption className="sr-only">Những gì giữ lại theo cách kết thúc chuyến đi</caption>
            <thead className="bg-muted text-sm">
              <tr>
                {['Cách kết thúc', 'Tu vi', 'Nguyên liệu', 'Linh thạch', 'Bảo vật đại yêu'].map((h) => (
                  <th key={h} scope="col" className="px-3 py-2 font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                ['Về sảnh qua Truyền Tống Sứ', 'giữ hết', 'giữ hết', 'giữ hết', 'giữ hết', 'good'],
                ['Chết vì quái hoặc bỏ chạy ngoài bãi', 'giữ hết', '20%', '50%', 'mất', 'warn'],
                ['Bị người chơi hạ trong Đồ Sát', pct(F.pk.keep), pct(F.pk.keep), pct(F.pk.keep), 'mất', 'danger'],
              ].map((r) => (
                <tr key={r[0]} className="border-t border-border">
                  <th scope="row" className="px-3 py-2 font-medium">
                    {r[0]} <Badge tone={r[5] as 'good' | 'warn' | 'danger'}>{r[5] === 'good' ? 'an toàn' : r[5] === 'warn' ? 'mất một phần' : 'mất nhiều'}</Badge>
                  </th>
                  {r.slice(1, 5).map((c, i) => (
                    <td key={i} className="px-3 py-2">{c}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </div>
  );
}
