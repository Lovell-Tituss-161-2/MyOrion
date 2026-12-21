import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { sendEmailVerification, signOut, type User } from 'firebase/auth';
import {
  Activity,
  BarChart3,
  Bell,
  Check,
  Crown,
  Database,
  Download,
  ExternalLink,
  History,
  ImageOff,
  Loader2,
  LogOut,
  MailCheck,
  Package,
  Pencil,
  Plus,
  QrCode,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShoppingCart,
  Trash2,
  UserPlus,
  UserRound,
  Users,
} from 'lucide-react';
import { auth, BOOTSTRAP_BOSS_EMAILS, normalizeEmail } from '../firebase/client';
import { formatGiftCodeDisplay } from '../utils/logic';
import { generateBrandedQrCardDataUrl } from '../utils/qrCard';
import { SITE_ORIGIN } from '../utils/seo';
import {
  adminCreateBoxToken,
  adminDeleteProduct,
  adminFetchGreetings,
  adminFetchTokens,
  adminFetchUserTrackingEvents,
  adminSaveCalligraphy,
  adminSaveCombo,
  adminSaveFortune,
  adminSaveProduct,
  adminSaveSettings,
  adminSyncSeedData,
  adminUpdateComboPriceOrImage,
  adminUpdateProductPriceOrImage,
  adminUpdateTokenStatus,
  ALL_ANALYTICS_EVENT_NAMES,
  bossDeleteAdmin,
  bossFetchAdmins,
  bossFetchAllOrders,
  bossFetchAuditLogs,
  bossFetchExactMetrics,
  bossFetchUserProfiles,
  bossResetAnalyticsEvents,
  bossSaveAdmin,
  bossUpdateOrderStatus,
  ensureBootstrapBossRecords,
  resolveAdminRole,
  subscribePendingOrdersCount,
  timestampToMillis,
  type ExactDashboardMetrics,
} from '../services/firestoreService';
import {
  bossFetchGa4SyncLogs,
  bossFetchGa4SyncStates,
  bossFetchVisitorIdentityLinks,
} from '../services/ga4SyncService';
import type {
  AdminRole,
  AdminUserRecord,
  AnalyticsEvent,
  AnalyticsEventName,
  AuditLogRecord,
  CalligraphyItem,
  CampaignSettings,
  Combo,
  FortuneContentItem,
  Ga4SyncLogRecord,
  Ga4SyncStateRecord,
  GiftToken,
  GiftTokenStatus,
  Greeting,
  OrderRecord,
  OrderStatus,
  Product,
  ProductCategory,
  UserProfileRecord,
} from '../types/campaign';
import {
  getGaStatus,
  initGoogleAnalytics,
  normalizeGaMeasurementId,
  trackGaEvent,
} from '../utils/analytics';
import { formatVND, ORDER_STATUS_META } from '../utils/logic';
import { getProductImageList } from '../utils/imageUpload';
import { computeUserTrackingSummary, formatDurationVi } from '../utils/userTrackingStats';
import { AdminGa4SyncTab } from './AdminGa4SyncTab';
import { AdminImageUploader } from './AdminImageUploader';
import { AdminUserTrackingTab } from './AdminUserTrackingTab';
import { AuthPanel } from './AuthModal';

interface AdminDashboardViewProps {
  user: User | null;
  combos: Combo[];
  products: Product[];
  calligraphy: CalligraphyItem[];
  fortuneItems: FortuneContentItem[];
  settings: CampaignSettings;
  onRefreshData: () => Promise<void>;
  onProductSaved?: (saved: Product) => void;
  onProductDeleted?: (productId: string) => void;
  onComboSaved?: (saved: Combo) => void;
  onOpenPersonalHub?: () => void;
}

type AdminTab =
  | 'overview'
  | 'user-tracking'
  | 'ga4-sync'
  | 'orders'
  | 'products'
  | 'admins'
  | 'audit-logs'
  | 'qr-greetings'
  | 'cultural'
  | 'settings';

type CatalogFilter = 'all' | 'combo' | ProductCategory;

const CATEGORY_LABELS: Record<ProductCategory, string> = {
  snack: 'Snack',
  'banh-keo': 'Bánh & Kẹo',
  'thuc-uong': 'Thức uống',
};

