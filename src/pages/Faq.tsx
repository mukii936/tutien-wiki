import { useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader, Section } from '../components/ui';
import { fmt, game, itemName, mmss, pct, realmName } from '../lib/data';
import { fold } from '../lib/search';

type QA = { q: string; a: ReactNode; text: string };
const F = game.field;
const rr = game.realmRules;
const r0 = game.realms[0];
const r1 = game.realms[1];
const maxName = `${realmName(rr.SEAL_MAX_REALM)} ${rr.STAGES[2]}`;
const qa = (q: string, text: string, a?: ReactNode): QA => ({ q, text, a: a ?? <p>{text}</p> });

const GROUPS: { id: string; title: string; items: QA[] }[] = [
  {
    id: 'co-ban',
    title: 'Cơ bản',
    items: [
      qa('Game này chơi thế nào?', 'Nhân vật tự ra chiêu, bạn chỉ điều khiển di chuyển. Vào bí cảnh săn yêu thú lấy linh khí và nguyên liệu, về sảnh cất đồ, rồi dùng chúng để lên cảnh giới.', <p>Nhân vật tự ra chiêu, bạn chỉ điều khiển di chuyển. Vào bí cảnh săn yêu thú lấy linh khí và nguyên liệu, về sảnh cất đồ, rồi dùng chúng để lên cảnh giới. Xem <Link to="/bat-dau">hướng dẫn tân thủ</Link>.</p>),
      qa('Tu vi lấy từ đâu?', 'Từ linh khí nhặt trong bí cảnh, nhân với hệ số tu vi của bí cảnh đó khi bạn về sảnh. Ngoài ra còn từ Trấn Ma Đài và đan tu vi.', <p>Từ linh khí nhặt trong bí cảnh, nhân với hệ số tu vi của <Link to="/bi-canh">bí cảnh</Link> đó khi bạn về sảnh. Ngoài ra còn từ <Link to="/tran-ma">Trấn Ma Đài</Link> và đan tu vi.</p>),
      qa('Vì sao tôi nhặt nhiều mà về sảnh không thấy có?', 'Đồ chỉ vào kho khi bạn rời Linh Vực qua Truyền Tống Sứ trong vùng an toàn. Đứng trong vùng an toàn chưa phải là cất. Nếu chết trước khi về, nguyên liệu chỉ còn 20% và linh thạch còn một nửa.'),
      qa('Chơi trên điện thoại được không?', 'Được. Chạm và giữ màn hình để hiện cần điều khiển; các chiêu chủ động có nút riêng ở cạnh dưới.'),
      qa('Game có lưu tự động không?', 'Có, tiến trình lưu theo tài khoản trên máy chủ. Đăng nhập cùng tài khoản ở máy khác là chơi tiếp được.'),
    ],
  },
  {
    id: 'canh-gioi',
    title: 'Cảnh giới và tu luyện',
    items: [
      qa(
        `Đang ở ${r0.name} ${rr.STAGES[0]}, cần bao nhiêu tu vi để lên?`,
        `Cần ${fmt(r0.stages[0].need)} tu vi để lên ${rr.STAGES[1]}, kèm ${fmt(r0.stages[0].cost?.herbN)} ${itemName(r0.stages[0].cost?.herb || '')} và ${fmt(r0.stages[0].cost?.lingshi)} linh thạch. Sau đó là ${fmt(r0.stages[1].need)} cho ${rr.STAGES[2]} và ${fmt(r0.stages[2].need)} để đột phá ${r1.name}.`,
        <p>
          Cần {fmt(r0.stages[0].need)} tu vi để lên {rr.STAGES[1]}, kèm {fmt(r0.stages[0].cost?.herbN)} {itemName(r0.stages[0].cost?.herb || '')} và {fmt(r0.stages[0].cost?.lingshi)} linh thạch. Sau đó là {fmt(r0.stages[1].need)} cho {rr.STAGES[2]} và {fmt(r0.stages[2].need)} để đột phá {r1.name}. Bảng đầy đủ ở trang <Link to="/canh-gioi">Cảnh giới</Link>.
        </p>,
      ),
      qa('Tu vi có bị trừ khi lên bậc không?', 'Có. Tu vi của bước vừa xong bị trừ đi, phần dư được giữ lại và tính cho bước sau.'),
      qa('Tu luyện thất bại thì mất gì?', `Mất nguyên liệu đã dùng và ${pct(rr.STAGE_FAIL_LOSS)} tu vi đang có. Mỗi lần trượt cộng ${pct(rr.STAGE_PITY_STEP)} tỉ lệ cho lần sau, tối đa ${pct(rr.STAGE_PITY_MAX)}.`),
      qa('Đột phá thất bại thì sao?', `Mất đan, tụt một tiểu cảnh giới và mất ${pct(rr.FAIL_LOSS)} tu vi. Mỗi lần trượt cộng ${pct(rr.PITY_STEP)} cho lần sau, tối đa ${pct(rr.PITY_MAX)}.`),
      qa('Cảnh giới cao nhất hiện tại là gì?', `Game đang khóa ở ${maxName}. Các cảnh giới cao hơn có trong dữ liệu nhưng chưa mở.`),
      qa('Mất bao lâu để lên cao nhất?', 'Tùy tốc độ kiếm tu vi của bạn. Nhập tu vi mỗi giờ vào công cụ tính để có con số riêng.', <p>Tùy tốc độ kiếm tu vi của bạn. Nhập tu vi mỗi giờ vào <Link to="/cong-cu">công cụ tính</Link> để có con số riêng cho từng bước.</p>),
      qa(`Đan ${itemName(r1.pill || '')} kiếm ở đâu?`, 'Luyện ở Đan Lô từ linh thảo, thú bì và yêu đan của ba đại yêu, hoặc nhận từ Trấn Ma Đài tầng II.', <p>Luyện ở Đan Lô (công thức ở trang <Link to="/luyen-dan">Luyện đan</Link>), hoặc nhận thẳng từ <Link to="/tran-ma">Trấn Ma Đài</Link> tầng II. Cần {r1.pillCount} viên cho một lần đột phá.</p>),
      qa('Nên cộng điểm thuộc tính thế nào?', `Nếu các chiêu cùng một hệ, dồn điểm vào hệ đó vì mỗi điểm cho +${game.attrs.SCHOOL_PER}% sát thương, gấp đôi điểm Công. Còn lại chia cho Công và Sinh mệnh.`, <p>Nếu các chiêu cùng một hệ, dồn điểm vào hệ đó vì mỗi điểm cho +{game.attrs.SCHOOL_PER}% sát thương, gấp đôi điểm Công. Còn lại chia cho Công và Sinh mệnh. Chi tiết ở trang <Link to="/thuoc-tinh">Điểm thuộc tính</Link>.</p>),
    ],
  },
  {
    id: 'linh-vuc',
    title: 'Trong bí cảnh',
    items: [
      qa('Vì sao nên đi xa vùng an toàn?', `Càng xa và càng ở ngoài lâu, linh khí và tỉ lệ rơi đồ càng được nhân lên: thêm ${pct(F.rewardPerMin)} cho mỗi phút nguy hiểm. Đổi lại quái cũng mạnh hơn.`, <p>Càng xa và càng ở ngoài lâu, linh khí và tỉ lệ rơi đồ càng được nhân lên: thêm {pct(F.rewardPerMin)} cho mỗi phút nguy hiểm. Đổi lại quái cũng mạnh hơn. Công thức ở <Link to="/linh-vuc#he-so-thuong">luật Linh Vực</Link>.</p>),
      qa('Thiên phạt là gì?', `Ở ngoài vùng an toàn tổng cộng quá ${mmss(F.punish.after)} phút trong một chuyến thì sét bắt đầu đánh, càng lúc càng dày. Về sảnh cất đồ rồi vào lại để tính lại từ đầu.`),
      qa('Đại yêu chung xuất hiện khi nào?', `Mỗi ${mmss(F.boss.every)} phút theo giờ thật, báo trước ${F.boss.warn} giây kèm hướng. Nó tồn tại tối đa ${mmss(F.boss.life)} phút rồi tự bạo.`),
      qa('Đồ Sát là gì, có tránh được không?', `${F.pkDelay} giây sau khi đại yêu chết, người chơi đánh được nhau trong ${F.pkLen} giây ở ngoài vùng an toàn. Tránh bằng cách đứng trong vùng an toàn, hoặc về sảnh ngay sau khi nhặt đồ.`),
      qa('Bị người chơi khác hạ thì mất gì?', `Chỉ giữ lại ${pct(F.pk.keep)} tài sản đang mang, và mất toàn bộ bảo vật đại yêu chưa cất. Đồ đã ở trong kho thì không ảnh hưởng.`),
      qa('Vì sao vào bí cảnh thấp mà nhân vật yếu đi?', 'Game áp chế chỉ số, điểm thuộc tính và số ô công pháp xuống ngang cảnh giới của bí cảnh đó.'),
      qa('Thẻ ngộ đạo chọn ở đâu?', 'Trong vùng an toàn. Lượt chọn được tích lại khi bạn ở ngoài, nên thỉnh thoảng hãy quay về để dùng.'),
      qa('Truyền Tống Phù dùng làm gì?', 'Bấm T, tụ lực 3 giây rồi về thẳng vùng an toàn. Không dùng được khi đang ôm bảo vật trong Đồ Sát.'),
    ],
  },
  {
    id: 'cong-phap',
    title: 'Công pháp và trang bị',
    items: [
      qa('Học công pháp mới thế nào?', 'Tham ngộ bí kíp trong Túi Đồ. Bí kíp rơi từ đại yêu, tinh anh, Trấn Ma Đài, hoặc mua ở Phường Thị. Công pháp có yêu cầu cảnh giới riêng.', <p>Tham ngộ bí kíp trong Túi Đồ. Bí kíp rơi từ đại yêu, tinh anh, <Link to="/tran-ma">Trấn Ma Đài</Link>, hoặc mua ở Phường Thị. Trang <Link to="/cong-phap">Công pháp</Link> ghi nguồn của từng cái.</p>),
      qa('Bí kíp trùng có ích gì?', `Tham ngộ thêm để nâng phẩm công pháp. Thần phẩm nhân sát thương ×${game.grades[game.grades.length - 1].mul} so với Hạ phẩm.`),
      qa('Tiến hóa công pháp là gì?', 'Trong trận, võ kỹ của một hệ có thể hóa thành dạng mạnh hơn nếu bạn có đúng tâm pháp đi kèm.', <p>Trong trận, võ kỹ của một hệ có thể hóa thành dạng mạnh hơn nếu bạn có đúng tâm pháp đi kèm. Bảng ghép ở trang <Link to="/ngo-dao#tien-hoa">Ngộ đạo</Link>.</p>),
      qa('Ngọc lấy ở đâu?', `Rơi từ đại yêu. ${game.ngoc.MERGE} viên cùng loại cùng cấp ghép thành một viên cấp cao hơn.`, <p>Rơi từ đại yêu. {game.ngoc.MERGE} viên cùng loại cùng cấp ghép thành một viên cấp cao hơn. Xem <Link to="/ngoc">Ngọc khảm</Link>.</p>),
      qa('Mở ô tuyệt kỹ khi nào?', `Khi đạt ${realmName(game.realms.findIndex((r) => r.stages.some((s) => s.stats.tuyet)))}.`),
    ],
  },
  {
    id: 'wiki',
    title: 'Về wiki này',
    items: [
      qa('Số liệu ở đây lấy từ đâu?', 'Từ dữ liệu cấu hình mà chính game tải về trình duyệt. Ngày lấy dữ liệu ghi ở chân trang. Khi game cập nhật, số liệu có thể lệch cho tới lần làm mới kế tiếp.'),
      qa('Đây có phải trang chính thức không?', 'Không. Đây là wiki do Cộng Đồng D-TEAM đóng góp, không liên quan tới nhà phát triển game.'),
    ],
  },
];

