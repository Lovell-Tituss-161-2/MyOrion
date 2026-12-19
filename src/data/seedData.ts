import { toComboList } from './comboProducts';
import { REAL_PRODUCT_CATALOG } from './productCatalog';
import type {
  CalligraphyItem,
  CampaignSettings,
  Combo,
  FortuneAspect,
  FortuneContentItem,
  GiftToken,
  Greeting,
  Product,
  TreeEnvelopeNode,
} from '../types/campaign';

export const SEED_COMBOS: Combo[] = toComboList();

export const SEED_PRODUCTS: Product[] = REAL_PRODUCT_CATALOG;

export const SEED_CALLIGRAPHY: CalligraphyItem[] = [
  {
    id: 'cal-binh-an',
    topic: 'binh-an',
    topicLabel: 'Bình an',
    character: 'Bình An',
    reading: 'Bình An · Thư Thái Tâm Hồn',
    meaning:
      'Bình An là nền tảng của mọi niềm vui ngày Tết. Giữ lòng thư thái giữa nhịp sống hối hả để mỗi ngày trôi qua đều nhẹ nhàng, khỏe mạnh và vững tâm trước mọi đổi thay.',
    blessing: 'Chúc bạn và gia đình một năm Đinh Mùi 2027 thân tâm an lạc, đi đâu cũng bình yên trở về.',
  },
  {
    id: 'cal-tai-loc',
    topic: 'tai-loc',
    topicLabel: 'Tài lộc',
    character: 'Tài Lộc',
    reading: 'Tài Lộc · Khai Xuân Thịnh Đạt',
    meaning:
      'Chữ Lộc nhắc về thành quả xứng đáng từ sự cần mẫn và biết nắm bắt thời cơ. Tài lộc bền vững luôn đi cùng sự minh bạch, chữ tín và tinh thần hào sảng sẻ chia.',
    blessing: 'Kính chúc năm mới công việc hanh thông, lộc xuân gõ cửa, tiền tài sung túc quanh năm.',
  },
  {
    id: 'cal-hoc-tap',
    topic: 'hoc-tap',
    topicLabel: 'Học tập',
    character: 'Minh Trí',
    reading: 'Minh Trí · Khai Mở Tri Thức',
    meaning:
      'Minh Trí tượng trưng cho đầu óc sáng suốt, lòng ham học hỏi và sự bền bỉ trên con đường rèn luyện. Có trí tuệ soi đường, mọi thử thách học tập và nghiên cứu đều trở thành cơ hội trưởng thành.',
    blessing: 'Chúc năm 2027 học hành tấn tới, thi cử đỗ đạt, gặt hái nhiều tri thức và thành tựu rực rỡ.',
  },
  {
    id: 'cal-cong-danh',
    topic: 'cong-danh',
    topicLabel: 'Công danh',
    character: 'Thành Đạt',
    reading: 'Thành Đạt · Vững Bước Sự Nghiệp',
    meaning:
      'Chữ Đạt gói trọn khát vọng vươn xa bằng năng lực thực chất và trái tim nhiệt huyết. Mỗi bước tiến trong công danh đều khởi nguồn từ sự tận tụy với việc nhỏ hôm nay.',
    blessing: 'Chúc sự nghiệp năm Đinh Mùi thăng hoa vững chắc, gặp quý nhân đồng hành, mọi dự định đều viên mãn.',
  },
  {
    id: 'cal-gia-dinh',
    topic: 'gia-dinh',
    topicLabel: 'Gia đình',
    character: 'Sum Vầy',
    reading: 'Sum Vầy · Ấm Áp Mái Nhà',
    meaning:
      'Sum Vầy là sợi dây gắn kết các thế hệ dưới một mái hiên ngày xuân. Chỉ cần bữa cơm đông đủ, tiếng cười giòn tan bên đĩa bánh ngọt đầu năm, ấy đã là gia đạo hưng thịnh.',
    blessing: 'Chúc gia đình luôn hòa thuận, ông bà mạnh khỏe, con cháu hiếu thảo và đong đầy yêu thương.',
  },
  {
    id: 'cal-tinh-duyen',
    topic: 'tinh-duyen',
    topicLabel: 'Tình duyên',
    character: 'Hòa Duyên',
    reading: 'Hòa Duyên · Gắn Kết Chân Thành',
    meaning:
      'Hòa Duyên biểu trưng cho những cuộc gặp gỡ đúng lúc, sự thấu hiểu dịu dàng và lòng chân thành bền bỉ. Duyên lành nảy nở khi ta biết trân trọng từng khoảnh khắc bên nhau.',
    blessing: 'Chúc tình duyên năm mới nở hoa dịu ngọt, người thương thêm gắn bó, người đợi sớm gặp ý trung nhân.',
  },
];

