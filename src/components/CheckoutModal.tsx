import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { CheckCircle2, ClipboardList, MapPin, Phone, ShoppingBag, Truck, User as UserIcon, X } from 'lucide-react';
import { createCodOrder } from '../services/firestoreService';
import type { OrderItem, OrderRecord } from '../types/campaign';
import { formatVND, validateShippingInfo } from '../utils/logic';

interface CheckoutModalProps {
  isOpen: boolean;
  user: User | null;
  items: OrderItem[];
  sourceMode: 'cart' | 'buy-now';
  onClose: () => void;
  onOrderCreated: (order: OrderRecord, sourceMode: 'cart' | 'buy-now') => void;
  onViewMyOrders: () => void;
}

export function CheckoutModal({
  isOpen,
  user,
  items,
  sourceMode,
  onClose,
  onOrderCreated,
  onViewMyOrders,
}: CheckoutModalProps) {
  const [recipientName, setRecipientName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    recipientName?: string;
    phone?: string;
    address?: string;
    note?: string;
  }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (isOpen && user?.displayName && !recipientName) {
      setRecipientName(user.displayName);
    }
  }, [isOpen, user?.displayName, recipientName]);

  if (!isOpen || !user) return null;

  const totalAmount = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const totalQty = items.reduce((sum, i) => sum + i.quantity, 0);

  const handleClose = () => {
    setConfirmedOrder(null);
    setSubmitError(null);
    setFieldErrors({});
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validation = validateShippingInfo({
      recipientName,
      phone,
      address,
      note,
    });
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }
    if (items.length === 0) {
      setSubmitError('Không có sản phẩm nào trong đơn hàng.');
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const created = await createCodOrder({
        userId: user.uid,
        userEmail: user.email || '',
        items,
        shippingInfo: {
          recipientName: recipientName.trim(),
          phone: phone.trim(),
          address: address.trim(),
          note: note.trim() || undefined,
        },
      });
      setConfirmedOrder(created);
      onOrderCreated(created, sourceMode);
    } catch (err) {
      const raw = err instanceof Error ? err.message : 'Không thể tạo đơn hàng lúc này.';
      setSubmitError(
        raw.includes('permission') || raw.includes('PERMISSION_DENIED')
          ? 'Không đủ quyền lưu đơn hàng. Vui lòng kiểm tra lại phiên đăng nhập.'
          : raw
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Thông tin giao hàng COD"
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-[#1C070B]/75 backdrop-blur-xs overflow-y-auto"
    >
      <div className="relative w-full max-w-2xl rounded-2xl sm:rounded-3xl bg-[#FFFBF2] border border-[#CFA75B]/75 p-4 sm:p-8 shadow-2xl my-auto max-h-[92dvh] overflow-y-auto">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Đóng cửa sổ đặt hàng"
          className="absolute top-3 right-3 sm:top-4 sm:right-4 p-2 rounded-full text-[#3E2822]/70 hover:bg-[#F4E6CE] hover:text-[#3E2822] min-w-[40px] min-h-[40px] flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {confirmedOrder ? (
          <div className="py-4 text-center space-y-5">
            <div className="w-14 h-14 rounded-2xl bg-[#315B48]/12 border border-[#315B48]/35 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8 text-[#315B48]" />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#315B48]">
                Đặt hàng COD thành công
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#3E2822]">
                Cảm ơn bạn đã đặt quà Tết MyOrion
              </h2>
              <p className="text-sm text-[#3E2822]/80">
                Mã đơn hàng của bạn:{' '}
                <strong className="text-[#8C1D2B] font-mono">{confirmedOrder.orderCode}</strong>
              </p>
            </div>

            <div className="rounded-2xl bg-[#F8EFDF] border border-[#CFA75B]/50 p-4 text-left text-xs sm:text-sm space-y-2 max-w-md mx-auto">
              <div className="flex justify-between gap-2">
                <span className="text-[#3E2822]/70">Người nhận:</span>
                <span className="font-semibold text-[#3E2822]">
                  {confirmedOrder.shippingInfo.recipientName}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#3E2822]/70">Điện thoại:</span>
                <span className="font-semibold text-[#3E2822] tabular-nums">
                  {confirmedOrder.shippingInfo.phone}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#3E2822]/70">Thanh toán:</span>
                <span className="font-semibold text-[#315B48]">Tiền mặt khi nhận hàng (COD)</span>
              </div>
              <div className="flex justify-between gap-2 pt-2 border-t border-[#CFA75B]/35">
                <span className="font-semibold text-[#3E2822]">Tổng thanh toán:</span>
                <span className="font-bold text-[#8C1D2B] tabular-nums">
                  {formatVND(confirmedOrder.totalAmount)}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto pt-1">
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  onViewMyOrders();
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#8C1D2B] text-[#FFF6E5] text-sm font-semibold hover:bg-[#731521] transition-colors min-h-[44px] cursor-pointer"
              >
                <ClipboardList className="w-4 h-4" />
                <span>Xem đơn hàng của tôi</span>
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 py-3 px-4 rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/65 text-sm font-semibold text-[#3E2822] hover:border-[#8C1D2B] transition-colors min-h-[44px] cursor-pointer"
              >
                Tiếp tục khám phá
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8C1D2B]">
                Đặt hàng trực tiếp · Thanh toán COD
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#3E2822]">
                Thông tin giao hàng
              </h2>
              <p className="mt-1 text-xs text-[#3E2822]/70">
                Tài khoản đặt đơn: <span className="font-semibold text-[#3E2822]">{user.email}</span>
              </p>
            </div>

            {/* Order Items Recap */}
            <div className="rounded-2xl bg-[#F8EFDF] border border-[#CFA75B]/50 p-4 space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-[#3E2822]/75">
                <span className="inline-flex items-center gap-1.5">
                  <ShoppingBag className="w-3.5 h-3.5 text-[#8C1D2B]" />
                  <span>Sản phẩm ({totalQty})</span>
                </span>
                <span className="inline-flex items-center gap-1 text-[#315B48]">
                  <Truck className="w-3.5 h-3.5" />
                  <span>COD khi nhận hàng</span>
                </span>
              </div>
              <div className="divide-y divide-[#CFA75B]/30 max-h-40 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="py-2 flex items-center justify-between gap-3 text-xs sm:text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[#3E2822] truncate">{item.name}</p>
                      <p className="text-[11px] text-[#3E2822]/65 tabular-nums">
                        {formatVND(item.price)} × {item.quantity}
                      </p>
                    </div>
                    <span className="font-bold text-[#8C1D2B] tabular-nums shrink-0">
                      {formatVND(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="pt-2 border-t border-[#CFA75B]/45 flex items-center justify-between">
                <span className="text-sm font-bold text-[#3E2822]">Tổng thanh toán (COD)</span>
                <span className="text-lg font-bold text-[#8C1D2B] tabular-nums">
                  {formatVND(totalAmount)}
                </span>
              </div>
            </div>

            {/* Shipping Form */}
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#3E2822] mb-1">
                    Họ tên người nhận <span className="text-[#8C1D2B]">*</span>
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-[#3E2822]/45 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      placeholder="Nguyễn Văn A"
                      className="w-full rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/60 pl-9 pr-3 py-2.5 text-sm text-[#3E2822] focus:outline-none focus:border-[#8C1D2B]"
                    />
                  </div>
                  {fieldErrors.recipientName && (
                    <p className="mt-1 text-xs text-[#8C1D2B]">{fieldErrors.recipientName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3E2822] mb-1">
                    Số điện thoại <span className="text-[#8C1D2B]">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#3E2822]/45 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0912 345 678"
                      className="w-full rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/60 pl-9 pr-3 py-2.5 text-sm text-[#3E2822] focus:outline-none focus:border-[#8C1D2B]"
                    />
                  </div>
                  {fieldErrors.phone && (
                    <p className="mt-1 text-xs text-[#8C1D2B]">{fieldErrors.phone}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3E2822] mb-1">
                  Địa chỉ giao hàng <span className="text-[#8C1D2B]">*</span>
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#3E2822]/45 absolute left-3 top-3" />
                  <textarea
                    rows={2}
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố..."
                    className="w-full rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/60 pl-9 pr-3 py-2 text-sm text-[#3E2822] focus:outline-none focus:border-[#8C1D2B]"
                  />
                </div>
                {fieldErrors.address && (
                  <p className="mt-1 text-xs text-[#8C1D2B]">{fieldErrors.address}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3E2822] mb-1">
                  Ghi chú đơn hàng (tùy chọn)
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Ví dụ: Giao giờ hành chính, gọi trước khi đến..."
                  className="w-full rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/60 px-3 py-2 text-sm text-[#3E2822] focus:outline-none focus:border-[#8C1D2B]"
                />
                {fieldErrors.note && (
                  <p className="mt-1 text-xs text-[#8C1D2B]">{fieldErrors.note}</p>
                )}
              </div>

              {submitError && (
                <p
                  role="alert"
                  className="rounded-xl bg-[#8C1D2B]/10 border border-[#8C1D2B]/30 px-3 py-2 text-xs text-[#8C1D2B]"
                >
                  {submitError}
                </p>
              )}

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={handleClose}
                  className="sm:w-36 py-3 px-4 rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/65 text-xs font-semibold text-[#3E2822] hover:border-[#8C1D2B] min-h-[44px] cursor-pointer"
                >
                  Quay lại
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 px-5 rounded-xl bg-[#8C1D2B] text-[#FFF6E5] text-sm font-semibold hover:bg-[#731521] transition-colors min-h-[46px] disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Đang gửi đơn hàng...' : `Xác nhận đặt đơn COD (${formatVND(totalAmount)})`}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
