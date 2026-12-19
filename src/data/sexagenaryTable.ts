import type { FiveElement } from '../types/campaign';

export interface NapAmPair {
  pairIndex: number;
  name: string;
  element: FiveElement;
  sampleDescription: string;
}

export const HEAVENLY_STEMS_LIST = [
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
] as const;

export const EARTHLY_BRANCHES_LIST = [
  { key: 'ty', name: 'Tý', animal: 'Chuột' },
  { key: 'suu', name: 'Sửu', animal: 'Trâu' },
  { key: 'dan', name: 'Dần', animal: 'Hổ' },
  { key: 'mao', name: 'Mão', animal: 'Mèo' },
  { key: 'thin', name: 'Thìn', animal: 'Rồng' },
  { key: 'ty-ran', name: 'Tỵ', animal: 'Rắn' },
  { key: 'ngo', name: 'Ngọ', animal: 'Ngựa' },
  { key: 'mui', name: 'Mùi', animal: 'Dê' },
  { key: 'than', name: 'Thân', animal: 'Khỉ' },
  { key: 'dau', name: 'Dậu', animal: 'Gà' },
  { key: 'tuat', name: 'Tuất', animal: 'Chó' },
  { key: 'hoi', name: 'Hợi', animal: 'Lợn' },
] as const;

export const BIRTH_HOUR_OPTIONS = [
  { key: '', label: 'Không rõ / Bỏ qua (luận tổng quát)' },
  { key: 'ty', label: 'Giờ Tý (23:00 – 00:59)' },
  { key: 'suu', label: 'Giờ Sửu (01:00 – 02:59)' },
  { key: 'dan', label: 'Giờ Dần (03:00 – 04:59)' },
  { key: 'mao', label: 'Giờ Mão (05:00 – 06:59)' },
  { key: 'thin', label: 'Giờ Thìn (07:00 – 08:59)' },
  { key: 'ty-ran', label: 'Giờ Tỵ (09:00 – 10:59)' },
  { key: 'ngo', label: 'Giờ Ngọ (11:00 – 12:59)' },
  { key: 'mui', label: 'Giờ Mùi (13:00 – 14:59)' },
  { key: 'than', label: 'Giờ Thân (15:00 – 16:59)' },
  { key: 'dau', label: 'Giờ Dậu (17:00 – 18:59)' },
  { key: 'tuat', label: 'Giờ Tuất (19:00 – 20:59)' },
  { key: 'hoi', label: 'Giờ Hợi (21:00 – 22:59)' },
] as const;

/**
 * 30 cặp Nạp Âm chuẩn Lục Thập Hoa Giáp (60 năm)
 * pairIndex = Math.floor((((lunarYear - 4) % 60) + 60) % 60 / 2)
 */
