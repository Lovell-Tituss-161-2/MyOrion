import {
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { COMBO_IMAGE_BY_ID, COMBO_PRICE_BY_ID } from '../data/comboProducts';
import { DEFAULT_ENVELOPE_ANCHORS } from '../data/envelopeAnchors';
import { REAL_PRODUCT_CATALOG } from '../data/productCatalog';
import {
  DEMO_GIFT_TOKENS,
  DEMO_GREETINGS,
  SEED_CALLIGRAPHY,
  SEED_CAMPAIGN_SETTINGS,
  SEED_COMBOS,
  SEED_FORTUNE_CONTENT,
  SEED_PRODUCTS,
} from '../data/seedData';
import {
  auth,
  BOOTSTRAP_BOSS_EMAILS,
  db,
  handleFirestoreError,
  isBootstrapBossEmail,
  normalizeEmail,
  OperationType,
} from '../firebase/client';
import type {
  AdminRole,
  AdminUserRecord,
  AnalyticsEvent,
  AnalyticsEventName,
  AuditLogRecord,
  AuditLogTargetType,
  CalligraphyHistoryRecord,
  CalligraphyItem,
  CampaignSettings,
  CardTemplateId,
  Combo,
  EnvelopeAnchor,
  FortuneContentItem,
  FortuneHistoryRecord,
  GiftToken,
  GiftTokenStatus,
  Greeting,
  OrderItem,
  OrderRecord,
  OrderShippingInfo,
  OrderStatus,
  Product,
  UserProfileRecord,
  UserSavedItemRecord,
  UserSavedKind,
} from '../types/campaign';
import { shouldTrackStorefrontAnalytics, trackGaEvent } from '../utils/analytics';
import {
  buildOrderCode,
  formatGiftCodeDisplay,
  generateGiftToken,
  isValidAdminEmail,
  isValidFirestoreTokenDocId,
  isValidGiftTokenFormat,
  normalizeGiftTokenCandidates,
  ORDER_STATUS_META,
  SHORT_TOKEN_PREFIX,
} from '../utils/logic';
import { getCurrentTrackingIdentity } from '../utils/userTracker';
import { USER_TRACKING_PATH } from '../utils/userTrackingStats';
import {
  getProductImageList,
  mergeProductsWithCatalog,
  normalizeProductImageState,
  stripUndefinedFields,
  validateDirectImageList,
  validateDirectImageUrl,
} from '../utils/imageUpload';

const SESSION_KEY = 'orion_tet_2027_session_id';

export function getOrCreateSessionId(): string {
  try {
    const existing = window.localStorage.getItem(SESSION_KEY);
    if (existing && existing.length >= 12) return existing;
    const created = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
    window.localStorage.setItem(SESSION_KEY, created);
    return created;
  } catch {
    return `sess_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
  }
}

export async function fetchCombos(): Promise<Combo[]> {
  const path = 'combos';
  try {
    const q = query(collection(db, path), orderBy('order', 'asc'), limit(20));
    const snap = await getDocs(q);
    if (snap.empty) {
      return SEED_COMBOS;
    }
    return snap.docs.map((d) => {
      const data = d.data() as Combo;
      return {
        ...data,
        image: data.image || COMBO_IMAGE_BY_ID[data.id] || '',
        price: typeof data.price === 'number' ? data.price : (COMBO_PRICE_BY_ID[data.id] ?? 0),
      };
    });
  } catch (error) {
    console.warn('Fallback to local SEED_COMBOS:', error);
    return SEED_COMBOS;
  }
}

export async function fetchProducts(): Promise<Product[]> {
  const path = 'products';
  try {
    const q = query(collection(db, path), limit(250));
    const snap = await getDocs(q);
    if (snap.empty) {
      return REAL_PRODUCT_CATALOG;
    }
    const docs = snap.docs.map((d) => ({
      ...(d.data() as Product),
      id: (d.data() as Product).id || d.id,
    }));
    return mergeProductsWithCatalog(docs, REAL_PRODUCT_CATALOG);
  } catch (error) {
    console.warn('Fallback to local REAL_PRODUCT_CATALOG:', error);
    return REAL_PRODUCT_CATALOG;
  }
}

export async function fetchCalligraphy(): Promise<CalligraphyItem[]> {
  const path = 'calligraphy';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    if (snap.empty) {
      return SEED_CALLIGRAPHY;
    }
    return snap.docs.map((d) => d.data() as CalligraphyItem);
  } catch (error) {
    console.warn('Fallback to local SEED_CALLIGRAPHY:', error);
    return SEED_CALLIGRAPHY;
  }
}

export async function fetchFortuneContent(): Promise<FortuneContentItem[]> {
  const path = 'fortuneContent';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    if (snap.empty) {
      return SEED_FORTUNE_CONTENT;
    }
    return snap.docs.map((d) => d.data() as FortuneContentItem);
  } catch (error) {
    console.warn('Fallback to local SEED_FORTUNE_CONTENT:', error);
    return SEED_FORTUNE_CONTENT;
  }
}

export async function fetchCampaignSettings(): Promise<CampaignSettings> {
  try {
    const snap = await getDoc(doc(db, 'campaignSettings', 'main'));
    if (!snap.exists()) {
      return SEED_CAMPAIGN_SETTINGS;
    }
    return snap.data() as CampaignSettings;
  } catch (error) {
    console.warn('Fallback to local SEED_CAMPAIGN_SETTINGS:', error);
    return SEED_CAMPAIGN_SETTINGS;
  }
}

export async function lookupGiftToken(rawToken: string): Promise<{
  tokenDoc: GiftToken | null;
  greeting: Greeting | null;
  fromDemoFallback: boolean;
}> {
  const candidates = normalizeGiftTokenCandidates(rawToken);
  if (candidates.length === 0 || !isValidGiftTokenFormat(rawToken)) {
    return { tokenDoc: null, greeting: null, fromDemoFallback: false };
  }

  const firestoreCandidates = candidates.filter((c) => isValidFirestoreTokenDocId(c));

  try {
    for (const candidate of firestoreCandidates) {
      const tokenSnap = await getDoc(doc(db, 'giftTokens', candidate));
      if (tokenSnap.exists()) {
        const tokenDoc = tokenSnap.data() as GiftToken;
        if (tokenDoc.status === 'revoked') {
          return { tokenDoc, greeting: null, fromDemoFallback: false };
        }
        if (tokenDoc.status === 'has_greeting' || tokenDoc.status === 'opened') {
          const greetingSnap = await getDoc(doc(db, 'greetings', candidate));
          return {
            tokenDoc,
            greeting: greetingSnap.exists() ? (greetingSnap.data() as Greeting) : null,
            fromDemoFallback: false,
          };
        }
        return { tokenDoc, greeting: null, fromDemoFallback: false };
      }
    }
  } catch (error) {
    console.warn('Error fetching token from Firestore, checking built-in demo tokens:', error);
  }

  const upperRaw = rawToken.trim().toUpperCase();
  const demoToken =
    DEMO_GIFT_TOKENS.find(
      (item) =>
        item.token.toUpperCase() === upperRaw ||
        formatGiftCodeDisplay(item.token) === upperRaw
    ) ?? null;
  if (!demoToken) {
    return { tokenDoc: null, greeting: null, fromDemoFallback: false };
  }
  return {
    tokenDoc: demoToken,
    greeting: DEMO_GREETINGS[demoToken.token] ?? null,
    fromDemoFallback: true,
  };
}

export async function createOrClaimGreeting(params: {
  existingToken?: string;
  comboId: string;
  senderName: string;
  receiverName: string;
  message: string;
  cardTemplate: CardTemplateId;
  envelopeSlot?: number;
}): Promise<{ token: string; greeting: Greeting; giftToken: GiftToken }> {
  const batch = writeBatch(db);
  const slot =
    typeof params.envelopeSlot === 'number' && params.envelopeSlot >= 1 && params.envelopeSlot <= 35
      ? params.envelopeSlot
      : Math.floor(Math.random() * 32) + 1;

  let targetToken = '';
  let isClaimingExistingBox = false;
  const rawExisting = params.existingToken?.trim() || '';

  if (rawExisting && isValidGiftTokenFormat(rawExisting)) {
    const candidates = normalizeGiftTokenCandidates(rawExisting).filter((c) =>
      isValidFirestoreTokenDocId(c)
    );
    targetToken = candidates[0] ?? '';
    for (const candidate of candidates) {
      const existingSnap = await getDoc(doc(db, 'giftTokens', candidate));
      if (existingSnap.exists()) {
        const existingData = existingSnap.data() as GiftToken;
        if (existingData.status !== 'activated') {
          throw new Error('Mã quà tặng này đã được viết lời chúc hoặc không ở trạng thái sẵn sàng.');
        }
        targetToken = candidate;
        isClaimingExistingBox = true;
        break;
      }
    }
  }

  if (!targetToken) {
    targetToken = generateGiftToken(SHORT_TOKEN_PREFIX);
  }

  const greetingPayload: Greeting = {
    token: targetToken,
    senderName: params.senderName.trim(),
    receiverName: params.receiverName.trim(),
    message: params.message.trim(),
    cardTemplate: params.cardTemplate,
    comboId: params.comboId,
  };

  const giftTokenPayload: GiftToken = {
    token: targetToken,
    comboId: params.comboId,
    status: 'has_greeting',
    envelopeSlot: slot,
    source: isClaimingExistingBox ? 'box_qr' : 'web_creator',
    openedCount: 0,
  };

  const tokenRef = doc(db, 'giftTokens', targetToken);
  const greetingRef = doc(db, 'greetings', targetToken);

  try {
    if (isClaimingExistingBox) {
      batch.update(tokenRef, {
        status: 'has_greeting',
        envelopeSlot: slot,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(tokenRef, {
        ...giftTokenPayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    batch.set(greetingRef, {
      ...greetingPayload,
      createdAt: serverTimestamp(),
    });

    await batch.commit();
    return { token: targetToken, greeting: greetingPayload, giftToken: giftTokenPayload };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `giftTokens/${targetToken}`);
  }
}

export async function markGiftTokenOpened(tokenDoc: GiftToken): Promise<void> {
  if (tokenDoc.status === 'revoked') return;
  const tokenRef = doc(db, 'giftTokens', tokenDoc.token);
  try {
    const snap = await getDoc(tokenRef);
    if (!snap.exists()) return;
    const current = snap.data() as GiftToken;
    if (current.status === 'has_greeting') {
      await updateDoc(tokenRef, {
        status: 'opened',
        openedCount: (current.openedCount || 0) + 1,
        openedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else if (current.status === 'opened') {
      await updateDoc(tokenRef, {
        openedCount: (current.openedCount || 0) + 1,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    console.warn('Could not update opened count:', error);
  }
}

export async function trackCampaignEvent(
  eventName: AnalyticsEventName,
  path: string,
  label?: string
): Promise<void> {
  const currentPathname = typeof window !== 'undefined' ? window.location.pathname : path;
  if (!shouldTrackStorefrontAnalytics(path) || !shouldTrackStorefrontAnalytics(currentPathname)) {
    return;
  }

  trackGaEvent(eventName, {
    page_path: path.slice(0, 120) || '/',
    ...(label ? { event_label: label.slice(0, 120) } : {}),
  });

  try {
    const eventId = `evt_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    await setDoc(doc(db, 'analyticsEvents', eventId), {
      eventName,
      path: path.slice(0, 120) || '/',
      ...(label ? { label: label.slice(0, 120) } : {}),
      createdAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking analytics failure should never disrupt UX
  }
}

export async function recordUserSessionSnapshot(label: string): Promise<void> {
  const currentPathname = typeof window !== 'undefined' ? window.location.pathname : '/';
  if (!shouldTrackStorefrontAnalytics(currentPathname)) return;
  try {
    const eventId = `usr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    await setDoc(doc(db, 'analyticsEvents', eventId), {
      eventName: 'view_home',
      path: USER_TRACKING_PATH,
      label: label.slice(0, 120),
      createdAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking telemetry
  }
}

// --- Customer COD Orders ---

export async function createCodOrder(params: {
  userId: string;
  userEmail: string;
  items: OrderItem[];
  shippingInfo: OrderShippingInfo;
}): Promise<OrderRecord> {
  const id = `ord_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const orderCode = buildOrderCode();
  const sanitizedItems: OrderItem[] = params.items.slice(0, 50).map((item) => ({
    itemType: item.itemType,
    id: item.id.slice(0, 64),
    name: item.name.slice(0, 140),
    price: Math.max(0, Math.round(item.price)),
    quantity: Math.min(99, Math.max(1, Math.floor(item.quantity))),
    ...(item.image ? { image: item.image.slice(0, 500) } : {}),
  }));
  const totalAmount = sanitizedItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const cleanShipping: OrderShippingInfo = {
    recipientName: params.shippingInfo.recipientName.trim().slice(0, 100),
    phone: params.shippingInfo.phone.trim().slice(0, 20),
    address: params.shippingInfo.address.trim().slice(0, 300),
    ...(params.shippingInfo.note?.trim()
      ? { note: params.shippingInfo.note.trim().slice(0, 300) }
      : {}),
  };

  const payload: OrderRecord = {
    id,
    orderCode,
    userId: params.userId,
    userEmail: normalizeEmail(params.userEmail).slice(0, 160),
    items: sanitizedItems,
    totalAmount,
    shippingInfo: cleanShipping,
    status: 'pending',
    paymentMethod: 'COD',
  };

  try {
    await setDoc(doc(db, 'orders', id), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `orders/${id}`);
  }
}

export function timestampToMillis(ts: unknown): number {
  if (!ts) return 0;
  if (typeof ts === 'number') return ts;
  if (typeof ts === 'object' && ts !== null && 'seconds' in ts) {
    const sec = (ts as { seconds?: number }).seconds ?? 0;
    return sec * 1000;
  }
  return 0;
}

export async function fetchUserOrders(userId: string): Promise<OrderRecord[]> {
  if (!userId) return [];
  try {
    const q = query(
      collection(db, 'orders'),
      where('userId', '==', userId),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as OrderRecord)
      .sort((a, b) => timestampToMillis(b.createdAt) - timestampToMillis(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }
}

// --- RBAC & Admin Operations ---

export async function resolveAdminRole(params: {
  uid?: string | null;
  email?: string | null;
  emailVerified?: boolean;
}): Promise<{
  role: AdminRole | null;
  needsEmailVerification: boolean;
}> {
  const emailNorm = normalizeEmail(params.email);
  if (!params.uid || !emailNorm) {
    return { role: null, needsEmailVerification: false };
  }

  let matchedRole: AdminRole | null = isBootstrapBossEmail(emailNorm) ? 'boss' : null;
  if (!matchedRole) {
    try {
      const snap = await getDoc(doc(db, 'admins', emailNorm));
      if (snap.exists()) {
        const docRole = snap.data()?.role;
        if (docRole === 'boss' || docRole === 'moderator') {
          matchedRole = docRole;
        }
      }
    } catch {
      matchedRole = null;
    }
  }

  if (!matchedRole) {
    return { role: null, needsEmailVerification: false };
  }
  if (!params.emailVerified) {
    return { role: null, needsEmailVerification: true };
  }
  return { role: matchedRole, needsEmailVerification: false };
}

export async function checkIsAdminUser(
  uid: string,
  email?: string | null,
  emailVerified = true
): Promise<boolean> {
  const { role } = await resolveAdminRole({ uid, email, emailVerified });
  return role !== null;
}

export async function writeAuditLog(params: {
  actorEmail: string;
  actorRole: AdminRole;
  action: string;
  targetType: AuditLogTargetType;
  targetId: string;
}): Promise<void> {
  const id = `log_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  try {
    await setDoc(doc(db, 'auditLogs', id), {
      id,
      actorEmail: normalizeEmail(params.actorEmail).slice(0, 160),
      actorRole: params.actorRole,
      action: params.action.trim().slice(0, 300),
      targetType: params.targetType,
      targetId: params.targetId.slice(0, 160),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.warn('Could not write auditLog:', error);
  }
}

export async function ensureBootstrapBossRecords(actorEmail: string): Promise<void> {
  const cleanActor = normalizeEmail(actorEmail) || BOOTSTRAP_BOSS_EMAILS[0];
  try {
    for (const email of BOOTSTRAP_BOSS_EMAILS) {
      const refDoc = doc(db, 'admins', email);
      const snap = await getDoc(refDoc);
      if (!snap.exists()) {
        await setDoc(refDoc, {
          email,
          role: 'boss',
          addedBy: cleanActor,
          addedAt: serverTimestamp(),
        });
      }
    }
  } catch (error) {
    console.warn('Could not ensure bootstrap boss docs:', error);
  }
}

export async function bossFetchAdmins(): Promise<AdminUserRecord[]> {
  try {
    const snap = await getDocs(query(collection(db, 'admins'), limit(100)));
    return snap.docs.map((d) => d.data() as AdminUserRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admins');
  }
}

export async function bossSaveAdmin(params: {
  email: string;
  role: AdminRole;
  actorEmail: string;
  isUpdate?: boolean;
}): Promise<void> {
  const cleanEmail = normalizeEmail(params.email);
  if (!isValidAdminEmail(cleanEmail)) {
    throw new Error('Địa chỉ email không hợp lệ.');
  }
  const cleanActor = normalizeEmail(params.actorEmail);
  try {
    await setDoc(doc(db, 'admins', cleanEmail), {
      email: cleanEmail,
      role: params.role,
      addedBy: cleanActor,
      addedAt: serverTimestamp(),
    });
    await writeAuditLog({
      actorEmail: cleanActor,
      actorRole: 'boss',
      action: params.isUpdate
        ? `Đổi vai trò của ${cleanEmail} thành ${params.role === 'boss' ? 'Boss' : 'Kiểm duyệt viên'}`
        : `Thêm quản trị viên ${cleanEmail} (${params.role === 'boss' ? 'Boss' : 'Kiểm duyệt viên'})`,
      targetType: 'admin',
      targetId: cleanEmail,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `admins/${cleanEmail}`);
  }
}

export async function bossDeleteAdmin(params: {
  targetEmail: string;
  actorEmail: string;
  bossCount: number;
}): Promise<void> {
  const cleanTarget = normalizeEmail(params.targetEmail);
  const cleanActor = normalizeEmail(params.actorEmail);
  if (cleanTarget === cleanActor && params.bossCount <= 1) {
    throw new Error('Không thể tự xóa chính mình khi bạn là Boss duy nhất còn lại.');
  }
  try {
    await deleteDoc(doc(db, 'admins', cleanTarget));
    await writeAuditLog({
      actorEmail: cleanActor,
      actorRole: 'boss',
      action: `Thu hồi quyền quản trị của ${cleanTarget}`,
      targetType: 'admin',
      targetId: cleanTarget,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `admins/${cleanTarget}`);
  }
}

export async function bossFetchAllOrders(): Promise<OrderRecord[]> {
  try {
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(250));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as OrderRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }
}

export function subscribePendingOrdersCount(
  onCount: (count: number) => void,
  onError?: (err: unknown) => void
): () => void {
  const path = 'orders';
  const q = query(collection(db, path), where('status', '==', 'pending'));
  return onSnapshot(
    q,
    async (snapshot) => {
      try {
        const countSnap = await getCountFromServer(q);
        onCount(countSnap.data().count);
      } catch {
        onCount(snapshot.size);
      }
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        console.error(wrapped);
      }
    }
  );
}

export async function bossUpdateOrderStatus(params: {
  orderId: string;
  orderCode: string;
  nextStatus: OrderStatus;
  actorEmail: string;
}): Promise<void> {
  try {
    await updateDoc(doc(db, 'orders', params.orderId), {
      status: params.nextStatus,
      updatedAt: serverTimestamp(),
    });
    await writeAuditLog({
      actorEmail: params.actorEmail,
      actorRole: 'boss',
      action: `Cập nhật đơn ${params.orderCode} sang "${ORDER_STATUS_META[params.nextStatus].label}"`,
      targetType: 'order',
      targetId: params.orderId,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${params.orderId}`);
  }
}

export async function bossFetchAuditLogs(maxItems = 150): Promise<AuditLogRecord[]> {
  try {
    const q = query(
      collection(db, 'auditLogs'),
      orderBy('createdAt', 'desc'),
      limit(maxItems)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as AuditLogRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'auditLogs');
  }
}

export async function adminSyncSeedData(actorEmail?: string): Promise<void> {
  if (!auth.currentUser) throw new Error('Chưa đăng nhập quản trị');
  try {
    const batch = writeBatch(db);
    for (const combo of SEED_COMBOS) {
      batch.set(doc(db, 'combos', combo.id), { ...combo, updatedAt: serverTimestamp() });
    }
    for (const prod of SEED_PRODUCTS) {
      batch.set(doc(db, 'products', prod.id), { ...prod, updatedAt: serverTimestamp() });
    }
    for (const cal of SEED_CALLIGRAPHY) {
      batch.set(doc(db, 'calligraphy', cal.id), { ...cal, updatedAt: serverTimestamp() });
    }
    for (const f of SEED_FORTUNE_CONTENT.slice(0, 15)) {
      batch.set(doc(db, 'fortuneContent', f.id), { ...f, updatedAt: serverTimestamp() });
    }
    batch.set(doc(db, 'campaignSettings', 'main'), {
      ...SEED_CAMPAIGN_SETTINGS,
      updatedAt: serverTimestamp(),
    });
    for (const tk of DEMO_GIFT_TOKENS) {
      batch.set(doc(db, 'giftTokens', tk.token), {
        ...tk,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const [tokenKey, gr] of Object.entries(DEMO_GREETINGS)) {
      batch.set(doc(db, 'greetings', tokenKey), {
        ...gr,
        createdAt: serverTimestamp(),
      });
    }
    for (const anchor of DEFAULT_ENVELOPE_ANCHORS) {
      batch.set(doc(db, 'envelopeAnchors', anchor.id), {
        ...anchor,
        updatedAt: serverTimestamp(),
      });
    }
    for (const bossEmail of BOOTSTRAP_BOSS_EMAILS) {
      batch.set(doc(db, 'admins', bossEmail), {
        email: bossEmail,
        role: 'boss',
        addedBy: normalizeEmail(actorEmail || auth.currentUser.email || bossEmail),
        addedAt: serverTimestamp(),
      });
    }
    await batch.commit();

    if (actorEmail || auth.currentUser.email) {
      await writeAuditLog({
        actorEmail: actorEmail || auth.currentUser.email || '',
        actorRole: 'boss',
        action: 'Đồng bộ toàn bộ dữ liệu mẫu 2027 và 2 tài khoản Boss lên Firestore',
        targetType: 'settings',
        targetId: 'seed-sync',
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'adminSyncSeedData');
  }
}

export async function adminSaveCombo(
  combo: Combo,
  actor?: { email: string; role: AdminRole }
): Promise<Combo> {
  const cleanCombo = stripUndefinedFields({
    ...combo,
    image: combo.image.trim().slice(0, 800),
  });
  try {
    await setDoc(doc(db, 'combos', cleanCombo.id), {
      ...cleanCombo,
      updatedAt: serverTimestamp(),
    });
    if (actor) {
      await writeAuditLog({
        actorEmail: actor.email,
        actorRole: actor.role,
        action: `Cập nhật combo "${cleanCombo.name}" (${cleanCombo.price.toLocaleString('vi-VN')} VNĐ)`,
        targetType: 'combo',
        targetId: cleanCombo.id,
      });
    }
    return cleanCombo;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `combos/${cleanCombo.id}`);
  }
}

export async function adminUpdateComboPriceOrImage(params: {
  combo: Combo;
  price: number;
  image: string;
  actorEmail: string;
  actorRole: AdminRole;
}): Promise<Combo> {
  const refDoc = doc(db, 'combos', params.combo.id);
  const cleanPrice = Math.max(0, Math.round(params.price));
  const rawImage = params.image.trim();
  if (!rawImage) {
    throw new Error('Combo cần có đường dẫn ảnh hợp lệ.');
  }
  const checked = validateDirectImageUrl(rawImage);
  if (!checked.ok) {
    throw new Error(checked.error);
  }
  const cleanImage = checked.url;

  try {
    const snap = await getDoc(refDoc);
    if (!snap.exists()) {
      if (params.actorRole === 'boss') {
        await setDoc(
          refDoc,
          stripUndefinedFields({
            ...params.combo,
            price: cleanPrice,
            image: cleanImage,
            updatedAt: serverTimestamp(),
          })
        );
      } else {
        throw new Error(
          'Combo này chưa được đồng bộ lên Firestore. Vui lòng nhờ Boss bấm "Đồng bộ dữ liệu mẫu" trước.'
        );
      }
    } else {
      await updateDoc(refDoc, {
        price: cleanPrice,
        image: cleanImage,
        updatedAt: serverTimestamp(),
      });
    }
    const changes: string[] = [];
    if (cleanPrice !== params.combo.price) {
      changes.push(
        `giá ${params.combo.price.toLocaleString('vi-VN')} -> ${cleanPrice.toLocaleString('vi-VN')} VNĐ`
      );
    }
    if (cleanImage !== params.combo.image) {
      changes.push('cập nhật ảnh');
    }
    await writeAuditLog({
      actorEmail: params.actorEmail,
      actorRole: params.actorRole,
      action: `Cập nhật combo "${params.combo.name}" (${changes.join(', ') || 'lưu thông tin'})`,
      targetType: 'combo',
      targetId: params.combo.id,
    });
    return {
      ...params.combo,
      price: cleanPrice,
      image: cleanImage,
    };
  } catch (error) {
    if (error instanceof Error && error.message.includes('chưa được đồng bộ')) throw error;
    handleFirestoreError(error, OperationType.UPDATE, `combos/${params.combo.id}`);
  }
}

export async function adminSaveProduct(
  product: Product,
  actor?: { email: string; role: AdminRole },
  isCreate = false
): Promise<Product> {
  const candidateList =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : product.image?.trim()
        ? [product.image.trim()]
        : [];
  const checkedList = validateDirectImageList(candidateList);
  if (!checkedList.ok) {
    throw new Error(checkedList.error);
  }
  const cleanImages = checkedList.urls;
  const cleanImage = cleanImages[0] ?? '';

  const normalizedProduct = stripUndefinedFields(
    normalizeProductImageState({
      ...product,
      image: cleanImage,
      images: cleanImages,
      imageStatus: cleanImage ? ('verified' as const) : ('missing_real_image' as const),
      imageNote: cleanImage
        ? cleanImages.length > 1
          ? `Đã cập nhật ${cleanImages.length} ảnh sản phẩm chính thức`
          : 'Đã cập nhật ảnh sản phẩm chính thức'
        : 'Thiếu ảnh thật – chờ bổ sung',
    })
  );

  try {
    await setDoc(doc(db, 'products', normalizedProduct.id), {
      ...normalizedProduct,
      updatedAt: serverTimestamp(),
    });
    if (actor) {
      await writeAuditLog({
        actorEmail: actor.email,
        actorRole: actor.role,
        action: `${isCreate ? 'Thêm sản phẩm mới' : 'Cập nhật sản phẩm'} "${normalizedProduct.name}" (${normalizedProduct.price.toLocaleString('vi-VN')} VNĐ · ${cleanImages.length} ảnh)`,
        targetType: 'product',
        targetId: normalizedProduct.id,
      });
    }
    return normalizedProduct;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `products/${normalizedProduct.id}`);
  }
}

export async function adminUpdateProductPriceOrImage(params: {
  product: Product;
  price: number;
  image?: string;
  images?: string[];
  actorEmail: string;
  actorRole: AdminRole;
}): Promise<Product> {
  const refDoc = doc(db, 'products', params.product.id);
  const cleanPrice = Math.max(0, Math.round(params.price));
  const candidateList =
    params.images !== undefined
      ? params.images
      : params.image?.trim()
        ? [params.image.trim()]
        : [];
  const checkedList = validateDirectImageList(candidateList);
  if (!checkedList.ok) {
    throw new Error(checkedList.error);
  }
  const cleanImages = checkedList.urls;
  const cleanImage = cleanImages[0] ?? '';

  const imageFields = cleanImage
    ? {
        image: cleanImage,
        images: cleanImages,
        imageStatus: 'verified' as const,
        imageNote:
          cleanImages.length > 1
            ? `Đã cập nhật ${cleanImages.length} ảnh sản phẩm chính thức`
            : 'Đã cập nhật ảnh sản phẩm chính thức',
      }
    : {
        image: '',
        images: [] as string[],
        imageStatus: 'missing_real_image' as const,
        imageNote: 'Thiếu ảnh thật – chờ bổ sung',
      };

  try {
    const snap = await getDoc(refDoc);
    if (!snap.exists()) {
      if (params.actorRole === 'boss') {
        await setDoc(
          refDoc,
          stripUndefinedFields({
            ...params.product,
            price: cleanPrice,
            ...imageFields,
            updatedAt: serverTimestamp(),
          })
        );
      } else {
        throw new Error(
          'Sản phẩm này chưa được đồng bộ lên Firestore. Vui lòng nhờ Boss bấm "Đồng bộ dữ liệu mẫu" trước.'
        );
      }
    } else {
      await updateDoc(refDoc, {
        price: cleanPrice,
        ...imageFields,
        updatedAt: serverTimestamp(),
      });
    }

    const prevImages = getProductImageList(params.product);
    const imagesChanged =
      cleanImages.length !== prevImages.length ||
      cleanImages.some((u, idx) => u !== prevImages[idx]);

    const changes: string[] = [];
    if (cleanPrice !== params.product.price) {
      changes.push(
        `giá ${params.product.price.toLocaleString('vi-VN')} -> ${cleanPrice.toLocaleString('vi-VN')} VNĐ`
      );
    }
    if (imagesChanged) {
      changes.push(
        cleanImages.length > 0 ? `cập nhật ${cleanImages.length} ảnh sản phẩm` : 'gỡ ảnh sản phẩm'
      );
    }
    await writeAuditLog({
      actorEmail: params.actorEmail,
      actorRole: params.actorRole,
      action: `Chỉnh sửa "${params.product.name}" (${changes.join(', ') || 'lưu giá & ảnh'})`,
      targetType: 'product',
      targetId: params.product.id,
    });

    return normalizeProductImageState({
      ...params.product,
      price: cleanPrice,
      ...imageFields,
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes('chưa được đồng bộ')) throw error;
    handleFirestoreError(error, OperationType.UPDATE, `products/${params.product.id}`);
  }
}

export async function adminDeleteProduct(
  productId: string,
  actor?: { email: string; role: AdminRole; productName?: string }
): Promise<void> {
  try {
    await deleteDoc(doc(db, 'products', productId));
    if (actor) {
      await writeAuditLog({
        actorEmail: actor.email,
        actorRole: actor.role,
        action: `Xóa sản phẩm "${actor.productName || productId}"`,
        targetType: 'product',
        targetId: productId,
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
  }
}

export async function adminSaveSettings(
  settings: CampaignSettings,
  actor?: { email: string; role: AdminRole }
): Promise<void> {
  try {
    await setDoc(doc(db, 'campaignSettings', 'main'), {
      ...settings,
      updatedAt: serverTimestamp(),
    });
    if (actor) {
      await writeAuditLog({
        actorEmail: actor.email,
        actorRole: actor.role,
        action: 'Cập nhật cấu hình chiến dịch & thông tin liên hệ',
        targetType: 'settings',
        targetId: 'main',
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'campaignSettings/main');
  }
}

export async function adminFetchTokens(): Promise<GiftToken[]> {
  try {
    const snap = await getDocs(query(collection(db, 'giftTokens'), limit(250)));
    return snap.docs.map((d) => d.data() as GiftToken);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'giftTokens');
  }
}

export async function adminFetchGreetings(): Promise<Greeting[]> {
  try {
    const snap = await getDocs(query(collection(db, 'greetings'), limit(250)));
    return snap.docs.map((d) => d.data() as Greeting);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'greetings');
  }
}

export async function adminFetchAnalytics(): Promise<AnalyticsEvent[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'analyticsEvents'), orderBy('createdAt', 'desc'), limit(200))
    );
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as AnalyticsEvent) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'analyticsEvents');
  }
}

export async function adminFetchUserTrackingEvents(): Promise<AnalyticsEvent[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'analyticsEvents'), orderBy('createdAt', 'desc'), limit(500))
    );
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as AnalyticsEvent) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'analyticsEvents');
  }
}

