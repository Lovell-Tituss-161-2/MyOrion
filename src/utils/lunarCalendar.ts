import {
  EARTHLY_BRANCHES_LIST,
  HEAVENLY_STEMS_LIST,
  NAP_AM_PAIRS,
  TET_SOLAR_DATES,
} from '../data/sexagenaryTable';
import type { CalendarInputMode, FiveElement, GenderOption } from '../types/campaign';

export interface SexagenaryResult {
  lunarYear: number;
  stem: string;
  branchKey: string;
  branchName: string;
  animal: string;
  canChi: string;
  zodiacName: string;
  napAmName: string;
  napAmDescription: string;
  element: FiveElement;
  relationTo2027: 'tuong-sinh' | 'dong-hanh' | 'can-bang';
}

export interface LocalFortuneReading {
  sexagenary: SexagenaryResult;
  reading2027: string;
  advice2027: string;
  blessing2027: string;
}

/**
 * Xác định năm âm lịch từ chuỗi YYYY-MM-DD (dương lịch hoặc âm lịch).
 * Nếu là dương lịch và ngày sinh trước mùng 1 Tết của năm đó thì lùi 1 năm âm lịch.
 */
export function resolveLunarYear(birthDateStr: string, mode: CalendarInputMode = 'solar'): number | null {
  const trimmed = birthDateStr.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return null;

  const year = Number.parseInt(match[1], 10);
  const month = Number.parseInt(match[2], 10);
  const day = Number.parseInt(match[3], 10);

  if (year < 1920 || year > 2027 || month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  if (mode === 'lunar') {
    return year;
  }

  const tetDate = TET_SOLAR_DATES[year];
  if (tetDate && trimmed < tetDate) {
    return year - 1;
  }
  return year;
}

/**
 * Tra cứu chính xác Can-Chi + Ngũ Hành Nạp Âm (60 Lục Thập Hoa Giáp) theo năm âm lịch.
 */
export function getSexagenaryForYear(lunarYear: number): SexagenaryResult | null {
  if (!Number.isInteger(lunarYear) || lunarYear < 1919 || lunarYear > 2030) {
    return null;
  }
  const mod60 = (((lunarYear - 4) % 60) + 60) % 60;
  const stemIndex = mod60 % 10;
  const branchIndex = mod60 % 12;
  const pairIndex = Math.floor(mod60 / 2);

  const stem = HEAVENLY_STEMS_LIST[stemIndex];
  const branch = EARTHLY_BRANCHES_LIST[branchIndex];
  const napAm = NAP_AM_PAIRS[pairIndex];

  // Năm Đinh Mùi 2027 mang nạp âm Thiên Hà Thủy (hành Thủy)
  let relationTo2027: SexagenaryResult['relationTo2027'] = 'can-bang';
  if (napAm.element === 'Kim' || napAm.element === 'Mộc') {
    relationTo2027 = 'tuong-sinh';
  } else if (napAm.element === 'Thủy') {
    relationTo2027 = 'dong-hanh';
  }

  return {
    lunarYear,
    stem,
    branchKey: branch.key,
    branchName: branch.name,
    animal: branch.animal,
    canChi: `${stem} ${branch.name}`,
    zodiacName: `Tuổi ${branch.name}`,
    napAmName: napAm.name,
    napAmDescription: napAm.sampleDescription,
    element: napAm.element,
    relationTo2027,
  };
}

/**
 * Sinh luận giải văn hóa dân gian năm Đinh Mùi 2027 (fallback rule-based, 100% tích cực & an toàn thương hiệu).
 */
export function buildRuleBasedFortuneReading(input: {
  fullName: string;
  gender: GenderOption;
  birthDateSolar: string;
  calendarInput: CalendarInputMode;
  birthHourBranch?: string;
}): LocalFortuneReading | null {
  const lunarYear = resolveLunarYear(input.birthDateSolar, input.calendarInput);
  if (!lunarYear) return null;
  const sexagenary = getSexagenaryForYear(lunarYear);
  if (!sexagenary) return null;

  const pronoun = input.gender === 'nam' ? 'bạn' : input.gender === 'nu' ? 'bạn' : 'bạn';
  const name = input.fullName.trim() || 'bạn';
  const hasHour = Boolean(input.birthHourBranch && input.birthHourBranch.trim().length > 0);
  const hourNote = hasHour
    ? ' Kết hợp nhịp giờ sinh đã chọn, năm mới gợi nhắc sự linh hoạt khi đón cơ hội vào nửa đầu năm.'
    : '';

  let reading2027 = '';
  let advice2027 = '';

  if (sexagenary.relationTo2027 === 'tuong-sinh') {
    reading2027 = `Người tuổi ${sexagenary.canChi} mang mệnh ${sexagenary.napAmName} (${sexagenary.element}), bước vào năm Đinh Mùi 2027 (Thiên Hà Thủy) có nét hài hòa tương sinh dịu nhẹ. Đây là dịp thuận lợi để ${pronoun} nuôi dưỡng các dự định học tập, công việc và làm mới nhịp sống gia đình.${hourNote} Khi giữ được sự kiên trì và tinh thần cởi mở, những cố gắng từ trước dễ nhận về sự ghi nhận ấm áp.`;
    advice2027 = 'Chủ động ghi lại 3 mục tiêu nhỏ ngay đầu năm, duy trì lịch sinh hoạt điều độ và dành thời gian sẻ chia cùng người thân.';
  } else if (sexagenary.relationTo2027 === 'dong-hanh') {
    reading2027 = `Người tuổi ${sexagenary.canChi} mang mệnh ${sexagenary.napAmName} (${sexagenary.element}) gặp năm Đinh Mùi 2027 (Thiên Hà Thủy) đồng hành về khí sắc. Mùa xuân này nhấn mạnh sự kết nối, mở rộng bạn bè đồng điệu và lan tỏa nguồn năng lượng tinh tế trong công việc lẫn đời sống.${hourNote} Sự chân thành và biết lắng nghe sẽ giúp ${pronoun} tạo nên nhiều kỷ niệm đẹp suốt bốn mùa.`;
    advice2027 = 'Ưu tiên hợp tác nhóm, giữ lời hứa nhỏ trong công việc và thỉnh thoảng cho bản thân những khoảng nghỉ thư thái.';
  } else {
    reading2027 = `Người tuổi ${sexagenary.canChi} mang mệnh ${sexagenary.napAmName} (${sexagenary.element}), bước sang năm Đinh Mùi 2027 (Thiên Hà Thủy) phù hợp với nhịp sống chậm rãi và cân bằng. Khi biết sắp xếp thứ tự ưu tiên, ${pronoun} dễ tìm thấy sự vững tâm và giữ được phong độ ổn định trong các dự định cá nhân.${hourNote} Mọi thử thách nhẹ trong năm đều là cơ hội rèn sự điềm tĩnh và khéo léo.`;
    advice2027 = 'Phân chia thời gian hợp lý giữa công việc và nghỉ ngơi, đón nhận góp ý với tâm thế nhẹ nhàng và trân trọng từng niềm vui nhỏ.';
  }

  const blessing2027 = `Kính chúc ${name} một năm Đinh Mùi 2027 bình an, rạng rỡ, tâm thế vững vàng và đong đầy yêu thương bên gia đình.`;

  return {
    sexagenary,
    reading2027,
    advice2027,
    blessing2027,
  };
}
