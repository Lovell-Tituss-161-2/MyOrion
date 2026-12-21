import { useEffect, useState } from 'react';
import { ArrowLeft, Check, Copy, Download, Gift, QrCode, Send, Sparkles } from 'lucide-react';
import { TREE_ENVELOPE_NODES } from '../data/seedData';
import { createOrClaimGreeting, lookupGiftToken } from '../services/firestoreService';
import type { CardTemplateId, Combo, GiftToken, Greeting } from '../types/campaign';
import { formatGiftCodeDisplay, validateGreetingInput } from '../utils/logic';
import { generateBrandedQrCardDataUrl } from '../utils/qrCard';
import { SITE_ORIGIN } from '../utils/seo';

interface CreateGreetingViewProps {
  combos: Combo[];
  isSignedIn?: boolean;
  initialToken?: string;
  initialSlot?: number;
  initialReceiverName?: string;
  initialMessage?: string;
  onBackHome: () => void;
  onOpenOnTree: (token: string, slot: number) => void;
  onOpenSavedWishes?: () => void;
  onGreetingCreated?: (
    token: string,
    greetingInfo?: {
      comboId: string;
      senderName: string;
      receiverName: string;
      message: string;
      envelopeSlot: number;
    }
  ) => void;
}

const CARD_TEMPLATES: Array<{
  id: CardTemplateId;
  name: string;
  desc: string;
  swatch: string;
}> = [
  { id: 'phuc-son-do', name: 'Phúc Son Đỏ', desc: 'Đỏ son & vàng kim truyền thống', swatch: '#8E292E' },
  { id: 'loc-ngoc-bich', name: 'Lộc Ngọc Bích', desc: 'Xanh lộc tươi mới đầu xuân', swatch: '#315B48' },
  { id: 'tho-hoang-kim', name: 'Thọ Hoàng Kim', desc: 'Nâu trầm ấm áp kính chúc', swatch: '#49372C' },
  { id: 'dao-xuan-hong', name: 'Đào Xuân Hồng', desc: 'Đỏ thắm & sắc hoa đào', swatch: '#6F2229' },
];