export const NAP_AM_PAIRS: NapAmPair[] = [
  { pairIndex: 0, name: 'Hải Trung Kim', element: 'Kim', sampleDescription: 'Vàng trong biển — điềm đạm, sâu sắc và giàu nội lực.' },
  { pairIndex: 1, name: 'Lư Trung Hỏa', element: 'Hỏa', sampleDescription: 'Lửa trong lò — nhiệt huyết, bền bỉ và ấm áp.' },
  { pairIndex: 2, name: 'Đại Lâm Mộc', element: 'Mộc', sampleDescription: 'Gỗ rừng lớn — bao dung, vững vàng và che chở.' },
  { pairIndex: 3, name: 'Lộ Bàng Thổ', element: 'Thổ', sampleDescription: 'Đất ven đường — thực tế, gần gũi và đáng tin cậy.' },
  { pairIndex: 4, name: 'Kiếm Phong Kim', element: 'Kim', sampleDescription: 'Vàng mũi kiếm — quyết đoán, sắc sảo và bản lĩnh.' },
  { pairIndex: 5, name: 'Sơn Đầu Hỏa', element: 'Hỏa', sampleDescription: 'Lửa trên núi — rạng rỡ, nhiệt thành và phóng khoáng.' },
  { pairIndex: 6, name: 'Giản Hạ Thủy', element: 'Thủy', sampleDescription: 'Nước khe suối — tinh tế, linh hoạt và giàu cảm xúc.' },
  { pairIndex: 7, name: 'Thành Đầu Thổ', element: 'Thổ', sampleDescription: 'Đất đầu thành — kiên định, trách nhiệm và chu toàn.' },
  { pairIndex: 8, name: 'Bạch Lạp Kim', element: 'Kim', sampleDescription: 'Vàng chân đèn — sáng tỏ, chân thành và dễ mến.' },
  { pairIndex: 9, name: 'Dương Liễu Mộc', element: 'Mộc', sampleDescription: 'Gỗ cây liễu — mềm mại, khéo léo và dễ thích nghi.' },
  { pairIndex: 10, name: 'Tuyền Trung Thủy', element: 'Thủy', sampleDescription: 'Nước trong suối — trong trẻo, sáng tạo và tinh anh.' },
  { pairIndex: 11, name: 'Ốc Thượng Thổ', element: 'Thổ', sampleDescription: 'Đất nóc nhà — ngăn nắp, kín đáo và vững chãi.' },
  { pairIndex: 12, name: 'Tích Lịch Hỏa', element: 'Hỏa', sampleDescription: 'Lửa sấm sét — năng động, bứt phá và nhanh nhạy.' },
  { pairIndex: 13, name: 'Tùng Bách Mộc', element: 'Mộc', sampleDescription: 'Gỗ tùng bách — ngay thẳng, dẻo dai và trường tồn.' },
  { pairIndex: 14, name: 'Trường Lưu Thủy', element: 'Thủy', sampleDescription: 'Nước chảy dài — rộng mở, bền chí và phóng khoáng.' },
  { pairIndex: 15, name: 'Sa Trung Kim', element: 'Kim', sampleDescription: 'Vàng trong cát — khiêm tốn, sâu lắng và càng rèn càng sáng.' },
  { pairIndex: 16, name: 'Sơn Hạ Hỏa', element: 'Hỏa', sampleDescription: 'Lửa dưới núi — ấm áp, tinh tế và giàu nghị lực.' },
  { pairIndex: 17, name: 'Bình Địa Mộc', element: 'Mộc', sampleDescription: 'Gỗ đồng bằng — hiền hòa, lạc quan và dễ kết giao.' },
  { pairIndex: 18, name: 'Bích Thượng Thổ', element: 'Thổ', sampleDescription: 'Đất trên vách — cẩn trọng, nguyên tắc và bền bỉ.' },
  { pairIndex: 19, name: 'Kim Bạch Kim', element: 'Kim', sampleDescription: 'Vàng pha bạc — tinh khiết, sáng suốt và thanh cao.' },
  { pairIndex: 20, name: 'Phú Đăng Hỏa', element: 'Hỏa', sampleDescription: 'Lửa đèn dầu — soi sáng, tận tâm và lan tỏa ấm áp.' },
  { pairIndex: 21, name: 'Thiên Hà Thủy', element: 'Thủy', sampleDescription: 'Nước trên trời — dịu dàng, rộng lượng và tươi mới.' },
  { pairIndex: 22, name: 'Đại Trạch Thổ', element: 'Thổ', sampleDescription: 'Đất nền nhà — điềm tĩnh, vững tâm và đáng tin.' },
  { pairIndex: 23, name: 'Thoa Xuyến Kim', element: 'Kim', sampleDescription: 'Vàng trang sức — duyên dáng, tinh tế và chu đáo.' },
  { pairIndex: 24, name: 'Tang Đố Mộc', element: 'Mộc', sampleDescription: 'Gỗ cây dâu — cần mẫn, khéo tay và sáng tạo.' },
  { pairIndex: 25, name: 'Đại Khê Thủy', element: 'Thủy', sampleDescription: 'Nước khe lớn — nhiệt huyết, cởi mở và dồi dào sinh khí.' },
  { pairIndex: 26, name: 'Sa Trung Thổ', element: 'Thổ', sampleDescription: 'Đất pha cát — hòa nhã, dễ gần và bền lòng.' },
  { pairIndex: 27, name: 'Thiên Thượng Hỏa', element: 'Hỏa', sampleDescription: 'Lửa trên trời — rực rỡ, lạc quan và truyền cảm hứng.' },
  { pairIndex: 28, name: 'Thạch Lựu Mộc', element: 'Mộc', sampleDescription: 'Gỗ thạch lựu — kiên cường, sắc bén và giàu sức sống.' },
  { pairIndex: 29, name: 'Đại Hải Thủy', element: 'Thủy', sampleDescription: 'Nước biển lớn — khoáng đạt, bao dung và sâu rộng.' },
];

