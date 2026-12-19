import type { DiaChi } from './tuvi-tables';

export type QuanHeNguHanh =
  | 'duoc-sinh'
  | 'sinh-xuat'
  | 'khac-nhap'
  | 'khac-xuat'
  | 'binh-hoa';

export interface TuViTemplateSet {
  nhan: string;
  moTaNgan: string;
  congViec: string;
  taiLoc: string;
  sucKhoe: string;
  tinhDuyen: string;
  loiKhuyen: string;
  loiChucMau: string;
}

/**
 * 5 bộ template tương ứng 5 quan hệ Ngũ hành giữa mệnh bản thân và năm Đinh Mùi 2027 (Thiên Hà Thủy).
 * Gồm 4 mục nội dung chính (Công việc, Tài lộc, Sức khỏe, Tình duyên) × 5 bộ = 20 đoạn văn mẫu dân gian,
 * văn phong tích cực, mềm mỏng, mang tính giải trí đầu xuân.
 */
export const TUVI_TEMPLATES: Record<QuanHeNguHanh, TuViTemplateSet> = {
  'duoc-sinh': {
    nhan: 'Được sinh',
    moTaNgan: 'Năm 2027 (Thủy) tương sinh cho mệnh bản thân — nhịp xuân êm thuận và dễ đón tin vui.',
    congViec:
      'Bước sang năm Đinh Mùi 2027, vận khí tương sinh mở ra bầu không khí khá nhẹ nhàng và thuận lợi cho con đường học tập lẫn công việc của bạn. Những ý tưởng từng ấp ủ từ cuối năm trước dễ tìm được thời điểm phù hợp để khởi động hoặc nhận thêm sự gợi ý hữu ích từ người đi trước. Bạn vẫn nên giữ nhịp làm việc đều đặn, từng bước chắc chắn để thành quả được bền lâu thay vì vội vàng ôm đồm quá nhiều việc cùng lúc.',
    taiLoc:
      'Phương diện chi tiêu và tích lũy trong năm có xu hướng ổn định, dễ cân đối hơn so với những giai đoạn nhiều biến động. Nhờ có quý nhân hoặc sự phối hợp ăn ý từ tập thể, các cơ hội nhỏ giúp cải thiện thu nhập có thể xuất hiện vào dịp giữa năm. Dù vậy, theo góc nhìn vui đầu xuân, việc giữ thói quen ghi chép ngân sách và ưu tiên khoản tiết kiệm dự phòng vẫn là chìa khóa giúp bạn an tâm trọn năm.',
    sucKhoe:
      'Năng lượng đầu năm khá tươi mới, tinh thần cũng dễ tìm thấy sự thư thái khi bạn dành thời gian nghỉ ngơi hợp lý sau giờ làm việc. Những thói quen nhỏ như đi bộ nhẹ buổi sáng, uống đủ nước và ngủ đúng giờ sẽ giúp cơ thể duy trì sự dẻo dai tự nhiên suốt bốn mùa. Vào các dịp giao mùa, bạn chỉ cần chú ý giữ ấm và lắng nghe nhịp sinh hoạt của bản thân là đủ để đón năm mới thật khỏe khoắn.',
    tinhDuyen:
      'Không khí tình cảm và gắn kết gia đình năm nay mang sắc thái ấm áp, dễ tìm được tiếng nói chung trong các cuộc trò chuyện đầu năm. Người độc thân có thể cởi mở hơn trong các buổi họp mặt bạn bè, câu lạc bộ hoặc những chuyến đi ngắn để đón thêm những mối quen biết thú vị. Với người đã có đôi, sự sẻ chia chân thành từ những điều bình dị hằng ngày sẽ làm tình cảm thêm bền chặt và nhẹ nhàng.',
    loiKhuyen:
      'Chủ động bắt đầu một dự định nhỏ ngay trong quý đầu năm, giữ thói quen cảm ơn và trân trọng sự đồng hành từ người xung quanh.',
    loiChucMau:
      'một năm Đinh Mùi 2027 thuận gió xuôi buồm, tâm an trí sáng và đón thật nhiều niềm vui ngọt ngào bên gia đình.',
  },
  'sinh-xuat': {
    nhan: 'Sinh xuất',
    moTaNgan: 'Mệnh bản thân sinh cho năm 2027 (Thủy) — nên khéo phân bổ sức lực, tránh ôm đồm quá nhiều.',
    congViec:
      'Năm Đinh Mùi 2027 gợi nhắc bạn về sự cho đi và đầu tư công sức đúng chỗ trong công việc cũng như các dự án cá nhân. Bạn dễ trở thành người hỗ trợ đắc lực cho đồng đội, mang đến nhiều sáng kiến hay nên đôi khi sẽ thấy lịch trình hơi bận rộn. Chỉ cần khéo léo sắp xếp thứ tự ưu tiên và biết cách nhờ sự chung tay khi cần, nỗ lực của bạn vẫn sẽ được ghi nhận rất xứng đáng.',
    taiLoc:
      'Tài chính năm nay thiên về nhịp luân chuyển linh hoạt, có thể phát sinh một vài khoản chi dành cho việc học hỏi, nâng cấp bản thân hoặc chăm lo gia đình. Những khoản đầu tư bằng tri thức và trải nghiệm tuy chưa mang lại kết quả tức thì nhưng thường rất hữu ích về đường dài. Bạn nên lập kế hoạch chi tiêu rõ ràng trước các dịp mua sắm lớn để vừa thoải mái tận hưởng cuộc sống, vừa giữ được sự chủ động.',
    sucKhoe:
      'Vì có xu hướng nhiệt tình và dốc sức cho nhiều mục tiêu, bạn đôi lúc dễ cảm thấy hơi mỏi mệt nếu thức khuya kéo dài. Hãy tập thói quen ngắt nhịp nghỉ ngắn giữa ngày, hít thở sâu và dành ít nhất một buổi cuối tuần thật sự thư giãn bên sở thích yêu thích. Một bữa cơm nhà ấm nóng cùng giấc ngủ sâu sẽ nhanh chóng nạp lại nguồn sinh khí tươi vui cho bạn.',
    tinhDuyen:
      'Bạn mang đến cảm giác chu đáo và ấm áp cho người thân lẫn nửa kia nên các mối quan hệ xung quanh nhìn chung rất hài hòa. Tuy nhiên, trong năm mới, bạn cũng đừng quên chăm sóc cảm xúc của chính mình và nhẹ nhàng chia sẻ mong muốn để đôi bên hiểu nhau hơn. Sự lắng nghe từ hai phía sẽ giúp câu chuyện tình cảm luôn cân bằng, thoải mái và bền lâu.',
    loiKhuyen:
      'Học cách nói “để mình sắp xếp lại” khi quá tải, dành thời gian tái tạo năng lượng để giữ phong độ tươi mới suốt cả năm.',
    loiChucMau:
      'một năm Đinh Mùi 2027 bền bỉ nhẹ nhàng, mọi sự tận tâm đều nở hoa tốt lành và luôn có khoảng nghỉ êm đềm.',
  },
  'khac-nhap': {
    nhan: 'Khắc nhập',
    moTaNgan: 'Năm 2027 (Thủy) khắc mệnh bản thân — nhịp xuân nhắc nhở sự điềm tĩnh, cẩn trọng và linh hoạt.',
    congViec:
      'Xét theo góc độ ngũ hành dân gian, năm Đinh Mùi 2027 là dịp tuyệt vời để bạn rèn luyện sự điềm tĩnh và tính linh hoạt trong công việc. Thỉnh thoảng có thể xuất hiện vài thay đổi nhỏ về kế hoạch hoặc tiến độ đòi hỏi bạn quan sát kỹ trước khi đưa ra quyết định mới. Khi bạn giữ được sự bình tĩnh, kiểm tra kỹ từng chi tiết và lắng nghe góc nhìn đa chiều, mọi trở ngại đều dễ chuyển thành bài học kinh nghiệm quý giá.',
    taiLoc:
      'Về chi tiêu trong năm nay, tinh thần “chậm mà chắc” sẽ mang lại cho bạn cảm giác an tâm nhất. Trước những lời mời mua sắm hoặc kế hoạch tài chính mới, bạn nên dành thêm thời gian cân nhắc kỹ lưỡng để lựa chọn phương án phù hợp nhất với khả năng của mình. Việc giữ một khoản dự phòng gọn gàng và ưu tiên giá trị thiết thực sẽ giúp túi tiền luôn vững vàng suốt bốn mùa.',
    sucKhoe:
      'Nhịp sống bận rộn hoặc thời tiết thay đổi có thể khiến bạn dễ nhạy cảm hơn nếu chưa sắp xếp tốt giờ giấc sinh hoạt. Hãy ưu tiên những bữa ăn cân bằng, giảm bớt đồ uống kích thích vào buổi tối và duy trì thói quen vận động nhẹ nhàng như giãn cơ hay đi dạo công viên. Một tinh thần lạc quan và biết thả lỏng khi căng thẳng chính là bí quyết giữ sức khỏe tốt nhất cho năm mới.',
    tinhDuyen:
      'Trong giao tiếp với người thương và gia đình, đôi khi những hiểu lầm nhỏ dễ nảy sinh chỉ vì lời nói vội vàng lúc đang mệt. Chỉ cần chậm lại một nhịp, chọn cách diễn đạt nhẹ nhàng và đặt mình vào góc nhìn của đối phương, mọi khoảng cách đều nhanh chóng tan biến. Năm 2027 rất hợp để bạn vun đắp sự thấu hiểu qua những buổi trò chuyện ấm áp bên tách trà ngày xuân.',
    loiKhuyen:
      'Giữ nhịp sống điều độ, suy nghĩ thấu đáo trước các quyết định quan trọng và luôn giữ nụ cười bình thản trước mọi thay đổi.',
    loiChucMau:
      'một năm Đinh Mùi 2027 tâm vững lòng an, gặp chuyện gì cũng êm xuôi giải tỏa và luôn ấm áp bên những người thương yêu.',
  },
  'khac-xuat': {
    nhan: 'Khắc xuất',
    moTaNgan: 'Mệnh bản thân khắc năm 2027 (Thủy) — bạn nắm thế chủ động, kiên định xoay chuyển tình thế.',
    congViec:
      'Năm Đinh Mùi 2027 mở ra không gian để bạn phát huy tinh thần chủ động, bản lĩnh và khả năng sắp xếp công việc mạch lạc. Những tình huống cần ra quyết định nhanh hoặc đứng ra điều phối thường nằm trong tầm tay khi bạn giữ được sự tự tin đi kèm thái độ lắng nghe. Tuy nhiên, hãy tránh quá khắt khe với bản thân và cộng sự để bầu không khí làm việc luôn dễ chịu và hiệu quả.',
    taiLoc:
      'Bạn có xu hướng kiểm soát khá tốt dòng tiền cá nhân nhờ sự thực tế và óc tính toán gọn gàng. Năm nay thích hợp để rà soát lại các khoản chi định kỳ, tối ưu hóa nguồn lực hiện có và đặt ra mục tiêu tích lũy rõ ràng theo từng quý. Dù công việc bận rộn, những quyết định chắc tay và không chạy theo tâm lý đám đông sẽ giúp bạn duy trì nền tảng tài chính vững chãi.',
    sucKhoe:
      'Thể chất của bạn nhìn chung có sức bền tốt, nhưng đôi khi vì muốn hoàn thành thật chỉn chu mọi việc nên dễ quên dành thời gian thư giãn. Bạn hãy thêm vào lịch tuần những khoảng nghỉ chất lượng như thể thao nhẹ, nghe nhạc thư giãn hoặc du lịch ngắn ngày để làm mới tinh thần. Cân bằng tốt giữa năng suất và nghỉ ngơi sẽ giúp bạn giữ trọn phong độ khỏe khoắn cả năm.',
    tinhDuyen:
      'Sự rõ ràng và đáng tin cậy của bạn tạo nên cảm giác an toàn cho những người thân yêu xung quanh. Đôi lúc trong năm mới, bạn có thể thử mềm mại và cởi mở chia sẻ cảm xúc hơn thay vì luôn giữ vai trò mạnh mẽ gánh vác mọi thứ. Một chút lãng mạn tinh tế và những lời hỏi han đúng lúc sẽ khiến tình cảm đôi lứa lẫn gia đình thêm phần ngọt ngào.',
    loiKhuyen:
      'Phát huy thế mạnh chủ động nhưng đừng quên sự mềm dẻo; biết cân bằng giữa công việc và niềm vui riêng sẽ giúp năm mới trọn vẹn hơn.',
    loiChucMau:
      'một năm Đinh Mùi 2027 vững vàng tự tin, chủ động nắm bắt cơ hội đẹp và gặt hái thật nhiều thành quả đáng tự hào.',
  },
  'binh-hoa': {
    nhan: 'Bình hòa',
    moTaNgan: 'Cùng mang hành Thủy với năm 2027 — năng lượng đồng điệu, ổn định và thuận lợi kết nối.',
    congViec:
      'Năng lượng đồng hành của năm Đinh Mùi 2027 mang lại cho bạn nhịp độ ổn định và sự kết nối khá ăn ý với môi trường xung quanh. Đây là giai đoạn dễ hợp tác nhóm, chia sẻ kinh nghiệm cùng bạn bè đồng điệu và củng cố chuyên môn đang theo đuổi. Nếu biết đặt ra một vài cột mốc mới mẻ để tự làm mới bản thân, bạn sẽ cảm thấy mỗi ngày làm việc đều tràn đầy hứng khởi.',
    taiLoc:
      'Tài chính năm nay giữ được thế cân bằng dễ chịu, phù hợp với việc duy trì nhịp thu chi ổn định và từng bước bồi đắp kế hoạch dài hạn. Các cơ hội mở rộng mối quan hệ tích cực trong công việc có thể gián tiếp mang lại nhiều gợi ý hữu ích vào nửa cuối năm. Bạn vẫn nên ưu tiên các lựa chọn minh bạch, vừa sức và tránh quyết định vội vã theo cảm xúc nhất thời.',
    sucKhoe:
      'Nhờ tâm thế nhẹ nhàng và dễ thích nghi, bạn khá thuận lợi trong việc duy trì nhịp sống cân bằng giữa làm việc và giải trí. Năm mới rất hợp để bạn thử một bộ môn thư giãn mới như bơi lội, yoga, thiền thở nhẹ hoặc đi dạo ngoài trời cùng người thân. Chỉ cần giữ thói quen ăn uống thanh đạm và uống đủ nước mỗi ngày, tinh thần bạn sẽ luôn tươi tắn và tràn đầy sức sống.',
    tinhDuyen:
      'Đời sống tình cảm và giao lưu bạn bè trong năm 2027 mang màu sắc hài hòa, dễ tìm thấy sự đồng cảm sâu sắc. Người đang tìm kiếm một nửa có thể gặp gỡ những người hợp tính thông qua công việc chung hoặc sở thích văn hóa nghệ thuật. Với các cặp đôi và gia đình, việc cùng nhau lên kế hoạch cho những bữa cơm sum họp hay chuyến đi chơi ngắn sẽ lưu giữ thật nhiều kỷ niệm đẹp.',
    loiKhuyen:
      'Giữ trọn sự chân thành, mở rộng vòng kết nối tích cực và làm mới lịch trình thường nhật bằng những mục tiêu nho nhỏ đầy thú vị.',
    loiChucMau:
      'một năm Đinh Mùi 2027 hài hòa êm ấm, gặp gỡ nhiều bạn lành và luôn ngập tràn năng lượng tích cực mỗi sớm mai.',
  },
};

