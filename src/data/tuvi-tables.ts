import type { FiveElement } from '../types/campaign';

export type ThienCan =
  | 'Giáp'
  | 'Ất'
  | 'Bính'
  | 'Đinh'
  | 'Mậu'
  | 'Kỷ'
  | 'Canh'
  | 'Tân'
  | 'Nhâm'
  | 'Quý';

export type DiaChi =
  | 'Tý'
  | 'Sửu'
  | 'Dần'
  | 'Mão'
  | 'Thìn'
  | 'Tỵ'
  | 'Ngọ'
  | 'Mùi'
  | 'Thân'
  | 'Dậu'
  | 'Tuất'
  | 'Hợi';

export interface HoaGiapEntry {
  napAm: string;
  menh: FiveElement;
  moTa: string;
}

export const NAM_XEM = 2027;
export const CAN_CHI_NAM_XEM = 'Đinh Mùi';
export const CHI_NAM_XEM: DiaChi = 'Mùi';
export const NAP_AM_NAM_XEM = 'Thiên Hà Thủy';
export const MENH_NAM_XEM: FiveElement = 'Thủy';

/**
 * 10 Thiên Can theo thứ tự truyền thống (Giáp = 0 ứng với năm (nam - 4) mod 10 = 0).
 */
export const THIEN_CAN: readonly ThienCan[] = [
  'Giáp',
  'Ất',
  'Bính',
  'Đinh',
  'Mậu',
  'Kỷ',
  'Canh',
  'Tân',
  'Nhâm',
  'Quý',
];

/**
 * 12 Địa Chi theo thứ tự truyền thống (Tý = 0 ứng với năm (nam - 4) mod 12 = 0).
 */
export const DIA_CHI: readonly DiaChi[] = [
  'Tý',
  'Sửu',
  'Dần',
  'Mão',
  'Thìn',
  'Tỵ',
  'Ngọ',
  'Mùi',
  'Thân',
  'Dậu',
  'Tuất',
  'Hợi',
];

export const DIA_CHI_KEY: Record<DiaChi, string> = {
  Tý: 'ty',
  Sửu: 'suu',
  Dần: 'dan',
  Mão: 'mao',
  Thìn: 'thin',
  Tỵ: 'ty-ran',
  Ngọ: 'ngo',
  Mùi: 'mui',
  Thân: 'than',
  Dậu: 'dau',
  Tuất: 'tuat',
  Hợi: 'hoi',
};

export const DIA_CHI_ANIMAL: Record<DiaChi, string> = {
  Tý: 'Chuột',
  Sửu: 'Trâu',
  Dần: 'Hổ',
  Mão: 'Mèo',
  Thìn: 'Rồng',
  Tỵ: 'Rắn',
  Ngọ: 'Ngựa',
  Mùi: 'Dê',
  Thân: 'Khỉ',
  Dậu: 'Gà',
  Tuất: 'Chó',
  Hợi: 'Lợn',
};

/**
 * Bảng Lục Thập Hoa Giáp (60 cặp Can Chi đầy đủ) theo đúng Nạp Âm truyền thống Việt Nam.
 */
