import { TET_SOLAR_DATES } from '../data/sexagenaryTable';
import {
  CAN_CHI_NAM_XEM,
  CHI_NAM_XEM,
  CHI_SANG_THANG_AM,
  DIA_CHI_ANIMAL,
  DIA_CHI_KEY,
  LUC_THAP_HOA_GIAP,
  MAU_SAC_HOP_MENH,
  MENH_NAM_XEM,
  NAM_XEM,
  NAP_AM_NAM_XEM,
  NGU_HANH_TUONG_KHAC,
  NGU_HANH_TUONG_SINH,
  TAM_HOP_GROUPS,
  TU_HANH_XUNG_GROUPS,
  tinhCanChi,
  type DiaChi,
  type MauSacHopMenhInfo,
  type ThienCan,
} from '../data/tuvi-tables';
import {
  QUAN_HE_DIA_CHI_META,
  THANG_THUAN_LOI_THEO_CHI,
  TUVI_TEMPLATES,
  type QuanHeNguHanh,
} from '../data/tuvi-templates';
import type { CalendarInputMode, FiveElement } from '../types/campaign';

export interface ThangThuanLoiItem {
  thangAm: number;
  tenThang: string;
  chiThang: DiaChi;
  loai: 'Bản mệnh' | 'Tam hợp';
}

export type QuanHeDiaChi = 'ban-menh' | 'tam-hop' | 'tu-hanh-xung' | 'binh-thuong';

export interface LuanGiaiResult {
  namDuongLich: number;
  namAmLich: number;
  can: ThienCan;
  chi: DiaChi;
  branchKey: string;
  animal: string;
  canChi: string;
  zodiacName: string;
  napAm: string;
  napAmDescription: string;
  menh: FiveElement;
  namXem: number;
  canChiNamXem: string;
  napAmNamXem: string;
  menhNamXem: FiveElement;
  quanHeNguHanh: QuanHeNguHanh;
  quanHeNguHanhLabel: string;
  quanHeNguHanhNote: string;
  quanHeDiaChi: QuanHeDiaChi;
  quanHeDiaChiLabel: string;
  quanHeDiaChiNote: string;
  congViec: string;
  taiLoc: string;
  sucKhoe: string;
  tinhDuyen: string;
  thangThuanLoi: ThangThuanLoiItem[];
  thangThuanLoiGiaiThich: string;
  mauSacHopMenh: MauSacHopMenhInfo;
  tongQuan: string;
  loiKhuyen: string;
  loiChuc: string;
  disclaimer: string;
}

const DISCLAIMER_TEXT =
  'Nội dung mang tính giải trí và khám phá văn hóa dân gian Việt Nam dịp Tết Đinh Mùi 2027, hướng tới tinh thần tích cực và không đưa ra khẳng định về sức khỏe, tài chính hay tương lai tuyệt đối.';

