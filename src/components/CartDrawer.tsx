import { Minus, Plus, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import type { CartItem } from '../types/campaign';
import { calculateCartTotals, formatVND } from '../utils/logic';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onCheckout: () => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
}: CartDrawerProps) {
  if (!isOpen) return null;

  const { totalItems, subtotal } = calculateCartTotals(items);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Giỏ hàng Orion Tết 2027"
      className="fixed inset-0 z-50 flex justify-end bg-[#2A1E17]/65"
    >
      <div className="w-full max-w-md bg-[#FFFBF2] h-full flex flex-col border-l border-[#CFA75B]/50 shadow-2xl">
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[#CFA75B]/35 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#8E292E]" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-[#49372C]">
              Giỏ hàng ({totalItems})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng giỏ hàng"
            className="p-2 rounded-full hover:bg-[#F8EFDF] text-[#49372C] min-w-[40px] min-h-[40px] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3 sm:space-y-4">
          {items.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <ShoppingBag className="w-10 h-10 text-[#CFA75B] mx-auto" aria-hidden="true" />
              <p className="text-sm text-[#49372C]/75">
                Giỏ hàng của bạn đang trống. Hãy chọn một combo quà Tết hoặc bánh kẹo Orion nhé!
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl bg-[#8E292E] text-[#FFFBF2] text-xs font-semibold min-h-[42px] cursor-pointer"
              >
                Tiếp tục mua sắm
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex gap-3 sm:gap-3.5 rounded-2xl bg-[#F8EFDF] border border-[#CFA75B]/40 p-3 sm:p-3.5"
              >
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.name}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover shrink-0 bg-[#EEDFC5]"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] text-[#49372C]/65 truncate">{item.subtitle}</p>
                  <p className="font-display font-bold text-sm text-[#49372C] truncate">
                    {item.name}
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#8E292E] tabular-nums">
                    {formatVND(item.price)}
                  </p>

                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <div className="inline-flex items-center rounded-lg border border-[#CFA75B]/60 bg-[#FFFBF2]">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, -1)}
                        aria-label={`Giảm số lượng ${item.name}`}
                        className="min-w-[36px] min-h-[36px] flex items-center justify-center text-[#49372C] hover:text-[#8E292E] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, 1)}
                        aria-label={`Tăng số lượng ${item.name}`}
                        className="min-w-[36px] min-h-[36px] flex items-center justify-center text-[#49372C] hover:text-[#8E292E] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      aria-label={`Xóa ${item.name}`}
                      className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#49372C]/65 hover:text-[#8E292E] hover:bg-[#FFFBF2]/70 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#CFA75B]/40 p-4 sm:p-6 bg-[#F8EFDF] space-y-3.5 sm:space-y-4">
            <div className="flex items-center justify-between text-base font-bold text-[#49372C]">
              <span>Tổng tạm tính</span>
              <span className="text-lg text-[#8E292E] tabular-nums">{formatVND(subtotal)}</span>
            </div>

            <p className="inline-flex items-center gap-1.5 text-xs text-[#315B48]">
              <Truck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Đặt hàng trực tiếp · Thanh toán tiền mặt khi nhận hàng (COD)</span>
            </p>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={onCheckout}
                className="w-full py-3 rounded-xl bg-[#8E292E] text-[#FFFBF2] text-sm font-semibold hover:bg-[#761F24] transition-colors min-h-[46px] cursor-pointer"
              >
                Chốt đơn / Thanh toán COD
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 px-3 rounded-xl bg-[#FFFBF2] border border-[#CFA75B]/60 text-xs font-semibold text-[#49372C] hover:border-[#8E292E] min-h-[40px] cursor-pointer"
              >
                Tiếp tục mua sắm
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
