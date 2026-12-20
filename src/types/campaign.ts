export type ComboLine = 'phuc' | 'loc' | 'tho';

export type ProductCategory = 'snack' | 'banh-keo' | 'thuc-uong';

export type GiftTokenStatus =
  | 'unactivated'
  | 'activated'
  | 'has_greeting'
  | 'opened'
  | 'revoked';

export type GiftTokenSource = 'box_qr' | 'web_creator' | 'demo';

export type CardTemplateId =
  | 'phuc-son-do'
  | 'loc-ngoc-bich'
  | 'tho-hoang-kim'
  | 'dao-xuan-hong';

export type CalligraphyTopic =
  | 'binh-an'
  | 'tai-loc'
  | 'hoc-tap'
  | 'cong-danh'
  | 'gia-dinh'
  | 'tinh-duyen';

export type CalligraphyInputMode = 'chip' | 'name' | 'free_text';

export type FortuneAspect =
  | 'tong-quan'
  | 'hoc-tap-cong-viec'
  | 'tai-loc'
  | 'gia-dinh'
  | 'quan-he';

export type FiveElement = 'Kim' | 'Mộc' | 'Thủy' | 'Hỏa' | 'Thổ';

export type GenderOption = 'nam' | 'nu' | 'khac';

export type CalendarInputMode = 'solar' | 'lunar';

export type AnalyticsEventName =
  | 'view_home'
  | 'view_combo'
  | 'view_product'
  | 'add_to_cart'
  | 'start_fortune'
  | 'complete_calligraphy'
  | 'create_greeting'
  | 'scan_gift_qr'
  | 'open_gift'
  | 'share_greeting'
  | 'click_social_link';

export interface Combo {
  id: string;
  slug: string;
  name: string;
  line: ComboLine;
  lineLabel: string;
  price: number;
  hasTinBox: boolean;
  image: string;
  story: string;
  meaning: string;
  ingredients: string[];
  inStock: boolean;
  order: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brandLine: string;
  category: ProductCategory;
  price: number;
  image?: string;
  images?: string[];
  sourcePageUrl?: string;
  imageStatus?: 'verified' | 'missing_real_image';
  imageNote?: string;
  priceIsReference?: boolean;
  priceSourceLabel?: string;
  priceVerifiedDate?: string;
  description: string;
  ingredients?: string[];
  weight?: string;
  inStock: boolean;
  featured: boolean;
}

export interface GiftToken {
  token: string;
  comboId: string;
  status: GiftTokenStatus;
  envelopeSlot: number;
  source: GiftTokenSource;
  openedCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
  openedAt?: unknown;
}

export interface Greeting {
  token: string;
  senderName: string;
  receiverName: string;
  message: string;
  cardTemplate: CardTemplateId;
  comboId: string;
  createdAt?: unknown;
}

export interface CalligraphyItem {
  id: string;
  topic: CalligraphyTopic;
  topicLabel: string;
  character: string;
  reading: string;
  meaning: string;
  blessing: string;
}

export interface CalligraphyWhitelistEntry {
  key: string;
  character: string;
  reading: string;
  comboLine: ComboLine;
  chips: string[];
  keywords: string[];
  coreMeaning: string;
  defaultBlessing: string;
}

export interface CalligraphyHistoryRecord {
  id: string;
  sessionId: string;
  inputMode: CalligraphyInputMode;
  selectedChip?: string;
  recipientName?: string;
  wishText?: string;
  character: string;
  reading: string;
  meaning: string;
  blessing: string;
  comboLine: ComboLine;
  source: 'rule_based' | 'gemini';
  linkedGiftToken?: string;
  createdAt?: unknown;
}

export interface FortuneContentItem {
  id: string;
  zodiacKey: string;
  zodiacName: string;
  aspect: FortuneAspect;
  aspectLabel: string;
  reading: string;
  advice: string;
  blessing: string;
}

export interface FortuneHistoryRecord {
  id: string;
  sessionId: string;
  fullName: string;
  gender: GenderOption;
  calendarInput: CalendarInputMode;
  birthDateSolar: string;
  birthDateLunar?: {
    day: number;
    month: number;
    year: number;
    isLeapMonth: boolean;
  };
  birthHourBranch?: string;
  canChi: string;
  zodiacKey: string;
  napAmName: string;
  element: FiveElement;
  reading2027: string;
  advice2027: string;
  blessing2027: string;
  source: 'rule_based' | 'gemini';
  linkedGiftToken?: string;
  createdAt?: unknown;
}

export interface CampaignSettings {
  heroTitle: string;
  heroTagline: string;
  bannerNotice?: string;
  facebookUrl: string;
  tiktokUrl: string;
  shopeeUrl: string;
  contactEmail?: string;
  contactPhone?: string;
  contactAddress?: string;
  gaMeasurementId?: string;
}

export interface AnalyticsEvent {
  id?: string;
  eventName: AnalyticsEventName;
  label?: string;
  path: string;
  createdAt?: unknown;
}

export interface CartItem {
  itemType: 'combo' | 'product';
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  price: number;
  image?: string;
  quantity: number;
}

export type EnvelopeVariant =
  | 'classic-red'
  | 'crimson-gold'
  | 'blush-peach'
  | 'deep-burgundy';

export type EnvelopeSize = 'sm' | 'md' | 'lg';

export type EnvelopeDecoration = 'tassel' | 'red-bow' | 'gold-knot';

