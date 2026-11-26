import { BookOpen, Compass, Gem, HelpCircle, Layers, Map as MapIcon, Medal, Mountain, PawPrint, FlaskConical, Calculator, Shield, Skull, Sparkles, Swords, Package, type LucideIcon } from 'lucide-react';

export type NavItem = { to: string; label: string; icon: LucideIcon; desc: string };
export type NavGroup = { title: string; items: NavItem[] };

/** Cây điều hướng của wiki. Cũng là nguồn cho trang chủ và cho kết quả tìm kiếm theo trang. */
export const NAV: NavGroup[] = [
  {
    title: 'Bắt đầu',
    items: [
      { to: '/bat-dau', label: 'Hướng dẫn tân thủ', icon: BookOpen, desc: 'Một buổi chơi diễn ra thế nào, nên làm gì trước.' },
      { to: '/hoi-dap', label: 'Hỏi đáp', icon: HelpCircle, desc: 'Các câu hỏi người mới hay gặp nhất.' },
      { to: '/cong-cu', label: 'Công cụ tính', icon: Calculator, desc: 'Ước tính thời gian lên cảnh giới, nguyên liệu còn thiếu.' },
    ],
  },
  {
    title: 'Tu luyện',
    items: [
      { to: '/canh-gioi', label: 'Cảnh giới', icon: Mountain, desc: 'Tu vi cần, chi phí, tỉ lệ thành công, chỉ số từng bậc.' },
      { to: '/thuoc-tinh', label: 'Điểm thuộc tính', icon: Layers, desc: 'Mỗi điểm cho gì, giới hạn, cách chia.' },
      { to: '/luyen-dan', label: 'Luyện đan', icon: FlaskConical, desc: 'Toàn bộ công thức đan và nguyên liệu.' },
      { to: '/ngoc', label: 'Ngọc khảm', icon: Gem, desc: 'Các loại ngọc, mức cộng, cách ghép.' },
    ],
  },
  {
    title: 'Chiến đấu',
    items: [
      { to: '/cong-phap', label: 'Công pháp', icon: Swords, desc: 'Võ kỹ, pháp bảo, thân pháp, tuyệt kỹ, tâm pháp theo từng hệ.' },
      { to: '/ngo-dao', label: 'Ngộ đạo trong trận', icon: Sparkles, desc: 'Thẻ nâng cấp, tâm pháp tạm thời, tiến hóa.' },
      { to: '/linh-thu', label: 'Tọa kỵ và linh sủng', icon: PawPrint, desc: 'Danh sách và vai trò của từng con.' },
    ],
  },
  {
    title: 'Thế giới',
    items: [
      { to: '/bi-canh', label: 'Bí cảnh', icon: MapIcon, desc: 'Bốn bí cảnh, hệ số tu vi, quái, đồ rơi.' },
      { to: '/linh-vuc', label: 'Luật Linh Vực', icon: Compass, desc: 'Vùng an toàn, hệ số thưởng, đại yêu chung, Đồ Sát, Thiên phạt.' },
      { to: '/tran-ma', label: 'Trấn Ma Đài', icon: Shield, desc: 'Boss thử luyện theo tầng và phần thưởng.' },
      { to: '/yeu-thu', label: 'Yêu thú', icon: Skull, desc: 'Chỉ số của mọi loại quái, tinh anh, đại yêu.' },
    ],
  },
  {
    title: 'Tra cứu',
    items: [
      { to: '/vat-pham', label: 'Vật phẩm', icon: Package, desc: 'Nguyên liệu, đan dược, bí kíp: giá và nơi rơi.' },
      { to: '/danh-hieu', label: 'Danh hiệu', icon: Medal, desc: 'Điều kiện của từng danh hiệu.' },
    ],
  },
];
export const NAV_FLAT = NAV.flatMap((g) => g.items);