export function CreateGreetingView({
  combos,
  isSignedIn = false,
  initialToken,
  initialSlot,
  initialReceiverName,
  initialMessage,
  onBackHome,
  onOpenOnTree,
  onOpenSavedWishes,
  onGreetingCreated,
}: CreateGreetingViewProps) {
  const [comboId, setComboId] = useState(combos[0]?.id ?? 'phuc-sum-vay');
  const [senderName, setSenderName] = useState('');
  const [receiverName, setReceiverName] = useState(initialReceiverName ?? '');
  const [message, setMessage] = useState(initialMessage ?? '');
  const [cardTemplate, setCardTemplate] = useState<CardTemplateId>('phuc-son-do');
  const [envelopeSlot, setEnvelopeSlot] = useState<number>(initialSlot ?? 2);
  const [claimToken, setClaimToken] = useState(initialToken ?? '');

  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [createdResult, setCreatedResult] = useState<{
    token: string;
    displayCode: string;
    greeting: Greeting;
    giftToken: GiftToken;
    qrDataUrl: string;
  } | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // If an initialToken was passed (e.g. from scanning a physical box QR), inspect its state
  useEffect(() => {
    if (!initialToken) return;
    let active = true;
    lookupGiftToken(initialToken).then(({ tokenDoc, greeting }) => {
      if (!active) return;
      if (tokenDoc && (tokenDoc.status === 'has_greeting' || tokenDoc.status === 'opened') && greeting) {
        // Already has a greeting -> jump to open it on the tree
        onOpenOnTree(tokenDoc.token, tokenDoc.envelopeSlot);
      } else if (tokenDoc && tokenDoc.status === 'activated') {
        setClaimToken(tokenDoc.token);
        setComboId(tokenDoc.comboId);
        setEnvelopeSlot(tokenDoc.envelopeSlot);
      }
    });
    return () => {
      active = false;
    };
  }, [initialToken, onOpenOnTree]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const validation = validateGreetingInput({
      senderName,
      receiverName,
      message,
      cardTemplate,
    });
    if (!validation.valid) {
      setFormErrors(validation.errors as Record<string, string>);
      return;
    }
    setFormErrors({});
    setSubmitting(true);

    try {
      const result = await createOrClaimGreeting({
        existingToken: claimToken.trim() || undefined,
        comboId,
        senderName,
        receiverName,
        message,
        cardTemplate,
        envelopeSlot,
      });

      const displayCode = formatGiftCodeDisplay(result.token);
      const receiverUrl = `${SITE_ORIGIN}/?token=${encodeURIComponent(displayCode)}`;
      const qrDataUrl = await generateBrandedQrCardDataUrl({
        url: receiverUrl,
        displayCode,
      });

      setCreatedResult({
        ...result,
        displayCode,
        qrDataUrl,
      });
      onGreetingCreated?.(result.token, {
        comboId: result.greeting.comboId,
        senderName: result.greeting.senderName,
        receiverName: result.greeting.receiverName,
        message: result.greeting.message,
        envelopeSlot: result.giftToken.envelopeSlot,
      });
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Không thể lưu lời chúc lúc này. Vui lòng thử lại.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const receiverUrl = createdResult
    ? `${SITE_ORIGIN}/?token=${encodeURIComponent(createdResult.displayCode)}`
    : '';

  const handleCopy = async () => {
    if (!receiverUrl) return;
    try {
      await navigator.clipboard.writeText(receiverUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // ignore
    }
  };

  const handleCopyCode = async () => {
    if (!createdResult?.displayCode) return;
    try {
      await navigator.clipboard.writeText(createdResult.displayCode);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2200);
    } catch {
      // ignore
    }
  };

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-12">
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#F5DE93] hover:text-[#FFF6E5] transition-colors mb-4 sm:mb-6 min-h-[40px] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Quay lại Cây Đào Yêu Thương</span>
      </button>

      <div className="bg-[#FFFBF2] border border-[#CFA75B]/55 rounded-3xl p-4 sm:p-10 shadow-sm">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#8E292E]">
            Tính năng đặc biệt · Cây Đào Yêu Thương
          </p>
          <h1 className="mt-1.5 font-display text-2xl sm:text-4xl font-bold text-[#49372C]">
            Gửi lời chúc &amp; Tạo mã QR bao lì xì
          </h1>
          <p className="mt-2 sm:mt-2.5 text-sm sm:text-base text-[#49372C]/80 leading-relaxed">
            Mỗi lời chúc được bảo mật bằng mã token ngẫu nhiên và treo lên một bao lì xì trên Cây
            Đào Yêu Thương. Người nhận chỉ cần quét QR hoặc nhập mã để đón cơn gió xuân mở bao lì
            xì riêng của bạn.
          </p>
        </div>

        {createdResult ? (
          <div className="mt-6 sm:mt-8 grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-center pt-5 sm:pt-6 border-t border-[#CFA75B]/35">
            <div className="md:col-span-5 flex flex-col items-center bg-[#F8EFDF] rounded-2xl p-4 sm:p-6 border border-[#CFA75B]/60">
              <img
                src={createdResult.qrDataUrl}
                alt={`Thẻ QR lời chúc Tết mã ${createdResult.displayCode}`}
                className="w-52 sm:w-64 h-auto rounded-2xl shadow-md border border-[#CFA75B]/50"
              />
              <p className="mt-3 text-xs font-medium text-[#49372C]/75 text-center">
                Mã nhận quà (không phân biệt hoa/thường khi nhập)
              </p>
              <div className="mt-1 inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-[#6E1423] border border-[#D4AF37]/80 max-w-full">
                <span className="font-mono text-sm sm:text-base font-bold text-[#FDE8A2] tracking-[0.16em] sm:tracking-[0.22em] break-all">
                  {createdResult.displayCode}
                </span>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  aria-label="Sao chép mã ngắn"
                  className="p-1 rounded-md text-[#FDE8A2]/85 hover:bg-white/10 transition-colors cursor-pointer"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
              <a
                href={createdResult.qrDataUrl}
                download={`qr-myorion-${createdResult.displayCode}.png`}
                className="mt-3.5 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#CFA75B] text-[#49372C] text-xs font-semibold hover:bg-[#d8b46d] transition-colors min-h-[42px]"
              >
                <Download className="w-4 h-4" />
                <span>Tải ảnh QR kèm mã</span>
              </a>
            </div>

            <div className="md:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#315B48]">
                <Sparkles className="w-4 h-4" />
                <span>Lời chúc đã được treo lên bao lì xì số {createdResult.giftToken.envelopeSlot}</span>
              </div>

              <div className="rounded-2xl bg-[#F8EFDF] border border-[#CFA75B]/40 p-5 space-y-2">
                <p className="text-xs text-[#49372C]/70">
                  Từ <strong>{createdResult.greeting.senderName}</strong> gửi tới{' '}
                  <strong>{createdResult.greeting.receiverName}</strong>
                </p>
                <p className="text-sm sm:text-base text-[#49372C] italic">
                  “{createdResult.greeting.message}”
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#49372C]/75 mb-1.5">
                  Đường dẫn mở bao lì xì cho người nhận
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    readOnly
                    value={receiverUrl}
                    className="flex-1 min-w-0 rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/50 px-3 py-2.5 text-xs text-[#49372C] font-mono"
                  />
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FFFBF2] border border-[#8E292E]/40 text-[#8E292E] text-xs font-semibold hover:bg-[#8E292E]/5 transition-colors whitespace-nowrap min-h-[42px]"
                  >
                    {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedLink ? 'Đã sao chép' : 'Sao chép link'}</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2.5 sm:gap-3 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    onOpenOnTree(createdResult.token, createdResult.giftToken.envelopeSlot)
                  }
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#8E292E] text-[#FFFBF2] text-sm font-medium hover:bg-[#761F24] transition-colors min-h-[44px]"
                >
                  <Gift className="w-4 h-4" />
                  <span>Mở thử trên Cây Đào Yêu Thương</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCreatedResult(null);
                    setSenderName('');
                    setReceiverName('');
                    setMessage('');
                    setClaimToken('');
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/50 text-[#49372C] text-sm font-medium hover:border-[#8E292E] transition-colors min-h-[44px] cursor-pointer"
                >
                  <span>Viết thêm lời chúc khác</span>
                </button>
                {isSignedIn && onOpenSavedWishes && (
                  <button
                    type="button"
                    onClick={onOpenSavedWishes}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#FFFDF8] border border-[#315B48]/45 text-[#315B48] text-sm font-semibold hover:bg-[#315B48] hover:text-[#FFFBF2] transition-colors min-h-[44px] cursor-pointer"
                  >
                    <span>Xem trong Lời chúc đã lưu</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-6 pt-6 border-t border-[#CFA75B]/35">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="greeting-combo"
                  className="block text-xs font-semibold text-[#49372C] mb-1.5"
                >
                  Combo quà Tết đi kèm
                </label>
                <select
                  id="greeting-combo"
                  value={comboId}
                  onChange={(e) => setComboId(e.target.value)}
                  className="w-full rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/55 px-3.5 py-2.5 text-sm text-[#49372C] focus:outline-none focus:border-[#8E292E]"
                >
                  {combos.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.lineLabel})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="greeting-claim-token"
                  className="block text-xs font-semibold text-[#49372C] mb-1.5"
                >
                  Mã thẻ QR có sẵn trong hộp quà (nếu có)
                </label>
                <div className="relative">
                  <QrCode className="w-4 h-4 text-[#8E292E]/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="greeting-claim-token"
                    type="text"
                    value={claimToken}
                    onChange={(e) => setClaimToken(e.target.value)}
                    placeholder="Nhập mã 6 ký tự (vd: A7K9M2) hoặc để trống"
                    className="w-full rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/55 pl-10 pr-3.5 py-2.5 text-sm text-[#49372C] placeholder:text-[#49372C]/55 focus:outline-none focus:border-[#8E292E]"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="greeting-sender"
                  className="block text-xs font-semibold text-[#49372C] mb-1.5"
                >
                  Tên người gửi *
                </label>
                <input
                  id="greeting-sender"
                  type="text"
                  maxLength={80}
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Ví dụ: Con gái Minh Anh"
                  className="w-full rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/55 px-3.5 py-2.5 text-sm text-[#49372C] focus:outline-none focus:border-[#8E292E]"
                />
                {formErrors.senderName && (
                  <p className="mt-1 text-xs text-[#8E292E]">{formErrors.senderName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="greeting-receiver"
                  className="block text-xs font-semibold text-[#49372C] mb-1.5"
                >
                  Tên người nhận *
                </label>
                <input
                  id="greeting-receiver"
                  type="text"
                  maxLength={80}
                  value={receiverName}
                  onChange={(e) => setReceiverName(e.target.value)}
                  placeholder="Ví dụ: Bố Mẹ yêu quý"
                  className="w-full rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/55 px-3.5 py-2.5 text-sm text-[#49372C] focus:outline-none focus:border-[#8E292E]"
                />
                {formErrors.receiverName && (
                  <p className="mt-1 text-xs text-[#8E292E]">{formErrors.receiverName}</p>
                )}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="greeting-message" className="text-xs font-semibold text-[#49372C]">
                  Lời chúc Tết riêng *
                </label>
                <span className="text-xs text-[#49372C]/65 tabular-nums">
                  {message.length}/600
                </span>
              </div>
              <textarea
                id="greeting-message"
                rows={4}
                maxLength={600}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Viết những điều chân thành nhất bạn muốn gửi gắm trong dịp Xuân Đinh Mùi 2027..."
                className="w-full rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/55 px-3.5 py-2.5 text-sm text-[#49372C] focus:outline-none focus:border-[#8E292E]"
              />
              {formErrors.message && (
                <p className="mt-1 text-xs text-[#8E292E]">{formErrors.message}</p>
              )}
            </div>

            {/* Card Template & Envelope Position */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8">
                <p className="text-xs font-semibold text-[#49372C] mb-2">Chọn mẫu thiệp lì xì</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {CARD_TEMPLATES.map((tpl) => {
                    const active = tpl.id === cardTemplate;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => setCardTemplate(tpl.id)}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          active
                            ? 'border-[#8E292E] bg-[#F8EFDF] ring-1 ring-[#8E292E]'
                            : 'border-[#CFA75B]/45 bg-[#FFFBF2] hover:border-[#8E292E]/50'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="block w-full h-3 rounded-md mb-2"
                          style={{ backgroundColor: tpl.swatch }}
                        />
                        <p className="text-xs font-semibold text-[#49372C]">{tpl.name}</p>
                        <p className="text-[11px] text-[#49372C]/70 mt-0.5 leading-snug">
                          {tpl.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-4">
                <label
                  htmlFor="greeting-slot"
                  className="block text-xs font-semibold text-[#49372C] mb-2"
                >
                  Vị trí bao lì xì trên Cây Đào
                </label>
                <select
                  id="greeting-slot"
                  value={envelopeSlot}
                  onChange={(e) => setEnvelopeSlot(Number(e.target.value))}
                  className="w-full rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/55 px-3.5 py-2.5 text-sm text-[#49372C] focus:outline-none focus:border-[#8E292E]"
                >
                  {TREE_ENVELOPE_NODES.map((n) => (
                    <option key={n.slot} value={n.slot}>
                      Nhánh số {n.slot} · {n.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {submitError && (
              <p role="alert" className="text-sm font-medium text-[#8E292E]">
                {submitError}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <p className="text-xs text-[#49372C]/70">
                Lời chúc được lưu an toàn trên Cloud Firestore; chỉ người sở hữu mã QR mới có thể
                mở đọc.
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#8E292E] text-[#FFFBF2] text-sm font-semibold hover:bg-[#761F24] transition-colors disabled:opacity-60 min-h-[44px]"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Đang tạo bao lì xì...' : 'Lưu lời chúc & Tạo QR'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
