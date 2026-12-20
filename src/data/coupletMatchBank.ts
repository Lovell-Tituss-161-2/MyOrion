export interface CoupletMatchItem {
  /** Mã định danh duy nhất của cặp câu đối */
  id: string;
  /** Vế trên (vế xuất), kết thúc bằng thanh trắc */
  upper: string;
  /** Vế dưới (vế đối), kết thúc bằng thanh bằng */
  lower: string;
  /** Chú thích ngắn giải thích ý nghĩa hiển thị sau khi ghép đúng */
  note?: string;
}

/**
 * Bộ 22 câu đối Tết truyền thống, dân gian và câu chúc ngắn treo cửa phổ biến của Việt Nam.
 * Giữ nguyên thanh luật đối cơ bản (vế trên kết thanh trắc, vế dưới kết thanh bằng)
 * và tách biệt hoàn toàn với dữ liệu trang trí cây đào ở couplets.ts.
 */
export const COUPLET_MATCH_BANK: CoupletMatchItem[] = [
  {
    id: 'tet-do-xanh',
    upper: 'Thịt mỡ, dưa hành, câu đối đỏ',
    lower: 'Cây nêu, tràng pháo, bánh chưng xanh',
    note: 'Câu đối dân gian quen thuộc nhất mỗi dịp Tết cổ truyền, gói trọn hương vị và sắc màu ngày xuân.',
  },
  {
    id: 'can-khon-xuan-vao',
    upper: 'Tối ba mươi, khép cánh càn khôn, ních chặt lại kẻo Ma Vương đưa quỷ tới',
    lower: 'Sáng mồng một, lỏng then tạo hoá, mở toang ra cho thiếu nữ rước Xuân vào',
    note: 'Câu đối Tết cổ truyền hào sảng, gửi gắm mong ước trừ tà khí đêm giao thừa để đón sinh khí mùa xuân.',
  },
  {
    id: 'coi-phuc-cay-duc',
    upper: 'Xuân sang cội phúc sinh nhành lộc',
    lower: 'Tết về cây đức trổ thêm hoa',
    note: 'Nhắc nhở phúc lộc bền vững luôn bắt nguồn từ nếp sống thiện lành và vun bồi chữ đức.',
  },
  {
    id: 'thien-tang-tue-nguyet',
    upper: 'Thiên tăng tuế nguyệt nhân tăng thọ',
    lower: 'Xuân mãn càn khôn phúc mãn đường',
    note: 'Câu đối Hán Việt kinh điển mừng thọ đầu xuân: trời thêm năm tháng người thêm thọ, xuân đầy trời đất phúc đầy nhà.',
  },
  {
    id: 'tan-nien-tan-tai',
    upper: 'Tân niên, tân phúc, tân phú quý',
    lower: 'Tấn tài, tấn lộc, tấn bình an',
    note: 'Lời chúc khai xuân song hành cả tài lộc lẫn bình an suốt bốn mùa.',
  },
  {
    id: 'da-loc-dac-nhan-tam',
    upper: 'Đa lộc, đa tài, đa phú quý',
    lower: 'Đắc thời, đắc lợi, đắc nhân tâm',
    note: 'Đề cao giá trị của thời vận, tài lộc đi cùng lòng người thuận hoà.',
  },
  {
    id: 'loc-biec-mai-vang',
    upper: 'Lộc biếc, mai vàng, xuân hạnh phúc',
    lower: 'Đời vui, sức khoẻ, tết an khang',
    note: 'Lời chúc mộc mạc mà trọn vẹn với sức khoẻ, niềm vui và sự sum vầy.',
  },
  {
    id: 'xuan-an-khang',
    upper: 'Xuân an khang đức tài như ý',
    lower: 'Niên thịnh vượng phúc thọ vô biên',
    note: 'Cặp câu đối chúc một năm mới đủ đầy cả đức tài lẫn phúc thọ lâu dài.',
  },
  {
    id: 'phuc-day-nha-duc-ngap-tran',
    upper: 'Phúc đầy nhà, năm thêm giàu có',
    lower: 'Đức ngập tràn, ngày một vinh hoa',
    note: 'Mong cầu gia đạo hưng thịnh trên nền tảng gìn giữ gia phong và lòng nhân hậu.',
  },
  {
    id: 'phuc-man-duong',
    upper: 'Phúc mãn đường niên tăng phú quý',
    lower: 'Đức lưu quang nhật tiến vinh hoa',
    note: 'Câu đối chúc gia đình phúc đức sum vầy, ánh sáng thiện lành theo mãi qua từng năm.',
  },
  {
    id: 'gia-dinh-sum-hop',
    upper: 'Tết đến gia đình vui sum họp',
    lower: 'Xuân về con cháu hưởng bình an',
    note: 'Tôn vinh giá trị đoàn viên ấm áp của người Việt mỗi độ xuân về.',
  },
  {
    id: 'tram-dieu-nhu-y',
    upper: 'Chúc Tết đến trăm điều như ý',
    lower: 'Mừng Xuân sang vạn sự thành công',
    note: 'Lời chúc đầu năm rộng mở, gửi niềm tin vào những khởi đầu thuận lợi.',
  },
  {
    id: 'hoa-khai-truc-bao',
    upper: 'Hoa khai phú quý',
    lower: 'Trúc báo bình an',
    note: 'Câu đối bốn chữ thường treo hai bên cửa, lấy hoa nở và cành trúc làm biểu tượng may mắn.',
  },
  {
    id: 'xuan-ve-tram-hoa',
    upper: 'Xuân về trăm hoa nở',
    lower: 'Tết đến vạn nhà vui',
    note: 'Bức tranh đầu xuân tươi tắn với sắc hoa rộn ràng và niềm vui lan khắp xóm làng.',
  },
  {
    id: 'mai-vang-dao-tham',
    upper: 'Mai vàng nở rộ mừng năm mới',
    lower: 'Đào thắm khoe hương đón xuân sang',
    note: 'Gợi nhắc sắc mai phương Nam và sắc đào phương Bắc cùng hoà nhịp trong ngày Tết Việt.',
  },
  {
    id: 'ngan-hoa-van-nha',
    upper: 'Ngàn hoa khoe sắc thắm',
    lower: 'Vạn nhà đón xuân sang',
    note: 'Cặp câu ngắn năm chữ giàu nhịp điệu, hợp treo cổng nhà hoặc phòng khách đầu năm.',
  },
  {
    id: 'canh-dao-banh-chung',
    upper: 'Xuân sang cành đào thắm',
    lower: 'Tết đến bánh chưng xanh',
    note: 'Nhắc hai hình ảnh thân thương báo hiệu Tết đã chạm ngõ mỗi gia đình.',
  },
  {
    id: 'mung-xuan-hanh-phuc',
    upper: 'Mừng xuân sang hạnh phúc',
    lower: 'Đón tết mới bình an',
    note: 'Câu chúc ngắn gọn, dễ nhớ, gửi trọn hai điều quý giá nhất là hạnh phúc và bình an.',
  },
  {
    id: 'tang-phuc-them-tho',
    upper: 'Năm mới tăng phúc, tăng tài lộc',
    lower: 'Ngày xuân thêm thọ, thêm an khang',
    note: 'Lời chúc cân đối dành tặng ông bà, cha mẹ và những người thân yêu dịp đầu năm.',
  },
  {
    id: 'dat-troi-non-song',
    upper: 'Đất trời vào xuân mới',
    lower: 'Non sông rạng sắc hoa',
    note: 'Khí xuân lan toả từ đất trời đến núi sông, mở ra năm mới tươi sáng.',
  },
  {
    id: 'mua-xuan-hoa-dao-no',
    upper: 'Mùa xuân hoa đào nở',
    lower: 'Ngày tết bánh chưng thơm',
    note: 'Gợi nhớ mùi bánh chưng xanh bên bếp lửa hồng và nhành đào khoe sắc đầu xuân.',
  },
  {
    id: 'canh-mai-nen-huong',
    upper: 'Cành mai vàng đón tết',
    lower: 'Nén hương trầm nhớ ơn',
    note: 'Nhắc nét đẹp uống nước nhớ nguồn của người Việt bên bàn thờ gia tiên ngày Tết.',
  },
];