const ZODIAC_DATA: Array<{ key: string; name: string; trait: string }> = [
  { key: 'ty', name: 'Tuổi Tý', trait: 'nhanh nhạy và khéo léo' },
  { key: 'suu', name: 'Tuổi Sửu', trait: 'bền bỉ và đáng tin cậy' },
  { key: 'dan', name: 'Tuổi Dần', trait: 'quyết đoán và giàu nhiệt huyết' },
  { key: 'mao', name: 'Tuổi Mão', trait: 'tinh tế và hòa nhã' },
  { key: 'thin', name: 'Tuổi Thìn', trait: 'bản lĩnh và tầm nhìn rộng mở' },
  { key: 'ty-ran', name: 'Tuổi Tỵ', trait: 'sâu sắc và điềm tĩnh' },
  { key: 'ngo', name: 'Tuổi Ngọ', trait: 'năng động và phóng khoáng' },
  { key: 'mui', name: 'Tuổi Mùi', trait: 'ôn hòa và giàu tình cảm' },
  { key: 'than', name: 'Tuổi Thân', trait: 'linh hoạt và sáng tạo' },
  { key: 'dau', name: 'Tuổi Dậu', trait: 'chỉn chu và tận tâm' },
  { key: 'tuat', name: 'Tuổi Tuất', trait: 'chân thành và trọng nghĩa' },
  { key: 'hoi', name: 'Tuổi Hợi', trait: 'rộng lượng và lạc quan' },
];

const ASPECT_LABELS: Record<FortuneAspect, string> = {
  'tong-quan': 'Tổng quan',
  'hoc-tap-cong-viec': 'Học tập / Công việc',
  'tai-loc': 'Tài lộc',
  'gia-dinh': 'Gia đình',
  'quan-he': 'Quan hệ',
};

function buildFortuneSeed(): FortuneContentItem[] {
  const items: FortuneContentItem[] = [];
  for (const z of ZODIAC_DATA) {
    items.push(
      {
        id: `fortune-${z.key}-tong-quan`,
        zodiacKey: z.key,
        zodiacName: z.name,
        aspect: 'tong-quan',
        aspectLabel: ASPECT_LABELS['tong-quan'],
        reading: `Bước vào xuân Đinh Mùi 2027, người ${z.name} với bản tính ${z.trait} có nhiều cơ hội cân bằng giữa nhịp sống bận rộn và những phút giây sum vầy. Nửa đầu năm phù hợp để sắp xếp lại kế hoạch cá nhân, nửa cuối năm đón nhiều tin vui từ nỗ lực tích lũy.`,
        advice: 'Giữ nhịp sinh hoạt điều độ, ưu tiên sự điềm tĩnh trước những thay đổi mới và dành thời gian cho người thân.',
        blessing: 'Chúc năm 2027 vạn sự hanh thông, tâm an trí sáng và luôn tràn đầy năng lượng tích cực.',
      },
      {
        id: `fortune-${z.key}-hoc-tap-cong-viec`,
        zodiacKey: z.key,
        zodiacName: z.name,
        aspect: 'hoc-tap-cong-viec',
        aspectLabel: ASPECT_LABELS['hoc-tap-cong-viec'],
        reading: `Trong học tập và công việc năm 2027, thế mạnh ${z.trait} giúp ${z.name} dễ tạo ấn tượng tốt với thầy cô, đồng nghiệp và đối tác. Những dự án đòi hỏi làm việc nhóm hoặc sáng tạo nội dung sẽ có tiến triển rõ nét từ quý II trở đi.`,
        advice: 'Chia nhỏ mục tiêu theo từng tháng và chủ động trao đổi với người có kinh nghiệm khi cần định hướng.',
        blessing: 'Chúc bạn gặt hái nhiều cột mốc đáng tự hào trong học tập và sự nghiệp suốt năm Đinh Mùi.',
      },
      {
        id: `fortune-${z.key}-tai-loc`,
        zodiacKey: z.key,
        zodiacName: z.name,
        aspect: 'tai-loc',
        aspectLabel: ASPECT_LABELS['tai-loc'],
        reading: `Phương diện tài chính năm 2027 của ${z.name} hướng tới sự ổn định và tích lũy bền vững. Nhờ sự ${z.trait}, bạn có khả năng quản lý chi tiêu hợp lý trong dịp lễ Tết và tìm thấy thêm cơ hội gia tăng thu nhập từ kỹ năng cá nhân.`,
        advice: 'Cân nhắc kỹ trước các khoản chi lớn đầu năm, giữ một phần dự phòng và đầu tư cho tri thức bản thân.',
        blessing: 'Chúc túi lộc luôn đầy, chi tiêu thư thả và tài lộc sinh sôi đều đặn quanh năm.',
      },
      {
        id: `fortune-${z.key}-gia-dinh`,
        zodiacKey: z.key,
        zodiacName: z.name,
        aspect: 'gia-dinh',
        aspectLabel: ASPECT_LABELS['gia-dinh'],
        reading: `Không khí gia đình năm 2027 của người ${z.name} mang sắc thái ấm áp và gắn bó. Một món quà nhỏ kèm lời chúc chân thành vào dịp đầu xuân sẽ giúp xóa tan khoảng cách thế hệ và mang lại tiếng cười rộn rã trong nhà.`,
        advice: 'Lắng nghe nhiều hơn trong các cuộc trò chuyện gia đình và giữ thói quen cùng nhau dùng bữa cuối tuần.',
        blessing: 'Chúc mái ấm luôn rộn rã tiếng cười, ông bà cha mẹ bình an mạnh khỏe.',
      },
      {
        id: `fortune-${z.key}-quan-he`,
        zodiacKey: z.key,
        zodiacName: z.name,
        aspect: 'quan-he',
        aspectLabel: ASPECT_LABELS['quan-he'],
        reading: `Các mối quan hệ bạn bè và cộng đồng của ${z.name} trong năm Đinh Mùi có nhiều tín hiệu cởi mở. Sự ${z.trait} giúp bạn kết nối được những người bạn đồng điệu, mở ra nhiều kỷ niệm đẹp trong học tập, công việc và các hoạt động thiện nguyện.`,
        advice: 'Chủ động gửi lời hỏi thăm đầu xuân tới bạn cũ và mở lòng với những kết nối tích cực mới.',
        blessing: 'Chúc bạn luôn gặp gỡ những người bạn chân thành, đồng hành sẻ chia mọi niềm vui.',
      }
    );
  }
  return items;
}