export const ALL_ANALYTICS_EVENT_NAMES: readonly AnalyticsEventName[] = [
  'view_home',
  'view_combo',
  'view_product',
  'add_to_cart',
  'create_greeting',
  'scan_gift_qr',
  'open_gift',
  'share_greeting',
  'complete_calligraphy',
  'start_fortune',
  'click_social_link',
];

export interface ExactDashboardMetrics {
  ordersTotal: number;
  ordersPending: number;
  ordersConfirmed: number;
  ordersShipped: number;
  ordersDone: number;
  tokensTotal: number;
  tokensDemo: number;
  tokensReal: number;
  greetingsTotal: number;
  greetingsDemo: number;
  greetingsReal: number;
  eventCounts: Record<AnalyticsEventName, number>;
  measuredAt: number;
}

export async function bossFetchExactMetrics(): Promise<ExactDashboardMetrics> {
  try {
    const [
      ordersTotalSnap,
      ordersPendingSnap,
      ordersConfirmedSnap,
      ordersShippedSnap,
      ordersDoneSnap,
      tokensTotalSnap,
      tokensDemoSnap,
      greetingsTotalSnap,
      greetingsDemoSnap,
      trackingPingSnap,
      ...eventSnaps
    ] = await Promise.all([
      getCountFromServer(collection(db, 'orders')),
      getCountFromServer(query(collection(db, 'orders'), where('status', '==', 'pending'))),
      getCountFromServer(query(collection(db, 'orders'), where('status', '==', 'confirmed'))),
      getCountFromServer(query(collection(db, 'orders'), where('status', '==', 'shipped'))),
      getCountFromServer(query(collection(db, 'orders'), where('status', '==', 'done'))),
      getCountFromServer(collection(db, 'giftTokens')),
      getCountFromServer(query(collection(db, 'giftTokens'), where('source', '==', 'demo'))),
      getCountFromServer(collection(db, 'greetings')),
      getCountFromServer(
        query(
          collection(db, 'greetings'),
          where('token', '>=', 'ORION2027-DEMO-'),
          where('token', '<=', 'ORION2027-DEMO-\uf8ff')
        )
      ),
      getCountFromServer(
        query(collection(db, 'analyticsEvents'), where('path', '==', USER_TRACKING_PATH))
      ),
      ...ALL_ANALYTICS_EVENT_NAMES.map((evt) =>
        getCountFromServer(query(collection(db, 'analyticsEvents'), where('eventName', '==', evt)))
      ),
    ]);

    const tokensTotal = tokensTotalSnap.data().count;
    const tokensDemo = tokensDemoSnap.data().count;
    const greetingsTotal = greetingsTotalSnap.data().count;
    const greetingsDemo = greetingsDemoSnap.data().count;
    const trackingPingCount = trackingPingSnap.data().count;

    const eventCounts = {} as Record<AnalyticsEventName, number>;
    ALL_ANALYTICS_EVENT_NAMES.forEach((evt, idx) => {
      const rawCount = eventSnaps[idx]?.data().count ?? 0;
      eventCounts[evt] = evt === 'view_home' ? Math.max(0, rawCount - trackingPingCount) : rawCount;
    });

    return {
      ordersTotal: ordersTotalSnap.data().count,
      ordersPending: ordersPendingSnap.data().count,
      ordersConfirmed: ordersConfirmedSnap.data().count,
      ordersShipped: ordersShippedSnap.data().count,
      ordersDone: ordersDoneSnap.data().count,
      tokensTotal,
      tokensDemo,
      tokensReal: Math.max(0, tokensTotal - tokensDemo),
      greetingsTotal,
      greetingsDemo,
      greetingsReal: Math.max(0, greetingsTotal - greetingsDemo),
      eventCounts,
      measuredAt: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'dashboardMetrics');
  }
}

