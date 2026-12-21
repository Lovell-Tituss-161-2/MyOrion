import { useCallback, useEffect, useState } from 'react';
import { signOut, type User } from 'firebase/auth';
import {
  CheckCircle2,
  Clock,
  ClipboardList,
  LogOut,
  MapPin,
  Package,
  RefreshCw,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { auth } from '../firebase/client';
import { fetchUserOrders, timestampToMillis } from '../services/firestoreService';
import type { OrderRecord, OrderStatus } from '../types/campaign';
import { formatVND, ORDER_STATUS_META } from '../utils/logic';

interface MyOrdersViewProps {
  user: User | null;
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
      return <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
  }
}

export function MyOrdersView({ user, onRequestAuth, onExploreCombos }: MyOrdersViewProps) {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const list = await fetchUserOrders(user.uid);
      setOrders(list);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Không thể tải danh sách đơn hàng của bạn.'
      );
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadOrders();
    } else {
      setOrders([]);
    }
  }, [user, loadOrders]);

  if (!user) {
    return (
      <section className="max-w-lg mx-auto px-4 py-16">
        <div className="rounded-3xl bg-[#FFFBF2] border border-[#CFA75B]/55 p-8 text-center shadow-sm space-y-5">
          <ClipboardList className="w-10 h-10 text-[#8C1D2B] mx-auto" aria-hidden="true" />
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#3E2822]">
            Đơn hàng của tôi
          </h1>
          <p className="text-sm text-[#3E2822]/80 leading-relaxed">
            Vui lòng đăng nhập tài khoản bạn đã dùng khi đặt hàng COD để theo dõi trạng thái xử lý
            và chi tiết từng đơn.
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

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-14 space-y-5 sm:space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 sm:pb-6 border-b border-[#D4AF37]/35">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E8CA68] break-all sm:break-normal">
            Tài khoản: {user.email}
          </p>
          <h1 className="mt-1.5 font-display text-2xl sm:text-4xl font-bold tet-gold-text">
            Đơn hàng của tôi
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={loadOrders}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FFFBF2] border border-[#CFA75B]/60 text-xs font-semibold text-[#3E2822] hover:border-[#8C1D2B] min-h-[40px] cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Làm mới</span>
          </button>
          <button
            type="button"
            onClick={() => signOut(auth)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4B0B17]/80 border border-[#D4AF37]/60 text-xs font-semibold text-[#FFF6E5] hover:border-[#F5DE93] min-h-[40px] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl bg-[#FFFBF2] border border-[#8C1D2B]/40 p-4 text-sm text-[#8C1D2B]"
        >
          {error}
        </div>
      )}

      {loading ? (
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
                    <p className="font-mono text-sm font-bold text-[#8C1D2B]">{order.orderCode}</p>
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
    </section>
  );
}