export const SEED_FORTUNE_CONTENT: FortuneContentItem[] = buildFortuneSeed();

export const SEED_CAMPAIGN_SETTINGS: CampaignSettings = {
  heroTitle: 'Tết Đong Đầy Yêu Thương 2027',
  heroTagline: 'Mỗi món quà, một lời chúc. Mỗi bao lì xì, một câu chuyện.',
  bannerNotice: 'Bộ sưu tập Quà Tết Phúc – Lộc – Thọ 2027 đã sẵn sàng kèm thẻ QR Cây Đào Yêu Thương.',
  facebookUrl: 'https://www.facebook.com/profile.php?id=61597615889591',
  tiktokUrl:
    'https://www.tiktok.com/@tetdongdayyeuthuong2027?_r=1&_t=ZS-9CFkRBEBxDw&fbclid=IwY2xjawWRyApleHRuA2FlbQIxMABwZG9mAWJyaWQRMVNtdlg1YkVzdTV0MVN0N3BzcnRjBmFwcF9pZBAyMjIwMzkxNzg4MjAwODkyAAEfBM2dCi0dNSAD9KqE7SGtE5ewvP5AcRscD3z834q8EcLJa3cjf0GUJxXt6MM_aem_322mBIM_G617frvRc5yxkg',
  shopeeUrl:
    'https://shopee.vn/qdyld7k_dr?fbclid=IwY2xjawWRyBpleHRuA2FlbQIxMABwZG9mAWJyaWQRMVNtdlg1YkVzdTV0MVN0N3BzcnRjBmFwcF9pZBAyMjIwMzkxNzg4MjAwODkyAAEf0hSKFnwTBemRCgtuVhg1wqKYaRwKCP0jvep2oe05eKD5akNhGjK4f6rlH2c_aem_W7TJ6W6gHPnUS0O5Aj3yYw&mmp_pid=an_17373350071&share_channel_code=1&uls_trackid=57d6lrp600hr&utm_campaign=-&utm_content=-&utm_medium=affiliates&utm_source=an_17373350071&utm_term=g1jc7rodac72',
  contactEmail: '',
  contactPhone: '',
  contactAddress: '',
  gaMeasurementId: '',
};

export const DEMO_GIFT_TOKENS: GiftToken[] = [
  {
    token: 'ORION2027-DEMO-PHUC01',
    comboId: 'phuc-vien-man',
    status: 'has_greeting',
    envelopeSlot: 1,
    source: 'demo',
    openedCount: 0,
  },
  {
    token: 'ORION2027-DEMO-LOC02',
    comboId: 'loc-thinh-vuong',
    status: 'has_greeting',
    envelopeSlot: 4,
    source: 'demo',
    openedCount: 0,
  },
  {
    token: 'ORION2027-DEMO-THO03',
    comboId: 'tho-truong-nien',
    status: 'has_greeting',
    envelopeSlot: 7,
    source: 'demo',
    openedCount: 0,
  },
  {
    token: 'ORION2027-BOX-ACTIVATE',
    comboId: 'phuc-sum-vay',
    status: 'activated',
    envelopeSlot: 2,
    source: 'box_qr',
    openedCount: 0,
  },
];