export default function Faq() {
  const [q, setQ] = useState('');
  const groups = useMemo(() => {
    const k = fold(q.trim());
    return GROUPS.map((g) => ({ ...g, items: k ? g.items.filter((x) => fold(x.q + ' ' + x.text).includes(k)) : g.items })).filter((g) => g.items.length);
  }, [q]);
  return (
    <div>
      <PageHeader title="Hỏi đáp" lead="Những câu người mới hay hỏi nhất, trả lời ngắn và có dẫn tới trang chi tiết." />
      <label className="mb-8 block max-w-md">
        <span className="mb-1 block text-sm font-medium">Lọc câu hỏi</span>
        <input className="input w-full" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ví dụ: đột phá, đồ sát…" />
      </label>
      {!groups.length && <p className="text-muted-fg">Không có câu hỏi nào khớp. Thử tìm toàn wiki bằng Ctrl K.</p>}
      {groups.map((g) => (
        <Section key={g.id} id={g.id} title={g.title}>
          <div className="max-w-prose divide-y divide-border rounded-lg border border-border bg-card">
            {g.items.map((x) => (
              <details key={x.q} className="group" open={!!q.trim()}>
                <summary className="flex min-h-[44px] cursor-pointer items-center justify-between gap-3 px-4 py-3 font-medium">
                  {x.q}
                  <span aria-hidden className="text-muted-fg transition-transform duration-150 group-open:rotate-45">+</span>
                </summary>
                <div className="prose-wiki px-4 pb-4">{x.a}</div>
              </details>
            ))}
          </div>
        </Section>
      ))}
    </div>
  );
}
