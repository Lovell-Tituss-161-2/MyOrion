import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Gift, MessageCircleHeart, RotateCcw, Send, Sparkles, X } from 'lucide-react';
import {
  playChatReceiveSfx,
  playChatSendSfx,
  playModalOpenSfx,
  playSoftRemoveSfx,
} from '../utils/soundEngine';

type ChatRole = 'user' | 'assistant';

interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
}

interface AIChatWidgetProps {
  onNavigate?: (route: 'combos' | 'contact') => void;
}

const SESSION_STORAGE_KEY = 'myorion_ai_chat_v1';
const MAX_STORED_MESSAGES = 24;
const MAX_INPUT_CHARS = 500;

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Chào bạn! 🌸 Mình là trợ lý chọn quà Tết của MyOrion. Bạn đang tìm combo biếu gia đình, ông bà hay đồng nghiệp? Mình sẵn sàng gợi ý dòng Phúc – Lộc – Thọ phù hợp nhất!',
};

const QUICK_PROMPTS = [
  'Gợi ý quà biếu bố mẹ',
  'So sánh hộp giấy & hộp thiếc',
  'Đặt hàng & đổi trả thế nào?',
];

function createMessageId(): string {
  return `m_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function loadSessionMessages(): ChatMessage[] {
  if (typeof window === 'undefined') return [WELCOME_MESSAGE];
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return [WELCOME_MESSAGE];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [WELCOME_MESSAGE];
    const sanitized = parsed
      .filter(
        (item): item is ChatMessage =>
          typeof item === 'object' &&
          item !== null &&
          typeof (item as ChatMessage).id === 'string' &&
          ((item as ChatMessage).role === 'user' || (item as ChatMessage).role === 'assistant') &&
          typeof (item as ChatMessage).content === 'string' &&
          (item as ChatMessage).content.trim().length > 0
      )
      .slice(-MAX_STORED_MESSAGES);
    return sanitized.length > 0 ? sanitized : [WELCOME_MESSAGE];
  } catch {
    return [WELCOME_MESSAGE];
  }
}

function saveSessionMessages(messages: ChatMessage[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify(messages.slice(-MAX_STORED_MESSAGES))
    );
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function AIChatWidget({ onNavigate }: AIChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => loadSessionMessages());
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const listEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const activeAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    saveSessionMessages(messages);
  }, [messages]);

  useEffect(() => {
    if (!isOpen) return;
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, isOpen]);

  useEffect(() => {
    if (isOpen) {
      const timer = window.setTimeout(() => inputRef.current?.focus(), 180);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      activeAbortRef.current?.abort();
    };
  }, []);

  const handleResetChat = () => {
    activeAbortRef.current?.abort();
    playSoftRemoveSfx();
    setMessages([WELCOME_MESSAGE]);
    setErrorText(null);
    setLastFailedPrompt(null);
    setIsLoading(false);
    setInput('');
  };

  const sendConversationToApi = async (
    conversationMessages: ChatMessage[],
    retriedPrompt: string
  ) => {
    activeAbortRef.current?.abort();
    const controller = new AbortController();
    activeAbortRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), 25_000);

    // Drop leading assistant greeting so the first turn is always 'user'
    const firstUserIdx = conversationMessages.findIndex((m) => m.role === 'user');
    const apiMessages = (
      firstUserIdx >= 0 ? conversationMessages.slice(firstUserIdx) : conversationMessages.slice(-1)
    )
      .slice(-20)
      .map((m) => ({
        role: m.role,
        content: m.content,
      }));

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiMessages }),
        signal: controller.signal,
      });

      const contentType = (response.headers.get('content-type') || '').toLowerCase();
      const data = contentType.includes('application/json')
        ? ((await response.json().catch(() => ({}))) as {
            reply?: unknown;
            error?: unknown;
          })
        : {};

      if (!response.ok || typeof data.reply !== 'string' || !data.reply.trim()) {
        const msg =
          typeof data.error === 'string' && data.error.trim()
            ? data.error.trim()
            : !contentType.includes('application/json') &&
                (response.status === 404 || response.status === 405 || response.status === 200)
              ? 'Dịch vụ trợ lý AI chưa phản hồi đúng định dạng từ máy chủ. Bạn vui lòng thử lại sau hoặc ghé trang Liên hệ nhé!'
              : 'Trợ lý đang bận chút xíu, bạn thử gửi lại sau giây lát hoặc ghé trang Liên hệ nhé!';
        setErrorText(msg);
        setLastFailedPrompt(retriedPrompt);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: createMessageId(),
          role: 'assistant',
          content: (data.reply as string).trim(),
        },
      ]);
      setLastFailedPrompt(null);
      playChatReceiveSfx();
    } catch (err) {
      const isAborted = err instanceof Error && err.name === 'AbortError';
      setErrorText(
        isAborted
          ? 'Trợ lý phản hồi hơi lâu, bạn vui lòng bấm Thử lại nhé!'
          : 'Không kết nối được tới máy chủ tư vấn. Bạn vui lòng kiểm tra mạng và thử lại nhé.'
      );
      setLastFailedPrompt(retriedPrompt);
    } finally {
      window.clearTimeout(timeoutId);
      if (activeAbortRef.current === controller) {
        activeAbortRef.current = null;
      }
      setIsLoading(false);
    }
  };

  const handleSend = async (rawText?: string) => {
    const text = (rawText ?? input).trim();
    if (!text || isLoading) return;

    const clipped = text.slice(0, MAX_INPUT_CHARS);
    const userMessage: ChatMessage = {
      id: createMessageId(),
      role: 'user',
      content: clipped,
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput('');
    setErrorText(null);
    setLastFailedPrompt(null);
    setIsLoading(true);
    playChatSendSfx();

    await sendConversationToApi(nextMessages, clipped);
  };

  const handleRetry = async () => {
    if (isLoading || !lastFailedPrompt) return;
    setErrorText(null);
    setIsLoading(true);
    playChatSendSfx();
    await sendConversationToApi(messages, lastFailedPrompt);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void handleSend();
  };

  const showQuickPrompts = messages.length <= 1 && !isLoading;

  return (
    <>
      {/* Popup Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.section
            role="dialog"
            aria-label="Trợ lý tư vấn chọn quà Tết MyOrion"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="fixed bottom-[114px] sm:bottom-[144px] right-2.5 sm:right-5 z-50 w-[calc(100vw-20px)] sm:w-[360px] max-h-[min(520px,calc(100dvh-132px))] flex flex-col rounded-2xl overflow-hidden bg-[#FFF6E5] border border-[#D4AF37] shadow-[0_24px_60px_-14px_rgba(20,3,6,0.78)]"
          >
            {/* Header */}
            <div className="relative bg-gradient-to-r from-[#5B0E1D] via-[#6E1423] to-[#5B0E1D] px-4 py-3 border-b border-[#D4AF37]/70 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-full bg-gradient-to-b from-[#FCE79C] to-[#C99B26] border border-[#FFF6E5]/80 flex items-center justify-center shadow-inner shrink-0">
                  <Sparkles className="w-4 h-4 text-[#5B0E1D]" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="font-display font-bold text-sm sm:text-[15px] text-[#FDE8A2] leading-tight truncate">
                    Trợ lý Tết MyOrion
                  </p>
                  <p className="text-[11px] text-[#FFF6E5]/80 truncate">
                    Tư vấn combo Phúc · Lộc · Thọ
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={handleResetChat}
                  title="Bắt đầu hội thoại mới"
                  aria-label="Làm mới cuộc trò chuyện"
                  className="p-1.5 rounded-lg text-[#FFF6E5]/80 hover:text-[#FDE8A2] hover:bg-white/10 min-w-[36px] min-h-[36px] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Đóng cửa sổ chat"
                  className="p-1.5 rounded-lg text-[#FFF6E5]/80 hover:text-[#FDE8A2] hover:bg-white/10 min-w-[36px] min-h-[36px] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Optional quick navigation bar */}
            {onNavigate && (
              <div className="px-3 py-1.5 bg-[#F4E4C3]/80 border-b border-[#D4AF37]/35 flex items-center justify-between gap-2 text-[11px] shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('combos');
                    setIsOpen(false);
                  }}
                  className="inline-flex items-center gap-1 font-semibold text-[#6E1423] hover:text-[#961B30] transition-colors cursor-pointer"
                >
                  <Gift className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Xem 6 Combo Tết</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('contact');
                    setIsOpen(false);
                  }}
                  className="font-semibold text-[#7A5610] hover:text-[#6E1423] underline underline-offset-2 transition-colors cursor-pointer"
                >
                  Trang Liên hệ
                </button>
              </div>
            )}

            {/* Message list */}
            <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-2.5 min-h-[200px]">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-[13px] leading-relaxed whitespace-pre-wrap break-words shadow-xs ${
                        isUser
                          ? 'bg-gradient-to-br from-[#7E1627] to-[#5B0E1D] text-[#FFF6E5] rounded-br-sm border border-[#D4AF37]/40'
                          : 'bg-[#FFFDF8] text-[#3E2822] rounded-bl-sm border border-[#C9A227]/45'
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                );
              })}

              {showQuickPrompts && (
                <div className="pt-1 flex flex-wrap gap-1.5">
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void handleSend(prompt)}
                      className="text-left text-[11px] font-medium px-2.5 py-1.5 rounded-xl bg-[#FFFDF8] border border-[#C9A227]/65 text-[#6E1423] hover:bg-[#FDEFC7] hover:border-[#A87F18] transition-colors cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              )}

              {isLoading && (
                <div className="flex justify-start">
                  <div
                    aria-label="Đang trả lời"
                    className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm px-3.5 py-2.5 bg-[#FFFDF8] border border-[#C9A227]/45"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#8C1D2B]/70 animate-bounce [animation-delay:0ms]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#8C1D2B]/70 animate-bounce [animation-delay:120ms]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#8C1D2B]/70 animate-bounce [animation-delay:240ms]" />
                  </div>
                </div>
              )}

              {errorText && (
                <div
                  role="alert"
                  className="rounded-xl bg-[#6E1423]/10 border border-[#6E1423]/30 px-3 py-2 text-[12px] text-[#6E1423] leading-snug space-y-1.5"
                >
                  <p>{errorText}</p>
                  {lastFailedPrompt && (
                    <button
                      type="button"
                      onClick={() => void handleRetry()}
                      disabled={isLoading}
                      className="inline-flex items-center gap-1 font-semibold underline underline-offset-2 text-[#6E1423] hover:text-[#961B30] disabled:opacity-50 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" aria-hidden="true" />
                      <span>Thử lại câu vừa hỏi</span>
                    </button>
                  )}
                </div>
              )}

              <div ref={listEndRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSubmit}
              className="p-2.5 bg-[#F8ECDA] border-t border-[#D4AF37]/45 flex items-center gap-2 shrink-0"
            >
              <label htmlFor="myorion-ai-chat-input" className="sr-only">
                Nhập câu hỏi tư vấn quà Tết
              </label>
              <input
                ref={inputRef}
                id="myorion-ai-chat-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={MAX_INPUT_CHARS}
                disabled={isLoading}
                placeholder="Hỏi về combo Phúc – Lộc – Thọ..."
                className="flex-1 min-w-0 rounded-xl bg-[#FFFDF8] border border-[#C9A227]/75 px-3 py-2 text-[13px] text-[#3E2822] placeholder:text-[#3E2822]/50 focus:outline-none focus:border-[#6E1423] disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={isLoading || input.trim().length === 0}
                aria-label="Gửi tin nhắn"
                className="w-9 h-9 rounded-xl tet-crimson-btn border border-[#D4AF37]/85 text-[#FDE8A2] flex items-center justify-center shrink-0 hover:brightness-110 transition-all disabled:opacity-45 cursor-pointer"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Floating Launcher Button (stacked neatly above TetMusicPlayer) */}
      <button
        type="button"
        data-sfx="custom"
        onClick={() => {
          const next = !isOpen;
          if (next) playModalOpenSfx();
          else playSoftRemoveSfx();
          setIsOpen(next);
        }}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Đóng tư vấn AI' : 'Mở tư vấn chọn quà Tết AI'}
        data-testid="ai-chat-launcher"
        className="fixed bottom-[60px] right-2.5 sm:bottom-20 sm:right-5 z-40 group w-11 h-11 sm:w-[54px] sm:h-[54px] rounded-full bg-gradient-to-b from-[#8A172B] via-[#6E1423] to-[#4A0E19] border-2 border-[#E8CA68] shadow-[0_12px_28px_-6px_rgba(20,3,6,0.75),0_0_0_1px_rgba(255,246,229,0.2)] flex items-center justify-center text-[#FDE8A2] hover:scale-105 active:scale-95 transition-transform cursor-pointer"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-[3px] rounded-full border border-[#F5DE93]/35"
        />
        {isOpen ? (
          <X className="w-5 h-5 sm:w-6 sm:h-6 relative" aria-hidden="true" />
        ) : (
          <MessageCircleHeart className="w-5 h-5 sm:w-6 sm:h-6 relative" aria-hidden="true" />
        )}
      </button>
    </>
  );
}