function formatDateTime(ts: unknown): string {
  const ms = timestampToMillis(ts);
  if (!ms) return 'Mới cập nhật';
  return new Date(ms).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function AdminProductListRow({
  product,
  isBoss,
  onQuickEdit,
  onFullEdit,
  onDelete,
}: {
  product: Product;
  isBoss: boolean;
  onQuickEdit: () => void;
  onFullEdit: () => void;
  onDelete: () => void;
}) {
  const imageList = getProductImageList(product);
  const cleanUrl = imageList[0] ?? '';
  const [imgStatus, setImgStatus] = useState<'loading' | 'loaded' | 'error'>(
    cleanUrl ? 'loading' : 'loaded'
  );
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!cleanUrl) {
      setImgStatus('loaded');
      return;
    }
    const imgEl = imgRef.current;
    if (imgEl && imgEl.complete) {
      setImgStatus(imgEl.naturalWidth > 0 ? 'loaded' : 'error');
    } else {
      setImgStatus('loading');
    }
  }, [cleanUrl]);

  return (
    <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="relative w-14 h-14 rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/45 overflow-hidden shrink-0 flex items-center justify-center">
          {cleanUrl && imgStatus !== 'error' ? (
            <>
              <img
                ref={imgRef}
                src={cleanUrl}
                alt={product.name}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onLoad={() => setImgStatus('loaded')}
                onError={() => setImgStatus('error')}
                className={`w-full h-full object-cover transition-opacity duration-200 ${
                  imgStatus === 'loaded' ? 'opacity-100' : 'opacity-0'
                }`}
              />
              {imgStatus === 'loading' && (
                <Loader2 className="w-4 h-4 text-[#8E292E] animate-spin absolute" />
              )}
              {imageList.length > 1 && imgStatus === 'loaded' && (
                <span className="absolute bottom-0.5 right-0.5 px-1 py-0.5 rounded bg-[#49372C]/80 text-[#FFFBF2] text-[9px] font-bold leading-none tabular-nums">
                  +{imageList.length - 1}
                </span>
              )}
            </>
          ) : (
            <ImageOff
              className={`w-4 h-4 ${
                cleanUrl ? 'text-[#9A5B13]' : 'text-[#8E292E]/55'
              }`}
            />
          )}
        </div>
        <div className="min-w-0">
          <p className="text-[11px] text-[#49372C]/70">
            {CATEGORY_LABELS[product.category]} · {product.brandLine}
            {imageList.length > 1 && (
              <span className="ml-2 text-[#315B48] font-semibold">
                · {imageList.length} ảnh
              </span>
            )}
            {!cleanUrl ? (
              <span className="ml-2 text-[#9A5B13] font-medium">· Thiếu ảnh thật</span>
            ) : imgStatus === 'error' ? (
              <span className="ml-2 text-[#8C1D2B] font-medium">
                · Đã có URL nhưng không tải được ảnh
              </span>
            ) : imgStatus === 'loading' ? (
              <span className="ml-2 text-[#49372C]/65 font-medium">· Đang tải ảnh...</span>
            ) : null}
          </p>
          <p className="font-semibold text-sm text-[#49372C] truncate">{product.name}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <span className="text-sm font-bold text-[#8E292E] tabular-nums mr-1">
          {formatVND(product.price)}
        </span>
        <button
          type="button"
          onClick={onQuickEdit}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F8EFDF] border border-[#CFA75B]/60 text-xs font-semibold text-[#49372C] hover:border-[#8E292E] cursor-pointer"
        >
          <Pencil className="w-3 h-3" />
          <span>Sửa giá &amp; ảnh</span>
        </button>

        {isBoss && (
          <>
            <button
              type="button"
              onClick={onFullEdit}
              className="px-3 py-1.5 rounded-lg bg-[#315B48]/10 border border-[#315B48]/30 text-xs font-semibold text-[#315B48] hover:bg-[#315B48] hover:text-[#FFFBF2] cursor-pointer"
            >
              Sửa đầy đủ
            </button>
            <button
              type="button"
              onClick={onDelete}
              aria-label={`Xóa ${product.name}`}
              className="p-2 rounded-lg text-[#49372C]/65 hover:text-[#8E292E] hover:bg-[#8E292E]/8 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export function AdminDashboardView({
  user,
  combos,
  products,
  calligraphy,
  fortuneItems,
  settings,
  onRefreshData,
  onProductSaved,
  onProductDeleted,
  onComboSaved,
  onOpenPersonalHub,
}: AdminDashboardViewProps) {
  const [role, setRole] = useState<AdminRole | null>(null);
  const [roleLoading, setRoleLoading] = useState(false);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Boss-fetched private collections & exact Firestore server counts
  const [tokens, setTokens] = useState<GiftToken[]>([]);
  const [greetings, setGreetings] = useState<Greeting[]>([]);
  const [exactMetrics, setExactMetrics] = useState<ExactDashboardMetrics | null>(null);
  const [trackingEvents, setTrackingEvents] = useState<AnalyticsEvent[]>([]);
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [confirmResetAnalytics, setConfirmResetAnalytics] = useState(false);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [pendingOrdersCount, setPendingOrdersCount] = useState(0);
  const [admins, setAdmins] = useState<AdminUserRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
  const [ga4SyncStates, setGa4SyncStates] = useState<Map<string, Ga4SyncStateRecord>>(
    () => new Map()
  );
  const [ga4SyncLogs, setGa4SyncLogs] = useState<Ga4SyncLogRecord[]>([]);
  const [visitorIdentityLinks, setVisitorIdentityLinks] = useState<Map<string, string>>(
    () => new Map()
  );
  const [ga4SyncReadError, setGa4SyncReadError] = useState<string | null>(null);
  const [ga4SyncLoading, setGa4SyncLoading] = useState(false);
  const [userProfiles, setUserProfiles] = useState<UserProfileRecord[]>([]);

  const trackingSummary7d = useMemo(
    () => computeUserTrackingSummary(trackingEvents, '7d'),
    [trackingEvents]
  );

  // Order filter
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | OrderStatus>('all');

  // Admin management form
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminRole, setNewAdminRole] = useState<AdminRole>('moderator');

  // Audit log filter
  const [logActorFilter, setLogActorFilter] = useState<string>('all');
  const [logSearch, setLogSearch] = useState('');

  // QR generator
  const [newQrComboId, setNewQrComboId] = useState(combos[0]?.id ?? 'phuc-sum-vay');
  const [newQrSlot, setNewQrSlot] = useState(1);
  const [generatedQrPreview, setGeneratedQrPreview] = useState<{
    token: string;
    dataUrl: string;
  } | null>(null);

  // Unified Product & Combo management states
  const [catalogFilter, setCatalogFilter] = useState<CatalogFilter>('all');
  const [catalogSearch, setCatalogSearch] = useState('');

  // Boss New Product Form
  const [showAddProductForm, setShowAddProductForm] = useState(false);
  const [newProdId] = useState(() => `sp-new-${Date.now().toString().slice(-6)}`);
  const [newProdName, setNewProdName] = useState('');
  const [newProdBrand, setNewProdBrand] = useState('');
  const [newProdCat, setNewProdCat] = useState<ProductCategory>('snack');
  const [newProdPrice, setNewProdPrice] = useState('15000');
  const [newProdWeight, setNewProdWeight] = useState('');
  const [newProdDesc, setNewProdDesc] = useState('');
  const [newProdImage, setNewProdImage] = useState('');
  const [newProdImages, setNewProdImages] = useState<string[]>([]);

  // Boss Full Editors
  const [editingComboFull, setEditingComboFull] = useState<Combo | null>(null);
  const [editingProductFull, setEditingProductFull] = useState<Product | null>(null);

  // Moderator & Quick Editor (Price & Image ONLY on Combos or Products)
  const [quickEditTarget, setQuickEditTarget] = useState<
    | { kind: 'combo'; combo: Combo; price: string; image: string }
    | { kind: 'product'; product: Product; price: string; image: string; images: string[] }
    | null
  >(null);
  const [quickImageUrlError, setQuickImageUrlError] = useState<string | null>(null);
  const [fullComboUrlError, setFullComboUrlError] = useState<string | null>(null);
  const [fullProductUrlError, setFullProductUrlError] = useState<string | null>(null);
  const [newProductUrlError, setNewProductUrlError] = useState<string | null>(null);

  // Editable settings form
  const [settingsDraft, setSettingsDraft] = useState<CampaignSettings>(settings);

  // Editable calligraphy / fortune selection
  const [editingCalligraphy, setEditingCalligraphy] = useState<CalligraphyItem | null>(null);
  const [editingFortune, setEditingFortune] = useState<FortuneContentItem | null>(null);

  useEffect(() => {
    setSettingsDraft(settings);
  }, [settings]);

  const actorEmail = normalizeEmail(user?.email);

  const notifySuccess = (msg: string) => {
    setErrorMessage(null);
    setStatusMessage(msg);
  };

  const notifyError = (err: unknown, fallback: string) => {
    setStatusMessage(null);
    setErrorMessage(err instanceof Error ? err.message : fallback);
  };

  const loadGa4SyncData = useCallback(async () => {
    setGa4SyncLoading(true);
    setGa4SyncReadError(null);
    const readErrors: string[] = [];
    try {
      const [states, syncLogList, links] = await Promise.all([
        bossFetchGa4SyncStates().catch((err) => {
          readErrors.push(
            err instanceof Error ? err.message : 'Không đọc được ga4SyncState từ Firestore.'
          );
          return new Map<string, Ga4SyncStateRecord>();
        }),
        bossFetchGa4SyncLogs().catch((err) => {
          readErrors.push(
            err instanceof Error ? err.message : 'Không đọc được ga4SyncLogs từ Firestore.'
          );
          return [] as Ga4SyncLogRecord[];
        }),
        bossFetchVisitorIdentityLinks().catch(() => new Map<string, string>()),
      ]);
      setGa4SyncStates(states);
      setGa4SyncLogs(syncLogList);
      setVisitorIdentityLinks(links);
      if (readErrors.length > 0) {
        setGa4SyncReadError(readErrors.join(' | '));
      }
    } finally {
      setGa4SyncLoading(false);
    }
  }, []);

  const loadBossData = useCallback(async () => {
    setTrackingLoading(true);
    setGa4SyncReadError(null);
    const syncReadErrors: string[] = [];
    try {
      const [tk, gr, metrics, ord, adm, logs, tracked, states, syncLogList, links, profiles] =
        await Promise.all([
          adminFetchTokens(),
          adminFetchGreetings(),
          bossFetchExactMetrics(),
          bossFetchAllOrders(),
          bossFetchAdmins(),
          bossFetchAuditLogs(),
          adminFetchUserTrackingEvents(),
          bossFetchGa4SyncStates().catch((err) => {
            syncReadErrors.push(
              err instanceof Error ? err.message : 'Không đọc được ga4SyncState từ Firestore.'
            );
            return new Map<string, Ga4SyncStateRecord>();
          }),
          bossFetchGa4SyncLogs().catch((err) => {
            syncReadErrors.push(
              err instanceof Error ? err.message : 'Không đọc được ga4SyncLogs từ Firestore.'
            );
            return [] as Ga4SyncLogRecord[];
          }),
          bossFetchVisitorIdentityLinks().catch(() => new Map<string, string>()),
          bossFetchUserProfiles().catch(() => [] as UserProfileRecord[]),
        ]);
      setTokens(tk);
      setGreetings(gr);
      setExactMetrics(metrics);
      setOrders(ord);
      setAdmins(adm);
      setAuditLogs(logs);
      setTrackingEvents(tracked);
      setPendingOrdersCount(metrics.ordersPending);
      setGa4SyncStates(states);
      setGa4SyncLogs(syncLogList);
      setVisitorIdentityLinks(links);
      setUserProfiles(profiles);
      if (syncReadErrors.length > 0) {
        setGa4SyncReadError(syncReadErrors.join(' | '));
      }
    } catch (err) {
      notifyError(err, 'Không thể tải đầy đủ dữ liệu quản trị.');
    } finally {
      setTrackingLoading(false);
    }
  }, []);

  const refreshRoleAndData = useCallback(async () => {
    if (!user) {
      setRole(null);
      setNeedsVerification(false);
      return;
    }
    setRoleLoading(true);
    try {
      const res = await resolveAdminRole({
        uid: user.uid,
        email: user.email,
        emailVerified: user.emailVerified,
      });
      setRole(res.role);
      setNeedsVerification(res.needsEmailVerification);
      if (res.role === 'boss') {
        await ensureBootstrapBossRecords(user.email || '');
        await loadBossData();
      } else if (res.role === 'moderator') {
        if (
          activeTab !== 'overview' &&
          activeTab !== 'products'
        ) {
          setActiveTab('products');
        }
      }
    } finally {
      setRoleLoading(false);
    }
  }, [user, loadBossData, activeTab]);

  useEffect(() => {
    refreshRoleAndData();
  }, [user?.uid, user?.email, user?.emailVerified]);

  // Live pending order counter for Boss
  useEffect(() => {
    if (role !== 'boss') {
      setPendingOrdersCount(0);
      return;
    }
    const unsub = subscribePendingOrdersCount((count) => {
      setPendingOrdersCount(count);
    });
    return () => unsub();
  }, [role]);

  // Ensure moderator never lingers on Boss-only tabs
  useEffect(() => {
    if (role === 'moderator' && activeTab !== 'overview' && activeTab !== 'products') {
      setActiveTab('products');
    }
  }, [role, activeTab]);

  const handleSendVerification = async () => {
    if (!user) return;
    setBusy(true);
    setErrorMessage(null);
    try {
      await sendEmailVerification(user);
      setVerificationSent(true);
      notifySuccess(`Đã gửi email xác minh tới ${user.email}. Hãy kiểm tra hộp thư đến hoặc thư rác.`);
    } catch (err) {
      notifyError(err, 'Không thể gửi email xác minh lúc này.');
    } finally {
      setBusy(false);
    }
  };

  const handleRecheckVerification = async () => {
    if (!user) return;
    setBusy(true);
    try {
      await user.reload();
      await refreshRoleAndData();
    } catch (err) {
      notifyError(err, 'Không thể làm mới trạng thái xác minh.');
    } finally {
      setBusy(false);
    }
  };

  const handleSeedSync = async () => {
    setBusy(true);
    try {
      await adminSyncSeedData(actorEmail);
      await onRefreshData();
      await loadBossData();
      notifySuccess('Đã đồng bộ dữ liệu mẫu 2027 và 2 tài khoản Boss lên Cloud Firestore.');
    } catch (err) {
      notifyError(err, 'Lỗi đồng bộ dữ liệu.');
    } finally {
      setBusy(false);
    }
  };

  const handleOrderStatusChange = async (order: OrderRecord, nextStatus: OrderStatus) => {
    if (order.status === nextStatus) return;
    setBusy(true);
    try {
      await bossUpdateOrderStatus({
        orderId: order.id,
        orderCode: order.orderCode,
        nextStatus,
        actorEmail,
      });
      await loadBossData();
      notifySuccess(
        `Đã chuyển đơn ${order.orderCode} sang "${ORDER_STATUS_META[nextStatus].label}".`
      );
    } catch (err) {
      notifyError(err, 'Không thể cập nhật trạng thái đơn hàng.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminEmail.trim()) return;
    setBusy(true);
    try {
      await bossSaveAdmin({
        email: newAdminEmail,
        role: newAdminRole,
        actorEmail,
        isUpdate: false,
      });
      setNewAdminEmail('');
      await loadBossData();
      notifySuccess(`Đã cấp quyền ${newAdminRole === 'boss' ? 'Boss' : 'Kiểm duyệt viên'} thành công.`);
    } catch (err) {
      notifyError(err, 'Không thể thêm quản trị viên.');
    } finally {
      setBusy(false);
    }
  };

  const handleChangeAdminRole = async (targetEmail: string, nextRole: AdminRole) => {
    const bossCount = admins.filter((a) => a.role === 'boss').length;
    if (normalizeEmail(targetEmail) === actorEmail && nextRole !== 'boss' && bossCount <= 1) {
      notifyError(new Error('Không thể hạ quyền chính mình khi bạn là Boss duy nhất còn lại.'), '');
      return;
    }
    setBusy(true);
    try {
      await bossSaveAdmin({
        email: targetEmail,
        role: nextRole,
        actorEmail,
        isUpdate: true,
      });
      await loadBossData();
      notifySuccess(`Đã cập nhật vai trò cho ${targetEmail}.`);
    } catch (err) {
      notifyError(err, 'Không thể đổi vai trò.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteAdmin = async (targetEmail: string) => {
    const bossCount = admins.filter((a) => a.role === 'boss').length;
    setBusy(true);
    try {
      await bossDeleteAdmin({ targetEmail, actorEmail, bossCount });
      await loadBossData();
      notifySuccess(`Đã thu hồi quyền quản trị của ${targetEmail}.`);
    } catch (err) {
      notifyError(err, 'Không thể xóa quản trị viên.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName.trim() || !newProdBrand.trim() || !newProdDesc.trim()) return;
    if (newProductUrlError) {
      notifyError(new Error(newProductUrlError), 'Đường dẫn ảnh không hợp lệ.');
      return;
    }
    setBusy(true);
    try {
      const slug = newProdName
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .slice(0, 60);
      const id = `${slug || 'sp'}-${Date.now().toString().slice(-5)}`;
      const cleanImages =
        newProdImages.length > 0
          ? newProdImages
          : newProdImage.trim()
            ? [newProdImage.trim()]
            : [];
      const cleanImg = cleanImages[0] ?? '';
      const saved = await adminSaveProduct(
        {
          id,
          slug: id,
          name: newProdName.trim(),
          brandLine: newProdBrand.trim(),
          category: newProdCat,
          price: Math.max(0, Number(newProdPrice) || 0),
          ...(newProdWeight.trim() ? { weight: newProdWeight.trim() } : {}),
          description: newProdDesc.trim(),
          image: cleanImg,
          images: cleanImages,
          imageStatus: cleanImg ? 'verified' : 'missing_real_image',
          imageNote: cleanImg
            ? cleanImages.length > 1
              ? `Đã cập nhật ${cleanImages.length} ảnh sản phẩm chính thức`
              : 'Đã cập nhật ảnh sản phẩm chính thức'
            : 'Thiếu ảnh thật – chờ bổ sung',
          inStock: true,
          featured: false,
        },
        { email: actorEmail, role: 'boss' },
        true
      );
      if (onProductSaved) {
        onProductSaved(saved);
      } else {
        await onRefreshData();
      }
      setNewProdName('');
      setNewProdBrand('');
      setNewProdWeight('');
      setNewProdDesc('');
      setNewProdImage('');
      setNewProdImages([]);
      setNewProductUrlError(null);
      setShowAddProductForm(false);
      notifySuccess('Đã thêm sản phẩm mới vào danh mục.');
    } catch (err) {
      notifyError(err, 'Lỗi thêm sản phẩm.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveComboFull = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingComboFull) return;
    if (fullComboUrlError) {
      notifyError(new Error(fullComboUrlError), 'Đường dẫn ảnh combo không hợp lệ.');
      return;
    }
    setBusy(true);
    try {
      const saved = await adminSaveCombo(editingComboFull, { email: actorEmail, role: 'boss' });
      if (onComboSaved) {
        onComboSaved(saved);
      } else {
        await onRefreshData();
      }
      setEditingComboFull(null);
      setFullComboUrlError(null);
      notifySuccess(`Đã lưu thay đổi cho ${saved.name}.`);
    } catch (err) {
      notifyError(err, 'Lỗi lưu combo.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProductFull = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProductFull) return;
    if (fullProductUrlError) {
      notifyError(new Error(fullProductUrlError), 'Đường dẫn ảnh sản phẩm không hợp lệ.');
      return;
    }
    setBusy(true);
    try {
      const cleanImages = getProductImageList(editingProductFull);
      const cleanImg = cleanImages[0] ?? '';
      const saved = await adminSaveProduct(
        {
          ...editingProductFull,
          image: cleanImg,
          images: cleanImages,
          imageStatus: cleanImg ? 'verified' : 'missing_real_image',
          imageNote: cleanImg
            ? cleanImages.length > 1
              ? `Đã cập nhật ${cleanImages.length} ảnh sản phẩm chính thức`
              : 'Đã cập nhật ảnh sản phẩm chính thức'
            : 'Thiếu ảnh thật – chờ bổ sung',
        },
        { email: actorEmail, role: 'boss' },
        false
      );
      if (onProductSaved) {
        onProductSaved(saved);
      } else {
        await onRefreshData();
      }
      setEditingProductFull(null);
      setFullProductUrlError(null);
      notifySuccess(`Đã cập nhật ${saved.name}.`);
    } catch (err) {
      notifyError(err, 'Lỗi lưu sản phẩm.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveQuickPriceAndImage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickEditTarget || !role) return;
    if (quickImageUrlError) {
      notifyError(new Error(quickImageUrlError), 'Đường dẫn ảnh không hợp lệ.');
      return;
    }
    setBusy(true);
    try {
      const numericPrice = Math.max(0, Number(quickEditTarget.price) || 0);
      let targetName = '';
      if (quickEditTarget.kind === 'combo') {
        const savedCombo = await adminUpdateComboPriceOrImage({
          combo: quickEditTarget.combo,
          price: numericPrice,
          image: quickEditTarget.image,
          actorEmail,
          actorRole: role,
        });
        targetName = savedCombo.name;
        if (onComboSaved) {
          onComboSaved(savedCombo);
        } else {
          await onRefreshData();
        }
      } else {
        const savedProduct = await adminUpdateProductPriceOrImage({
          product: quickEditTarget.product,
          price: numericPrice,
          image: quickEditTarget.images[0] ?? quickEditTarget.image,
          images: quickEditTarget.images,
          actorEmail,
          actorRole: role,
        });
        targetName = savedProduct.name;
        if (onProductSaved) {
          onProductSaved(savedProduct);
        } else {
          await onRefreshData();
        }
      }
      setQuickEditTarget(null);
      setQuickImageUrlError(null);
      notifySuccess(`Đã lưu giá & ảnh vào Firestore cho "${targetName}".`);
    } catch (err) {
      notifyError(err, 'Không thể lưu giá & ảnh lên Firestore.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    setBusy(true);
    try {
      await adminDeleteProduct(product.id, {
        email: actorEmail,
        role: 'boss',
        productName: product.name,
      });
      if (onProductDeleted) {
        onProductDeleted(product.id);
      } else {
        await onRefreshData();
      }
      notifySuccess(`Đã xóa sản phẩm "${product.name}".`);
    } catch (err) {
      notifyError(err, 'Lỗi xóa sản phẩm.');
    } finally {
      setBusy(false);
    }
  };

  const handleCreateToken = async () => {
    setBusy(true);
    try {
      const created = await adminCreateBoxToken(newQrComboId, newQrSlot);
      const displayCode = formatGiftCodeDisplay(created.token);
      const url = `${SITE_ORIGIN}/?claim=${encodeURIComponent(displayCode)}`;
      const dataUrl = await generateBrandedQrCardDataUrl({
        url,
        displayCode,
        subtitle: 'Kích hoạt lời chúc · Hộp quà Tết MyOrion 2027',
        footerHint: 'Quét QR hoặc nhập mã tại www.vingkemp.id.vn',
      });
      setGeneratedQrPreview({ token: displayCode, dataUrl });
      await loadBossData();
      notifySuccess(`Đã phát hành mã QR mới: ${displayCode}`);
    } catch (err) {
      notifyError(err, 'Không thể tạo mã QR.');
    } finally {
      setBusy(false);
    }
  };

  const handleTokenStatusChange = async (token: string, status: GiftTokenStatus) => {
    try {
      await adminUpdateTokenStatus(token, status);
      await loadBossData();
      notifySuccess(`Đã cập nhật trạng thái mã ${token}.`);
    } catch (err) {
      notifyError(err, 'Lỗi cập nhật trạng thái.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const rawGa = settingsDraft.gaMeasurementId?.trim() || '';
    const validGa = normalizeGaMeasurementId(rawGa);
    if (rawGa && !validGa) {
      notifyError(
        new Error('Mã Google Analytics 4 không hợp lệ. Vui lòng nhập theo định dạng G-XXXXXXXXXX.'),
        ''
      );
      return;
    }

    setBusy(true);
    try {
      const nextSettings: CampaignSettings = {
        ...settingsDraft,
        gaMeasurementId: validGa || '',
      };
      await adminSaveSettings(nextSettings, { email: actorEmail, role: 'boss' });
      initGoogleAnalytics(nextSettings.gaMeasurementId);
      await onRefreshData();
      await loadBossData();
      notifySuccess(
        validGa
          ? `Đã lưu cấu hình và kích hoạt Google Analytics 4 (${validGa}).`
          : 'Đã lưu cấu hình chiến dịch.'
      );
    } catch (err) {
      notifyError(err, 'Lỗi lưu cấu hình.');
    } finally {
      setBusy(false);
    }
  };

  const handleResetAnalytics = async () => {
    if (!confirmResetAnalytics) {
      setConfirmResetAnalytics(true);
      return;
    }
    setBusy(true);
    try {
      const deleted = await bossResetAnalyticsEvents(actorEmail);
      setConfirmResetAnalytics(false);
      await loadBossData();
      notifySuccess(
        `Đã xóa ${deleted} bản ghi sự kiện thử nghiệm. Toàn bộ số liệu Marketing đã trở về 0 và sẽ chỉ đếm người dùng thật.`
      );
    } catch (err) {
      notifyError(err, 'Không thể xóa dữ liệu sự kiện thử nghiệm.');
    } finally {
      setBusy(false);
    }
  };

  const handleTestGaEvent = () => {
    const gaInfo = getGaStatus(settingsDraft.gaMeasurementId || settings.gaMeasurementId);
    if (!gaInfo.configured || !gaInfo.activeId) {
      notifyError(new Error('Vui lòng nhập mã GA4 Measurement ID (G-...) và lưu trước khi kiểm tra.'), '');
      return;
    }
    initGoogleAnalytics(gaInfo.activeId);
    trackGaEvent('admin_ga4_test_ping', {
      source: 'admin_dashboard',
      measurement_id: gaInfo.activeId,
    });
    notifySuccess(
      `Đã gửi sự kiện thử nghiệm (admin_ga4_test_ping) tới GA4 (${gaInfo.activeId}). Kiểm tra ngay trong Realtime của Google Analytics.`
    );
  };

  // Filtered Catalog Lists (Combos + Products)
  const searchLower = catalogSearch.trim().toLowerCase();
  const filteredCombos = useMemo(() => {
    if (catalogFilter !== 'all' && catalogFilter !== 'combo') return [];
    return combos.filter(
      (c) =>
        !searchLower ||
        c.name.toLowerCase().includes(searchLower) ||
        c.lineLabel.toLowerCase().includes(searchLower)
    );
  }, [combos, catalogFilter, searchLower]);

  const filteredProducts = useMemo(() => {
    if (catalogFilter === 'combo') return [];
    return products.filter((p) => {
      const catOk = catalogFilter === 'all' || p.category === catalogFilter;
      const searchOk =
        !searchLower ||
        p.name.toLowerCase().includes(searchLower) ||
        p.brandLine.toLowerCase().includes(searchLower);
      return catOk && searchOk;
    });
  }, [products, catalogFilter, searchLower]);

  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === 'all') return orders;
    return orders.filter((o) => o.status === orderStatusFilter);
  }, [orders, orderStatusFilter]);

  const distinctLogActors = useMemo(() => {
    return Array.from(new Set(auditLogs.map((l) => l.actorEmail).filter(Boolean))).sort();
  }, [auditLogs]);

  const filteredLogs = useMemo(() => {
    const q = logSearch.trim().toLowerCase();
    return auditLogs.filter((l) => {
      const actorMatch = logActorFilter === 'all' || l.actorEmail === logActorFilter;
      const qMatch =
        !q ||
        l.action.toLowerCase().includes(q) ||
        l.actorEmail.toLowerCase().includes(q) ||
        l.targetId.toLowerCase().includes(q);
      return actorMatch && qMatch;
    });
  }, [auditLogs, logActorFilter, logSearch]);

  // 1. Not signed in -> Dual AuthPanel (Google + Email/Password)
  if (!user) {
    return (
      <section className="max-w-md mx-auto px-4 py-14 sm:py-16">
        <div className="rounded-3xl bg-[#FFFBF2] border border-[#CFA75B]/65 p-6 sm:p-8 shadow-xl">
          <AuthPanel
            title="Khu vực Quản trị Chiến dịch"
            subtitle="Đăng nhập bằng tài khoản quản trị (Boss hoặc Kiểm duyệt viên) để quản lý sản phẩm, đơn hàng và cấu hình Tết 2027."
          />
        </div>
      </section>
    );
  }

  // 2. Loading role check
  if (roleLoading) {
    return (
      <section className="max-w-lg mx-auto px-4 py-16">
        <div className="rounded-3xl bg-[#FFFBF2] border border-[#CFA75B]/55 p-8 text-center space-y-3">
          <RefreshCw className="w-8 h-8 text-[#8C1D2B] animate-spin mx-auto" />
          <p className="text-sm font-medium text-[#3E2822]">
            Đang kiểm tra quyền truy cập quản trị cho {user.email}...
          </p>
        </div>
      </section>
    );
  }

  // 3. Admin account needs email verification (Email/Password sign-in)
  if (needsVerification) {
    return (
      <section className="max-w-lg mx-auto px-4 py-16">
        <div className="rounded-3xl bg-[#FFFBF2] border border-[#C9A227]/75 p-8 text-center space-y-5 shadow-lg">
          <MailCheck className="w-10 h-10 text-[#9A5B13] mx-auto" aria-hidden="true" />
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold text-[#3E2822]">
              Cần xác minh địa chỉ Email quản trị
            </h1>
            <p className="text-sm text-[#3E2822]/80 leading-relaxed">
              Tài khoản <strong>{user.email}</strong> có quyền quản trị nhưng cần xác minh email
              trước khi thao tác dữ liệu (hoặc bạn có thể đăng nhập trực tiếp bằng Google).
            </p>
          </div>
          {statusMessage && (
            <p className="text-xs text-[#315B48] bg-[#315B48]/10 rounded-xl px-3 py-2">
              {statusMessage}
            </p>
          )}
          {errorMessage && (
            <p className="text-xs text-[#8C1D2B] bg-[#8C1D2B]/10 rounded-xl px-3 py-2">
              {errorMessage}
            </p>
          )}
          <div className="flex flex-col gap-2.5">
            {!verificationSent && (
              <button
                type="button"
                disabled={busy}
                onClick={handleSendVerification}
                className="w-full py-2.5 px-4 rounded-xl bg-[#8C1D2B] text-[#FFF6E5] text-sm font-semibold hover:bg-[#731521] min-h-[44px] cursor-pointer"
              >
                Gửi email xác minh
              </button>
            )}
            <button
              type="button"
              disabled={busy}
              onClick={handleRecheckVerification}
              className="w-full py-2.5 px-4 rounded-xl bg-[#315B48] text-[#FFFBF2] text-sm font-semibold hover:bg-[#254738] min-h-[44px] cursor-pointer"
            >
              Tôi đã bấm link xác minh — Kiểm tra lại
            </button>
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#F8EFDF] border border-[#CFA75B] text-xs font-semibold text-[#3E2822] min-h-[40px] cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Đăng xuất (để đăng nhập bằng Google)</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  // 4. Unauthorized account
  if (!role) {
    return (
      <section className="max-w-lg mx-auto px-4 py-16">
        <div className="rounded-3xl bg-[#FFFBF2] border border-[#8E292E]/40 p-8 text-center space-y-4">
          <ShieldAlert className="w-10 h-10 text-[#8E292E] mx-auto" aria-hidden="true" />
          <h1 className="font-display text-2xl font-bold text-[#49372C]">
            Không có quyền truy cập quản trị
          </h1>
          <p className="text-sm text-[#49372C]/80">
            Tài khoản <strong>{user.email}</strong> chưa được cấp quyền Boss hoặc Kiểm duyệt viên
            trong hệ thống.
          </p>
          <button
            type="button"
            onClick={() => signOut(auth)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F8EFDF] border border-[#CFA75B] text-xs font-semibold text-[#49372C] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </section>
    );
  }

  const isBoss = role === 'boss';
  const isModerator = role === 'moderator';

  const eventCounts: Partial<Record<AnalyticsEventName, number>> =
    exactMetrics?.eventCounts ?? {};

  const visibleTabs: Array<{ id: AdminTab; label: string; badge?: number }> = isBoss
    ? [
        { id: 'overview', label: 'Tổng quan & Thống kê' },
        { id: 'user-tracking', label: 'Người dùng & Hoạt động' },
        { id: 'ga4-sync', label: 'Đồng bộ GA4' },
        { id: 'orders', label: 'Đơn hàng', badge: pendingOrdersCount },
        { id: 'products', label: 'Quản lý sản phẩm' },
        { id: 'admins', label: 'Quản lý Admin' },
        { id: 'audit-logs', label: 'Nhật ký' },
        { id: 'qr-greetings', label: 'Mã QR & Lời chúc' },
        { id: 'cultural', label: 'Thư pháp & Luận xuân' },
        { id: 'settings', label: 'Cài đặt & Liên hệ' },
      ]
    : [
        { id: 'overview', label: 'Tổng quan' },
        { id: 'products', label: 'Quản lý sản phẩm' },
      ];

  const bossCount = admins.filter((a) => a.role === 'boss').length;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-12 space-y-5 sm:space-y-7">
      {/* Header Bar */}
      <div className="rounded-3xl bg-[#FFFBF2] border border-[#CFA75B]/60 p-4 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold ${
                isBoss
                  ? 'bg-[#8C1D2B]/10 border-[#8C1D2B]/35 text-[#8C1D2B]'
                  : 'bg-[#1F3D2B]/10 border-[#1F3D2B]/30 text-[#1F3D2B]'
              }`}
            >
              {isBoss ? <Crown className="w-3.5 h-3.5" /> : <ShieldCheck className="w-3.5 h-3.5" />}
              <span>{isBoss ? 'Boss · Toàn quyền' : 'Kiểm duyệt viên'}</span>
            </span>
            <span className="text-xs font-medium text-[#49372C]/75 break-all sm:break-normal">
              {user.email}
            </span>
          </div>
          <h1 className="font-display text-xl sm:text-3xl font-bold text-[#49372C]">
            Quản trị Tết Đong Đầy Yêu Thương 2027
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {onOpenPersonalHub && (
            <button
              type="button"
              onClick={onOpenPersonalHub}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FFFDF8] border border-[#CFA75B]/75 text-xs font-semibold text-[#49372C] hover:border-[#8C1D2B] min-h-[40px] cursor-pointer"
            >
              <UserRound className="w-4 h-4 text-[#8C1D2B]" />
              <span>Không gian cá nhân</span>
            </button>
          )}
          {isBoss && pendingOrdersCount > 0 && (
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#9A5B13]/12 border border-[#C9A227] text-xs font-semibold text-[#7A440B] hover:bg-[#9A5B13]/20 min-h-[40px] cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              <span className="tabular-nums">{pendingOrdersCount} đơn chờ xử lý</span>
            </button>
          )}
          {isBoss && (
            <button
              type="button"
              disabled={busy}
              onClick={handleSeedSync}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#315B48] text-[#FFFBF2] text-xs font-semibold hover:bg-[#254738] disabled:opacity-60 min-h-[40px] cursor-pointer"
            >
              <Database className="w-4 h-4" />
              <span>Đồng bộ dữ liệu mẫu</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => signOut(auth)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/60 text-xs font-semibold text-[#49372C] hover:border-[#8E292E] min-h-[40px] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="rounded-xl bg-[#FFFBF2] border border-[#315B48]/45 px-4 py-3 text-sm text-[#315B48] flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}
      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl bg-[#FFFBF2] border border-[#8C1D2B]/45 px-4 py-3 text-sm text-[#8C1D2B]"
        >
          {errorMessage}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1 sm:mx-0 sm:px-0 sm:flex-wrap">
        {visibleTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setActiveTab(tab.id);
              setStatusMessage(null);
              setErrorMessage(null);
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer ${
              activeTab === tab.id
                ? 'bg-[#8E292E] text-[#FFFBF2] shadow-xs'
                : 'bg-[#FFFBF2] border border-[#CFA75B]/55 text-[#49372C] hover:border-[#8E292E]'
            }`}
          >
            <span>{tab.label}</span>
            {typeof tab.badge === 'number' && tab.badge > 0 && (
              <span
                className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold tabular-nums ${
                  activeTab === tab.id
                    ? 'bg-[#FFFBF2] text-[#8E292E]'
                    : 'bg-[#8E292E] text-[#FFFBF2]'
                }`}
              >
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* TAB 1: Overview */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {isModerator ? (
            <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/50 p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-[#49372C]">
                Quyền hạn Kiểm duyệt viên
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-[#F8EFDF] border border-[#CFA75B]/45 p-4">
                  <p className="text-xs text-[#49372C]/70">Combo Tết đang quản lý</p>
                  <p className="mt-1 font-display text-3xl font-bold text-[#8E292E] tabular-nums">
                    {combos.length}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#F8EFDF] border border-[#CFA75B]/45 p-4">
                  <p className="text-xs text-[#49372C]/70">Sản phẩm lẻ Orion đang quản lý</p>
                  <p className="mt-1 font-display text-3xl font-bold text-[#315B48] tabular-nums">
                    {products.length}
                  </p>
                </div>
              </div>
              <p className="text-sm text-[#49372C]/85 leading-relaxed">
                Bạn có quyền <strong>cập nhật giá bán</strong> và{' '}
                <strong>tải lên / nén ảnh WebP</strong> cho cả <strong>6 Combo Tết</strong> và toàn bộ{' '}
                <strong>sản phẩm lẻ Orion</strong>. Mọi thay đổi đều được ghi tự động vào nhật ký hệ
                thống.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('products')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#8E292E] text-[#FFFBF2] text-xs font-semibold hover:bg-[#761F24] cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Mở danh sách sản phẩm &amp; Combo Tết</span>
              </button>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#8E292E]/10 border border-[#8E292E]/25 text-[11px] font-bold text-[#8E292E]">
                    Firebase Verified Metrics · Nguồn chuẩn nội bộ (Source of Truth)
                  </span>
                  <span className="text-[11px] text-[#49372C]/70">
                    Đo trực tiếp đơn COD, mã QR, lời chúc và phiên hoạt động thực tế trên Firestore.
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
                <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 p-3.5 sm:p-5">
                  <p className="text-xs text-[#49372C]/70">Đơn chờ xử lý</p>
                  <p className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#9A5B13] tabular-nums">
                    {exactMetrics?.ordersPending ?? pendingOrdersCount}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 p-3.5 sm:p-5">
                  <p className="text-xs text-[#49372C]/70">Tổng đơn COD</p>
                  <p className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#8E292E] tabular-nums">
                    {exactMetrics?.ordersTotal ?? orders.length}
                  </p>
                  {exactMetrics && exactMetrics.ordersTotal > 0 && (
                    <p className="mt-1 text-[11px] text-[#49372C]/65 tabular-nums">
                      Xong: {exactMetrics.ordersDone} · Đang giao: {exactMetrics.ordersShipped}
                    </p>
                  )}
                </div>
                <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 p-3.5 sm:p-5">
                  <p className="text-xs text-[#49372C]/70">Mã QR đã phát hành</p>
                  <p className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#315B48] tabular-nums">
                    {exactMetrics?.tokensTotal ?? tokens.length}
                  </p>
                  {exactMetrics && exactMetrics.tokensDemo > 0 && (
                    <p className="mt-1 text-[11px] text-[#49372C]/65 tabular-nums">
                      Thật: {exactMetrics.tokensReal} · Mẫu thử: {exactMetrics.tokensDemo}
                    </p>
                  )}
                </div>
                <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 p-3.5 sm:p-5">
                  <p className="text-xs text-[#49372C]/70">Lời chúc đã gửi</p>
                  <p className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#49372C] tabular-nums">
                    {exactMetrics?.greetingsTotal ?? greetings.length}
                  </p>
                  {exactMetrics && exactMetrics.greetingsDemo > 0 && (
                    <p className="mt-1 text-[11px] text-[#49372C]/65 tabular-nums">
                      Thật: {exactMetrics.greetingsReal} · Mẫu thử: {exactMetrics.greetingsDemo}
                    </p>
                  )}
                </div>
                <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 p-3.5 sm:p-5 col-span-2 lg:col-span-1">
                  <p className="text-xs text-[#49372C]/70">Xin chữ &amp; Luận xuân</p>
                  <p className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#8E292E] tabular-nums">
                    {(eventCounts.complete_calligraphy || 0) + (eventCounts.start_fortune || 0)}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/50 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[#8E292E] flex items-center gap-1.5">
                    <Users className="w-4 h-4" />
                    <span>Hoạt động người dùng (7 ngày gần nhất)</span>
                  </p>
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1">
                    <div>
                      <span className="text-[11px] text-[#49372C]/65 block">Người dùng</span>
                      <span className="font-display text-2xl font-bold text-[#49372C] tabular-nums">
                        {trackingSummary7d.uniqueVisitors}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-[#49372C]/65 block">Người dùng mới</span>
                      <span className="font-display text-2xl font-bold text-[#315B48] tabular-nums">
                        {trackingSummary7d.newUsers}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-[#49372C]/65 block">TG hoạt động TB</span>
                      <span className="font-display text-2xl font-bold text-[#9A5B13] tabular-nums">
                        {formatDurationVi(trackingSummary7d.avgActiveSecPerSession)}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('user-tracking')}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#8E292E] text-[#FFFBF2] text-xs font-semibold hover:bg-[#731F23] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Xem chi tiết &rarr;</span>
                </button>
              </div>

              <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 p-4 sm:p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#49372C] flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-[#8E292E]" />
                      <span>Chi tiết sự kiện Marketing</span>
                    </h2>
                    <p className="text-[11px] text-[#49372C]/70 mt-0.5">
                      Số liệu đếm trực tiếp 100% từ Cloud Firestore (không giới hạn bản ghi, tự động
                      loại trừ lượt mở trang Quản trị &amp; phân biệt quét QR thật).
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    {confirmResetAnalytics ? (
                      <>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={handleResetAnalytics}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#8E292E] text-[#FFFBF2] text-xs font-semibold hover:bg-[#731F23] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Xác nhận đưa về 0</span>
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setConfirmResetAnalytics(false)}
                          className="px-3 py-1.5 rounded-lg bg-[#F8EFDF] border border-[#CFA75B]/60 text-xs font-semibold text-[#49372C] cursor-pointer"
                        >
                          Hủy
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setConfirmResetAnalytics(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F8EFDF] border border-[#CFA75B]/60 text-xs font-semibold text-[#49372C] hover:border-[#8E292E] hover:text-[#8E292E] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Xóa sự kiện thử nghiệm</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={loadBossData}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFFDF8] border border-[#CFA75B]/60 text-xs font-semibold text-[#8E292E] hover:border-[#8E292E] cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Làm mới</span>
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {ALL_ANALYTICS_EVENT_NAMES.map((evt) => (
                    <div key={evt} className="rounded-xl bg-[#F8EFDF] p-3 border border-[#CFA75B]/35">
                      <p className="text-[11px] font-mono text-[#49372C]/75">{evt}</p>
                      <p className="mt-1 text-lg font-bold text-[#49372C] tabular-nums">
                        {eventCounts[evt] || 0}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Google Analytics 4 Live Connection Card */}
              {(() => {
                const ga = getGaStatus(settings.gaMeasurementId);
                return (
                  <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/50 p-4 sm:p-6 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <Activity className="w-5 h-5 text-[#315B48] shrink-0 mt-0.5" />
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="font-display text-xl font-bold text-[#49372C]">
                              Kết nối Google Analytics 4 (GA4)
                            </h2>
                            <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-[#315B48]/10 border border-[#315B48]/25 text-[#315B48]">
                              GA4 Marketing &amp; Engagement
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                                ga.configured
                                  ? 'bg-[#315B48]/12 text-[#315B48]'
                                  : 'bg-[#9A5B13]/12 text-[#9A5B13]'
                              }`}
                            >
                              {ga.configured ? `Đang hoạt động (${ga.activeId})` : 'Chưa nhập mã G-...'}
                            </span>
                          </div>
                          <p className="text-xs text-[#49372C]/75 mt-1 leading-relaxed">
                            GA4 đo độc lập lượt xem trang (<code className="font-mono">page_view</code>
                            ), thời gian engagement, nguồn traffic và thiết bị (có thể cao hơn
                            Firebase Verified Metrics do khác phương pháp đo). Dùng tab{' '}
                            <button
                              type="button"
                              onClick={() => setActiveTab('ga4-sync')}
                              className="font-semibold text-[#8E292E] underline cursor-pointer"
                            >
                              Đồng bộ GA4
                            </button>{' '}
                            để đẩy dữ liệu chuẩn <code className="font-mono">fb_*</code> một chiều
                            từ Firebase sang GA4.
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setActiveTab('ga4-sync')}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#8E292E] text-[#FFFBF2] text-xs font-semibold hover:bg-[#731F23] whitespace-nowrap cursor-pointer"
                        >
                          <span>Đồng bộ Firebase → GA4</span>
                        </button>
                        <a
                          href="https://analytics.google.com/"
                          target="_blank"
                          rel="noreferrer noopener"
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/60 text-xs font-semibold text-[#49372C] hover:border-[#315B48] whitespace-nowrap"
                        >
                          <span>Mở Google Analytics</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>

                    <form
                      onSubmit={handleSaveSettings}
                      className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center"
                    >
                      <input
                        type="text"
                        value={settingsDraft.gaMeasurementId ?? ''}
                        onChange={(e) =>
                          setSettingsDraft({ ...settingsDraft, gaMeasurementId: e.target.value })
                        }
                        placeholder="Nhập GA4 Measurement ID (ví dụ: G-ABC123XYZ9)"
                        className="flex-1 rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/60 px-3.5 py-2.5 text-sm font-mono text-[#49372C]"
                      />
                      <button
                        type="submit"
                        disabled={busy}
                        className="px-4 py-2.5 rounded-xl bg-[#315B48] text-[#FFFBF2] text-xs font-semibold hover:bg-[#254738] whitespace-nowrap min-h-[42px] cursor-pointer"
                      >
                        Lưu &amp; Kết nối GA4
                      </button>
                      <button
                        type="button"
                        disabled={!ga.configured}
                        onClick={handleTestGaEvent}
                        className="px-4 py-2.5 rounded-xl bg-[#FFFDF8] border border-[#CFA75B]/70 text-xs font-semibold text-[#49372C] hover:border-[#8C1D2B] disabled:opacity-50 whitespace-nowrap min-h-[42px] cursor-pointer"
                      >
                        Gửi sự kiện kiểm tra
                      </button>
                    </form>
                  </div>
                );
              })()}
            </>
          )}
        </div>
      )}

      {/* TAB 1B (Boss): User Tracking & Active Time */}
      {activeTab === 'user-tracking' && isBoss && (
        <AdminUserTrackingTab
          events={trackingEvents}
          userProfiles={userProfiles}
          onRefresh={loadBossData}
          refreshing={trackingLoading}
        />
      )}

      {/* TAB 1C (Boss): Firebase -> GA4 Measurement Protocol Sync */}
      {activeTab === 'ga4-sync' && isBoss && (
        <AdminGa4SyncTab
          trackingEvents={trackingEvents}
          orders={orders}
          syncStates={ga4SyncStates}
          syncLogs={ga4SyncLogs}
          identityLinks={visitorIdentityLinks}
          configuredMeasurementId={settings.gaMeasurementId}
          syncReadError={ga4SyncReadError}
          onRefreshSyncData={loadGa4SyncData}
          refreshing={ga4SyncLoading}
        />
      )}

      {/* TAB 2 (Boss): Orders Management */}
      {activeTab === 'orders' && isBoss && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <ShoppingCart className="w-5 h-5 text-[#8E292E] shrink-0" />
              <div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#49372C]">
                  Quản lý đơn hàng COD ({exactMetrics?.ordersTotal ?? orders.length})
                </h2>
                <p className="text-xs text-[#49372C]/70">
                  Cập nhật tiến trình xử lý đơn trực tiếp; khách hàng xem ngay tại mục Đơn hàng của tôi.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={loadBossData}
              className="w-full sm:w-auto justify-center inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/60 text-xs font-semibold text-[#49372C] min-h-[40px] cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Làm mới danh sách</span>
            </button>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1 sm:mx-0 sm:px-0 sm:flex-wrap">
            {(
              [
                { id: 'all', label: `Tất cả (${exactMetrics?.ordersTotal ?? orders.length})` },
                {
                  id: 'pending',
                  label: `Đang xử lý (${exactMetrics?.ordersPending ?? orders.filter((o) => o.status === 'pending').length})`,
                },
                {
                  id: 'confirmed',
                  label: `Đã xác nhận (${exactMetrics?.ordersConfirmed ?? orders.filter((o) => o.status === 'confirmed').length})`,
                },
                {
                  id: 'shipped',
                  label: `Đang giao (${exactMetrics?.ordersShipped ?? orders.filter((o) => o.status === 'shipped').length})`,
                },
                {
                  id: 'done',
                  label: `Hoàn thành (${exactMetrics?.ordersDone ?? orders.filter((o) => o.status === 'done').length})`,
                },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setOrderStatusFilter(f.id)}
                className={`px-3.5 py-2 sm:py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                  orderStatusFilter === f.id
                    ? 'bg-[#8E292E] text-[#FFFBF2]'
                    : 'bg-[#FFFBF2] border border-[#CFA75B]/50 text-[#49372C]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {filteredOrders.length === 0 ? (
            <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 p-10 text-center text-sm text-[#49372C]/75">
              Chưa có đơn hàng nào trong trạng thái này.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => {
                const statusMeta = ORDER_STATUS_META[order.status] ?? ORDER_STATUS_META.pending;
                return (
                  <div
                    key={order.id}
                    className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/50 p-4 sm:p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#CFA75B]/30">
                      <div className="min-w-0">
                        <p className="font-mono text-sm font-bold text-[#8E292E]">
                          {order.orderCode}
                        </p>
                        <p className="text-xs text-[#49372C]/70 break-all sm:break-normal">
                          {formatDateTime(order.createdAt)} · Tài khoản: {order.userEmail}
                        </p>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <span
                          className={`px-2.5 py-1 rounded-lg border text-xs font-semibold ${statusMeta.toneClass}`}
                        >
                          {statusMeta.label}
                        </span>
                        <select
                          value={order.status}
                          disabled={busy}
                          aria-label={`Trạng thái đơn ${order.orderCode}`}
                          onChange={(e) =>
                            handleOrderStatusChange(order, e.target.value as OrderStatus)
                          }
                          className="rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/65 px-3 py-1.5 text-xs font-semibold text-[#49372C]"
                        >
                          <option value="pending">Đang xử lý</option>
                          <option value="confirmed">Đã xác nhận</option>
                          <option value="shipped">Đang giao</option>
                          <option value="done">Hoàn thành</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs sm:text-sm">
                      <div className="lg:col-span-5 rounded-xl bg-[#F8EFDF] p-3.5 space-y-1">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#49372C]/65">
                          Thông tin giao hàng
                        </p>
                        <p className="font-bold text-[#49372C]">
                          {order.shippingInfo.recipientName} ·{' '}
                          <span className="tabular-nums">{order.shippingInfo.phone}</span>
                        </p>
                        <p className="text-xs text-[#49372C]/85">{order.shippingInfo.address}</p>
                        {order.shippingInfo.note && (
                          <p className="text-xs text-[#315B48] italic">
                            Ghi chú: {order.shippingInfo.note}
                          </p>
                        )}
                      </div>

                      <div className="lg:col-span-7 space-y-1.5">
                        {order.items.map((item, idx) => (
                          <div
                            key={`${order.id}-${item.id}-${idx}`}
                            className="flex items-center justify-between gap-2 text-xs py-1 border-b border-[#CFA75B]/20 last:border-b-0"
                          >
                            <span className="text-[#49372C]">
                              <strong>{item.name}</strong> × {item.quantity}
                            </span>
                            <span className="font-semibold text-[#8E292E] tabular-nums shrink-0">
                              {formatVND(item.price * item.quantity)}
                            </span>
                          </div>
                        ))}
                        <div className="pt-1 flex items-center justify-between text-sm font-bold text-[#49372C]">
                          <span>Tổng thu COD</span>
                          <span className="text-[#8E292E] tabular-nums">
                            {formatVND(order.totalAmount)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Products & Combos Management (Boss: Full CRUD, Moderator: Price & Image ONLY) */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          {/* Quick Price & Image Editor Modal/Panel (for Moderator or Boss quick edit) */}
          {quickEditTarget && (
            <form
              onSubmit={handleSaveQuickPriceAndImage}
              className="rounded-2xl bg-[#FFFBF2] border-2 border-[#8E292E]/45 p-5 sm:p-6 space-y-4 shadow-md"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8E292E]">
                    {quickEditTarget.kind === 'combo' ? 'Combo Tết 2027' : 'Sản phẩm Orion'} · Sửa giá &amp; ảnh
                  </p>
                  <h2 className="font-display text-xl font-bold text-[#49372C]">
                    {quickEditTarget.kind === 'combo'
                      ? quickEditTarget.combo.name
                      : quickEditTarget.product.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setQuickEditTarget(null)}
                  className="px-3 py-1.5 rounded-lg bg-[#F8EFDF] border border-[#CFA75B]/60 text-xs font-semibold cursor-pointer"
                >
                  Đóng
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
                <div>
                  <label className="block text-xs font-semibold text-[#49372C] mb-1">
                    Giá bán mới (VNĐ)
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={quickEditTarget.price}
                    onChange={(e) =>
                      setQuickEditTarget({ ...quickEditTarget, price: e.target.value })
                    }
                    className="w-full rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/60 px-3 py-2.5 text-sm font-semibold tabular-nums"
                  />
                  <p className="mt-1 text-[11px] text-[#49372C]/70 tabular-nums">
                    Hiển thị: {formatVND(Math.max(0, Number(quickEditTarget.price) || 0))}
                  </p>
                </div>

                <div className="md:col-span-2">
                  <AdminImageUploader
                    itemId={
                      quickEditTarget.kind === 'combo'
                        ? quickEditTarget.combo.id
                        : quickEditTarget.product.id
                    }
                    multiple={quickEditTarget.kind === 'product'}
                    currentImage={quickEditTarget.image}
                    currentImages={
                      quickEditTarget.kind === 'product' ? quickEditTarget.images : undefined
                    }
                    onImageUploaded={(url) =>
                      setQuickEditTarget((prev) => (prev ? { ...prev, image: url } : null))
                    }
                    onImagesChange={
                      quickEditTarget.kind === 'product'
                        ? (urls) =>
                            setQuickEditTarget((prev) =>
                              prev && prev.kind === 'product'
                                ? { ...prev, images: urls, image: urls[0] ?? '' }
                                : prev
                            )
                        : undefined
                    }
                    onClearImage={
                      quickEditTarget.kind === 'product'
                        ? () =>
                            setQuickEditTarget((prev) =>
                              prev && prev.kind === 'product'
                                ? { ...prev, image: '', images: [] }
                                : prev
                            )
                        : undefined
                    }
                    onPendingUrlError={setQuickImageUrlError}
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2.5 rounded-xl bg-[#8E292E] text-[#FFFBF2] text-xs font-semibold hover:bg-[#761F24] disabled:opacity-60 cursor-pointer"
                >
                  {busy ? 'Đang lưu...' : 'Lưu giá & ảnh'}
                </button>
                <button
                  type="button"
                  onClick={() => setQuickEditTarget(null)}
                  className="px-4 py-2.5 rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/60 text-xs font-semibold cursor-pointer"
                >
                  Hủy
                </button>
              </div>
            </form>
          )}

          {/* Boss Full Combo Editor */}
          {isBoss && editingComboFull && (
            <form
              onSubmit={handleSaveComboFull}
              className="rounded-2xl bg-[#FFFBF2] border-2 border-[#8E292E]/45 p-6 space-y-4"
            >
              <h2 className="font-display text-xl font-bold text-[#8E292E]">
                Chỉnh sửa đầy đủ Combo: {editingComboFull.name}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Tên combo</label>
                  <input
                    type="text"
                    required
                    value={editingComboFull.name}
                    onChange={(e) =>
                      setEditingComboFull({ ...editingComboFull, name: e.target.value })
                    }
                    className="w-full rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/55 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Giá bán (VNĐ)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={editingComboFull.price}
                    onChange={(e) =>
                      setEditingComboFull({
                        ...editingComboFull,
                        price: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-full rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/55 px-3 py-2 text-sm tabular-nums"
                  />
                </div>
              </div>
              <AdminImageUploader
                itemId={editingComboFull.id}
                currentImage={editingComboFull.image}
                onImageUploaded={(url) =>
                  setEditingComboFull((prev) => (prev ? { ...prev, image: url } : null))
                }
                onPendingUrlError={setFullComboUrlError}
              />
              <div>
                <label className="block text-xs font-semibold mb-1">Ý nghĩa ngắn</label>
                <input
                  type="text"
                  value={editingComboFull.meaning}
                  onChange={(e) =>
                    setEditingComboFull({ ...editingComboFull, meaning: e.target.value })
                  }
                  className="w-full rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/55 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Câu chuyện sản phẩm</label>
                <textarea
                  rows={3}
                  value={editingComboFull.story}
                  onChange={(e) =>
                    setEditingComboFull({ ...editingComboFull, story: e.target.value })
                  }
                  className="w-full rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/55 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2 rounded-xl bg-[#8E292E] text-[#FFFBF2] text-xs font-semibold cursor-pointer"
                >
                  Lưu thay đổi Combo
                </button>
                <button
                  type="button"
                  onClick={() => setEditingComboFull(null)}
                  className="px-4 py-2 rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/60 text-xs font-semibold cursor-pointer"
                >
                  Hủy
                </button>
              </div>
            </form>
          )}

          {/* Boss Full Product Editor */}
          {isBoss && editingProductFull && (
            <form
              onSubmit={handleSaveProductFull}
              className="rounded-2xl bg-[#FFFBF2] border-2 border-[#315B48]/50 p-6 space-y-4"
            >
              <h2 className="font-display text-xl font-bold text-[#315B48]">
                Chỉnh sửa đầy đủ sản phẩm: {editingProductFull.name}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">Tên sản phẩm</label>
                  <input
                    type="text"
                    required
                    value={editingProductFull.name}
                    onChange={(e) =>
                      setEditingProductFull({ ...editingProductFull, name: e.target.value })
                    }
                    className="w-full rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/55 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Thương hiệu</label>
                  <input
                    type="text"
                    required
                    value={editingProductFull.brandLine}
                    onChange={(e) =>
                      setEditingProductFull({ ...editingProductFull, brandLine: e.target.value })
                    }
                    className="w-full rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/55 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Danh mục</label>
                  <select
                    value={editingProductFull.category}
                    onChange={(e) =>
                      setEditingProductFull({
                        ...editingProductFull,
                        category: e.target.value as ProductCategory,
                      })
                    }
                    className="w-full rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/55 px-3 py-2 text-sm"
                  >
                    <option value="snack">Snack</option>
                    <option value="banh-keo">Bánh &amp; Kẹo</option>
                    <option value="thuc-uong">Thức uống</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Giá bán (VNĐ)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={editingProductFull.price}
                    onChange={(e) =>
                      setEditingProductFull({
                        ...editingProductFull,
                        price: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="w-full rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/55 px-3 py-2 text-sm tabular-nums"
                  />
                </div>
              </div>
              <AdminImageUploader
                itemId={editingProductFull.id}
                multiple
                currentImage={editingProductFull.image}
                currentImages={getProductImageList(editingProductFull)}
                onImageUploaded={(url) =>
                  setEditingProductFull((prev) => (prev ? { ...prev, image: url } : null))
                }
                onImagesChange={(urls) =>
                  setEditingProductFull((prev) =>
                    prev ? { ...prev, images: urls, image: urls[0] ?? '' } : null
                  )
                }
                onClearImage={() =>
                  setEditingProductFull((prev) =>
                    prev ? { ...prev, image: '', images: [] } : null
                  )
                }
                onPendingUrlError={setFullProductUrlError}
              />
              <div>
                <label className="block text-xs font-semibold mb-1">Mô tả sản phẩm</label>
                <textarea
                  rows={2}
                  required
                  value={editingProductFull.description}
                  onChange={(e) =>
                    setEditingProductFull({ ...editingProductFull, description: e.target.value })
                  }
                  className="w-full rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/55 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2 rounded-xl bg-[#315B48] text-[#FFFBF2] text-xs font-semibold cursor-pointer"
                >
                  Lưu sản phẩm
                </button>
                <button
                  type="button"
                  onClick={() => setEditingProductFull(null)}
                  className="px-4 py-2 rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/60 text-xs font-semibold cursor-pointer"
                >
                  Hủy
                </button>
              </div>
            </form>
          )}

          {/* Toolbar: Filter + Search + Boss Create Toggle */}
          <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 p-4 sm:p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1 sm:mx-0 sm:px-0 sm:flex-wrap">
                {(
                  [
                    { id: 'all', label: `Tất cả (${combos.length + products.length})` },
                    { id: 'combo', label: `Combo Tết (${combos.length})` },
                    { id: 'snack', label: 'Snack' },
                    { id: 'banh-keo', label: 'Bánh & Kẹo' },
                    { id: 'thuc-uong', label: 'Thức uống' },
                  ] as const
                ).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCatalogFilter(cat.id)}
                    className={`px-3.5 py-2 sm:py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                      catalogFilter === cat.id
                        ? 'bg-[#8E292E] text-[#FFFBF2]'
                        : 'bg-[#F8EFDF] border border-[#CFA75B]/50 text-[#49372C]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
                <div className="relative flex-1 min-w-[160px] sm:w-56">
                  <Search className="w-3.5 h-3.5 text-[#49372C]/55 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={catalogSearch}
                    onChange={(e) => setCatalogSearch(e.target.value)}
                    placeholder="Tìm tên sản phẩm..."
                    className="w-full rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/55 pl-8 pr-3 py-2 sm:py-1.5 text-xs text-[#49372C]"
                  />
                </div>

                {isBoss && (
                  <button
                    type="button"
                    onClick={() => setShowAddProductForm((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#8E292E] text-[#FFFBF2] text-xs font-semibold whitespace-nowrap shrink-0 min-h-[38px] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{showAddProductForm ? 'Ẩn biểu mẫu' : 'Thêm sản phẩm'}</span>
                  </button>
                )}
              </div>
            </div>

            {isBoss && showAddProductForm && (
              <form
                onSubmit={handleAddProduct}
                className="pt-4 border-t border-[#CFA75B]/35 space-y-4"
              >
                <h3 className="font-display text-lg font-bold text-[#49372C]">
                  Thêm sản phẩm lẻ mới
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  <input
                    type="text"
                    required
                    value={newProdName}
                    onChange={(e) => setNewProdName(e.target.value)}
                    placeholder="Tên sản phẩm"
                    className="rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/55 px-3 py-2 text-xs sm:text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={newProdBrand}
                    onChange={(e) => setNewProdBrand(e.target.value)}
                    placeholder="Thương hiệu (O'Star, ChocoPie...)"
                    className="rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/55 px-3 py-2 text-xs sm:text-sm"
                  />
                  <select
                    value={newProdCat}
                    onChange={(e) => setNewProdCat(e.target.value as ProductCategory)}
                    className="rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/55 px-3 py-2 text-xs sm:text-sm"
                  >
                    <option value="snack">Snack</option>
                    <option value="banh-keo">Bánh &amp; Kẹo</option>
                    <option value="thuc-uong">Thức uống</option>
                  </select>
                  <input
                    type="number"
                    required
                    min={0}
                    value={newProdPrice}
                    onChange={(e) => setNewProdPrice(e.target.value)}
                    placeholder="Giá bán (VNĐ)"
                    className="rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/55 px-3 py-2 text-xs sm:text-sm tabular-nums"
                  />
                  <input
                    type="text"
                    value={newProdWeight}
                    onChange={(e) => setNewProdWeight(e.target.value)}
                    placeholder="Khối lượng (vd: 108g)"
                    className="rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/55 px-3 py-2 text-xs sm:text-sm"
                  />
                </div>
                <textarea
                  rows={2}
                  required
                  value={newProdDesc}
                  onChange={(e) => setNewProdDesc(e.target.value)}
                  placeholder="Mô tả sản phẩm..."
                  className="w-full rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/55 px-3 py-2 text-xs sm:text-sm"
                />
                <AdminImageUploader
                  itemId={newProdId}
                  multiple
                  currentImage={newProdImage}
                  currentImages={newProdImages}
                  onImageUploaded={(url) => setNewProdImage(url)}
                  onImagesChange={(urls) => {
                    setNewProdImages(urls);
                    setNewProdImage(urls[0] ?? '');
                  }}
                  onClearImage={() => {
                    setNewProdImage('');
                    setNewProdImages([]);
                  }}
                  onPendingUrlError={setNewProductUrlError}
                />
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#315B48] text-[#FFFBF2] text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Lưu sản phẩm mới</span>
                </button>
              </form>
            )}
          </div>

          {/* 6 Combos Section */}
          {filteredCombos.length > 0 && (
            <div className="space-y-3">
              <h2 className="font-display text-lg font-bold text-[#F5DE93]">
                6 Combo Quà Tết 2027 ({filteredCombos.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredCombos.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/50 p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="flex gap-3">
                      <img
                        src={c.image}
                        alt={c.name}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-20 h-20 rounded-xl object-cover shrink-0 bg-[#F8EFDF]"
                      />
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#315B48]">
                          {c.lineLabel} · {c.hasTinBox ? 'Hộp thiếc' : 'Hộp quà'}
                        </p>
                        <h3 className="font-display font-bold text-base text-[#49372C] truncate">
                          {c.name}
                        </h3>
                        <p className="text-sm font-bold text-[#8E292E] tabular-nums mt-0.5">
                          {formatVND(c.price)}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingComboFull(null);
                          setEditingProductFull(null);
                          setQuickEditTarget({
                            kind: 'combo',
                            combo: c,
                            price: String(c.price),
                            image: c.image,
                          });
                        }}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/60 text-xs font-semibold text-[#49372C] hover:border-[#8E292E] cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Sửa giá &amp; ảnh</span>
                      </button>

                      {isBoss && (
                        <button
                          type="button"
                          onClick={() => {
                            setQuickEditTarget(null);
                            setEditingProductFull(null);
                            setEditingComboFull(c);
                          }}
                          className="py-2 px-3 rounded-xl bg-[#8E292E]/10 border border-[#8E292E]/30 text-xs font-semibold text-[#8E292E] hover:bg-[#8E292E] hover:text-[#FFFBF2] cursor-pointer"
                        >
                          Sửa đầy đủ
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Individual Orion Products Section */}
          {filteredProducts.length > 0 && (
            <div className="space-y-3">
              <h2 className="font-display text-lg font-bold text-[#F5DE93]">
                Sản phẩm lẻ Orion ({filteredProducts.length})
              </h2>
              <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 divide-y divide-[#CFA75B]/30">
                {filteredProducts.map((p) => (
                  <AdminProductListRow
                    key={p.id}
                    product={p}
                    isBoss={isBoss}
                    onQuickEdit={() => {
                      const list = getProductImageList(p);
                      setEditingComboFull(null);
                      setEditingProductFull(null);
                      setQuickImageUrlError(null);
                      setQuickEditTarget({
                        kind: 'product',
                        product: p,
                        price: String(p.price),
                        image: list[0] ?? '',
                        images: list,
                      });
                    }}
                    onFullEdit={() => {
                      setQuickEditTarget(null);
                      setEditingComboFull(null);
                      setFullProductUrlError(null);
                      setEditingProductFull({
                        ...p,
                        images: getProductImageList(p),
                      });
                    }}
                    onDelete={() => handleDeleteProduct(p)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4 (Boss): RBAC Admin Management */}
      {activeTab === 'admins' && isBoss && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddAdmin}
            className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/50 p-6 space-y-4"
          >
            <div className="flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-[#8E292E]" />
              <h2 className="font-display text-xl font-bold text-[#49372C]">
                Thêm quản trị viên mới
              </h2>
            </div>
            <p className="text-xs text-[#49372C]/75 leading-relaxed">
              <strong>Boss</strong> có toàn quyền (sản phẩm, đơn hàng, quản lý admin, nhật ký, cấu hình).{' '}
              <strong>Kiểm duyệt viên</strong> chỉ được sửa giá bán &amp; ảnh sản phẩm cho cả Combo
              Tết và sản phẩm lẻ.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <input
                type="email"
                required
                value={newAdminEmail}
                onChange={(e) => setNewAdminEmail(e.target.value)}
                placeholder="email.quan.tri@gmail.com"
                className="sm:col-span-6 rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/60 px-3 py-2.5 text-sm"
              />
              <select
                value={newAdminRole}
                onChange={(e) => setNewAdminRole(e.target.value as AdminRole)}
                className="sm:col-span-3 rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/60 px-3 py-2.5 text-sm font-semibold"
              >
                <option value="moderator">Kiểm duyệt viên</option>
                <option value="boss">Boss (Toàn quyền)</option>
              </select>
              <button
                type="submit"
                disabled={busy}
                className="sm:col-span-3 py-2.5 px-4 rounded-xl bg-[#8E292E] text-[#FFFBF2] text-xs font-semibold hover:bg-[#761F24] cursor-pointer"
              >
                Cấp quyền
              </button>
            </div>
          </form>

          <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/50 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#49372C] flex items-center gap-2">
                <Users className="w-4 h-4 text-[#8E292E]" />
                <span>Danh sách quản trị viên ({admins.length})</span>
              </h3>
            </div>

            <div className="divide-y divide-[#CFA75B]/30">
              {admins.map((adm) => {
                const emailKey = normalizeEmail(adm.email);
                const isSelf = emailKey === actorEmail;
                const isSoleBoss = isSelf && adm.role === 'boss' && bossCount <= 1;
                const isBootstrap = (BOOTSTRAP_BOSS_EMAILS as readonly string[]).includes(emailKey);

                return (
                  <div
                    key={emailKey}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-sm text-[#49372C] break-all sm:break-normal">
                          {emailKey}
                        </span>
                        {isBootstrap && (
                          <span className="px-2 py-0.5 rounded-md bg-[#C9A227]/15 border border-[#C9A227]/45 text-[10px] font-semibold text-[#7A5908]">
                            Boss khởi tạo
                          </span>
                        )}
                        {isSelf && (
                          <span className="px-2 py-0.5 rounded-md bg-[#315B48]/12 text-[10px] font-semibold text-[#315B48]">
                            Bạn
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#49372C]/65 mt-0.5 break-all sm:break-normal">
                        Cấp bởi: {adm.addedBy} · Lúc: {formatDateTime(adm.addedAt)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={adm.role}
                        disabled={busy || isSoleBoss}
                        aria-label={`Vai trò của ${emailKey}`}
                        onChange={(e) =>
                          handleChangeAdminRole(emailKey, e.target.value as AdminRole)
                        }
                        className="rounded-lg bg-[#F8EFDF] border border-[#CFA75B]/60 px-2.5 py-1.5 text-xs font-semibold"
                      >
                        <option value="boss">Boss</option>
                        <option value="moderator">Kiểm duyệt viên</option>
                      </select>

                      <button
                        type="button"
                        disabled={busy || isSoleBoss}
                        onClick={() => handleDeleteAdmin(emailKey)}
                        title={
                          isSoleBoss
                            ? 'Không thể tự xóa Boss duy nhất còn lại'
                            : `Thu hồi quyền của ${emailKey}`
                        }
                        className="p-2 rounded-lg text-[#49372C]/65 hover:text-[#8E292E] hover:bg-[#8E292E]/8 disabled:opacity-35 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5 (Boss): Audit Logs */}
      {activeTab === 'audit-logs' && isBoss && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/50 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-[#8E292E] shrink-0" />
              <div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#49372C]">
                  Nhật ký thao tác quản trị ({filteredLogs.length})
                </h2>
                <p className="text-xs text-[#49372C]/70">
                  Mọi chỉnh sửa sản phẩm, đơn hàng và phân quyền đều được ghi nhận không thể sửa đổi.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2">
              <select
                value={logActorFilter}
                onChange={(e) => setLogActorFilter(e.target.value)}
                aria-label="Lọc theo người thực hiện"
                className="w-full sm:w-auto rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/60 px-3 py-2 sm:py-1.5 text-xs"
              >
                <option value="all">Tất cả tài khoản</option>
                {distinctLogActors.map((email) => (
                  <option key={email} value={email}>
                    {email}
                  </option>
                ))}
              </select>

              <input
                type="text"
                value={logSearch}
                onChange={(e) => setLogSearch(e.target.value)}
                placeholder="Tìm hành động..."
                className="w-full sm:w-auto rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/60 px-3 py-2 sm:py-1.5 text-xs"
              />
            </div>
          </div>

          <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 divide-y divide-[#CFA75B]/30">
            {filteredLogs.length === 0 ? (
              <p className="p-8 text-center text-sm text-[#49372C]/70">
                Chưa có bản ghi nhật ký phù hợp.
              </p>
            ) : (
              filteredLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={`px-2 py-0.5 rounded-md font-semibold ${
                          log.actorRole === 'boss'
                            ? 'bg-[#8C1D2B]/12 text-[#8C1D2B]'
                            : 'bg-[#1F3D2B]/12 text-[#1F3D2B]'
                        }`}
                      >
                        {log.actorRole === 'boss' ? 'Boss' : 'Kiểm duyệt viên'}
                      </span>
                      <span className="font-semibold text-[#49372C] break-all sm:break-normal">
                        {log.actorEmail}
                      </span>
                      <span className="text-[#49372C]/55 font-mono text-[11px] break-all sm:break-normal">
                        [{log.targetType}: {log.targetId}]
                      </span>
                    </div>
                    <p className="text-sm text-[#49372C] break-words">{log.action}</p>
                  </div>
                  <span className="text-xs text-[#49372C]/65 tabular-nums shrink-0">
                    {formatDateTime(log.createdAt)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 6 (Boss): QR Tokens & Greetings */}
      {activeTab === 'qr-greetings' && isBoss && (
        <div className="space-y-6">
          <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 p-4 sm:p-6 flex flex-col md:flex-row gap-5 sm:gap-6 items-start md:items-center justify-between">
            <div className="space-y-3 flex-1">
              <h2 className="font-display text-xl font-bold text-[#49372C]">
                Phát hành mã QR thẻ quà tặng mới
              </h2>
              <div className="flex flex-wrap gap-3">
                <select
                  value={newQrComboId}
                  onChange={(e) => setNewQrComboId(e.target.value)}
                  className="rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/55 px-3 py-2 text-sm"
                >
                  {combos.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <select
                  value={newQrSlot}
                  onChange={(e) => setNewQrSlot(Number(e.target.value))}
                  className="rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/55 px-3 py-2 text-sm"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((slot) => (
                    <option key={slot} value={slot}>
                      Vị trí bao lì xì #{slot}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleCreateToken}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#8E292E] text-[#FFFBF2] text-xs font-semibold cursor-pointer"
                >
                  <QrCode className="w-4 h-4" />
                  <span>Tạo mã QR hộp quà</span>
                </button>
              </div>
            </div>

            {generatedQrPreview && (
              <div className="flex items-center gap-4 bg-[#F8EFDF] p-3 rounded-2xl border border-[#CFA75B]/50">
                <img
                  src={generatedQrPreview.dataUrl}
                  alt={generatedQrPreview.token}
                  className="w-24 h-auto rounded-lg shadow-sm"
                />
                <div className="space-y-1.5">
                  <p className="font-mono text-sm font-bold text-[#8E292E] tracking-widest">
                    {generatedQrPreview.token}
                  </p>
                  <a
                    href={generatedQrPreview.dataUrl}
                    download={`qr-myorion-${generatedQrPreview.token}.png`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#315B48] hover:underline"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Tải thẻ QR kèm mã</span>
                  </a>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 p-5 space-y-3">
              <h3 className="font-display text-lg font-bold text-[#49372C]">
                Danh sách mã QR ({tokens.length})
              </h3>
              <div className="divide-y divide-[#CFA75B]/30 max-h-96 overflow-y-auto">
                {tokens.map((t) => (
                  <div key={t.token} className="py-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-bold text-[#8E292E] truncate">
                        {t.token}
                      </p>
                      <p className="text-xs text-[#49372C]/70">
                        {t.comboId} · Bao #{t.envelopeSlot} · Mở {t.openedCount} lần
                      </p>
                    </div>
                    <select
                      value={t.status}
                      onChange={(e) =>
                        handleTokenStatusChange(t.token, e.target.value as GiftTokenStatus)
                      }
                      aria-label={`Trạng thái mã ${t.token}`}
                      className="rounded-lg bg-[#F8EFDF] border border-[#CFA75B]/55 px-2 py-1 text-xs"
                    >
                      <option value="unactivated">Chưa kích hoạt</option>
                      <option value="activated">Đã kích hoạt</option>
                      <option value="has_greeting">Đã có lời chúc</option>
                      <option value="opened">Đã mở</option>
                      <option value="revoked">Đã thu hồi</option>
                    </select>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 p-5 space-y-3">
              <h3 className="font-display text-lg font-bold text-[#49372C]">
                Lời chúc đã gửi ({greetings.length})
              </h3>
              <div className="divide-y divide-[#CFA75B]/30 max-h-96 overflow-y-auto">
                {greetings.map((g) => (
                  <div key={g.token} className="py-3 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#8E292E]">
                        {g.senderName} → {g.receiverName}
                      </span>
                      <span className="font-mono text-[11px] text-[#49372C]/65">{g.token}</span>
                    </div>
                    <p className="text-xs text-[#49372C]/85 italic">“{g.message}”</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 7 (Boss): Calligraphy & Fortune Content */}
      {activeTab === 'cultural' && isBoss && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 p-5 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#49372C]">
              Thư viện chữ Ông Đồ ({calligraphy.length})
            </h2>
            {editingCalligraphy && (
              <div className="p-4 rounded-xl bg-[#F8EFDF] border border-[#8E292E]/40 space-y-2.5">
                <input
                  type="text"
                  value={editingCalligraphy.character}
                  onChange={(e) =>
                    setEditingCalligraphy({ ...editingCalligraphy, character: e.target.value })
                  }
                  className="w-full rounded-lg bg-[#FFFBF2] border border-[#CFA75B]/55 px-3 py-1.5 text-sm"
                />
                <textarea
                  rows={2}
                  value={editingCalligraphy.meaning}
                  onChange={(e) =>
                    setEditingCalligraphy({ ...editingCalligraphy, meaning: e.target.value })
                  }
                  className="w-full rounded-lg bg-[#FFFBF2] border border-[#CFA75B]/55 px-3 py-1.5 text-xs"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await adminSaveCalligraphy(editingCalligraphy);
                      await onRefreshData();
                      setEditingCalligraphy(null);
                      notifySuccess('Đã lưu nội dung thư pháp.');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#8E292E] text-[#FFFBF2] text-xs font-semibold cursor-pointer"
                  >
                    Lưu chữ
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingCalligraphy(null)}
                    className="px-3 py-1.5 rounded-lg bg-[#FFFBF2] border text-xs cursor-pointer"
                  >
                    Đóng
                  </button>
                </div>
              </div>
            )}
            <div className="divide-y divide-[#CFA75B]/30">
              {calligraphy.map((item) => (
                <div key={item.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-sm text-[#49372C]">
                      {item.character} · {item.topicLabel}
                    </p>
                    <p className="text-xs text-[#49372C]/75 line-clamp-1">{item.meaning}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingCalligraphy(item)}
                    className="text-xs font-semibold text-[#8E292E] shrink-0 cursor-pointer"
                  >
                    Sửa
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 p-5 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#49372C]">
              Nội dung Luận Xuân 2027 ({fortuneItems.length})
            </h2>
            {editingFortune && (
              <div className="p-4 rounded-xl bg-[#F8EFDF] border border-[#315B48]/40 space-y-2.5">
                <p className="text-xs font-bold text-[#315B48]">
                  {editingFortune.zodiacName} · {editingFortune.aspectLabel}
                </p>
                <textarea
                  rows={3}
                  value={editingFortune.reading}
                  onChange={(e) =>
                    setEditingFortune({ ...editingFortune, reading: e.target.value })
                  }
                  className="w-full rounded-lg bg-[#FFFBF2] border border-[#CFA75B]/55 px-3 py-1.5 text-xs"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await adminSaveFortune(editingFortune);
                      await onRefreshData();
                      setEditingFortune(null);
                      notifySuccess('Đã lưu nội dung luận xuân.');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#315B48] text-[#FFFBF2] text-xs font-semibold cursor-pointer"
                  >
                    Lưu luận giải
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingFortune(null)}
                    className="px-3 py-1.5 rounded-lg bg-[#FFFBF2] border text-xs cursor-pointer"
                  >
                    Đóng
                  </button>
                </div>
              </div>
            )}
            <div className="divide-y divide-[#CFA75B]/30 max-h-96 overflow-y-auto">
              {fortuneItems.slice(0, 15).map((item) => (
                <div key={item.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-sm text-[#49372C]">
                      {item.zodiacName} · {item.aspectLabel}
                    </p>
                    <p className="text-xs text-[#49372C]/75 line-clamp-1">{item.reading}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingFortune(item)}
                    className="text-xs font-semibold text-[#315B48] shrink-0 cursor-pointer"
                  >
                    Sửa
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 8 (Boss): Campaign Settings */}
      {activeTab === 'settings' && isBoss && (
        <form
          onSubmit={handleSaveSettings}
          className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 p-4 sm:p-6 space-y-4 max-w-3xl"
        >
          <h2 className="font-display text-xl font-bold text-[#49372C]">
            Cấu hình Banner, Mạng xã hội &amp; Liên hệ
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Tiêu đề chiến dịch</label>
              <input
                type="text"
                value={settingsDraft.heroTitle}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, heroTitle: e.target.value })}
                className="w-full rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/55 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Thông điệp chính</label>
              <input
                type="text"
                value={settingsDraft.heroTagline}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, heroTagline: e.target.value })
                }
                className="w-full rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/55 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Email liên hệ</label>
              <input
                type="email"
                value={settingsDraft.contactEmail ?? ''}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, contactEmail: e.target.value })
                }
                placeholder="Để trống nếu chưa công bố"
                className="w-full rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/55 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Số điện thoại</label>
              <input
                type="text"
                value={settingsDraft.contactPhone ?? ''}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, contactPhone: e.target.value })
                }
                className="w-full rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/55 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">GA4 Measurement ID</label>
              <input
                type="text"
                value={settingsDraft.gaMeasurementId ?? ''}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, gaMeasurementId: e.target.value })
                }
                placeholder="G-XXXXXXXXXX"
                className="w-full rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/55 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Liên kết Facebook</label>
            <input
              type="url"
              value={settingsDraft.facebookUrl}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, facebookUrl: e.target.value })}
              className="w-full rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/55 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Liên kết TikTok</label>
            <input
              type="url"
              value={settingsDraft.tiktokUrl}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, tiktokUrl: e.target.value })}
              className="w-full rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/55 px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Liên kết Shopee</label>
            <input
              type="url"
              value={settingsDraft.shopeeUrl}
              onChange={(e) => setSettingsDraft({ ...settingsDraft, shopeeUrl: e.target.value })}
              className="w-full rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/55 px-3 py-2 text-xs"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="px-6 py-2.5 rounded-xl bg-[#8E292E] text-[#FFFBF2] text-sm font-semibold cursor-pointer"
          >
            Lưu cấu hình chiến dịch
          </button>
        </form>
      )}
    </section>
  );
}
