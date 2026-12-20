export interface LiXiQuizQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export const LIXI_QUIZ_BANK: LiXiQuizQuestion[] = [
  // 1. Nguồn gốc & từ nguyên
  {
    id: 'lx-01',
    question: 'Tên gọi "lì xì" trong tiếng Việt được cho là bắt nguồn từ âm đọc của ngôn ngữ nào?',
    options: [
      'Tiếng Quảng Đông (Trung Quốc), từ chữ "lợi thị" (利市)',
      'Tiếng Nhật cổ, ghép từ tên hai loài hoa mùa xuân',
      'Tiếng Phạn cổ dùng trong các lễ hội mùa màng',
      'Tiếng Pháp du nhập vào Nam Bộ cuối thế kỷ XIX',
    ],
    correctIndex: 0,
    explanation:
      '“Lì xì” là cách Việt hóa âm đọc tiếng Quảng Đông của từ “lợi thị” (mang nghĩa gặp điều thuận lợi, may mắn). Một điều thú vị là ban đầu từ này còn gắn với việc cầu chúc mua may bán đắt khi mở hàng đầu năm.',
  },
  {
    id: 'lx-02',
    question: 'Trong đời sống người Việt, hai cách gọi "mừng tuổi" và "lì xì" thường phân bố theo vùng miền ra sao?',
    options: [
      'Miền Bắc hay gọi "lì xì", còn miền Nam chỉ gọi "tiền Tết"',
      'Miền Bắc phổ biến gọi "mừng tuổi", còn miền Nam quen gọi "lì xì"',
      '"Mừng tuổi" chỉ dùng ở vùng núi, còn đồng bằng chỉ gọi "lì xì"',
      'Cả nước chỉ dùng chung một từ "hồng bao" trong giao tiếp hằng ngày',
    ],
    correctIndex: 1,
    explanation:
      'Người miền Bắc quen dùng cụm từ thuần Việt “mừng tuổi” (mừng thêm một tuổi mới bình an), trong khi người miền Nam thường gọi “lì xì”. Nghe qua cách gọi vùng miền đôi khi cũng đoán được quê hương của người nói đấy!',
  },
  {
    id: 'lx-03',
    question: 'Theo nghĩa chữ Hán - Việt gốc, hai chữ "lợi" (利) và "thị" (市) trong "lợi thị" gắn với ý niệm nào?',
    options: [
      'Cầu chúc mưa thuận gió hòa cho mùa gặt tháng Mười',
      'Sự yên tĩnh tuyệt đối trong đêm trừ tịch',
      'Tốt lành, sinh lời và chợ phiên buôn bán phát đạt đầu xuân',
      'Tên gọi một loại giấy nhuộm đỏ của thợ thủ công xưa',
    ],
    correctIndex: 2,
    explanation:
      '“Lợi” là thuận lợi, có ích, còn “thị” vốn chỉ chợ búa hay việc giao thương. Thuở đầu, người buôn bán hay tặng nhau tiền “lợi thị” ngày khai xuân để lấy vía hanh thông, rồi dần lan rộng thành phong tục mừng năm mới chung.',
  },
  {
    id: 'lx-04',
    question: 'Trong thư tịch cổ Á Đông, tên gọi "áp tuế tiền" (壓歲錢) trước đây mang hàm ý gì?',
    options: [
      'Tiền dùng để mua lịch vạn niên mới vào tháng Chạp',
      'Tiền nộp thuế ruộng đất vào ngày đầu tiên của năm',
      'Tiền thưởng cho người gác trống canh đêm Giao thừa',
      'Tiền dùng để "trấn áp" ma quỷ quấy nhiễu và chúc bình yên qua tuổi mới',
    ],
    correctIndex: 3,
    explanation:
      'Chữ “tuế” vừa có nghĩa là năm/tuổi, vừa trùng âm với tên yêu quái “Tuế” trong truyện dân gian. Vì thế “áp tuế tiền” hàm ý đồng tiền hộ mệnh giúp trẻ bình an bước sang tuổi mới—một cách chơi chữ đồng âm cực kỳ khéo của người xưa.',
  },

  // 2. Truyền thuyết dân gian gắn với lì xì
  {
    id: 'lx-05',
    question: 'Theo truyền thuyết dân gian nổi tiếng về nguồn gốc lì xì, yêu quái "Tuế" thường xuất hiện vào lúc nào để quấy nhiễu trẻ nhỏ?',
    options: [
      'Giữa trưa ngày Rằm tháng Giêng dưới gốc cây đa',
      'Đêm Giao thừa khi các em bé đang say giấc ngủ',
      'Buổi chiều ngày 23 tháng Chạp lúc đưa ông Táo',
      'Sáng sớm ngày Mùng 5 tháng Năm giữa tiết Đoan Ngọ',
    ],
    correctIndex: 1,
    explanation:
      'Truyền thuyết kể rằng vào đêm Giao thừa, yêu quái “Tuế” hay lén xoa đầu trẻ đang ngủ khiến trẻ giật mình, sốt nhẹ. Nhờ chuyện này mà người xưa mới nảy ra tục thức canh Giao thừa và đặt bùa đồng tiền đỏ cạnh gối con.',
  },
  {
    id: 'lx-06',
    question: 'Trong một dị bản dân gian quen thuộc về vợ chồng họ Quản hiếm muộn, ai đã hóa thành 8 đồng tiền để xua đuổi yêu quái "Tuế"?',
    options: [
      'Tám chú ngựa thần từ phương Bắc bay xuống trần gian',
      'Tám nghệ nhân đúc đồng ở kinh thành xưa',
      'Tám vị tiên (Bát Tiên) đi ngang qua thấy gia đình hiền lành',
      'Tám vì sao trên bầu trời đêm Giao thừa',
    ],
    correctIndex: 2,
    explanation:
      'Theo kể lại, Bát Tiên cảm thương hai vợ chồng già sinh được cậu con trai cầu tự nên hóa thành 8 đồng tiền bọc giấy đỏ dưới gối; nửa đêm tia sáng vàng từ gói tiền làm yêu quái khiếp sợ bỏ chạy. Đáng yêu ở chỗ sau đó hàng xóm truyền tai nhau làm theo và thành lệ Tết!',
  },
  {
    id: 'lx-07',
    question: 'Ngoài tích Bát Tiên, một số ghi chép dân gian Trung Hoa cổ còn nhắc đến tục ban "tiền tẩy nhi" hay tiền chúc phúc trong cung đình từ thời nào?',
    options: [
      'Chỉ mới bắt đầu từ giữa thế kỷ XX khi có máy in màu',
      'Xuất phát từ các thương thuyền châu Âu vào thế kỷ XVII',
      'Do các nhà thám hiểm vùng Bắc Cực mang sang vào mùa đông',
      'Được cho là xuất hiện rải rác từ thời Hán – Đường với tiền xu khắc chữ cát tường',
    ],
    correctIndex: 3,
    explanation:
      'Theo một số ghi chép văn hóa dân gian, từ thời Hán đã có loại tiền đúc không dùng để tiêu mà chỉ khắc chữ cầu phúc gọi là “tiền yếm thắng”, còn tới thời Đường – Tống thì việc ban tiền đầu năm trong cung đình trở nên phổ biến hơn.',
  },
  {
    id: 'lx-08',
    question: 'Trong truyện dân gian xưa, vì sao cha mẹ ngày xưa thường "thủ tuế" (thức trắng đêm Giao thừa) bên cạnh gói tiền đỏ dưới gối con?',
    options: [
      'Để trông chừng không cho gà gáy sớm trước giờ Tý',
      'Để canh giữ bình an cho con nhỏ và đón khoảnh khắc giao hòa năm mới',
      'Vì sợ gói giấy đỏ bị đổi màu trước khi mặt trời mọc',
      'Để kịp đếm lại số hạt dưa trên đĩa trước sáng Mùng 1',
    ],
    correctIndex: 1,
    explanation:
      'Tục thức đêm Giao thừa (“thủ tuế”) gắn liền với câu chuyện canh giữ giấc ngủ yên lành cho trẻ khỏi yêu quái Tuế. Ngày nay dù không còn tin yêu quái, khoảnh khắc cả nhà cùng thức đón Giao thừa vẫn giữ nguyên nét ấm áp ấy.',
  },
  {
    id: 'lx-09',
    question: 'Trước khi phong bao giấy trở nên thông dụng, một số tài liệu dân gian mô tả người xưa xâu các đồng tiền xu lỗ vuông bằng sợi chỉ màu gì để tặng dịp Tết?',
    options: [
      'Sợi chỉ xanh lam nhạt tượng trưng cho nước biển',
      'Sợi chỉ đen tuyền để tiễn năm cũ đi xa',
      'Sợi chỉ đỏ (hồng thằng) bện thành hình đồng xu nối tiếp hoặc hình rồng',
      'Sợi dây cói trắng chưa nhuộm màu',
    ],
    correctIndex: 2,
    explanation:
      'Những đồng tiền xu có lỗ vuông giữa được xâu qua sợi chỉ đỏ (nhiều nơi xâu thành chuỗi 100 đồng gọi là “bách tuế tiền” chúc sống lâu trăm tuổi). Nhờ có lỗ vuông ở giữa mà tiền xu ngày xưa vừa dễ xâu chuỗi vừa trông như món trang sức may mắn.',
  },

  // 3. Màu sắc & hoa văn trên bao lì xì
  {
    id: 'lx-10',
    question: 'Màu đỏ của bao lì xì có liên hệ mật thiết với truyền thuyết dân gian về sinh vật nào sợ sắc đỏ và tiếng pháo?',
    options: [
      'Con Niên (Niên thú) thường xuống núi quấy phá vào đêm cuối năm',
      'Con Cáo chín đuôi sống trên đỉnh núi tuyết',
      'Con Rùa vàng nổi lên giữa hồ nước mùa thu',
      'Con Chim lạc bay về phương Nam tránh rét',
    ],
    correctIndex: 0,
    explanation:
      'Theo truyền thuyết, con Niên rất sợ màu đỏ rực, ánh lửa và tiếng nổ lách tách của tre đốt (sau thành tiếng pháo). Thế nên từ câu đối đỏ, áo đỏ đến phong bao đỏ đều mang ý nghĩa xua điều dữ, gọi điều lành về nhà.',
  },
  {
    id: 'lx-11',
    question: 'Khi kết hợp sắc đỏ với chữ hoặc họa tiết nhũ vàng kim, bao lì xì truyền thống gợi liên tưởng đến điều gì theo văn hóa Á Đông?',
    options: [
      'Sự chuyển giao từ mùa xuân sang mùa thu lá rụng',
      'Kỷ niệm ngày khai giảng năm học mới của học trò xưa',
      'Biểu tượng của biển cả và gió mùa nhiệt đới',
      'Sự hài hòa giữa hỷ sự rực rỡ (đỏ) và tài lộc, ánh dương thịnh vượng (vàng)',
    ],
    correctIndex: 3,
    explanation:
      'Đỏ và vàng kim là cặp màu kinh điển bậc nhất của Tết Việt: màu đỏ tượng trưng cho sinh khí và niềm vui, còn màu vàng ánh kim gợi hình ảnh nắng xuân và lúa chín no ấm.',
  },
  {
    id: 'lx-12',
    question: 'Trên bao lì xì truyền thống Việt Nam, nhóm hoa văn nào sau đây xuất hiện lâu đời và quen thuộc nhất?',
    options: [
      'Hình tòa nhà chọc trời và cầu dây văng hiện đại',
      'Hoa mai, hoa đào, bộ Tứ Quý (Mai-Lan-Cúc-Trúc) và chữ thư pháp Phúc - Lộc - Thọ',
      'Họa tiết lá phong đỏ đặc trưng của vùng ôn đới Bắc Mỹ',
      'Các ký hiệu hình học tối giản đen trắng không có chữ',
    ],
    correctIndex: 1,
    explanation:
      'Cánh đào miền Bắc, nhành mai miền Nam cùng chữ thư pháp Phúc - Lộc - Thọ giúp người cầm bao lì xì chưa cần mở đã thấy cả không khí Tết hiện lên sống động.',
  },
  {
    id: 'lx-13',
    question: 'Bên cạnh đỏ - vàng truyền thống, bảng màu bao lì xì tại Việt Nam những năm gần đây mở rộng thêm phong cách nào đáng chú ý?',
    options: [
      'Chỉ toàn màu xám tro trơn không hoa văn',
      'Màu đen tuyền hoàn toàn thay cho mọi màu khác',
      'Tông giấy kraft mộc mạc, hồng đào pastel và xanh ngọc/xanh rêu cổ điển',
      'Chỉ được dùng giấy trong suốt nhìn thấy hết tiền bên trong',
    ],
    correctIndex: 2,
    explanation:
      'Các xưởng thiết kế trẻ đã mang làn gió mới vào bao lì xì bằng giấy mỹ thuật, giấy kraft cổ điển hay tông xanh ngọc – hồng phấn, vừa giữ nét Á Đông vừa rất hợp gu thẩm mỹ hiện đại.',
  },

  // 4. Sự thay đổi của lì xì ở Việt Nam theo thời gian
  {
    id: 'lx-14',
    question: 'Vào thời bao lì xì in công nghiệp chưa phổ biến rộng rãi tại Việt Nam, nhiều gia đình xưa thường dùng vật gì để gói tiền mừng tuổi?',
    options: [
      'Gấp bằng mảnh giấy điều/giấy hồng đơn đỏ hoặc bỏ vào túi vải nhỏ',
      'Bọc trong lá chuối xanh hơ lửa như gói bánh tét',
      'Đặt trong hộp thiếc tròn đựng bánh quy bơ',
      'Kẹp trực tiếp vào trang sách giáo khoa cũ',
    ],
    correctIndex: 0,
    explanation:
      'Nhiều thế hệ ông bà vẫn nhớ cảnh cắt từng mảnh giấy điều đỏ tươi rồi khéo léo gấp mép thành phong thư nhỏ xinh. Mỗi chiếc bao gấp tay ngày đó đều mang dấu ấn chăm chút riêng của người tặng.',
  },
  {
    id: 'lx-15',
    question: 'Bước chuyển sang thời kỳ bao lì xì in sẵn hàng loạt tại Việt Nam nổi bật với đặc điểm nào?',
    options: [
      'Mỗi bao đều nặng tới nửa ký vì làm bằng gốm sứ',
      'Bắt buộc phải khâu chỉ quanh bốn cạnh bằng tay sau khi bỏ tiền',
      'Chỉ bán duy nhất tại bưu điện tỉnh vào ngày 30 Tết',
      'Giấy láng mỏng hoặc giấy cứng dập nổi nhũ vàng, cắt bế sẵn nắp gập tiện dụng',
    ],
    correctIndex: 3,
    explanation:
      'Khi công nghệ in offset và ép kim phát triển, hàng loạt mẫu bao lì xì hình thỏi vàng, ông Thần Tài hay chữ Phúc lấp lánh đã trở thành hình ảnh quen thuộc tại các chợ Tết khắp ba miền.',
  },
  {
    id: 'lx-16',
    question: 'Hình thức "lì xì online" (chuyển khoản kèm thiệp điện tử, lì xì chia ngẫu nhiên trong nhóm chat) trở nên thịnh hành tại Việt Nam gắn với làn sóng nào?',
    options: [
      'Thời kỳ điện tín Morse mới được lắp đặt ở các ga tàu',
      'Sự bùng nổ của smartphone, ví điện tử và ngân hàng số từ khoảng cuối thập niên 2010',
      'Phong trào viết thư tay gửi qua đường biển những năm 1960',
      'Giai đoạn máy fax văn phòng vừa xuất hiện tại Việt Nam',
    ],
    correctIndex: 1,
    explanation:
      'Sự phổ biến của ví điện tử và app ngân hàng đã tạo nên cơn sốt “săn lì xì ngẫu nhiên” trong nhóm chat bạn bè, giúp những người ở xa nhau hàng nghìn cây số vẫn rộn ràng chúc Tết đúng phút Giao thừa.',
  },
  {
    id: 'lx-17',
    question: 'Trong xu hướng kết hợp truyền thống và công nghệ gần đây, một số bao lì xì giấy còn tích hợp thêm chi tiết nào?',
    options: [
      'Màn hình cảm ứng gắn pin dự phòng ngay trên nắp phong bao',
      'Ống kính phóng đại bằng thủy tinh nặng gắn ở mặt sau',
      'Mã QR in trên bao để người nhận quét xem lời chúc video, nhạc xuân hoặc thiệp riêng',
      'Chíp phát sóng vệ tinh dùng để đo thời tiết mùa xuân',
    ],
    correctIndex: 2,
    explanation:
      '“Lì xì lai” vừa giữ cảm giác ấm tay khi trao phong bao giấy, vừa mở ra bất ngờ số qua mã QR đang được rất nhiều gia đình và thương hiệu Việt yêu thích dịp Tết.',
  },

  // 5. So sánh phong tục tương tự ở châu Á
  {
    id: 'lx-18',
    question: 'Tại Trung Quốc, phong bao lì xì ngày Tết thường được gọi phổ biến là gì?',
    options: [
      'Hồng bao (Hongbao / 紅包) hoặc Áp tuế tiền (Yasuiqian)',
      'Otoshidama',
      'Sebaetdon',
      'Sampul Putih',
    ],
    correctIndex: 0,
    explanation:
      'Ở Trung Quốc, hồng bao giấy truyền thống và hồng bao điện tử trên ứng dụng nhắn tin đã trở thành nét văn hóa khổng lồ mỗi dịp Xuân Vận, có năm hàng trăm triệu lượt gửi chúc nhau chỉ trong đêm Giao thừa.',
  },
  {
    id: 'lx-19',
    question: 'Điểm khác biệt thú vị về MÀU SẮC của bao tiền mừng tuổi Nhật Bản ("Otoshidama" / pochibukuro) so với Việt Nam là gì?',
    options: [
      'Luôn bắt buộc phải làm bằng giấy bạc màu đen ánh kim',
      'Chỉ dùng duy nhất màu đỏ thẫm giống hệt Hồng bao',
      'Thường được đựng trong hộp gỗ sơn mài hình tam giác',
      'Thường ưu tiên giấy màu trắng hoặc tông nhạt thanh nhã thay vì đỏ rực',
    ],
    correctIndex: 3,
    explanation:
      'Với người Nhật, màu trắng tượng trưng cho sự tinh khiết, khởi đầu mới mẻ nên phong bao pochibukuro thường có nền trắng hoặc họa tiết pastel xinh xắn, khác hẳn sắc đỏ đặc trưng của lì xì Việt – Hoa.',
  },
  {
    id: 'lx-20',
    question: 'Trong ngày Tết Seollal của Hàn Quốc, tiền mừng tuổi "Sebaetdon" (세뱃돈) truyền thống thường gắn với vật dụng nào đặc biệt?',
    options: [
      'Ống tre khắc rỗng hai đầu có nắp đậy bằng sáp ong',
      'Túi gấm rút dây may mắn (Bokjumeoni) nhiều màu sắc hoặc phong bao sáng màu',
      'Chiếc khăn tay lụa màu xanh lá cây thêu chữ Hán',
      'Túi giấy báo cũ gấp thành hình con hạc',
    ],
    correctIndex: 1,
    explanation:
      'Bokjumeoni (“túi phúc”) bằng lụa thêu rực rỡ rút dây ở miệng là món phụ kiện truyền thống cực kỳ đặc trưng của Hàn Quốc; ngày nay nhiều bạn trẻ còn giữ túi gấm này làm phụ kiện mặc cùng Hanbok.',
  },
  {
    id: 'lx-21',
    question: 'Tại Singapore và Malaysia, cộng đồng gốc Hoa gọi phong bao lì xì theo âm tiếng Phúc Kiến là "Ang Pao", còn trong dịp lễ Hari Raya Aidilfitri của người Mã Lai thì xuất hiện phiên bản màu gì?',
    options: [
      'Bao tiền màu tím than hình lục giác',
      'Bao tiền màu nâu đất không họa tiết',
      'Bao tiền màu xanh lá cây (Sampul Duit Raya)',
      'Bao tiền làm từ lá cọ khô ép phẳng',
    ],
    correctIndex: 2,
    explanation:
      'Một sự giao thoa văn hóa rất thú vị ở Đông Nam Á: người Mã Lai cũng trao phong bao mừng lễ Hari Raya nhưng đổi sang màu xanh lá cây — màu gắn liền với sự thanh bình và sinh sôi trong văn hóa của họ.',
  },
  {
    id: 'lx-22',
    question: 'So với phong tục Otoshidama ở Nhật Bản (vốn chủ yếu người lớn trao cho trẻ em và thanh thiếu niên), lì xì Việt Nam có nét rộng mở nào đáng chú ý?',
    options: [
      'Diễn ra đa chiều hơn: người lớn mừng tuổi trẻ nhỏ, con cháu mừng thọ ông bà và đồng nghiệp lì xì khai xuân',
      'Chỉ duy nhất người dưới 10 tuổi mới được phép cầm phong bao',
      'Chỉ diễn ra giữa các hàng xóm chứ không trao trong gia đình',
      'Chỉ trao đổi bằng tiền xu cổ thay cho tiền giấy hiện hành',
    ],
    correctIndex: 0,
    explanation:
      'Ở Việt Nam, bao lì xì không phân biệt tuổi tác người trao: con cháu đi làm lì xì ông bà để chúc trường thọ, bạn bè lì xì nhau lấy lộc đầu năm nên không khí trao tặng rất gần gũi và gắn kết.',
  },

  // 6. Quan niệm dân gian xưa về số tiền / số lượng
  {
    id: 'lx-23',
    question: 'Theo quan niệm dân gian phổ biến ở nhiều gia đình Á Đông, vì sao người ta thường thích chọn con số CHẴN khi chuẩn bị tiền hoặc số tờ lì xì?',
    options: [
      'Tượng trưng cho sự có đôi có cặp, cân bằng và viên mãn',
      'Vì số chẵn luôn dễ gấp đôi tờ tiền cho vừa kích thước bao',
      'Vì theo lịch cổ, số lẻ chỉ xuất hiện vào các tháng mùa hạ',
      'Vì máy đếm tiền chỉ nhận diện được số tờ chẵn',
    ],
    correctIndex: 0,
    explanation:
      'Theo quan niệm truyền thống, “có đôi có cặp” gợi cảm giác hài hòa, đủ đầy (ngoại trừ một vài con số kiêng kỵ theo âm đọc ở từng vùng). Dẫu vậy, đây chỉ là nét quan niệm dân gian mang tính gửi gắm niềm vui chứ không phải quy tắc cứng nhắc.',
  },
  {
    id: 'lx-24',
    question: 'Trong quan niệm dân gian về các con số may mắn khi mừng tuổi, cặp số 6 và 8 thường được yêu thích vì liên hệ âm đọc nào?',
    options: [
      'Số 6 là tên một loài chim xuân, số 8 là tên một ngọn núi cao',
      'Số 6 đọc gần âm "Lộc" (Lục) và số 8 gần âm "Phát" (Bát)',
      'Số 6 và số 8 ghép lại trùng với ngày rằm tháng Bảy',
      'Số 6 và số 8 là số ngày nghỉ lễ chính thức từ thời cổ đại',
    ],
    correctIndex: 1,
    explanation:
      'Chính cách liên tưởng thú vị giữa âm Hán – Việt/Quảng Đông (Lục – Lộc, Bát – Phát) đã khiến những con số như 68, 86 hay 88 thường xuyên góp mặt trong các bao lì xì cầu may đầu năm.',
  },
  {
    id: 'lx-25',
    question: 'Theo quan niệm dân gian ở một số nơi, con số 4 đôi khi ít được chọn khi ghép số lượng hay mệnh giá lì xì vì lý do nào?',
    options: [
      'Vì số 4 không thể chia đều cho hai người trong gia đình',
      'Vì ngày Mùng 4 Tết theo lịch xưa là ngày mưa phùn',
      'Chữ "Tứ" (4) có âm đọc gần với chữ "Tử" theo lối kiêng kỵ đồng âm xưa',
      'Vì tờ tiền có số 4 thường được in với kích thước quá khổ',
    ],
    correctIndex: 2,
    explanation:
      'Kiêng kỵ đồng âm là nét tâm lý dân gian rất phổ biến ngày xưa, tương tự như người phương Tây hay né số 13. Tuy nhiên ngày nay nhiều bạn trẻ xem chuyện con số rất nhẹ nhàng, miễn lòng thành vui vẻ là chính.',
  },
  {
    id: 'lx-26',
    question: 'Dù số chẵn được ưa chuộng, theo một số tập quán dân gian xưa, trường hợp nào người ta lại thích xâu đúng 5 đồng hoặc 9 đồng tiền may mắn?',
    options: [
      'Số 5 đại diện cho năm ngày đi chợ, số 9 là chín món mứt gừng',
      'Vì mỗi xâu chỉ đủ chỗ chứa tối đa chín đồng tiền nặng',
      'Vì đó là quy định đo lường cân nặng đồng tiền của thợ rèn',
      'Số 5 tượng trưng cho "Ngũ Phúc Lâm Môn", còn số 9 (Cửu) gợi ý nghĩa "trường cửu" bền lâu',
    ],
    correctIndex: 3,
    explanation:
      'Điều thú vị của văn hóa dân gian là sự linh hoạt: bên cạnh số chẵn “có đôi”, số 5 (Ngũ Phúc: Phú – Quý – Thọ – Khang – Ninh) hay số 9 (Cửu – lâu bền) lại được xem là những con số lẻ cát tường đặc biệt!',
  },

  // 7. Mốc & xu hướng văn hóa đại chúng Việt Nam hiện đại
  {
    id: 'lx-27',
    question: 'Trong văn hóa đại chúng Việt Nam khoảng gần một thập kỷ trở lại đây, dòng "bao lì xì sáng tạo" của giới trẻ nổi bật nhờ yếu tố nào?',
    options: [
      'In câu nói bắt trend hài hước, tranh minh họa dí dỏm hoặc "chế" lời chúc gần gũi đời sống',
      'Thay toàn bộ giấy bằng lá đồng mỏng khắc chữ cổ',
      'Chỉ in hình ảnh phong cảnh mùa đông châu Âu',
      'Làm kích thước siêu nhỏ chỉ bằng chiếc tem thư',
    ],
    correctIndex: 0,
    explanation:
      'Những câu chữ vừa hóm hỉnh vừa duyên dáng như “Chúc năm mới bớt deadline”, “Tiền đầy túi, tình đầy tim” đã biến sạp bao lì xì mỗi dịp giáp Tết thành nơi đọc chữ cười nghiêng ngả của cả xóm.',
  },
  {
    id: 'lx-28',
    question: 'Dòng bao lì xì mang họa tiết dân gian Việt Nam đương đại thường lấy cảm hứng từ chất liệu nghệ thuật truyền thống nào?',
    options: [
      'Tranh sơn dầu trường phái ấn tượng Pháp thế kỷ XIX',
      'Tranh Đông Hồ, tranh Hàng Trống, gốm cổ và hình tượng 12 con giáp vẽ cách điệu',
      'Hoa văn thảm dệt cổ vùng Scandinavia',
      'Chữ viết tượng hình Ai Cập cổ đại',
    ],
    correctIndex: 1,
    explanation:
      'Nhiều họa sĩ trẻ Việt Nam đã thổi sức sống mới cho tranh dân gian Đông Hồ, Hàng Trống bằng cách đưa Đám Cưới Chuột, Vinh Hoa – Phú Quý hay linh vật con giáp từng năm lên chiếc bao lì xì cầm tay.',
  },
  {
    id: 'lx-29',
    question: 'Gần đây, xu hướng "bao lì xì xanh" (bền vững/thân thiện môi trường) tại Việt Nam xuất hiện ý tưởng độc đáo nào?',
    options: [
      'Bao lì xì dùng một lần tráng lớp nhựa phản quang thật dày',
      'Bao lì xì bọc màng nhôm giữ nhiệt cho thức ăn',
      'Bao lì xì làm từ giấy gieo hạt (ngâm ẩm trồng thành cây hoa/rau mầm) hoặc bao vải tái sử dụng',
      'Bao lì xì làm từ mica cứng không thể phân hủy',
    ],
    correctIndex: 2,
    explanation:
      'Bao lì xì giấy gieo hạt khiến món quà không bị bỏ quên sau mùng Ba Tết: chỉ cần đặt mảnh giấy xuống đất ẩm tưới nhẹ là vài ngày sau nảy mầm xanh—vừa ý nghĩa “gieo lộc đầu xuân”, vừa bảo vệ môi trường.',
  },
  {
    id: 'lx-30',
    question: 'Trong không khí Tết hiện đại ở Việt Nam, hình ảnh "cây hái lộc" gắn với bao lì xì thường được tổ chức sáng tạo theo cách nào trong gia đình và sự kiện cộng đồng?',
    options: [
      'Dùng bao lì xì làm phiếu đổi vé giữ xe tại trung tâm thương mại',
      'Đem toàn bộ bao lì xì thả trôi theo dòng sông ngay chiều 29 Tết',
      'Chỉ đặt bao lì xì dưới gầm bàn để tránh ánh sáng ban ngày',
      'Treo những bao lì xì chứa câu chúc, quẻ xuân hoặc thử thách vui lên cành đào/mai để mọi người cùng bốc lộc',
    ],
    correctIndex: 3,
    explanation:
      'Từ một bao lì xì truyền thống, việc treo phong bao kèm câu chúc ngẫu nhiên lên cành đào hay cây nêu giúp các buổi họp mặt đầu năm trở thành trò chơi “hái lộc” rộn tiếng cười cho từ trẻ nhỏ đến người lớn.',
  },
];
