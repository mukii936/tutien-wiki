import { Callout, DataTable, PageHeader, Section, Stat, StatGrid, type Column } from '../components/ui';
import { fmt, game, schoolName, type Passive } from '../lib/data';

export default function NgoDao() {
  const passives = Object.entries(game.passives).map(([id, p]) => ({ id, ...p }));
  type P = Passive & { id: string };
  const kind = (p: P) => (p.school ? `Hệ ${schoolName(p.school)}` : p.special ? 'Đặc biệt' : 'Chỉ số');
  const pCols: Column<P>[] = [
    { key: 'name', header: 'Tâm pháp', cell: (p) => <span className="font-medium">{p.name}</span>, sort: (p) => p.name },
    { key: 'kind', header: 'Nhóm', cell: kind, sort: kind },
    { key: 'desc', header: 'Mỗi cấp', cell: (p) => p.desc, className: 'max-w-md whitespace-normal' },
    { key: 'max', header: 'Cấp tối đa', align: 'right', cell: (p) => p.max, sort: (p) => p.max },
  ];
  const evo = Object.entries(game.evolutions).map(([school, e]) => ({ school, ...e }));
  let sum = 0;
  const xp = game.xpNeed.slice(0, 30).map((need, i) => ({ lv: i + 1, need, total: (sum += need) }));
  return (
    <div>
      <PageHeader title="Ngộ đạo trong trận" lead="Linh khí nhặt được là kinh nghiệm. Mỗi lần đủ một cấp bạn tích được một lượt chọn thẻ, dùng khi đứng trong vùng an toàn." />
      <StatGrid>
        <Stat label="Công pháp chủ động tối đa" value={game.maxWeapons} />
        <Stat label="Tâm pháp tối đa" value={game.maxPassives} />
        <Stat label="Linh khí cho cấp 2" value={fmt(game.xpNeed[0])} />
        <Stat label="Linh khí cho cấp 31" value={fmt(sum)} note="cộng dồn" />
      </StatGrid>

      <Section id="the" title="Thẻ ngộ đạo hoạt động thế nào">
        <div className="prose-wiki">
          <ul>
            <li>Mỗi lượt đưa ra vài thẻ: lên cấp một công pháp đang mang, hoặc nhận hay nâng một tâm pháp tạm thời.</li>
            <li>Lượt chọn được tích lại, không mất khi bạn chưa về. Nhưng tích quá lâu nghĩa là đang đánh với sức mạnh thấp hơn mức có thể.</li>
            <li>Mọi thẻ chỉ có hiệu lực trong chuyến đó. Chết hoặc về sảnh là bắt đầu lại từ cấp 1.</li>
          </ul>
        </div>
        <Callout kind="tip" title="Thứ tự chọn hay dùng">
          <p>Lên cấp nguồn sát thương chính trước, sau đó lấy tâm pháp mở tiến hóa cho hệ đang mang, rồi mới tới các tâm pháp phòng thủ.</p>
        </Callout>
      </Section>

      <Section id="tam-phap" title="Tâm pháp trong trận">
        <DataTable rows={passives} columns={pCols} caption="Tâm pháp có thể nhận trong trận" rowKey={(p) => p.id} />
      </Section>

      <Section id="tien-hoa" title="Tiến hóa">
        <p className="max-w-prose text-muted-fg">
          Mỗi hệ có một dạng tiến hóa, mở bằng một tâm pháp nhất định. Theo dữ liệu game, tiến hóa chỉ xảy ra sau giây thứ {game.evoMinT} của chuyến đi; wiki chưa kiểm chứng được yêu cầu về cấp của công pháp, nên hãy xem thẻ tiến hóa trong game để biết chắc.
        </p>
        <DataTable
          rows={evo}
          rowKey={(e) => e.school}
          caption="Tiến hóa theo hệ"
          columns={[
            { key: 's', header: 'Hệ', cell: (e) => <span className="font-medium">{schoolName(e.school)}</span>, sort: (e) => schoolName(e.school) },
            { key: 'need', header: 'Tâm pháp cần có', cell: (e) => game.passives[e.need]?.name || e.need },
            { key: 'eff', header: 'Tâm pháp đó cho', cell: (e) => game.passives[e.need]?.desc || '—', className: 'max-w-xs whitespace-normal' },
            { key: 'to', header: 'Tiến hóa thành', cell: (e) => game.weapons[e.to]?.name || e.to },
            { key: 'd', header: 'Mô tả', cell: (e) => game.weapons[e.to]?.desc || '—', className: 'max-w-sm whitespace-normal' },
          ]}
        />
      </Section>

      <Section id="kinh-nghiem" title="Linh khí cần cho mỗi cấp">
        <DataTable
          rows={xp}
          rowKey={(r) => String(r.lv)}
          caption="Linh khí cần cho 30 cấp đầu"
          columns={[
            { key: 'lv', header: 'Từ cấp', cell: (r) => `${r.lv} → ${r.lv + 1}` },
            { key: 'need', header: 'Linh khí cần', align: 'right', cell: (r) => fmt(r.need) },
            { key: 'total', header: 'Cộng dồn', align: 'right', cell: (r) => fmt(r.total) },
          ]}
        />
      </Section>
    </div>
  );
}
