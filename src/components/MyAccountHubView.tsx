import { useCallback, useEffect, useMemo, useState } from 'react';
import { signOut, type User } from 'firebase/auth';
import {
  BookmarkCheck,
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  Crown,
  Gift,
  Heart,
  LogOut,
  MapPin,
  Package,
  QrCode,
  RefreshCw,
  ScrollText,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  Truck,
} from 'lucide-react';
import { CAMPAIGN_COUPLETS } from '../data/couplets';
import { auth } from '../firebase/client';
import { formatGiftCodeDisplay } from '../utils/logic';
import { SITE_ORIGIN } from '../utils/seo';
import { fetchUserOrders, timestampToMillis } from '../services/firestoreService';
import type {
  AdminRole,
  Combo,
  OrderRecord,
  OrderStatus,
  Product,
  UserSavedItemRecord,
} from '../types/campaign';
import { formatVND, ORDER_STATUS_META } from '../utils/logic';

export type PersonalHubTab =
  | 'orders'
  | 'favorites'
  | 'calligraphy-couplets'
  | 'wishes-fortune';

interface CuratedCouplet {
  id: string;
  text: string;
  subtitle: string;
}

const CURATED_COUPLETS: CuratedCouplet[] = [
  ...CAMPAIGN_COUPLETS.map((c) => ({
    id: c.id,
    text: c.text,
    subtitle: `Câu đối Cây Đào Yêu Thương · Ấn triện "${c.subSeal}"`,
  })),
  {
    id: 'couplet-tet-tan-nien',
    text: 'Tân niên hạnh phúc bình an tiến / Xuân nhật vinh hoa phú quý lai',
    subtitle: 'Câu đối Xuân cổ truyền · Chúc gia đạo an khang',
  },
  {
    id: 'couplet-tet-mai-dao',
    text: 'Mai đào khoe sắc đón xuân sang / Phúc lộc an khang đến mọi nhà',
    subtitle: 'Câu đối Xuân Đinh Mùi 2027 · Chúc sum vầy',
  },
  {
    id: 'couplet-tet-truc-xuan',
    text: 'Xuân sang cội phúc sinh nhành lộc / Tết về cây đức trổ thêm hoa',
    subtitle: 'Câu đối gia truyền · Kính chúc ông bà cha mẹ',
  },
  {
    id: 'couplet-tet-thinh-vuong',
    text: 'Thiên tăng tuế nguyệt niên tăng thọ / Xuân mãn càn khôn phúc mãn đường',
    subtitle: 'Câu đối Thọ Trường Niên · Dịp mừng thọ đầu năm',
  },
];

interface MyAccountHubViewProps {
  user: User | null;
  adminRole: AdminRole | null;
  initialTab?: PersonalHubTab;
  combos: Combo[];
  products: Product[];
  savedItems: UserSavedItemRecord[];
  onRefreshSavedItems: () => Promise<void>;
  onToggleSavedCouplet: (couplet: CuratedCouplet) => Promise<void>;
  onDeleteSavedItem: (itemId: string) => Promise<void>;
  onSelectCombo: (combo: Combo) => void;
  onSelectProduct: (product: Product) => void;
  onAddCombo: (combo: Combo) => void;
  onAddProduct: (product: Product) => void;
  onBuyComboNow: (combo: Combo) => void;
  onBuyProductNow: (product: Product) => void;
  onOpenOnTree: (token: string, slot?: number) => void;
  onOpenCreateGreeting: () => void;
  onOpenAdminDashboard: () => void;
  onRequestAuth: () => void;
  onExploreCombos: () => void;
}

function StatusIcon({ status }: { status: OrderStatus }) {
  switch (status) {
    case 'confirmed':
      return <Package className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    case 'shipped':
      return <Truck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    case 'done':
      return <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    default:
      return <ClipboardList className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
  }
}

