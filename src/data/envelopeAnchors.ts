import type {
  ComboLine,
  EnvelopeAnchor,
  EnvelopeDecoration,
  EnvelopeSize,
  EnvelopeVariant,
} from '../types/campaign';

interface RawAnchorSpec {
  slot: number;
  xPercent: number;
  yPercent: number;
  scale: number;
  size: EnvelopeSize;
  rotateDeg: number;
  variant: EnvelopeVariant;
  decoration: EnvelopeDecoration;
  inscription: string;
  line: ComboLine;
  label: string;
  demoToken?: string;
}

/**
 * 32 bao lì xì phân bố bất đối xứng tự nhiên theo tán cành thật của cây đào cổ thụ (16:9).
 * Giữ khoảng thoáng hai bên rìa cho câu đối (x < 12% & x > 88%) và hai góc dưới gốc cho diorama
 * Ông Đồ & Thầy Luận Xuân (y > 60% ở hai cánh).
 */
const RAW_ANCHORS: RawAnchorSpec[] = [
  // Cụm trái cao & trung
  { slot: 1, xPercent: 16.5, yPercent: 39, scale: 0.96, size: 'md', rotateDeg: -7, variant: 'crimson-gold', decoration: 'tassel', inscription: 'Phúc', line: 'phuc', label: 'Lì xì Phúc Viên Mãn', demoToken: 'ORION2027-DEMO-PHUC01' },
  { slot: 2, xPercent: 21.5, yPercent: 29, scale: 0.78, size: 'sm', rotateDeg: 6, variant: 'blush-peach', decoration: 'red-bow', inscription: 'An', line: 'tho', label: 'Lì xì Bình An' },
  { slot: 3, xPercent: 25.0, yPercent: 45, scale: 0.88, size: 'md', rotateDeg: 4, variant: 'classic-red', decoration: 'gold-knot', inscription: 'Lộc', line: 'loc', label: 'Bao lì xì Khai Lộc' },
  { slot: 4, xPercent: 19.8, yPercent: 51, scale: 0.74, size: 'sm', rotateDeg: -5, variant: 'deep-burgundy', decoration: 'tassel', inscription: 'Hỷ', line: 'phuc', label: 'Lì xì Song Hỷ' },
  { slot: 5, xPercent: 28.4, yPercent: 21, scale: 0.82, size: 'sm', rotateDeg: -4, variant: 'classic-red', decoration: 'red-bow', inscription: 'Phúc', line: 'phuc', label: 'Lì xì Sum Vầy' },
  { slot: 6, xPercent: 30.2, yPercent: 35, scale: 1.02, size: 'lg', rotateDeg: 5, variant: 'crimson-gold', decoration: 'tassel', inscription: 'Như Ý', line: 'loc', label: 'Vạn Sự Như Ý' },
  { slot: 7, xPercent: 34.0, yPercent: 27, scale: 0.76, size: 'sm', rotateDeg: -8, variant: 'blush-peach', decoration: 'gold-knot', inscription: 'Tài', line: 'loc', label: 'Lì xì Tài Lộc' },
  { slot: 8, xPercent: 33.2, yPercent: 49, scale: 0.84, size: 'sm', rotateDeg: 7, variant: 'classic-red', decoration: 'tassel', inscription: 'Thọ', line: 'tho', label: 'Lì xì An Khang' },

  // Cụm giữa – đỉnh tán
  { slot: 9, xPercent: 37.8, yPercent: 14, scale: 0.80, size: 'sm', rotateDeg: -3, variant: 'deep-burgundy', decoration: 'gold-knot', inscription: 'Xuân', line: 'phuc', label: 'Lì xì Khai Xuân' },
  { slot: 10, xPercent: 41.2, yPercent: 23, scale: 0.94, size: 'md', rotateDeg: 4, variant: 'classic-red', decoration: 'red-bow', inscription: 'Thọ', line: 'tho', label: 'Lì xì Trường Khang' },
  { slot: 11, xPercent: 45.6, yPercent: 12, scale: 0.76, size: 'sm', rotateDeg: -6, variant: 'blush-peach', decoration: 'tassel', inscription: 'Tâm', line: 'phuc', label: 'Lì xì An Tâm' },
  { slot: 12, xPercent: 47.4, yPercent: 28, scale: 0.86, size: 'md', rotateDeg: 6, variant: 'deep-burgundy', decoration: 'gold-knot', inscription: 'Phát', line: 'loc', label: 'Lì xì Phát Tài' },
  { slot: 13, xPercent: 51.8, yPercent: 18, scale: 1.08, size: 'lg', rotateDeg: -2, variant: 'crimson-gold', decoration: 'tassel', inscription: 'Lộc', line: 'loc', label: 'Lì xì Lộc Thịnh Vượng', demoToken: 'ORION2027-DEMO-LOC02' },
  { slot: 14, xPercent: 55.5, yPercent: 10.5, scale: 0.72, size: 'sm', rotateDeg: 5, variant: 'blush-peach', decoration: 'red-bow', inscription: 'Đức', line: 'tho', label: 'Lì xì Phúc Đức' },
  { slot: 15, xPercent: 57.6, yPercent: 26, scale: 0.84, size: 'sm', rotateDeg: -5, variant: 'classic-red', decoration: 'tassel', inscription: 'Viên', line: 'phuc', label: 'Lì xì Viên Mãn' },
  { slot: 16, xPercent: 61.5, yPercent: 14.5, scale: 0.88, size: 'md', rotateDeg: 7, variant: 'crimson-gold', decoration: 'gold-knot', inscription: 'An', line: 'tho', label: 'Lì xì Gia An' },

  // Cụm phải cao & trung
  { slot: 17, xPercent: 64.4, yPercent: 24, scale: 0.92, size: 'md', rotateDeg: -4, variant: 'classic-red', decoration: 'red-bow', inscription: 'Phúc', line: 'phuc', label: 'Lì xì Đoàn Viên' },
  { slot: 18, xPercent: 68.5, yPercent: 17, scale: 0.74, size: 'sm', rotateDeg: 8, variant: 'blush-peach', decoration: 'tassel', inscription: 'Lành', line: 'tho', label: 'Lì xì Duyên Lành' },
  { slot: 19, xPercent: 71.2, yPercent: 31, scale: 1.00, size: 'lg', rotateDeg: -6, variant: 'deep-burgundy', decoration: 'tassel', inscription: 'Tài', line: 'loc', label: 'Lì xì Tấn Tài' },
  { slot: 20, xPercent: 75.5, yPercent: 25, scale: 0.78, size: 'sm', rotateDeg: 4, variant: 'classic-red', decoration: 'gold-knot', inscription: 'Đạt', line: 'loc', label: 'Lì xì Thành Đạt' },
  { slot: 21, xPercent: 76.2, yPercent: 39, scale: 1.04, size: 'lg', rotateDeg: -3, variant: 'crimson-gold', decoration: 'tassel', inscription: 'Thọ', line: 'tho', label: 'Lì xì Thọ Trường Niên', demoToken: 'ORION2027-DEMO-THO03' },
  { slot: 22, xPercent: 81.8, yPercent: 33, scale: 0.76, size: 'sm', rotateDeg: 6, variant: 'blush-peach', decoration: 'red-bow', inscription: 'Mãn', line: 'phuc', label: 'Lì xì Mỹ Mãn' },
  { slot: 23, xPercent: 83.2, yPercent: 46, scale: 0.86, size: 'md', rotateDeg: -7, variant: 'classic-red', decoration: 'tassel', inscription: 'Xuân', line: 'tho', label: 'Lì xì Xuân 2027' },
  { slot: 24, xPercent: 70.6, yPercent: 48, scale: 0.82, size: 'sm', rotateDeg: 5, variant: 'deep-burgundy', decoration: 'gold-knot', inscription: 'Lộc', line: 'loc', label: 'Bao lì xì May Mắn' },

  // Cụm điểm xuyết xa gần (tạo mật độ tán hoa đầy đặn, không đối xứng)
  { slot: 25, xPercent: 24.2, yPercent: 18.5, scale: 0.70, size: 'sm', rotateDeg: 9, variant: 'blush-peach', decoration: 'red-bow', inscription: 'Yên', line: 'tho', label: 'Lì xì Bình Yên' },
  { slot: 26, xPercent: 38.4, yPercent: 33.5, scale: 0.74, size: 'sm', rotateDeg: -7, variant: 'crimson-gold', decoration: 'gold-knot', inscription: 'Sum', line: 'phuc', label: 'Lì xì Sum Họp' },
  { slot: 27, xPercent: 42.8, yPercent: 38.5, scale: 0.72, size: 'sm', rotateDeg: 4, variant: 'classic-red', decoration: 'tassel', inscription: 'Hòa', line: 'phuc', label: 'Lì xì Hòa Thuận' },
  { slot: 28, xPercent: 54.0, yPercent: 34.5, scale: 0.78, size: 'sm', rotateDeg: -6, variant: 'blush-peach', decoration: 'red-bow', inscription: 'Cát', line: 'loc', label: 'Lì xì Cát Tường' },
  { slot: 29, xPercent: 60.4, yPercent: 38.0, scale: 0.72, size: 'sm', rotateDeg: 8, variant: 'deep-burgundy', decoration: 'tassel', inscription: 'Thịnh', line: 'loc', label: 'Lì xì Thịnh Đạt' },
  { slot: 30, xPercent: 65.8, yPercent: 40.5, scale: 0.80, size: 'sm', rotateDeg: -5, variant: 'crimson-gold', decoration: 'gold-knot', inscription: 'Khang', line: 'tho', label: 'Lì xì Khang Ninh' },
  { slot: 31, xPercent: 14.5, yPercent: 29.0, scale: 0.72, size: 'sm', rotateDeg: 6, variant: 'classic-red', decoration: 'tassel', inscription: 'Vui', line: 'phuc', label: 'Lì xì Hoan Hỷ' },
  { slot: 32, xPercent: 79.4, yPercent: 53.5, scale: 0.74, size: 'sm', rotateDeg: -4, variant: 'deep-burgundy', decoration: 'red-bow', inscription: 'Phước', line: 'phuc', label: 'Lì xì Phước Lành' },
];

export const DEFAULT_ENVELOPE_ANCHORS: EnvelopeAnchor[] = RAW_ANCHORS.map((item, idx) => ({
  id: `anchor-${String(item.slot).padStart(2, '0')}`,
  slot: item.slot,
  xPercent: item.xPercent,
  yPercent: item.yPercent,
  scale: item.scale,
  size: item.size,
  rotateDeg: item.rotateDeg,
  envelopeVariant: item.variant,
  decoration: item.decoration,
  inscription: item.inscription,
  line: item.line,
  label: item.label,
  swayDuration: Number((3.6 + ((idx * 7) % 15) * 0.14).toFixed(2)),
  swayDelay: Number((((idx * 5) % 18) * 0.11).toFixed(2)),
  isOpened: false,
  demoToken: item.demoToken,
  order: item.slot,
}));