export async function bossResetAnalyticsEvents(actorEmail: string): Promise<number> {
  let deletedCount = 0;
  try {
    while (true) {
      const snap = await getDocs(query(collection(db, 'analyticsEvents'), limit(350)));
      if (snap.empty) break;
      const batch = writeBatch(db);
      for (const d of snap.docs) {
        batch.delete(d.ref);
        deletedCount += 1;
      }
      await batch.commit();
      if (snap.size < 350) break;
    }

    await writeAuditLog({
      actorEmail,
      actorRole: 'boss',
      action: `Đặt lại bộ đếm sự kiện Marketing về 0 (đã xóa ${deletedCount} bản ghi thử nghiệm trước đây)`,
      targetType: 'settings',
      targetId: 'analytics-reset',
    });

    return deletedCount;
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'analyticsEvents');
  }
}

export async function adminCreateBoxToken(comboId: string, envelopeSlot: number): Promise<GiftToken> {
  const token = generateGiftToken(SHORT_TOKEN_PREFIX);
  const payload: GiftToken = {
    token,
    comboId,
    status: 'activated',
    envelopeSlot,
    source: 'box_qr',
    openedCount: 0,
  };
  try {
    await setDoc(doc(db, 'giftTokens', token), {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `giftTokens/${token}`);
  }
}

export async function adminUpdateTokenStatus(token: string, status: GiftTokenStatus): Promise<void> {
  try {
    await updateDoc(doc(db, 'giftTokens', token), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `giftTokens/${token}`);
  }
}

export async function adminSaveCalligraphy(item: CalligraphyItem): Promise<void> {
  try {
    await setDoc(doc(db, 'calligraphy', item.id), {
      ...item,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `calligraphy/${item.id}`);
  }
}

export async function adminSaveFortune(item: FortuneContentItem): Promise<void> {
  try {
    await setDoc(doc(db, 'fortuneContent', item.id), {
      ...item,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `fortuneContent/${item.id}`);
  }
}

// --- Hero Envelope Anchors & Interactive History ---

export async function fetchEnvelopeAnchors(): Promise<EnvelopeAnchor[]> {
  try {
    const q = query(collection(db, 'envelopeAnchors'), orderBy('order', 'asc'), limit(40));
    const snap = await getDocs(q);
    if (snap.empty || snap.docs.length < 30) {
      return DEFAULT_ENVELOPE_ANCHORS;
    }
    return snap.docs.map((d) => d.data() as EnvelopeAnchor);
  } catch (error) {
    console.warn('Fallback to DEFAULT_ENVELOPE_ANCHORS:', error);
    return DEFAULT_ENVELOPE_ANCHORS;
  }
}

export async function saveCalligraphyHistory(
  record: Omit<CalligraphyHistoryRecord, 'id' | 'sessionId' | 'createdAt'>
): Promise<string> {
  const randomSuffix = Math.random().toString(36).slice(2, 10);
  const id = `cal_${Date.now()}_${randomSuffix}`;
  const sessionId = getOrCreateSessionId();

  const payload: Record<string, unknown> = {
    id,
    sessionId,
    inputMode: record.inputMode,
    character: record.character.slice(0, 24),
    reading: record.reading.slice(0, 60),
    meaning: record.meaning.slice(0, 600),
    blessing: record.blessing.slice(0, 400),
    comboLine: record.comboLine,
    source: record.source,
    createdAt: serverTimestamp(),
  };
  if (record.selectedChip) payload.selectedChip = record.selectedChip.slice(0, 60);
  if (record.recipientName) payload.recipientName = record.recipientName.slice(0, 80);
  if (record.wishText) payload.wishText = record.wishText.slice(0, 300);
  if (record.linkedGiftToken) payload.linkedGiftToken = record.linkedGiftToken.slice(0, 64);

  try {
    await setDoc(doc(db, 'calligraphyHistory', id), payload);
  } catch (error) {
    console.warn('Could not persist calligraphyHistory to Firestore:', error);
  }
  return id;
}

export async function saveFortuneHistory(
  record: Omit<FortuneHistoryRecord, 'id' | 'sessionId' | 'createdAt'>
): Promise<string> {
  const randomSuffix = Math.random().toString(36).slice(2, 10);
  const id = `for_${Date.now()}_${randomSuffix}`;
  const sessionId = getOrCreateSessionId();

  const payload: Record<string, unknown> = {
    id,
    sessionId,
    fullName: record.fullName.slice(0, 80),
    gender: record.gender,
    calendarInput: record.calendarInput,
    birthDateSolar: record.birthDateSolar.slice(0, 16),
    canChi: record.canChi.slice(0, 40),
    zodiacKey: record.zodiacKey.slice(0, 24),
    napAmName: record.napAmName.slice(0, 60),
    element: record.element,
    reading2027: record.reading2027.slice(0, 1000),
    advice2027: record.advice2027.slice(0, 400),
    blessing2027: record.blessing2027.slice(0, 400),
    source: record.source,
    createdAt: serverTimestamp(),
  };
  if (record.birthHourBranch) payload.birthHourBranch = record.birthHourBranch.slice(0, 24);
  if (record.linkedGiftToken) payload.linkedGiftToken = record.linkedGiftToken.slice(0, 64);

  try {
    await setDoc(doc(db, 'fortuneHistory', id), payload);
  } catch (error) {
    console.warn('Could not persist fortuneHistory to Firestore:', error);
  }
  return id;
}

// --- User Personal Saved Items (Favorites, Couplets, Calligraphy, Fortune, QR Wishes) ---

export function buildDeterministicSavedId(
  userId: string,
  kind: UserSavedKind,
  refId: string
): string {
  const safeUid = userId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 28) || 'user';
  const safeKind = kind.replace(/[^a-z0-9_]/g, '').slice(0, 20);
  const safeRef = refId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 48) || 'item';
  return `${safeUid}_${safeKind}_${safeRef}`.slice(0, 110);
}

export async function fetchUserSavedItems(userId: string): Promise<UserSavedItemRecord[]> {
  if (!userId) return [];
  try {
    const q = query(
      collection(db, 'userSavedItems'),
      where('userId', '==', userId),
      limit(150)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as UserSavedItemRecord)
      .sort((a, b) => timestampToMillis(b.createdAt) - timestampToMillis(a.createdAt));
  } catch (error) {
    console.warn('Could not load userSavedItems:', error);
    return [];
  }
}

export async function upsertUserSavedItem(
  record: Omit<UserSavedItemRecord, 'createdAt'>
): Promise<UserSavedItemRecord> {
  const cleanId = record.id.slice(0, 120);
  const payload: Record<string, unknown> = {
    id: cleanId,
    userId: record.userId,
    kind: record.kind,
    refId: record.refId.slice(0, 120),
    title: record.title.trim().slice(0, 160),
    createdAt: serverTimestamp(),
  };
  if (record.subtitle) payload.subtitle = record.subtitle.trim().slice(0, 200);
  if (record.content) payload.content = record.content.trim().slice(0, 1500);
  if (record.image) payload.image = record.image.trim().slice(0, 800);
  if (record.metaJson) payload.metaJson = record.metaJson.slice(0, 1500);

  try {
    await setDoc(doc(db, 'userSavedItems', cleanId), payload);
    return {
      ...record,
      id: cleanId,
      createdAt: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `userSavedItems/${cleanId}`);
  }
}

export async function deleteUserSavedItem(itemId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'userSavedItems', itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `userSavedItems/${itemId}`);
  }
}