/**
 * 12 bộ câu giải thích ngắn cho "Tháng thuận lợi" trong năm 2027 dựa trên Tam hợp Địa Chi.
 */
export const THANG_THUAN_LOI_THEO_CHI: Record<DiaChi, string> = {
  Tý: 'Ba tháng Thân – Tý – Thìn tạo mạch tam hợp cho tuổi Tý, rất hợp để kết nối bạn bè và triển khai các kế hoạch cần sự linh hoạt.',
  Sửu: 'Chuỗi tháng Tỵ – Dậu – Sửu đồng điệu với nhịp bền bỉ của tuổi Sửu, giúp bạn dễ sắp xếp công việc gọn gàng và ổn định.',
  Dần: 'Tam hợp Dần – Ngọ – Tuất mang lại sinh khí hào hứng cho tuổi Dần, thích hợp khởi động mục tiêu mới hoặc du xuân gặp gỡ.',
  Mão: 'Tuổi Mão nằm ngay trong bộ tam hợp Hợi – Mão – Mùi của năm 2027, dễ cảm nhận sự nhẹ nhàng và hòa hợp trong các tháng này.',
  Thìn: 'Ba tháng Thân – Tý – Thìn nâng đỡ sự tự tin cho tuổi Thìn, phù hợp trao đổi ý tưởng và mở rộng vòng kết nối công việc.',
  Tỵ: 'Nhịp tam hợp Tỵ – Dậu – Sửu đem lại cảm giác rõ ràng cho tuổi Tỵ, thuận lợi để hoàn thiện các dự định đang theo đuổi.',
  Ngọ: 'Bộ tam hợp Dần – Ngọ – Tuất thắp thêm năng lượng lạc quan cho tuổi Ngọ, hợp với những chuyến đi mới hoặc hợp tác nhóm.',
  Mùi: 'Là năm tuổi đồng điệu với Hợi – Mão – Mùi, tuổi Mùi dễ tìm thấy cảm hứng cân bằng và sự ủng hộ ấm áp từ người thân.',
  Thân: 'Tam hợp Thân – Tý – Thìn giúp tuổi Thân phát huy sự nhanh nhạy, thích hợp xử lý công việc sáng tạo và giao lưu đầu năm.',
  Dậu: 'Ba tháng Tỵ – Dậu – Sửu hỗ trợ sự chỉn chu của tuổi Dậu, giúp bạn tự tin hơn khi rà soát kế hoạch cá nhân và tài chính.',
  Tuất: 'Chuỗi tháng Dần – Ngọ – Tuất mang bầu không khí ấm áp cho tuổi Tuất, dễ gặp đồng đội ăn ý và những tin vui nho nhỏ.',
  Hợi: 'Nằm trong tam hợp Hợi – Mão – Mùi cùng năm Đinh Mùi 2027, tuổi Hợi dễ đón nhịp sống êm đềm và nhiều buổi sum vầy trọn vẹn.',
};

