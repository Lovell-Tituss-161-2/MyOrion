import type { CoupletItem } from '../types/campaign';

/**
 * Nội dung câu đối Tết hai bên cành đào phụ.
 * Tách riêng khỏi JSX để ban chiến dịch dễ thay đổi theo từng năm / thông điệp.
 */
export const CAMPAIGN_COUPLETS: CoupletItem[] = [
  {
    id: 'couplet-left',
    side: 'left',
    text: 'Phúc lộc đầy nhà',
    subSeal: 'Phúc',
    swayDuration: 7.4,
    swayDelay: 0.4,
  },
  {
    id: 'couplet-right',
    side: 'right',
    text: 'Tân niên vạn sự thành',
    subSeal: 'Lộc',
    swayDuration: 7.4,
    swayDelay: 0.9,
  },
];