/**
 * Ngày Tết Nguyên Đán Dương lịch (YYYY-MM-DD) cho các năm 1920–2030.
 * Dùng để xác định chính xác năm âm lịch nếu người dùng sinh vào tháng 1–2 dương lịch.
 */
export const TET_SOLAR_DATES: Record<number, string> = {
  1920: '1920-02-20', 1921: '1921-02-08', 1922: '1922-01-28', 1923: '1923-02-16', 1924: '1924-02-05',
  1925: '1925-01-24', 1926: '1926-02-13', 1927: '1927-02-02', 1928: '1928-01-23', 1929: '1929-02-10',
  1930: '1930-01-30', 1931: '1931-02-17', 1932: '1932-02-06', 1933: '1933-01-26', 1934: '1934-02-14',
  1935: '1935-02-04', 1936: '1936-01-24', 1937: '1937-02-11', 1938: '1938-01-31', 1939: '1939-02-19',
  1940: '1940-02-08', 1941: '1941-01-27', 1942: '1942-02-15', 1943: '1943-02-05', 1944: '1944-01-25',
  1945: '1945-02-13', 1946: '1946-02-02', 1947: '1947-01-22', 1948: '1948-02-10', 1949: '1949-01-29',
  1950: '1950-02-17', 1951: '1951-02-06', 1952: '1952-01-27', 1953: '1953-02-14', 1954: '1954-02-03',
  1955: '1955-01-24', 1956: '1956-02-12', 1957: '1957-01-31', 1958: '1958-02-18', 1959: '1959-02-08',
  1960: '1960-01-28', 1961: '1961-02-15', 1962: '1962-02-05', 1963: '1963-01-25', 1964: '1964-02-13',
  1965: '1965-02-02', 1966: '1966-01-21', 1967: '1967-02-09', 1968: '1968-01-30', 1969: '1969-02-17',
  1970: '1970-02-06', 1971: '1971-01-27', 1972: '1972-02-15', 1973: '1973-02-03', 1974: '1974-01-23',
  1975: '1975-02-11', 1976: '1976-01-31', 1977: '1977-02-18', 1978: '1978-02-07', 1979: '1979-01-28',
  1980: '1980-02-16', 1981: '1981-02-05', 1982: '1982-01-25', 1983: '1983-02-13', 1984: '1984-02-02',
  1985: '1985-02-20', 1986: '1986-02-09', 1987: '1987-01-29', 1988: '1988-02-17', 1989: '1989-02-06',
  1990: '1990-01-27', 1991: '1991-02-15', 1992: '1992-02-04', 1993: '1993-01-23', 1994: '1994-02-10',
  1995: '1995-01-31', 1996: '1996-02-19', 1997: '1997-02-07', 1998: '1998-01-28', 1999: '1999-02-16',
  2000: '2000-02-05', 2001: '2001-01-24', 2002: '2002-02-12', 2003: '2003-02-01', 2004: '2004-01-22',
  2005: '2005-02-09', 2006: '2006-01-29', 2007: '2007-02-18', 2008: '2008-02-07', 2009: '2009-01-26',
  2010: '2010-02-14', 2011: '2011-02-03', 2012: '2012-01-23', 2013: '2013-02-10', 2014: '2014-01-31',
  2015: '2015-02-19', 2016: '2016-02-08', 2017: '2017-01-28', 2018: '2018-02-16', 2019: '2019-02-05',
  2020: '2020-01-25', 2021: '2021-02-12', 2022: '2022-02-01', 2023: '2023-01-22', 2024: '2024-02-10',
  2025: '2025-01-29', 2026: '2026-02-17', 2027: '2027-02-06', 2028: '2028-01-26', 2029: '2029-02-13',
  2030: '2030-02-03',
};