export const DEMO_GREETINGS: Record<string, Greeting> = {
  'ORION2027-DEMO-PHUC01': {
    token: 'ORION2027-DEMO-PHUC01',
    senderName: 'Minh Anh',
    receiverName: 'Bố Mẹ Yêu Quý',
    message:
      'Tết này con về nhà sớm hơn mọi năm để cùng bố mẹ gói bánh và pha ấm trà nóng. Chúc gia đình mình năm 2027 luôn bình an, sum vầy và tràn ngập tiếng cười bên hộp quà Phúc Viên Mãn.',
    cardTemplate: 'phuc-son-do',
    comboId: 'phuc-vien-man',
  },
  'ORION2027-DEMO-LOC02': {
    token: 'ORION2027-DEMO-LOC02',
    senderName: 'Nhóm Bạn Đại Học Thủy Lợi',
    receiverName: 'Tuấn Kiệt',
    message:
      'Chúc bạn năm Đinh Mùi 2027 công việc bứt phá, dự án nào cũng hanh thông và luôn giữ ngọn lửa nhiệt huyết như những ngày ở giảng đường Tây Sơn nhé!',
    cardTemplate: 'loc-ngoc-bich',
    comboId: 'loc-thinh-vuong',
  },
  'ORION2027-DEMO-THO03': {
    token: 'ORION2027-DEMO-THO03',
    senderName: 'Cháu Bảo Ngọc',
    receiverName: 'Ông Bà Nội',
    message:
      'Kính chúc ông bà năm mới thật nhiều sức khỏe, sống vui sống khỏe bên con cháu. Cháu gửi tặng ông bà hộp bánh Thọ Trường Niên để mỗi sáng uống trà thêm ngọt lành.',
    cardTemplate: 'tho-hoang-kim',
    comboId: 'tho-truong-nien',
  },
};

// 9 interactive decorative envelopes positioned organically across the SVG Peach Blossom Tree (viewBox 0 0 1000 680)
export const TREE_ENVELOPE_NODES: TreeEnvelopeNode[] = [
  {
    slot: 1,
    x: 245,
    y: 235,
    rotate: -6,
    swayDuration: 4.2,
    swayDelay: 0.1,
    label: 'Lì xì Phúc Viên Mãn',
    line: 'phuc',
    demoToken: 'ORION2027-DEMO-PHUC01',
  },
  {
    slot: 2,
    x: 345,
    y: 165,
    rotate: 4,
    swayDuration: 3.7,
    swayDelay: 0.6,
    label: 'Gửi lời chúc Xuân',
    line: 'phuc',
  },
  {
    slot: 3,
    x: 455,
    y: 120,
    rotate: -3,
    swayDuration: 4.8,
    swayDelay: 1.1,
    label: 'Lì xì Đầu Năm',
    line: 'tho',
  },
  {
    slot: 4,
    x: 565,
    y: 150,
    rotate: 5,
    swayDuration: 3.9,
    swayDelay: 0.3,
    label: 'Lì xì Lộc Thịnh Vượng',
    line: 'loc',
    demoToken: 'ORION2027-DEMO-LOC02',
  },
  {
    slot: 5,
    x: 685,
    y: 205,
    rotate: -5,
    swayDuration: 4.5,
    swayDelay: 0.8,
    label: 'Bao lì xì May Mắn',
    line: 'loc',
  },
  {
    slot: 6,
    x: 775,
    y: 280,
    rotate: 6,
    swayDuration: 3.6,
    swayDelay: 1.4,
    label: 'Lì xì An Khang',
    line: 'tho',
  },
  {
    slot: 7,
    x: 315,
    y: 310,
    rotate: 3,
    swayDuration: 4.4,
    swayDelay: 0.5,
    label: 'Lì xì Thọ Trường Niên',
    line: 'tho',
    demoToken: 'ORION2027-DEMO-THO03',
  },
  {
    slot: 8,
    x: 605,
    y: 285,
    rotate: -4,
    swayDuration: 4.1,
    swayDelay: 0.9,
    label: 'Lì xì Sum Vầy',
    line: 'phuc',
  },
  {
    slot: 9,
    x: 195,
    y: 325,
    rotate: 7,
    swayDuration: 3.8,
    swayDelay: 1.2,
    label: 'Lì xì Xuân 2027',
    line: 'loc',
  },
];