export interface EnvelopeAnchor {
  id: string;
  slot: number;
  xPercent: number;
  yPercent: number;
  scale: number;
  size?: EnvelopeSize;
  rotateDeg: number;
  envelopeVariant?: EnvelopeVariant;
  decoration?: EnvelopeDecoration;
  inscription?: string;
  line: ComboLine;
  label: string;
  swayDuration: number;
  swayDelay: number;
  isOpened: boolean;
  demoToken?: string;
  order: number;
}

export interface CoupletItem {
  id: string;
  side: 'left' | 'right';
  text: string;
  subSeal: string;
  swayDuration: number;
  swayDelay: number;
}

export interface ComboProductMapping {
  id: string;
  slug: string;
  line: ComboLine;
  lineLabel: string;
  variant: 1 | 2;
  imagePath: string;
  price: 227000 | 389000;
  hasTinBox: boolean;
  name: string;
  storytellingText: string;
  meaning: string;
  ingredients: string[];
  inStock: boolean;
  order: number;
}

export interface TreeEnvelopeNode {
  slot: number;
  x: number;
  y: number;
  rotate: number;
  swayDuration: number;
  swayDelay: number;
  label: string;
  line: ComboLine;
  demoToken?: string;
}

export type AdminRole = 'boss' | 'moderator';

export interface AdminUserRecord {
  email: string;
  role: AdminRole;
  addedBy: string;
  addedAt?: unknown;
}

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'done';

export interface OrderItem {
  itemType: 'combo' | 'product';
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

export interface OrderShippingInfo {
  recipientName: string;
  phone: string;
  address: string;
  note?: string;
}

export interface OrderRecord {
  id: string;
  orderCode: string;
  userId: string;
  userEmail: string;
  items: OrderItem[];
  totalAmount: number;
  shippingInfo: OrderShippingInfo;
  status: OrderStatus;
  paymentMethod: 'COD';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type AuditLogTargetType =
  | 'product'
  | 'combo'
  | 'order'
  | 'admin'
  | 'settings'
  | 'qr'
  | 'content';

export interface AuditLogRecord {
  id: string;
  actorEmail: string;
  actorRole: AdminRole;
  action: string;
  targetType: AuditLogTargetType;
  targetId: string;
  createdAt?: unknown;
}

export type UserSavedKind =
  | 'favorite_combo'
  | 'favorite_product'
  | 'couplet'
  | 'calligraphy'
  | 'fortune'
  | 'qr_greeting';

export interface UserSavedItemRecord {
  id: string;
  userId: string;
  kind: UserSavedKind;
  refId: string;
  title: string;
  subtitle?: string;
  content?: string;
  image?: string;
  metaJson?: string;
  createdAt?: unknown;
}

export interface ContactMessageRecord {
  id: string;
  name: string;
  email: string;
  message: string;
  status: 'new' | 'read' | 'replied';
  createdAt?: unknown;
}

export type Ga4SyncStateKind =
  | 'session'
  | 'marketing_event'
  | 'order'
  | 'daily_summary'
  | 'period_snapshot';

export type Ga4SyncTriggerMode =
  | 'admin_delta'
  | 'periodic_summary'
  | 'manual_backfill'
  | 'debug_check';

export interface Ga4SyncStateRecord {
  syncKey: string;
  kind: Ga4SyncStateKind;
  status: 'synced' | 'failed';
  lastSyncedActiveSec?: number;
  lastSyncedPagesCount?: number;
  lastVisitors?: number;
  lastNewUsers?: number;
  lastReturningUsers?: number;
  lastSessions?: number;
  lastOrders?: number;
  payloadHash?: string;
  syncSeq?: number;
  attemptCount: number;
  lastError?: string;
  updatedAt?: unknown;
}

export interface Ga4SyncLogRecord {
  id: string;
  triggerMode: Ga4SyncTriggerMode;
  status: 'success' | 'partial' | 'failed';
  totalAttempted: number;
  sentCount: number;
  skippedDuplicateCount: number;
  failedCount: number;
  retryCount: number;
  persistedIdempotency: boolean;
  actorEmail: string;
  summaryNote?: string;
  errorDetails?: string;
  createdAt?: unknown;
}

export interface VisitorIdentityLinkRecord {
  visitorId: string;
  gaClientId: string;
  updatedAt?: unknown;
}

export interface UserProfileRecord {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  visitorId?: string;
  visitorIds?: string[];
  lastSessionId?: string;
  lastLoginAt?: unknown;
  updatedAt?: unknown;
}

export interface Ga4MeasurementEvent {
  name: string;
  params: Record<string, string | number>;
}

export interface Ga4SyncPayloadItem {
  syncKey: string;
  kind: Ga4SyncStateKind;
  clientId: string;
  timestampMicros?: string;
  event: Ga4MeasurementEvent;
  nextState: Omit<Ga4SyncStateRecord, 'updatedAt'>;
}

export interface Ga4SyncExecutionResult {
  ok: boolean;
  logId: string;
  status: 'success' | 'partial' | 'failed';
  totalAttempted: number;
  sentCount: number;
  skippedDuplicateCount: number;
  failedCount: number;
  retryCount: number;
  persistedIdempotency: boolean;
  errorDetails?: string;
  validationMessages?: Array<{
    fieldPath?: string;
    description?: string;
    validationCode?: string;
  }>;
}