function formatLocalDateYYYYMMDD(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function resolveLunarYearFromDate(
  ngaySinh: Date,
  mode: CalendarInputMode = 'solar'
): number {
  const solarYear = ngaySinh.getFullYear();
  if (mode === 'lunar') {
    return solarYear;
  }
  const dateStr = formatLocalDateYYYYMMDD(ngaySinh);
  const tetDate = TET_SOLAR_DATES[solarYear];
  if (tetDate && dateStr < tetDate) {
    return solarYear - 1;
  }
  return solarYear;
}

/**
 * Xác định quan hệ Ngũ hành giữa mệnh bản thân người xem và mệnh năm Đinh Mùi 2027 (Thủy).
 */
export function xacDinhQuanHeNguHanh(
  menhBanThan: FiveElement,
  menhNam: FiveElement = MENH_NAM_XEM
): QuanHeNguHanh {
  if (menhBanThan === menhNam) {
    return 'binh-hoa';
  }
  if (NGU_HANH_TUONG_SINH[menhNam] === menhBanThan) {
    return 'duoc-sinh';
  }
  if (NGU_HANH_TUONG_SINH[menhBanThan] === menhNam) {
    return 'sinh-xuat';
  }
  if (NGU_HANH_TUONG_KHAC[menhNam] === menhBanThan) {
    return 'khac-nhap';
  }
  return 'khac-xuat';
}

/**
 * Xác định quan hệ Địa Chi giữa tuổi người xem và Chi năm 2027 (Mùi).
 */
export function xacDinhQuanHeDiaChi(chiTuoi: DiaChi, chiNam: DiaChi = CHI_NAM_XEM): QuanHeDiaChi {
  if (chiTuoi === chiNam) {
    return 'ban-menh';
  }
  const sameTamHop = TAM_HOP_GROUPS.some(
    (group) => group.includes(chiTuoi) && group.includes(chiNam)
  );
  if (sameTamHop) {
    return 'tam-hop';
  }
  const sameTuHanhXung = TU_HANH_XUNG_GROUPS.some(
    (group) => group.includes(chiTuoi) && group.includes(chiNam)
  );
  if (sameTuHanhXung) {
    return 'tu-hanh-xung';
  }
  return 'binh-thuong';
}

/**
 * Tìm 3 tháng âm lịch thuận lợi trong năm 2027 dựa vào nhóm Tam Hợp (gồm tháng Bản mệnh + 2 tháng Tam hợp).
 */
export function timThangThuanLoi(chiTuoi: DiaChi): ThangThuanLoiItem[] {
  const group = TAM_HOP_GROUPS.find((g) => g.includes(chiTuoi)) ?? TAM_HOP_GROUPS[0];
  return group
    .map((chiThang) => {
      const monthInfo = CHI_SANG_THANG_AM[chiThang];
      return {
        thangAm: monthInfo.thangAm,
        tenThang: monthInfo.tenThang,
        chiThang,
        loai: (chiThang === chiTuoi ? 'Bản mệnh' : 'Tam hợp') as 'Bản mệnh' | 'Tam hợp',
      };
    })
    .sort((a, b) => a.thangAm - b.thangAm);
}

/**
 * Hàm chính tính toàn bộ luận giải đầu năm Đinh Mùi 2027 hoàn toàn bằng dữ liệu tĩnh & logic nội bộ.
 * Không gọi fetch/API bên ngoài.
 */
export function getLuanGiai(
  ngaySinh: Date,
  options?: {
    calendarInput?: CalendarInputMode;
    hoTen?: string;
    gioSinhBranch?: string;
  }
): LuanGiaiResult {
  if (!(ngaySinh instanceof Date) || Number.isNaN(ngaySinh.getTime())) {
    throw new Error('Ngày sinh không hợp lệ.');
  }

  const mode = options?.calendarInput ?? 'solar';
  const namDuongLich = ngaySinh.getFullYear();
  const namAmLich = resolveLunarYearFromDate(ngaySinh, mode);

  const { can, chi, canChi } = tinhCanChi(namAmLich);
  const hoaGiap = LUC_THAP_HOA_GIAP[canChi];
  if (!hoaGiap) {
    throw new Error(`Không tìm thấy cặp Can Chi hợp lệ: ${canChi}`);
  }

  const quanHeNguHanh = xacDinhQuanHeNguHanh(hoaGiap.menh, MENH_NAM_XEM);
  const quanHeDiaChi = xacDinhQuanHeDiaChi(chi, CHI_NAM_XEM);
  const template = TUVI_TEMPLATES[quanHeNguHanh];
  const diaChiMeta = QUAN_HE_DIA_CHI_META[quanHeDiaChi];
  const thangThuanLoi = timThangThuanLoi(chi);
  const mauSacHopMenh = MAU_SAC_HOP_MENH[hoaGiap.menh];

  const cleanName = options?.hoTen?.trim() || 'bạn';
  const hasHour = Boolean(options?.gioSinhBranch && options.gioSinhBranch.trim().length > 0);
  const hourNote = hasHour
    ? ' Kết hợp thêm nhịp giờ sinh đã chọn, bạn càng dễ chủ động nắm bắt những khoảnh khắc phù hợp vào nửa đầu năm.'
    : '';

  const tongQuan = `Người tuổi ${canChi} mang mệnh ${hoaGiap.napAm} (${hoaGiap.menh}), bước sang năm ${CAN_CHI_NAM_XEM} ${NAM_XEM} (${NAP_AM_NAM_XEM}) rơi vào thế "${template.nhan}". ${diaChiMeta.note}${hourNote}`;
  const loiChuc = `Kính chúc ${cleanName} ${template.loiChucMau}`;

  return {
    namDuongLich,
    namAmLich,
    can,
    chi,
    branchKey: DIA_CHI_KEY[chi],
    animal: DIA_CHI_ANIMAL[chi],
    canChi,
    zodiacName: `Tuổi ${chi}`,
    napAm: hoaGiap.napAm,
    napAmDescription: hoaGiap.moTa,
    menh: hoaGiap.menh,
    namXem: NAM_XEM,
    canChiNamXem: CAN_CHI_NAM_XEM,
    napAmNamXem: NAP_AM_NAM_XEM,
    menhNamXem: MENH_NAM_XEM,
    quanHeNguHanh,
    quanHeNguHanhLabel: template.nhan,
    quanHeNguHanhNote: template.moTaNgan,
    quanHeDiaChi,
    quanHeDiaChiLabel: diaChiMeta.label,
    quanHeDiaChiNote: diaChiMeta.note,
    congViec: template.congViec,
    taiLoc: template.taiLoc,
    sucKhoe: template.sucKhoe,
    tinhDuyen: template.tinhDuyen,
    thangThuanLoi,
    thangThuanLoiGiaiThich: THANG_THUAN_LOI_THEO_CHI[chi],
    mauSacHopMenh,
    tongQuan,
    loiKhuyen: template.loiKhuyen,
    loiChuc,
    disclaimer: DISCLAIMER_TEXT,
  };
}

/**
 * Helper chuyển chuỗi YYYY-MM-DD sang Date (múi giờ local, tránh lệch ngày do UTC).
 */
export function parseLocalDateString(birthDateStr: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthDateStr.trim());
  if (!match) return null;
  const year = Number.parseInt(match[1], 10);
  const month = Number.parseInt(match[2], 10);
  const day = Number.parseInt(match[3], 10);
  if (year < 1920 || year > 2027 || month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}