export function MyAccountHubView({
  user,
  adminRole,
  initialTab = 'orders',
  combos,
  products,
  savedItems,
  onRefreshSavedItems,
  onToggleSavedCouplet,
  onDeleteSavedItem,
  onSelectCombo,
  onSelectProduct,
  onAddCombo,
  onAddProduct,
  onBuyComboNow,
  onBuyProductNow,
  onOpenOnTree,
  onOpenCreateGreeting,
  onOpenAdminDashboard,
  onRequestAuth,
  onExploreCombos,
}: MyAccountHubViewProps) {
  const [activeTab, setActiveTab] = useState<PersonalHubTab>(initialTab);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const loadAll = useCallback(async () => {
    if (!user) return;
    setLoadingOrders(true);
    setError(null);
    try {
      const [list] = await Promise.all([fetchUserOrders(user.uid), onRefreshSavedItems()]);
      setOrders(list);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Không thể tải dữ liệu tài khoản của bạn.'
      );
    } finally {
      setLoadingOrders(false);
    }
  }, [user, onRefreshSavedItems]);

  useEffect(() => {
    if (user) {
      loadAll();
    } else {
      setOrders([]);
    }
  }, [user, loadAll]);

  const favorites = useMemo(
    () =>
      savedItems.filter(
        (i) => i.kind === 'favorite_combo' || i.kind === 'favorite_product'
      ),
    [savedItems]
  );

  const savedCalligraphy = useMemo(
    () => savedItems.filter((i) => i.kind === 'calligraphy'),
    [savedItems]
  );

  const savedCouplets = useMemo(
    () => savedItems.filter((i) => i.kind === 'couplet'),
    [savedItems]
  );

  const savedQrGreetings = useMemo(
    () => savedItems.filter((i) => i.kind === 'qr_greeting'),
    [savedItems]
  );

  const savedFortunes = useMemo(
    () => savedItems.filter((i) => i.kind === 'fortune'),
    [savedItems]
  );

  const handleCopyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  if (!user) {
    return (
      <section className="max-w-lg mx-auto px-4 py-16">
        <div className="rounded-3xl bg-[#FFFBF2] border border-[#CFA75B]/55 p-8 text-center shadow-sm space-y-5">
          <ClipboardList className="w-10 h-10 text-[#8C1D2B] mx-auto" aria-hidden="true" />
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#3E2822]">
            Không gian cá nhân MyOrion
          </h1>
          <p className="text-sm text-[#3E2822]/80 leading-relaxed">
            Đăng nhập để quản lý đơn hàng COD, danh sách Combo &amp; sản phẩm yêu thích, câu đối
            Tết, chữ Ông Đồ, lá số Luận Xuân và các lời chúc QR đã tạo.
          </p>
          <button
            type="button"
            onClick={onRequestAuth}
            className="w-full py-3 px-5 rounded-xl bg-[#8C1D2B] text-[#FFF6E5] text-sm font-semibold hover:bg-[#731521] transition-colors min-h-[44px] cursor-pointer"
          >
            Đăng nhập / Đăng ký
          </button>
        </div>
      </section>
    );
  }

  const tabs: Array<{ id: PersonalHubTab; label: string; count: number }> = [
    { id: 'orders', label: 'Đơn hàng của tôi', count: orders.length },
    { id: 'favorites', label: 'Sản phẩm yêu thích', count: favorites.length },
    {
      id: 'calligraphy-couplets',
      label: 'Chữ Ông Đồ & Câu đối',
      count: savedCalligraphy.length + savedCouplets.length,
    },
    {
      id: 'wishes-fortune',
      label: 'Lời chúc QR & Luận xuân',
      count: savedQrGreetings.length + savedFortunes.length,
    },
  ];

  const userInitial = (user.displayName?.trim() || user.email?.trim() || 'M')
    .charAt(0)
    .toUpperCase();

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-14 space-y-5 sm:space-y-7">
      {/* Personal Header Card */}
      <div className="rounded-3xl bg-[#FFFBF2] border border-[#CFA75B]/60 p-4 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-5 shadow-xs">
        <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden border-2 border-[#D4AF37] bg-gradient-to-br from-[#8C1D2B] to-[#4A0E19] flex items-center justify-center shrink-0 shadow-sm">
            {user.photoURL && !avatarFailed ? (
              <img
                src={user.photoURL}
                alt={user.displayName || user.email || 'Ảnh đại diện'}
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="font-display text-2xl font-bold text-[#F5DE93]">{userInitial}</span>
            )}
          </div>

          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8C1D2B]">
                Không gian cá nhân · Xuân 2027
              </span>
              {adminRole && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#8C1D2B]/10 border border-[#8C1D2B]/30 text-[11px] font-semibold text-[#8C1D2B]">
                  {adminRole === 'boss' ? (
                    <Crown className="w-3 h-3" />
                  ) : (
                    <ShieldCheck className="w-3 h-3" />
                  )}
                  <span>{adminRole === 'boss' ? 'Boss' : 'Kiểm duyệt viên'}</span>
                </span>
              )}
            </div>
            <h1 className="font-display text-xl sm:text-3xl font-bold text-[#3E2822] truncate">
              {user.displayName || user.email}
            </h1>
            {user.displayName && (
              <p className="text-xs text-[#3E2822]/70 truncate">{user.email}</p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 shrink-0">
          {adminRole && (
            <button
              type="button"
              onClick={onOpenAdminDashboard}
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl bg-[#8C1D2B] text-[#FFF6E5] text-xs font-semibold hover:bg-[#731521] min-h-[42px] sm:min-h-[40px] cursor-pointer"
            >
              {adminRole === 'boss' ? (
                <Crown className="w-3.5 h-3.5 text-[#E8CA68]" />
              ) : (
                <ShieldCheck className="w-3.5 h-3.5 text-[#E8CA68]" />
              )}
              <span>Mở Dashboard Quản trị</span>
            </button>
          )}
          <button
            type="button"
            onClick={loadAll}
            disabled={loadingOrders}
            className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/60 text-xs font-semibold text-[#3E2822] hover:border-[#8C1D2B] min-h-[42px] sm:min-h-[40px] cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingOrders ? 'animate-spin' : ''}`} />
            <span>Làm mới</span>
          </button>
          <button
            type="button"
            onClick={() => signOut(auth)}
            className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl bg-[#4B0B17]/90 border border-[#D4AF37]/60 text-xs font-semibold text-[#FFF6E5] hover:border-[#F5DE93] min-h-[42px] sm:min-h-[40px] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1 sm:mx-0 sm:px-0 sm:flex-wrap">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[42px] cursor-pointer ${
                active
                  ? 'tet-gold-btn border border-[#F5DE93] shadow-xs'
                  : 'bg-[#FFFBF2] border border-[#CFA75B]/55 text-[#3E2822] hover:border-[#8C1D2B]'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.5 rounded-md text-[11px] font-bold tabular-nums ${
                  active ? 'bg-[#4B0B17] text-[#F5DE93]' : 'bg-[#F8EFDF] text-[#8C1D2B]'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl bg-[#FFFBF2] border border-[#8C1D2B]/40 p-4 text-sm text-[#8C1D2B]"
        >
          {error}
        </div>
      )}

      {/* TAB 1: My COD Orders */}
      {activeTab === 'orders' && (
        <div>
          {loadingOrders ? (
            <div className="space-y-4">
              {[1, 2].map((skeleton) => (
                <div
                  key={skeleton}
                  className="rounded-3xl bg-[#FFFBF2]/90 border border-[#CFA75B]/40 p-6 h-40 animate-pulse"
                />
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="rounded-3xl bg-[#FFFBF2] border border-[#CFA75B]/50 p-10 sm:p-14 text-center space-y-4">
              <ShoppingBag className="w-10 h-10 text-[#CFA75B] mx-auto" aria-hidden="true" />
              <h2 className="font-display text-2xl font-bold text-[#3E2822]">
                Bạn chưa có đơn hàng nào
              </h2>
              <p className="text-sm text-[#3E2822]/75 max-w-md mx-auto">
                Hãy chọn một hộp quà Tết Phúc – Lộc – Thọ hoặc bánh kẹo Orion yêu thích và bấm Mua
                ngay để tạo đơn COD đầu tiên.
              </p>
              <button
                type="button"
                onClick={onExploreCombos}
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#8C1D2B] text-[#FFF6E5] text-sm font-semibold hover:bg-[#731521] min-h-[44px] cursor-pointer"
              >
                Khám phá 6 Combo Tết 2027
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {orders.map((order) => {
                const statusMeta = ORDER_STATUS_META[order.status] ?? ORDER_STATUS_META.pending;
                const createdMs = timestampToMillis(order.createdAt);
                const dateLabel = createdMs
                  ? new Date(createdMs).toLocaleString('vi-VN', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : 'Vừa đặt';

                return (
                  <article
                    key={order.id}
                    className="rounded-3xl bg-[#FFFBF2] border border-[#CFA75B]/55 p-4 sm:p-7 space-y-4 shadow-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#CFA75B]/35">
                      <div>
                        <p className="font-mono text-sm font-bold text-[#8C1D2B]">
                          {order.orderCode}
                        </p>
                        <p className="text-xs text-[#3E2822]/65 mt-0.5">
                          Đặt lúc: {dateLabel} · Thanh toán COD
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold ${statusMeta.toneClass}`}
                      >
                        <StatusIcon status={order.status} />
                        <span>{statusMeta.label}</span>
                      </span>
                    </div>

                    <div className="divide-y divide-[#CFA75B]/25">
                      {order.items.map((item, idx) => (
                        <div
                          key={`${order.id}-${item.id}-${idx}`}
                          className="py-2.5 flex items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {item.image && (
                              <img
                                src={item.image}
                                alt={item.name}
                                loading="lazy"
                                decoding="async"
                                referrerPolicy="no-referrer"
                                className="w-12 h-12 rounded-xl object-cover shrink-0 bg-[#EEDFC5] border border-[#CFA75B]/40"
                              />
                            )}
                            <div className="min-w-0">
                              <p className="font-semibold text-sm text-[#3E2822] truncate">
                                {item.name}
                              </p>
                              <p className="text-xs text-[#3E2822]/70 tabular-nums">
                                {formatVND(item.price)} × {item.quantity}
                              </p>
                            </div>
                          </div>
                          <p className="text-sm font-bold text-[#8C1D2B] tabular-nums shrink-0">
                            {formatVND(item.price * item.quantity)}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="pt-3 border-t border-[#CFA75B]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="text-xs text-[#3E2822]/80 space-y-0.5 min-w-0">
                        <p className="flex items-start gap-1.5 break-words">
                          <MapPin className="w-3.5 h-3.5 text-[#8C1D2B] shrink-0 mt-0.5" />
                          <span>
                            <strong>{order.shippingInfo.recipientName}</strong> (
                            {order.shippingInfo.phone}) — {order.shippingInfo.address}
                          </span>
                        </p>
                        {order.shippingInfo.note && (
                          <p className="text-[#3E2822]/65 pl-5 break-words">
                            Ghi chú: {order.shippingInfo.note}
                          </p>
                        )}
                      </div>
                      <div className="text-left sm:text-right shrink-0">
                        <p className="text-[11px] text-[#3E2822]/65">Tổng tiền đơn hàng</p>
                        <p className="text-lg font-bold text-[#8C1D2B] tabular-nums">
                          {formatVND(order.totalAmount)}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Favorited Combos & Orion Products */}
      {activeTab === 'favorites' && (
        <div className="space-y-5">
          {favorites.length === 0 ? (
            <div className="rounded-3xl bg-[#FFFBF2] border border-[#CFA75B]/50 p-10 sm:p-14 text-center space-y-4">
              <Heart className="w-10 h-10 text-[#CFA75B] mx-auto" aria-hidden="true" />
              <h2 className="font-display text-2xl font-bold text-[#3E2822]">
                Chưa có sản phẩm yêu thích nào
              </h2>
              <p className="text-sm text-[#3E2822]/75 max-w-md mx-auto">
                Nhấn biểu tượng trái tim trên bất kỳ Combo Tết hoặc sản phẩm Orion nào để lưu vào
                danh sách chọn quà nhanh.
              </p>
              <button
                type="button"
                onClick={onExploreCombos}
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#8C1D2B] text-[#FFF6E5] text-sm font-semibold hover:bg-[#731521] min-h-[44px] cursor-pointer"
              >
                Khám phá Combo &amp; Sản phẩm Tết
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {favorites.map((fav) => {
                const matchedCombo =
                  fav.kind === 'favorite_combo'
                    ? combos.find((c) => c.id === fav.refId) ?? null
                    : null;
                const matchedProduct =
                  fav.kind === 'favorite_product'
                    ? products.find((p) => p.id === fav.refId) ?? null
                    : null;
                const displayImage = matchedCombo?.image || matchedProduct?.image || fav.image;
                const displayPrice = matchedCombo?.price ?? matchedProduct?.price;

                return (
                  <article
                    key={fav.id}
                    className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/55 overflow-hidden flex flex-col justify-between shadow-xs"
                  >
                    <div>
                      <div className="aspect-[4/3] w-full bg-[#EEDFC5] overflow-hidden relative">
                        {displayImage ? (
                          <img
                            src={displayImage}
                            alt={fav.title}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs text-[#3E2822]/60">
                            Sản phẩm Orion Việt Nam
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => onDeleteSavedItem(fav.id)}
                          aria-label={`Bỏ yêu thích ${fav.title}`}
                          title="Bỏ khỏi yêu thích"
                          className="absolute top-2.5 right-2.5 min-w-[38px] min-h-[38px] flex items-center justify-center rounded-full bg-[#FFFBF2]/95 border border-[#CFA75B]/60 text-[#8C1D2B] hover:bg-[#8C1D2B] hover:text-[#FFF6E5] transition-colors cursor-pointer"
                        >
                          <Heart className="w-4 h-4 fill-current" />
                        </button>
                      </div>

                      <div className="p-4 space-y-1.5">
                        <p className="text-[11px] font-medium text-[#3E2822]/65">
                          {fav.subtitle ||
                            (fav.kind === 'favorite_combo' ? 'Combo Tết 2027' : 'Sản phẩm Orion')}
                        </p>
                        <h2 className="font-display text-lg font-bold text-[#3E2822]">
                          {matchedCombo?.name || matchedProduct?.name || fav.title}
                        </h2>
                        {typeof displayPrice === 'number' && (
                          <p className="text-sm font-bold text-[#8C1D2B] tabular-nums">
                            {formatVND(displayPrice)}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="px-4 pb-4 flex items-center gap-2">
                      {(matchedCombo || matchedProduct) && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              matchedCombo
                                ? onBuyComboNow(matchedCombo)
                                : onBuyProductNow(matchedProduct!)
                            }
                            className="flex-1 py-2 px-3 rounded-xl bg-[#8C1D2B] text-[#FFF6E5] text-xs font-semibold hover:bg-[#731521] min-h-[42px] cursor-pointer"
                          >
                            Mua ngay
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              matchedCombo
                                ? onSelectCombo(matchedCombo)
                                : onSelectProduct(matchedProduct!)
                            }
                            className="py-2 px-3 rounded-xl border border-[#CFA75B]/60 text-xs font-semibold text-[#3E2822] hover:border-[#8C1D2B] min-h-[42px] cursor-pointer"
                          >
                            Chi tiết
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              matchedCombo
                                ? onAddCombo(matchedCombo)
                                : onAddProduct(matchedProduct!)
                            }
                            aria-label={`Thêm ${fav.title} vào giỏ`}
                            className="p-2 rounded-xl border border-[#CFA75B]/60 text-[#3E2822] hover:border-[#8C1D2B] min-w-[42px] min-h-[42px] flex items-center justify-center cursor-pointer"
                          >
                            <ShoppingBag className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Saved Calligraphy & Couplets */}
      {activeTab === 'calligraphy-couplets' && (
        <div className="space-y-8">
          {/* Saved Ông Đồ Calligraphy */}
          <div className="space-y-4">
            <h2 className="font-display text-xl sm:text-2xl font-bold tet-gold-text">
              Chữ Ông Đồ đã xin ({savedCalligraphy.length})
            </h2>
            {savedCalligraphy.length === 0 ? (
              <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/50 p-6 text-sm text-[#3E2822]/75">
                Bạn chưa lưu chữ nào từ Ông Đồ. Khi mở Ông Đồ ở trang chủ, nhấn{' '}
                <strong>“Lưu chữ đã xin”</strong> để giữ lại tại đây.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {savedCalligraphy.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/55 p-4 sm:p-5 flex gap-3 sm:gap-4 items-start justify-between"
                  >
                    <div className="flex gap-3 sm:gap-4 min-w-0">
                      <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-b from-[#6E1423] to-[#8C1D2B] border-2 border-[#D4AF37] flex items-center justify-center shrink-0">
                        <span className="font-display italic font-bold text-xl sm:text-2xl text-[#FFF6E5]">
                          {item.title}
                        </span>
                      </div>
                      <div className="space-y-1 min-w-0">
                        <p className="text-xs font-semibold text-[#8C1D2B]">{item.subtitle}</p>
                        <p className="text-xs sm:text-sm text-[#3E2822]/85 leading-relaxed">
                          {item.content}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleCopyText(item.id, `${item.title} — ${item.content || ''}`)}
                        aria-label="Sao chép lời chúc chữ"
                        className="p-2 rounded-lg bg-[#F8EFDF] border border-[#CFA75B]/50 text-[#3E2822] hover:border-[#8C1D2B] cursor-pointer"
                      >
                        {copiedId === item.id ? (
                          <Check className="w-3.5 h-3.5 text-[#1F3D2B]" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSavedItem(item.id)}
                        aria-label="Xóa chữ đã lưu"
                        className="p-2 rounded-lg text-[#3E2822]/60 hover:text-[#8C1D2B] hover:bg-[#8C1D2B]/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Saved & Curated Couplets */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl sm:text-2xl font-bold tet-gold-text">
                Kho Câu đối Tết Đinh Mùi 2027 (Đã lưu: {savedCouplets.length})
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {CURATED_COUPLETS.map((couplet) => {
                const existing = savedCouplets.find((s) => s.refId === couplet.id);
                const isSaved = Boolean(existing);

                return (
                  <article
                    key={couplet.id}
                    className={`rounded-2xl bg-[#FFFBF2] border p-5 flex flex-col justify-between gap-3 ${
                      isSaved ? 'border-[#8C1D2B]/65 ring-1 ring-[#D4AF37]/40' : 'border-[#CFA75B]/50'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1F3D2B] flex items-center gap-1.5">
                        <ScrollText className="w-3.5 h-3.5" />
                        <span>{couplet.subtitle}</span>
                      </p>
                      <p className="font-display text-lg font-bold text-[#8C1D2B] leading-snug">
                        “{couplet.text}”
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#CFA75B]/30">
                      <button
                        type="button"
                        onClick={() => onToggleSavedCouplet(couplet)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors min-h-[36px] cursor-pointer ${
                          isSaved
                            ? 'bg-[#8C1D2B] text-[#FFF6E5]'
                            : 'bg-[#F8EFDF] border border-[#CFA75B]/60 text-[#3E2822] hover:border-[#8C1D2B]'
                        }`}
                      >
                        <BookmarkCheck className="w-3.5 h-3.5" />
                        <span>{isSaved ? 'Đã lưu câu đối' : 'Lưu câu đối'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopyText(couplet.id, couplet.text)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFFDF8] border border-[#CFA75B]/50 text-xs font-medium text-[#3E2822] hover:border-[#8C1D2B] min-h-[36px] cursor-pointer"
                      >
                        {copiedId === couplet.id ? (
                          <Check className="w-3.5 h-3.5 text-[#1F3D2B]" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>{copiedId === couplet.id ? 'Đã chép' : 'Sao chép'}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: QR Wishes & Fortune Readings */}
      {activeTab === 'wishes-fortune' && (
        <div className="space-y-8">
          {/* Created QR Greetings */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl sm:text-2xl font-bold tet-gold-text">
                Lời chúc QR đã tạo ({savedQrGreetings.length})
              </h2>
              <button
                type="button"
                onClick={onOpenCreateGreeting}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl tet-gold-btn text-xs font-semibold min-h-[38px] cursor-pointer"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>Viết lời chúc &amp; Tạo QR mới</span>
              </button>
            </div>

            {savedQrGreetings.length === 0 ? (
              <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/50 p-6 text-sm text-[#3E2822]/75">
                Khi bạn tạo bao lì xì QR ở trạng thái đã đăng nhập, lời chúc sẽ tự động được lưu
                tại đây để dễ dàng sao chép link gửi lại người thân.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {savedQrGreetings.map((gr) => {
                  const shortCode = formatGiftCodeDisplay(gr.refId);
                  const shareUrl = `${SITE_ORIGIN}/?token=${encodeURIComponent(shortCode)}`;
                  let slot: number | undefined;
                  try {
                    if (gr.metaJson) {
                      const parsed = JSON.parse(gr.metaJson) as { envelopeSlot?: number };
                      slot = parsed.envelopeSlot;
                    }
                  } catch {
                    slot = undefined;
                  }

                  return (
                    <article
                      key={gr.id}
                      className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/55 p-4 sm:p-5 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-[#8C1D2B] break-words">{gr.title}</p>
                          <p className="font-mono text-[11px] text-[#3E2822]/75">
                            Mã: <strong className="text-[#6E1423] tracking-wider">{shortCode}</strong>
                            {slot ? ` · Bao #${slot}` : ''}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteSavedItem(gr.id)}
                          aria-label="Xóa lời chúc khỏi danh sách đã lưu"
                          className="p-2 rounded-lg text-[#3E2822]/60 hover:text-[#8C1D2B] shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {gr.content && (
                        <p className="text-sm text-[#3E2822] italic bg-[#F8EFDF] rounded-xl p-3 border border-[#CFA75B]/35 break-words">
                          “{gr.content}”
                        </p>
                      )}

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenOnTree(gr.refId, slot)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#8C1D2B] text-[#FFF6E5] text-xs font-semibold hover:bg-[#731521] cursor-pointer"
                        >
                          <Gift className="w-3.5 h-3.5" />
                          <span>Mở trên Cây Đào</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopyText(gr.id, shareUrl)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/60 text-xs font-semibold text-[#3E2822] hover:border-[#8C1D2B] cursor-pointer"
                        >
                          {copiedId === gr.id ? (
                            <Check className="w-3.5 h-3.5 text-[#1F3D2B]" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>{copiedId === gr.id ? 'Đã chép link' : 'Sao chép link'}</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Saved 2027 Fortune Readings */}
          <div className="space-y-4">
            <h2 className="font-display text-xl sm:text-2xl font-bold tet-gold-text">
              Lá số Thầy Luận Xuân 2027 đã lưu ({savedFortunes.length})
            </h2>
            {savedFortunes.length === 0 ? (
              <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/50 p-6 text-sm text-[#3E2822]/75">
                Khi bạn xem luận giải đầu năm cùng Thầy Luận Xuân và bấm{' '}
                <strong>“Lưu lịch sử luận giải”</strong>, bản tóm tắt lá số sẽ được lưu lại ở đây.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {savedFortunes.map((ft) => (
                  <article
                    key={ft.id}
                    className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/55 p-5 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-[#1F3D2B] flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>{ft.subtitle}</span>
                        </p>
                        <h3 className="font-display text-lg font-bold text-[#3E2822] mt-0.5">
                          {ft.title}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteSavedItem(ft.id)}
                        aria-label="Xóa lá số đã lưu"
                        className="p-1.5 rounded-lg text-[#3E2822]/60 hover:text-[#8C1D2B] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {ft.content && (
                      <p className="text-xs sm:text-sm text-[#3E2822]/85 leading-relaxed whitespace-pre-line">
                        {ft.content}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
