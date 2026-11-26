import { Link } from 'react-router-dom';
import { Callout, PageHeader, Section } from '../components/ui';
import { fmt, game, mmss, pct } from '../lib/data';

const KEYS: [string, string][] = [
  ['W A S D hoặc phím mũi tên', 'Di chuyển. Công pháp tự đánh, bạn chỉ cần lo vị trí.'],
  ['Space', 'Thân pháp: lướt đi một đoạn và miễn sát thương trong chốc lát.'],
  ['Q', 'Tuyệt kỹ (mở khi đạt Trúc Cơ và đã trang bị).'],
  ['1 đến 6', 'Uống đan bổ trợ đang có trong túi.'],
  ['T', 'Truyền Tống Phù: tụ lực 3 giây rồi về thẳng vùng an toàn.'],
  ['Esc hoặc P', 'Tạm dừng. Trong Linh Vực thế giới vẫn chạy.'],
];

export default function Guide() {
  const F = game.field;
  const r0 = game.realms[0];
  return (
    <div>
      <PageHeader title="Hướng dẫn tân thủ" lead="Một buổi chơi diễn ra thế nào, và nên dồn sức vào đâu trong những giờ đầu." />

      <Section id="vong-lap" title="Vòng lặp của game">
        <div className="prose-wiki">
          <p>Tu Tiên Survivor là game sinh tồn kiểu “đánh tự động”: nhân vật tự ra chiêu, còn bạn điều khiển việc di chuyển và né. Mỗi buổi chơi lặp lại bốn bước:</p>
          <ol>
            <li>
              <strong>Vào bí cảnh.</strong> Từ sảnh, tìm Quản Bí Cảnh và chọn một <Link to="/bi-canh">bí cảnh</Link>. Bạn xuất hiện trong vùng an toàn của Linh Vực, một bản đồ dùng chung với người chơi khác.
            </li>
            <li>
              <strong>Ra ngoài săn yêu thú.</strong> Quái chết để lại linh khí. Linh khí vừa là kinh nghiệm để ngộ đạo trong trận, vừa là thứ sẽ thành tu vi.
            </li>
            <li>
              <strong>Về vùng an toàn.</strong> Ở đó bạn hồi máu, chọn các thẻ <Link to="/ngo-dao">ngộ đạo</Link> đã tích được và mở rương.
            </li>
            <li>
              <strong>Về sảnh để cất đồ.</strong> Gặp Truyền Tống Sứ trong vùng an toàn. Linh khí thành tu vi, nguyên liệu vào kho. Sau đó dùng chúng để <Link to="/canh-gioi">tu luyện</Link>, <Link to="/luyen-dan">luyện đan</Link>, học <Link to="/cong-phap">công pháp</Link>.
            </li>
          </ol>
        </div>
        <Callout kind="info" title="Tu vi được tính thế nào">
          <p>Tu vi nhận về bằng linh khí nhặt được nhân với hệ số của bí cảnh. Bí cảnh càng cao hệ số càng lớn, nên lên cảnh giới để mở bí cảnh mới là cách tăng tốc mạnh nhất.</p>
        </Callout>
      </Section>

      <Section id="dieu-khien" title="Điều khiển">
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full text-left text-[0.95rem]">
            <caption className="sr-only">Phím điều khiển</caption>
            <tbody>
              {KEYS.map(([k, v]) => (
                <tr key={k} className="border-t border-border first:border-t-0">
                  <th scope="row" className="w-56 whitespace-nowrap px-3 py-2 font-semibold">{k}</th>
                  <td className="px-3 py-2">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="max-w-prose text-muted-fg">Trên điện thoại, chạm và giữ vào màn hình để hiện cần điều khiển; các chiêu chủ động có nút riêng ở cạnh dưới.</p>
      </Section>

      <Section id="gio-dau" title="Những giờ đầu nên làm gì">
        <div className="prose-wiki">
          <ol>
            <li>
              <strong>Cộng điểm thuộc tính ngay.</strong> Nhân vật mới có sẵn {game.realmRules.POINTS} điểm chưa cộng. Xem <Link to="/thuoc-tinh">cách chia</Link>.
            </li>
            <li>
              <strong>Ở gần vùng an toàn lúc đầu.</strong> Càng đi xa quái càng mạnh. Khi thấy mình không mất máu nữa thì ra xa dần.
            </li>
            <li>
              <strong>Về lấy thẻ ngộ đạo sớm.</strong> Vài thẻ đầu làm nhân vật mạnh lên rất nhanh, nên đừng tiếc công chạy về.
            </li>
            <li>
              <strong>Nhớ cất đồ.</strong> Linh khí và nguyên liệu chỉ thật sự là của bạn sau khi về sảnh qua Truyền Tống Sứ.
            </li>
            <li>
              <strong>Gom linh thảo và linh thạch.</strong> Lên Trung kỳ cần {fmt(r0.stages[0].need)} tu vi, {fmt(r0.stages[0].cost?.herbN)} linh thảo và {fmt(r0.stages[0].cost?.lingshi)} linh thạch. Đừng tiêu chúng vào việc khác.
            </li>
            <li>
              <strong>Thử Trấn Ma Đài mỗi ngày.</strong> Mỗi boss cho một lượt mỗi ngày, có thưởng tu vi, linh thạch và bí kíp. Xem <Link to="/tran-ma">Trấn Ma Đài</Link>.
            </li>
          </ol>
        </div>
      </Section>

      <Section id="chet" title="Chết thì mất gì">
        <div className="prose-wiki">
          <ul>
            <li>
              <strong>Tu vi giữ nguyên.</strong> Linh khí đã nhặt vẫn thành tu vi.
            </li>
            <li>Nguyên liệu chỉ giữ lại 20%, linh thạch giữ một nửa.</li>
            <li>Bảo vật nhặt từ đại yêu mất hết, rơi ra đất cho người khác nhặt.</li>
            <li>Mọi thẻ ngộ đạo của chuyến đó mất, bạn hồi sinh ở vùng an toàn và bắt đầu lại từ cấp 1.</li>
          </ul>
        </div>
        <Callout kind="warn" title="Bị người chơi hạ trong Đồ Sát thì nặng hơn">
          <p>
            Sau khi một đại yêu chung bị hạ, {F.pkDelay} giây sau mở Đồ Sát trong {F.pkLen} giây: ngoài vùng an toàn ai cũng đánh được nhau. Bị hạ lúc này chỉ giữ lại {pct(F.pk.keep)} tài sản đang mang. Xem <Link to="/linh-vuc">luật Linh Vực</Link>.
          </p>
        </Callout>
      </Section>

      <Section id="thoi-gian" title="Các mốc thời gian cần nhớ">
        <div className="prose-wiki">
          <ul>
            <li>
              Đại yêu chung xuất hiện mỗi {mmss(F.boss.every)} phút theo giờ thật, tồn tại tối đa {mmss(F.boss.life)} phút rồi tự bạo.
            </li>
            <li>
              Ở ngoài vùng an toàn quá {mmss(F.punish.after)} phút trong một chuyến thì Thiên phạt bắt đầu giáng sét. Về sảnh cất đồ để tính lại từ đầu.
            </li>
            <li>Đồ rơi từ đại yêu nằm trên đất {F.lootLife} giây rồi biến mất.</li>
          </ul>
        </div>
      </Section>
    </div>
  );
}
