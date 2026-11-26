import { Link } from 'react-router-dom';
import { Callout, DataTable, PageHeader, Section, Stat, StatGrid, type Column } from '../components/ui';
import { fmt, game, schoolName } from '../lib/data';

// ---------------------------------------------------------------- Điểm thuộc tính
export function Attrs() {
  const A = game.attrs;
  const rr = game.realmRules;
  type Row = (typeof A.STATS)[number];
  const cols: Column<Row>[] = [
    { key: 'name', header: 'Chỉ số', cell: (r) => <span className="font-medium">{r.name}</span> },
    { key: 'per', header: 'Mỗi điểm cho', cell: (r) => r.desc },
    { key: 'max', header: 'Giới hạn', align: 'right', cell: (r) => (r.max ? `${r.max} điểm` : 'không giới hạn') },
  ];
  return (
    <div>
      <PageHeader title="Điểm thuộc tính" lead={`Nhân vật mới có ${rr.POINTS} điểm, mỗi tiểu cảnh giới đạt được cho thêm ${rr.POINTS_STEP}. Cộng ở Động Phủ.`} />
      <Section id="chi-so" title="Chỉ số cơ bản">
        <DataTable rows={A.STATS} columns={cols} caption="Các chỉ số cộng điểm được" rowKey={(r) => r.k} />
      </Section>
      <Section id="he" title="Điểm vào hệ công pháp">
        <div className="prose-wiki">
          <p>
            Ngoài chỉ số cơ bản, bạn có thể cộng điểm vào một trong {Object.keys(game.schools).length} hệ: {Object.values(game.schools).map((s) => s.name).join(', ')}. Mỗi điểm cho <strong>+{A.SCHOOL_PER}% sát thương</strong> cho công pháp thuộc hệ đó.
          </p>
          <p>So với Công (+1% cho mọi thứ), điểm hệ mạnh gấp đôi nhưng chỉ có tác dụng với công pháp đúng hệ. Vì vậy nếu các chiêu bạn mang đều cùng một hệ thì dồn điểm vào hệ đó có lợi hơn.</p>
        </div>
      </Section>
      <Section id="goi-y" title="Gợi ý cách chia">
        <div className="prose-wiki">
          <ul>
            <li>
              <strong>Mang một hệ là chính:</strong> khoảng một phần ba vào hệ đó, còn lại chia cho Công, Sinh mệnh và một ít Bạo kích.
            </li>
            <li>
              <strong>Mang nhiều hệ lẫn lộn:</strong> ưu tiên Công thay cho điểm hệ.
            </li>
            <li>
              <strong>Hay chết:</strong> tăng Sinh mệnh và Thủ trước. Chết là mất hết thẻ ngộ đạo của chuyến đó.
            </li>
          </ul>
        </div>
        <Callout kind="warn" title="Điểm đã xác nhận thì khó đổi">
          <p>Muốn chia lại phải Tẩy điểm. Lần đầu miễn phí, các lần sau tốn linh thạch và tăng theo cảnh giới.</p>
        </Callout>
      </Section>
    </div>
  );
}

// ---------------------------------------------------------------- Ngọc khảm
export function Gems() {
  const N = game.ngoc;
  type Row = (typeof N.GEMS)[number];
  const statName = (g: Row) => (g.school ? `Sát thương hệ ${schoolName(g.school)}` : ({ atk: 'Công', hp: 'Sinh mệnh', def: 'Thủ', crit: 'Bạo kích' } as Record<string, string>)[g.s] || g.s);
  const cols: Column<Row>[] = [
    { key: 'name', header: 'Ngọc', cell: (g) => <span className="font-medium">{g.name}</span>, sort: (g) => g.name },
    { key: 'stat', header: 'Cộng vào', cell: statName },
    { key: 'per', header: 'Cấp 1', align: 'right', cell: (g) => `+${g.per.toLocaleString('vi-VN')}%`, sort: (g) => g.per },
    { key: 'cap', header: 'Tối đa mỗi loại', align: 'right', cell: (g) => `+${g.cap}%`, sort: (g) => g.cap },
  ];
  return (
    <div>
      <PageHeader title="Ngọc khảm" lead="Ngọc rơi từ đại yêu ở mọi bí cảnh. Khảm vào Đạo Thân để cộng chỉ số vĩnh viễn." />
      <StatGrid>
        <Stat label="Số ô khảm" value={N.SOCKETS} />
        <Stat label="Cấp cao nhất" value={N.MAX} />
        <Stat label="Ghép lên một cấp" value={`${N.MERGE} viên`} note="cùng loại, cùng cấp" />
        <Stat label="Để có 1 viên cấp 5" value={fmt(N.MERGE ** 4)} note="viên cấp 1" />
      </StatGrid>
      <Section id="loai" title="Các loại ngọc">
        <DataTable rows={N.GEMS} columns={cols} caption="Các loại ngọc và mức cộng" rowKey={(g) => g.c} />
        <p className="max-w-prose text-muted-fg">Cấp càng cao cộng càng nhiều, nhưng mỗi loại có trần riêng ở cột “Tối đa”. Khi đã chạm trần thì khảm thêm viên cùng loại không còn tác dụng.</p>
      </Section>
      <Section id="meo" title="Mẹo">
        <div className="prose-wiki">
          <ul>
            <li>Ngọc hệ (Kiếm, Đao, Hỏa…) có mức cộng và trần cao hơn ngọc thường, nhưng tỉ lệ rơi thấp hơn nhiều.</li>
            <li>Chọn ngọc hệ trùng với hệ bạn đang <Link to="/thuoc-tinh">cộng điểm</Link> để cộng dồn.</li>
            <li>Ghép ngọc ở Túi Đồ trong Động Phủ; việc ghép không hoàn tác được.</li>
          </ul>
        </div>
      </Section>
    </div>
  );
}