export const LUC_THAP_HOA_GIAP: Record<string, HoaGiapEntry> = {
  'Giáp Tý': { napAm: 'Hải Trung Kim', menh: 'Kim', moTa: 'Vàng trong biển — điềm đạm, sâu sắc và giàu nội lực.' },
  'Ất Sửu': { napAm: 'Hải Trung Kim', menh: 'Kim', moTa: 'Vàng trong biển — điềm đạm, sâu sắc và giàu nội lực.' },
  'Bính Dần': { napAm: 'Lư Trung Hỏa', menh: 'Hỏa', moTa: 'Lửa trong lò — nhiệt huyết, bền bỉ và ấm áp.' },
  'Đinh Mão': { napAm: 'Lư Trung Hỏa', menh: 'Hỏa', moTa: 'Lửa trong lò — nhiệt huyết, bền bỉ và ấm áp.' },
  'Mậu Thìn': { napAm: 'Đại Lâm Mộc', menh: 'Mộc', moTa: 'Gỗ rừng lớn — bao dung, vững vàng và che chở.' },
  'Kỷ Tỵ': { napAm: 'Đại Lâm Mộc', menh: 'Mộc', moTa: 'Gỗ rừng lớn — bao dung, vững vàng và che chở.' },
  'Canh Ngọ': { napAm: 'Lộ Bàng Thổ', menh: 'Thổ', moTa: 'Đất ven đường — thực tế, gần gũi và đáng tin cậy.' },
  'Tân Mùi': { napAm: 'Lộ Bàng Thổ', menh: 'Thổ', moTa: 'Đất ven đường — thực tế, gần gũi và đáng tin cậy.' },
  'Nhâm Thân': { napAm: 'Kiếm Phong Kim', menh: 'Kim', moTa: 'Vàng mũi kiếm — quyết đoán, sắc sảo và bản lĩnh.' },
  'Quý Dậu': { napAm: 'Kiếm Phong Kim', menh: 'Kim', moTa: 'Vàng mũi kiếm — quyết đoán, sắc sảo và bản lĩnh.' },
  'Giáp Tuất': { napAm: 'Sơn Đầu Hỏa', menh: 'Hỏa', moTa: 'Lửa trên núi — rạng rỡ, nhiệt thành và phóng khoáng.' },
  'Ất Hợi': { napAm: 'Sơn Đầu Hỏa', menh: 'Hỏa', moTa: 'Lửa trên núi — rạng rỡ, nhiệt thành và phóng khoáng.' },
  'Bính Tý': { napAm: 'Giản Hạ Thủy', menh: 'Thủy', moTa: 'Nước khe suối — tinh tế, linh hoạt và giàu cảm xúc.' },
  'Đinh Sửu': { napAm: 'Giản Hạ Thủy', menh: 'Thủy', moTa: 'Nước khe suối — tinh tế, linh hoạt và giàu cảm xúc.' },
  'Mậu Dần': { napAm: 'Thành Đầu Thổ', menh: 'Thổ', moTa: 'Đất đầu thành — kiên định, trách nhiệm và chu toàn.' },
  'Kỷ Mão': { napAm: 'Thành Đầu Thổ', menh: 'Thổ', moTa: 'Đất đầu thành — kiên định, trách nhiệm và chu toàn.' },
  'Canh Thìn': { napAm: 'Bạch Lạp Kim', menh: 'Kim', moTa: 'Vàng chân đèn — sáng tỏ, chân thành và dễ mến.' },
  'Tân Tỵ': { napAm: 'Bạch Lạp Kim', menh: 'Kim', moTa: 'Vàng chân đèn — sáng tỏ, chân thành và dễ mến.' },
  'Nhâm Ngọ': { napAm: 'Dương Liễu Mộc', menh: 'Mộc', moTa: 'Gỗ cây liễu — mềm mại, khéo léo và dễ thích nghi.' },
  'Quý Mùi': { napAm: 'Dương Liễu Mộc', menh: 'Mộc', moTa: 'Gỗ cây liễu — mềm mại, khéo léo và dễ thích nghi.' },
  'Giáp Thân': { napAm: 'Tuyền Trung Thủy', menh: 'Thủy', moTa: 'Nước trong suối — trong trẻo, sáng tạo và tinh anh.' },
  'Ất Dậu': { napAm: 'Tuyền Trung Thủy', menh: 'Thủy', moTa: 'Nước trong suối — trong trẻo, sáng tạo và tinh anh.' },
  'Bính Tuất': { napAm: 'Ốc Thượng Thổ', menh: 'Thổ', moTa: 'Đất nóc nhà — ngăn nắp, kín đáo và vững chãi.' },
  'Đinh Hợi': { napAm: 'Ốc Thượng Thổ', menh: 'Thổ', moTa: 'Đất nóc nhà — ngăn nắp, kín đáo và vững chãi.' },
  'Mậu Tý': { napAm: 'Tích Lịch Hỏa', menh: 'Hỏa', moTa: 'Lửa sấm sét — năng động, bứt phá và nhanh nhạy.' },
  'Kỷ Sửu': { napAm: 'Tích Lịch Hỏa', menh: 'Hỏa', moTa: 'Lửa sấm sét — năng động, bứt phá và nhanh nhạy.' },
  'Canh Dần': { napAm: 'Tùng Bách Mộc', menh: 'Mộc', moTa: 'Gỗ tùng bách — ngay thẳng, dẻo dai và trường tồn.' },
  'Tân Mão': { napAm: 'Tùng Bách Mộc', menh: 'Mộc', moTa: 'Gỗ tùng bách — ngay thẳng, dẻo dai và trường tồn.' },
  'Nhâm Thìn': { napAm: 'Trường Lưu Thủy', menh: 'Thủy', moTa: 'Nước chảy dài — rộng mở, bền chí và phóng khoáng.' },
  'Quý Tỵ': { napAm: 'Trường Lưu Thủy', menh: 'Thủy', moTa: 'Nước chảy dài — rộng mở, bền chí và phóng khoáng.' },
  'Giáp Ngọ': { napAm: 'Sa Trung Kim', menh: 'Kim', moTa: 'Vàng trong cát — khiêm tốn, sâu lắng và càng rèn càng sáng.' },
  'Ất Mùi': { napAm: 'Sa Trung Kim', menh: 'Kim', moTa: 'Vàng trong cát — khiêm tốn, sâu lắng và càng rèn càng sáng.' },
  'Bính Thân': { napAm: 'Sơn Hạ Hỏa', menh: 'Hỏa', moTa: 'Lửa dưới núi — ấm áp, tinh tế và giàu nghị lực.' },
  'Đinh Dậu': { napAm: 'Sơn Hạ Hỏa', menh: 'Hỏa', moTa: 'Lửa dưới núi — ấm áp, tinh tế và giàu nghị lực.' },
  'Mậu Tuất': { napAm: 'Bình Địa Mộc', menh: 'Mộc', moTa: 'Gỗ đồng bằng — hiền hòa, lạc quan và dễ kết giao.' },
  'Kỷ Hợi': { napAm: 'Bình Địa Mộc', menh: 'Mộc', moTa: 'Gỗ đồng bằng — hiền hòa, lạc quan và dễ kết giao.' },
  'Canh Tý': { napAm: 'Bích Thượng Thổ', menh: 'Thổ', moTa: 'Đất trên vách — cẩn trọng, nguyên tắc và bền bỉ.' },
  'Tân Sửu': { napAm: 'Bích Thượng Thổ', menh: 'Thổ', moTa: 'Đất trên vách — cẩn trọng, nguyên tắc và bền bỉ.' },
  'Nhâm Dần': { napAm: 'Kim Bạch Kim', menh: 'Kim', moTa: 'Vàng pha bạc — tinh khiết, sáng suốt và thanh cao.' },
  'Quý Mão': { napAm: 'Kim Bạch Kim', menh: 'Kim', moTa: 'Vàng pha bạc — tinh khiết, sáng suốt và thanh cao.' },
  'Giáp Thìn': { napAm: 'Phú Đăng Hỏa', menh: 'Hỏa', moTa: 'Lửa đèn dầu — soi sáng, tận tâm và lan tỏa ấm áp.' },
  'Ất Tỵ': { napAm: 'Phú Đăng Hỏa', menh: 'Hỏa', moTa: 'Lửa đèn dầu — soi sáng, tận tâm và lan tỏa ấm áp.' },
  'Bính Ngọ': { napAm: 'Thiên Hà Thủy', menh: 'Thủy', moTa: 'Nước trên trời — dịu dàng, rộng lượng và tươi mới.' },
  'Đinh Mùi': { napAm: 'Thiên Hà Thủy', menh: 'Thủy', moTa: 'Nước trên trời — dịu dàng, rộng lượng và tươi mới.' },
  'Mậu Thân': { napAm: 'Đại Trạch Thổ', menh: 'Thổ', moTa: 'Đất nền nhà — điềm tĩnh, vững tâm và đáng tin.' },
  'Kỷ Dậu': { napAm: 'Đại Trạch Thổ', menh: 'Thổ', moTa: 'Đất nền nhà — điềm tĩnh, vững tâm và đáng tin.' },
  'Canh Tuất': { napAm: 'Thoa Xuyến Kim', menh: 'Kim', moTa: 'Vàng trang sức — duyên dáng, tinh tế và chu đáo.' },
  'Tân Hợi': { napAm: 'Thoa Xuyến Kim', menh: 'Kim', moTa: 'Vàng trang sức — duyên dáng, tinh tế và chu đáo.' },
  'Nhâm Tý': { napAm: 'Tang Đố Mộc', menh: 'Mộc', moTa: 'Gỗ cây dâu — cần mẫn, khéo tay và sáng tạo.' },
  'Quý Sửu': { napAm: 'Tang Đố Mộc', menh: 'Mộc', moTa: 'Gỗ cây dâu — cần mẫn, khéo tay và sáng tạo.' },
  'Giáp Dần': { napAm: 'Đại Khê Thủy', menh: 'Thủy', moTa: 'Nước khe lớn — nhiệt huyết, cởi mở và dồi dào sinh khí.' },
  'Ất Mão': { napAm: 'Đại Khê Thủy', menh: 'Thủy', moTa: 'Nước khe lớn — nhiệt huyết, cởi mở và dồi dào sinh khí.' },
  'Bính Thìn': { napAm: 'Sa Trung Thổ', menh: 'Thổ', moTa: 'Đất pha cát — hòa nhã, dễ gần và bền lòng.' },
  'Đinh Tỵ': { napAm: 'Sa Trung Thổ', menh: 'Thổ', moTa: 'Đất pha cát — hòa nhã, dễ gần và bền lòng.' },
  'Mậu Ngọ': { napAm: 'Thiên Thượng Hỏa', menh: 'Hỏa', moTa: 'Lửa trên trời — rực rỡ, lạc quan và truyền cảm hứng.' },
  'Kỷ Mùi': { napAm: 'Thiên Thượng Hỏa', menh: 'Hỏa', moTa: 'Lửa trên trời — rực rỡ, lạc quan và truyền cảm hứng.' },
  'Canh Thân': { napAm: 'Thạch Lựu Mộc', menh: 'Mộc', moTa: 'Gỗ thạch lựu — kiên cường, sắc bén và giàu sức sống.' },
  'Tân Dậu': { napAm: 'Thạch Lựu Mộc', menh: 'Mộc', moTa: 'Gỗ thạch lựu — kiên cường, sắc bén và giàu sức sống.' },
  'Nhâm Tuất': { napAm: 'Đại Hải Thủy', menh: 'Thủy', moTa: 'Nước biển lớn — khoáng đạt, bao dung và sâu rộng.' },
  'Quý Hợi': { napAm: 'Đại Hải Thủy', menh: 'Thủy', moTa: 'Nước biển lớn — khoáng đạt, bao dung và sâu rộng.' },
};

