import type { Combo, ComboProductMapping } from '../types/campaign';

/**
 * Bảng ánh xạ tập trung cho ĐÚNG 6 file ảnh combo thật trong thư mục public/.
 * Quy tắc giá đồng nhất cho cả 3 dòng Phúc - Lộc - Thọ:
 *  - variant 1 (không hộp thiếc): 227.000 VNĐ
 *  - variant 2 (có hộp thiếc):    389.000 VNĐ
 * Tuyệt đối không thay thế bằng ảnh AI.
 */
export const COMBO_PRODUCT_MAPPINGS: ComboProductMapping[] = [
  {
    id: 'phuc-sum-vay',
    slug: 'phuc-sum-vay',
    line: 'phuc',
    lineLabel: 'Phúc',
    variant: 1,
    imagePath: '/Phúc (1).png',
    price: 227000,
    hasTinBox: false,
    name: 'Phúc Sum Vầy',
    meaning:
      'Gửi gắm niềm vui đoàn viên bên mâm trà ngày Tết, nơi mọi thế hệ cùng sẻ chia tiếng cười giòn tan.',
    storytellingText:
      'Phúc Sum Vầy là lời hẹn trở về mỗi dịp cuối năm. Hộp quà sắc đỏ son ấm áp kết hợp bánh ChocoPie mềm mịn, Custas kem trứng béo dịu cùng những gói snack khoai tây O’Star giòn rụm, làm tròn đầy khoảnh khắc quây quần đầu xuân bên gia đình.',
    ingredients: [
      'Bánh ChocoPie Truyền Thống (Hộp 12 gói)',
      'Bánh Custas Kem Trứng (Hộp 6 gói)',
      'Bánh gạo An Vị Tự Nhiên',
      "Snack Khoai Tây O'Star Vị Tự Nhiên",
      'Thẻ QR Cây Đào Yêu Thương kèm mã nhận quà',
    ],
    inStock: true,
    order: 1,
  },
  {
    id: 'phuc-vien-man',
    slug: 'phuc-vien-man',
    line: 'phuc',
    lineLabel: 'Phúc',
    variant: 2,
    imagePath: '/Phúc (2).png',
    price: 389000,
    hasTinBox: true,
    name: 'Phúc Viên Mãn',
    meaning:
      'Phiên bản hộp bánh thiếc đỏ son dập nổi vàng kim sang trọng, biểu trưng cho phúc khí đủ đầy và lời chúc tri ân trang trọng.',
    storytellingText:
      'Được chế tác dành riêng cho những món quà biếu trân quý, Phúc Viên Mãn nổi bật với hộp bánh thiếc dập nổi họa tiết hoa đào và nhũ vàng kim. Bên trong là tuyển tập bánh quy bơ Gouté, ChocoPie đậm vị, Custas và bánh gạo nướng giòn, gói trọn tấm lòng thơm thảo gửi người thương.',
    ingredients: [
      'Hộp bánh quy thiếc cao cấp phiên bản Tết Đinh Mùi 2027',
      'Bánh ChocoPie Vị Ca Cao Đậm (Hộp 12 gói)',
      'Bánh quy mè giòn Gouté',
      'Bánh Custas Kem Trứng',
      'Bánh gạo An & Kẹo dẻo Boom Jelly',
      'Thẻ QR Cây Đào Yêu Thương mạ nhũ vàng',
    ],
    inStock: true,
    order: 2,
  },
  {
    id: 'loc-phat-tai',
    slug: 'loc-phat-tai',
    line: 'loc',
    lineLabel: 'Lộc',
    variant: 1,
    imagePath: '/Lộc (1).png',
    price: 227000,
    hasTinBox: false,
    name: 'Lộc Phát Tài',
    meaning:
      'Sắc xanh lộc biếc tươi mới tượng trưng cho mầm xuân nảy lộc, khai mở vận may và tài lộc hanh thông suốt năm 2027.',
    storytellingText:
      'Lấy cảm hứng từ chồi non xanh ngọc đầu xuân, Lộc Phát Tài mang đến năng lượng trẻ trung và lời chúc công việc thuận buồm xuôi gió. Tuyển chọn các dòng bánh quy giòn, bánh gạo nướng cùng snack vị đậm đà, thích hợp tặng đồng nghiệp, đối tác trẻ và bạn bè thân thiết.',
    ingredients: [
      'Bánh quy mè giòn Gouté (Hộp lớn)',
      'Bánh gạo An Vị Tảo Biển',
      'Snack Swing Vị Bít Tết',
      'Bánh cá Marine Boy Vị Tảo Biển',
      'Thẻ QR Cây Đào Yêu Thương kèm mã nhận quà',
    ],
    inStock: true,
    order: 3,
  },
  {
    id: 'loc-thinh-vuong',
    slug: 'loc-thinh-vuong',
    line: 'loc',
    lineLabel: 'Lộc',
    variant: 2,
    imagePath: '/Lộc (2).png',
    price: 389000,
    hasTinBox: true,
    name: 'Lộc Thịnh Vượng',
    meaning:
      'Phiên bản hộp bánh thiếc xanh lộc phối vàng kim quyền quý, gửi lời chúc sự nghiệp vững vàng và tài lộc sinh sôi.',
    storytellingText:
      'Lộc Thịnh Vượng là biểu tượng của sự khởi sắc và gắn kết bền lâu. Hộp bánh thiếc sắc xanh ngọc lục bảo đi cùng họa tiết trúc mai vàng kim, bên trong quy tụ đầy đủ hương vị được yêu thích nhất của Orion để mỗi lần mở hộp là một lần khai xuân rạng rỡ.',
    ingredients: [
      'Hộp bánh thiếc Xanh Lộc – Vàng Kim phiên bản 2027',
      'Bánh quy Gouté & Bánh nướng Marika',
      'Bánh ChocoPie Truyền Thống',
      'Bánh cá Marine Boy & Snack Swing',
      'Kẹo dẻo trái cây Boom Jelly',
      'Thẻ QR Cây Đào Yêu Thương phiên bản Lộc',
    ],
    inStock: true,
    order: 4,
  },
  {
    id: 'tho-an-khang',
    slug: 'tho-an-khang',
    line: 'tho',
    lineLabel: 'Thọ',
    variant: 1,
    imagePath: '/Thọ (1).png',
    price: 227000,
    hasTinBox: false,
    name: 'Thọ An Khang',
    meaning:
      'Bảng màu vàng nâu trầm ấm áp như tách trà đầu năm, gửi lời chúc sức khỏe dẻo dai và tâm an bình yên.',
    storytellingText:
      'Thọ An Khang tôn vinh nét đẹp kính lão trọng thọ và sự chăm sóc dịu dàng dành cho ông bà, cha mẹ. Hương vị thanh nhẹ từ bánh gạo An ít ngọt, bánh bông lan Custas mềm xốp và bánh quy mè thơm bùi tạo nên món quà vừa miệng mọi lứa tuổi.',
    ingredients: [
      'Bánh gạo An Vị Tự Nhiên (Gói đại)',
      'Bánh Custas Kem Trứng mềm xốp',
      'Bánh quy mè giòn Gouté',
      'Bánh khoai tây nướng Marika thanh nhẹ',
      'Thẻ QR Cây Đào Yêu Thương kèm mã nhận quà',
    ],
    inStock: true,
    order: 5,
  },
  {
    id: 'tho-truong-nien',
    slug: 'tho-truong-nien',
    line: 'tho',
    lineLabel: 'Thọ',
    variant: 2,
    imagePath: '/Thọ (2).png',
    price: 389000,
    hasTinBox: true,
    name: 'Thọ Trường Niên',
    meaning:
      'Phiên bản hộp bánh thiếc vàng cổ điển và nâu trầm trang nhã, thay lời chúc bách niên giai lão và sum vầy bền lâu.',
    storytellingText:
      'Thọ Trường Niên là tặng phẩm tinh tế nhất trong dòng Thọ 2027. Hộp bánh thiếc chạm khắc họa tiết cát tường kết hợp cùng các dòng bánh mềm, bánh gạo nướng thơm dịu và bánh quy bơ cao cấp, nâng niu sức khỏe và niềm vui tuổi hạc của đấng sinh thành.',
    ingredients: [
      'Hộp bánh quy thiếc Hoàng Kim – Nâu Trầm 2027',
      'Bánh Custas Kem Trứng (Hộp lớn)',
      'Bánh gạo An & Bánh nướng Marika',
      'Bánh quy Gouté & ChocoPie Truyền Thống',
      'Thẻ QR Cây Đào Yêu Thương phiên bản Thọ',
    ],
    inStock: true,
    order: 6,
  },
];

export const COMBO_IMAGE_BY_ID: Record<string, string> = Object.fromEntries(
  COMBO_PRODUCT_MAPPINGS.map((m) => [m.id, m.imagePath])
);

export const COMBO_PRICE_BY_ID: Record<string, number> = Object.fromEntries(
  COMBO_PRODUCT_MAPPINGS.map((m) => [m.id, m.price])
);

export function toComboList(mappings: ComboProductMapping[] = COMBO_PRODUCT_MAPPINGS): Combo[] {
  return mappings.map((m) => ({
    id: m.id,
    slug: m.slug,
    name: m.name,
    line: m.line,
    lineLabel: m.lineLabel,
    price: m.price,
    hasTinBox: m.hasTinBox,
    image: m.imagePath,
    story: m.storytellingText,
    meaning: m.meaning,
    ingredients: m.ingredients,
    inStock: m.inStock,
    order: m.order,
  }));
}