export async function submitContactMessage(params: {
  name: string;
  email: string;
  message: string;
}): Promise<string> {
  const id = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const cleanName = params.name.trim().slice(0, 100);
  const cleanEmail = normalizeEmail(params.email).slice(0, 160);
  const cleanMessage = params.message.trim().slice(0, 1500);

  try {
    await setDoc(doc(db, 'contacts', id), {
      id,
      name: cleanName,
      email: cleanEmail,
      message: cleanMessage,
      status: 'new',
      createdAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `contacts/${id}`);
  }
}

const VALID_VISITOR_ID_REGEX = /^v[a-z0-9]{5,19}$/;

export async function syncSignedInUserProfile(firebaseUser: {
  uid: string;
  email?: string | null;
  displayName?: string | null;
  photoURL?: string | null;
}): Promise<void> {
  if (!firebaseUser?.uid || !firebaseUser.email) return;
  const emailNorm = normalizeEmail(firebaseUser.email).slice(0, 160);
  if (!isValidAdminEmail(emailNorm)) return;

  const { visitorId, sessionId } = getCurrentTrackingIdentity();
  const validVisitorId = VALID_VISITOR_ID_REGEX.test(visitorId) ? visitorId : '';
  const cleanSessionId = sessionId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24);
  const displayName = (firebaseUser.displayName || '').trim().slice(0, 120);
  const photoUrl = (firebaseUser.photoURL || '').trim().slice(0, 500);

  const sessionSyncKey = `myorion_profile_sync_${firebaseUser.uid}_${emailNorm}_${validVisitorId}_${cleanSessionId}`;
  try {
    if (typeof window !== 'undefined' && window.sessionStorage.getItem(sessionSyncKey) === '1') {
      return;
    }
  } catch {
    // ignore storage errors
  }

  try {
    const profileRef = doc(db, 'userProfiles', firebaseUser.uid);
    const existingSnap = await getDoc(profileRef);
    const existingData = existingSnap.exists()
      ? (existingSnap.data() as Partial<UserProfileRecord>)
      : null;

    const mergedVisitorIds: string[] = [];
    const pushVisitorId = (vid?: string) => {
      if (vid && VALID_VISITOR_ID_REGEX.test(vid) && !mergedVisitorIds.includes(vid)) {
        mergedVisitorIds.push(vid);
      }
    };
    pushVisitorId(validVisitorId);
    if (Array.isArray(existingData?.visitorIds)) {
      for (const vid of existingData.visitorIds) {
        if (mergedVisitorIds.length >= 10) break;
        pushVisitorId(vid);
      }
    }
    if (mergedVisitorIds.length < 10) {
      pushVisitorId(existingData?.visitorId);
    }

    const payload: Record<string, unknown> = {
      uid: firebaseUser.uid,
      email: emailNorm,
      displayName,
      lastLoginAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (photoUrl) payload.photoURL = photoUrl;
    if (validVisitorId) {
      payload.visitorId = validVisitorId;
    } else if (existingData?.visitorId && VALID_VISITOR_ID_REGEX.test(existingData.visitorId)) {
      payload.visitorId = existingData.visitorId;
    }
    if (mergedVisitorIds.length > 0) {
      payload.visitorIds = mergedVisitorIds.slice(0, 10);
    }
    if (cleanSessionId) {
      payload.lastSessionId = cleanSessionId;
    } else if (existingData?.lastSessionId) {
      payload.lastSessionId = String(existingData.lastSessionId).slice(0, 24);
    }

    await setDoc(profileRef, payload);
    try {
      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem(sessionSyncKey, '1');
      }
    } catch {
      // ignore storage errors
    }
  } catch (error) {
    console.warn('Could not sync user profile:', error);
  }
}

export async function bossFetchUserProfiles(): Promise<UserProfileRecord[]> {
  try {
    const q = query(collection(db, 'userProfiles'), orderBy('updatedAt', 'desc'), limit(500));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as UserProfileRecord);
  } catch (error) {
    console.warn('Could not load userProfiles:', error);
    return [];
  }
}