/**
 * Bảng Ngũ hành tương sinh: A sinh B
 */
export const NGU_HANH_TUONG_SINH: Record<FiveElement, FiveElement> = {
  Kim: 'Thủy',
  Thủy: 'Mộc',
  Mộc: 'Hỏa',
  Hỏa: 'Thổ',
  Thổ: 'Kim',
};

/**
 * Bảng Ngũ hành tương khắc: A khắc B
 */
export const NGU_HANH_TUONG_KHAC: Record<FiveElement, FiveElement> = {
  Kim: 'Mộc',
  Mộc: 'Thổ',
  Thổ: 'Thủy',
  Thủy: 'Hỏa',
  Hỏa: 'Kim',
};

/**
 * 4 nhóm Tam Hợp Địa Chi.
 */
export const TAM_HOP_GROUPS: readonly (readonly [DiaChi, DiaChi, DiaChi])[] = [
  ['Thân', 'Tý', 'Thìn'],
  ['Dần', 'Ngọ', 'Tuất'],
  ['Tỵ', 'Dậu', 'Sửu'],
  ['Hợi', 'Mão', 'Mùi'],
];

/**
 * 3 nhóm Tứ Hành Xung Địa Chi.
 */
export const TU_HANH_XUNG_GROUPS: readonly (readonly [DiaChi, DiaChi, DiaChi, DiaChi])[] = [
  ['Tý', 'Ngọ', 'Mão', 'Dậu'],
  ['Dần', 'Thân', 'Tỵ', 'Hợi'],
  ['Thìn', 'Tuất', 'Sửu', 'Mùi'],
];