/**
 * Mô tả ngắn về quan hệ Địa Chi giữa tuổi người xem và Chi năm 2027 (Mùi).
 */
export const QUAN_HE_DIA_CHI_META = {
  'ban-menh': {
    label: 'Bản mệnh (Đồng Chi Mùi)',
    note: 'Năm tuổi Đinh Mùi 2027 là dịp nhìn lại chặng đường cũ, giữ tâm thế nhẹ nhàng và ưu tiên chăm sóc bản thân.',
  },
  'tam-hop': {
    label: 'Tam hợp với Mùi',
    note: 'Thuộc bộ tam hợp Hợi – Mão – Mùi cùng năm 2027, dễ tìm được sự đồng điệu và sẻ chia từ người xung quanh.',
  },
  'tu-hanh-xung': {
    label: 'Tứ hành xung với Mùi',
    note: 'Thuộc nhóm Thìn – Tuất – Sửu – Mùi; theo dân gian chỉ cần giữ sự điềm tĩnh, linh hoạt và cởi mở là mọi việc đều êm đẹp.',
  },
  'binh-thuong': {
    label: 'Hài hòa trung tính',
    note: 'Địa chi không xung không hợp quá mạnh với năm Mùi, tạo nhịp sống thoải mái để bạn chủ động sắp xếp mục tiêu.',
  },
} as const;