/**
 * Ánh xạ 12 Chi sang tháng âm lịch tương ứng (Tháng Giêng là Dần, ..., Tháng 12 là Sửu).
 */
export const CHI_SANG_THANG_AM: Record<DiaChi, { thangAm: number; tenThang: string }> = {
  Dần: { thangAm: 1, tenThang: 'Tháng Giêng (Tháng 1 âm)' },
  Mão: { thangAm: 2, tenThang: 'Tháng 2 âm' },
  Thìn: { thangAm: 3, tenThang: 'Tháng 3 âm' },
  Tỵ: { thangAm: 4, tenThang: 'Tháng 4 âm' },
  Ngọ: { thangAm: 5, tenThang: 'Tháng 5 âm' },
  Mùi: { thangAm: 6, tenThang: 'Tháng 6 âm' },
  Thân: { thangAm: 7, tenThang: 'Tháng 7 âm' },
  Dậu: { thangAm: 8, tenThang: 'Tháng 8 âm' },
  Tuất: { thangAm: 9, tenThang: 'Tháng 9 âm' },
  Hợi: { thangAm: 10, tenThang: 'Tháng 10 âm' },
  Tý: { thangAm: 11, tenThang: 'Tháng 11 âm' },
  Sửu: { thangAm: 12, tenThang: 'Tháng Chạp (Tháng 12 âm)' },
};

export interface MauSacHopMenhInfo {
  ten: string;
  moTa: string;
  swatches: Array<{ label: string; hex: string }>;
}

/**
 * Bảng màu sắc hợp mệnh cố định theo mệnh ngũ hành bản thân người xem.
 */
export const MAU_SAC_HOP_MENH: Record<FiveElement, MauSacHopMenhInfo> = {
  Kim: {
    ten: 'Trắng, bạc, vàng kim',
    moTa: 'Sắc sáng thanh nhã giúp người mệnh Kim giữ tâm thế minh mẫn, gọn gàng và tăng thêm vẻ tự tin trong những buổi gặp gỡ đầu xuân.',
    swatches: [
      { label: 'Trắng', hex: '#F7F5F0' },
      { label: 'Bạc', hex: '#C7CCD1' },
      { label: 'Vàng kim', hex: '#D4AF37' },
    ],
  },
  Mộc: {
    ten: 'Xanh lá, xanh dương',
    moTa: 'Gam xanh tươi mới tượng trưng cho mầm xuân nảy lộc, mang lại cảm giác thư thái, sáng tạo và nguồn sinh khí dịu dàng cho mệnh Mộc.',
    swatches: [
      { label: 'Xanh lá', hex: '#2E6F40' },
      { label: 'Xanh dương', hex: '#2C6FA3' },
    ],
  },
  Thủy: {
    ten: 'Xanh dương đậm, đen',
    moTa: 'Sắc xanh sâu và đen huyền mang nét điềm tĩnh, linh hoạt và sâu sắc, giúp người mệnh Thủy dễ giữ nhịp cân bằng suốt bốn mùa.',
    swatches: [
      { label: 'Xanh dương đậm', hex: '#1B3A6B' },
      { label: 'Đen', hex: '#232428' },
    ],
  },
  Hỏa: {
    ten: 'Đỏ, cam, hồng',
    moTa: 'Tông màu ấm rực rỡ gợi tinh thần nhiệt huyết, lạc quan và lan tỏa năng lượng vui tươi đúng chất không khí Tết Việt.',
    swatches: [
      { label: 'Đỏ', hex: '#A61E2E' },
      { label: 'Cam', hex: '#D96B27' },
      { label: 'Hồng', hex: '#E07A8B' },
    ],
  },
  Thổ: {
    ten: 'Vàng đất, nâu',
    moTa: 'Những sắc màu mộc mạc, trầm ấm giúp người mệnh Thổ cảm thấy vững tâm, gần gũi và chỉn chu trong mọi kế hoạch năm mới.',
    swatches: [
      { label: 'Vàng đất', hex: '#C49A3A' },
      { label: 'Nâu', hex: '#7A4E32' },
    ],
  },
};

/**
 * Tính cặp Thiên Can và Địa Chi từ năm sinh âm lịch/dương lịch bằng công thức:
 *   Can = (nam - 4) mod 10
 *   Chi = (nam - 4) mod 12
 */
export function tinhCanChi(nam: number): {
  can: ThienCan;
  chi: DiaChi;
  canChi: string;
} {
  const canIndex = (((nam - 4) % 10) + 10) % 10;
  const chiIndex = (((nam - 4) % 12) + 12) % 12;
  const can = THIEN_CAN[canIndex];
  const chi = DIA_CHI[chiIndex];
  return {
    can,
    chi,
    canChi: `${can} ${chi}`,
  };
}
