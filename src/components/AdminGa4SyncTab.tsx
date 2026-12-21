import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  FileText,
  FlaskConical,
  Link2,
  RefreshCw,
  Send,
  ShieldCheck,
} from 'lucide-react';
import type {
  AnalyticsEvent,
  Ga4SyncExecutionResult,
  Ga4SyncLogRecord,
  Ga4SyncStateRecord,
  OrderRecord,
} from '../types/campaign';
import {
  buildPlanFromBossDashboardData,
  executeGa4SyncBatch,
  fetchGa4ServerSyncStatus,
  runGa4DebugValidation,
  type Ga4ServerSyncStatus,
} from '../services/ga4SyncService';
import { formatDurationVi, type TrackingTimeframe } from '../utils/userTrackingStats';
import { timestampToMillis } from '../services/firestoreService';

interface AdminGa4SyncTabProps {
  trackingEvents: AnalyticsEvent[];
  orders: OrderRecord[];
  syncStates: Map<string, Ga4SyncStateRecord>;
  syncLogs: Ga4SyncLogRecord[];
  identityLinks: Map<string, string>;
  configuredMeasurementId?: string;
  syncReadError?: string | null;
  onRefreshSyncData: () => Promise<void>;
  refreshing: boolean;
}

const SCOPE_OPTIONS: Array<{ id: TrackingTimeframe; label: string }> = [
  { id: 'today', label: 'Hôm nay' },
  { id: '7d', label: '7 ngày' },
  { id: '30d', label: '30 ngày' },
];

const TRIGGER_LABELS: Record<Ga4SyncLogRecord['triggerMode'], string> = {
  admin_delta: 'Đồng bộ Delta',
  periodic_summary: 'Tổng hợp định kỳ',
  manual_backfill: 'Backfill lịch sử',
  debug_check: 'Kiểm tra Debug MP',
};

function formatVnLogTime(ts: unknown): string {
  const ms = timestampToMillis(ts);
  if (!ms) return 'Vừa ghi nhận';
  return new Date(ms).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function AdminGa4SyncTab({
  trackingEvents,
  orders,
  syncStates,
  syncLogs,
  identityLinks,
  configuredMeasurementId,
  syncReadError,
  onRefreshSyncData,
  refreshing,
}: AdminGa4SyncTabProps) {
  const [scope, setScope] = useState<TrackingTimeframe>('7d');
  const [includeHistorical, setIncludeHistorical] = useState(true);
  const [includePeriodSnapshot, setIncludePeriodSnapshot] = useState(true);

  const [serverStatus, setServerStatus] = useState<Ga4ServerSyncStatus | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);

  const [runningDebug, setRunningDebug] = useState(false);
  const [runningSync, setRunningSync] = useState(false);
  const [lastResult, setLastResult] = useState<Ga4SyncExecutionResult | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const loadServerStatus = useCallback(async () => {
    setStatusLoading(true);
    setStatusError(null);
    try {
      const st = await fetchGa4ServerSyncStatus();
      setServerStatus(st);
    } catch (err) {
      setStatusError(
        err instanceof Error ? err.message : 'Không kiểm tra được trạng thái máy chủ GA4.'
      );
    } finally {
      setStatusLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadServerStatus();
  }, [loadServerStatus]);

  const { summary, plan } = useMemo(
    () =>
      buildPlanFromBossDashboardData({
        trackingEvents,
        orders,
        syncStates,
        identityLinks,
        timeframe: scope,
        includeHistorical,
        includePeriodSnapshot,
      }),
    [
      trackingEvents,
      orders,
      syncStates,
      identityLinks,
      scope,
      includeHistorical,
      includePeriodSnapshot,
    ]
  );

  const breakdown = useMemo(() => {
    const counts = {
      session: 0,
      marketing_event: 0,
      order: 0,
      daily_summary: 0,
      period_snapshot: 0,
    };
    for (const item of plan.items) {
      counts[item.kind] += 1;
    }
    return counts;
  }, [plan.items]);

  const syncOverviewStats = useMemo(() => {
    let syncedCount = 0;
    const failedRecords: Ga4SyncStateRecord[] = [];
    for (const rec of syncStates.values()) {
      if (rec.status === 'synced') syncedCount += 1;
      else if (rec.status === 'failed') failedRecords.push(rec);
    }
    const latestSyncLog =
      syncLogs.find((l) => l.triggerMode !== 'debug_check') ?? syncLogs[0] ?? null;

    return {
      syncedCount,
      failedCount: failedRecords.length,
      failedRecords: failedRecords.slice(0, 3),
      latestSyncTimeLabel: latestSyncLog ? formatVnLogTime(latestSyncLog.createdAt) : 'Chưa có',
      latestSyncTriggerLabel: latestSyncLog
        ? TRIGGER_LABELS[latestSyncLog.triggerMode] || latestSyncLog.triggerMode
        : null,
    };
  }, [syncStates, syncLogs]);

  const handleDebugCheck = async () => {
    setRunningDebug(true);
    setActionError(null);
    try {
      const representativeMap = new Map<string, (typeof plan.items)[number]>();
      for (const item of plan.items) {
        if (!representativeMap.has(item.kind)) {
          representativeMap.set(item.kind, item);
        }
        if (representativeMap.size >= 5) break;
      }
      const samples = Array.from(representativeMap.values());
      const res = await runGa4DebugValidation(samples.length > 0 ? samples : undefined);
      setLastResult(res);
      await onRefreshSyncData();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Kiểm tra Debug MP thất bại.');
    } finally {
      setRunningDebug(false);
    }
  };

  const handleExecuteSync = async () => {
    if (plan.items.length === 0) return;
    setRunningSync(true);
    setActionError(null);
    try {
      const res = await executeGa4SyncBatch({
        triggerMode: includeHistorical ? 'manual_backfill' : 'admin_delta',
        items: plan.items,
        clientSkippedDuplicates: plan.skippedDuplicates,
      });
      setLastResult(res);
      await onRefreshSyncData();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Đồng bộ Firebase → GA4 thất bại.');
    } finally {
      setRunningSync(false);
    }
  };

  const effectiveMeasurementId =
    serverStatus?.measurementId || configuredMeasurementId?.trim() || null;

  return (
    <div className="space-y-6">
      {/* Architecture & Source Separation Header */}
      <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/55 p-4 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#8E292E]/10 border border-[#8E292E]/30 text-[11px] font-bold text-[#8E292E]">
                <Database className="w-3.5 h-3.5 shrink-0" />
                <span>Firebase → GA4 Measurement Protocol</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#315B48]/10 border border-[#315B48]/30 text-[11px] font-semibold text-[#315B48]">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>Firebase là Source of Truth 100%</span>
              </span>
            </div>
            <h2 className="font-display text-lg sm:text-2xl font-bold text-[#49372C]">
              Đồng bộ dữ liệu xác thực từ Firebase sang Google Analytics 4
            </h2>
            <p className="text-xs text-[#49372C]/75 max-w-3xl leading-relaxed">
              Lớp đồng bộ một chiều gửi các sự kiện delta (<code className="font-mono">fb_*</code>)
              qua máy chủ bảo mật lên GA4 Measurement Protocol. Không chỉnh sửa logic đo lường
              Firebase gốc, chống gửi trùng bằng{' '}
              <code className="font-mono">ga4SyncState</code> và khâu danh tính{' '}
              <code className="font-mono">_ga client_id</code>.
            </p>
          </div>

          <button
            type="button"
            disabled={refreshing || statusLoading}
            onClick={() => {
              void onRefreshSyncData();
              void loadServerStatus();
            }}
            className="w-full sm:w-auto justify-center inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FFFDF8] border border-[#CFA75B]/70 text-xs font-semibold text-[#8E292E] hover:border-[#8E292E] disabled:opacity-55 shrink-0 min-h-[42px] cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${refreshing || statusLoading ? 'animate-spin' : ''}`}
            />
            <span>Làm mới trạng thái</span>
          </button>
        </div>

        {/* Clean Two-System Methodology Comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          <div className="rounded-xl bg-[#F8EFDF] border border-[#8E292E]/25 p-4 space-y-1.5">
            <p className="text-xs font-bold text-[#8E292E]">
              1. Firebase Verified Metrics (Nguồn chuẩn nội bộ)
            </p>
            <p className="text-[11px] text-[#49372C]/80 leading-relaxed">
              Đo người dùng duy nhất (<code className="font-mono">myorion_vid_v1</code>), người dùng
              mới/quay lại, phiên tương tác thực tế khi tab đang mở, đơn hàng COD, mã QR và lời
              chúc. Luôn giữ nguyên làm số liệu đối soát chính thức.
            </p>
          </div>
          <div className="rounded-xl bg-[#F8EFDF] border border-[#315B48]/25 p-4 space-y-1.5">
            <p className="text-xs font-bold text-[#315B48]">
              2. GA4 Marketing &amp; Engagement (Phân tích mở rộng)
            </p>
            <p className="text-[11px] text-[#49372C]/80 leading-relaxed">
              <code className="font-mono">gtag.js</code> ghi nhận lượt xem trang, nguồn traffic,
              thiết bị và thời gian engagement theo chuẩn Google (có thể lớn hơn Firebase), kết hợp
              các sự kiện <code className="font-mono">fb_*</code> đồng bộ từ Firebase. Không so sánh
              cơ học 1:1 hai hệ thống khác phương pháp đo.
            </p>
          </div>
        </div>
      </div>

      {/* Server Secret & Client Stitching Status */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 p-4 sm:p-5 space-y-2 min-w-0">
          <p className="text-xs text-[#49372C]/70 font-medium">GA4 Measurement ID</p>
          <p className="font-mono text-base font-bold text-[#49372C] break-all">
            {effectiveMeasurementId || 'Chưa cấu hình'}
          </p>
          <p className="text-[11px] text-[#49372C]/65">
            Đọc tự động từ Firestore <code className="font-mono">campaignSettings</code> hoặc biến
            môi trường máy chủ.
          </p>
        </div>

        <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 p-4 sm:p-5 space-y-2 min-w-0">
          <p className="text-xs text-[#49372C]/70 font-medium">
            GA4 MP API Secret (Server-only)
          </p>
          {statusError ? (
            <p className="text-xs font-semibold text-[#8C1D2B] break-words">{statusError}</p>
          ) : serverStatus?.secretConfigured ? (
            <div className="flex items-center gap-1.5 text-[#315B48] font-bold text-sm">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Đã cấu hình an toàn trên máy chủ</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-[#9A5B13] font-bold text-sm">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Chưa đặt GA4_MP_API_SECRET</span>
            </div>
          )}
          <p className="text-[11px] text-[#49372C]/65 break-words">
            Secret chỉ lưu trong <code className="font-mono break-all">process.env.GA4_MP_API_SECRET</code>{' '}
            tại máy chủ, tuyệt đối không gửi xuống trình duyệt.
          </p>
        </div>

        <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 p-4 sm:p-5 space-y-2 min-w-0">
          <p className="text-xs text-[#49372C]/70 font-medium">
            Khâu danh tính &amp; Đọc Firestore Idempotency
          </p>
          <div className="flex items-center gap-2 font-display text-2xl font-bold text-[#49372C] tabular-nums">
            <Link2 className="w-5 h-5 text-[#315B48]" />
            <span>{identityLinks.size}</span>
            <span className="text-xs font-sans font-normal text-[#49372C]/70">
              liên kết _ga
            </span>
          </div>
          {serverStatus?.firestoreStateReadable && serverStatus?.firestoreLogsReadable && !syncReadError ? (
            <p className="text-[11px] text-[#315B48] font-medium break-words">
              Đọc <code className="font-mono">ga4SyncState</code> ({serverStatus.firestoreStateCount ?? 0}) &amp;{' '}
              <code className="font-mono">ga4SyncLogs</code> ({serverStatus.firestoreLogsCount ?? 0}) hợp lệ
              {serverStatus.bossEmail ? ` (${serverStatus.bossEmail})` : ''}.
            </p>
          ) : (serverStatus?.firestoreReadError || syncReadError) ? (
            <p className="text-[11px] text-[#8C1D2B] font-semibold break-words">
              {serverStatus?.firestoreReadError || syncReadError}
            </p>
          ) : (
            <p className="text-[11px] text-[#49372C]/65">
              Visitor đã liên kết với <code className="font-mono">_ga client_id</code> thật (số còn
              lại dùng hash số cố định).
            </p>
          )}
        </div>
      </div>

      {/* Sync Status Summary Strip (Pending / Synced / Failed / Latest Sync) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 p-4 space-y-1">
          <p className="text-[11px] text-[#49372C]/70 font-medium">Chờ đồng bộ ({scope})</p>
          <p className="font-display text-2xl font-bold text-[#8E292E] tabular-nums">
            {plan.items.length}
          </p>
          <p className="text-[11px] text-[#49372C]/65">Mục delta/sự kiện mới</p>
        </div>

        <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 p-4 space-y-1">
          <p className="text-[11px] text-[#49372C]/70 font-medium">Tổng mục đã đồng bộ</p>
          <p className="font-display text-2xl font-bold text-[#315B48] tabular-nums">
            {syncOverviewStats.syncedCount}
          </p>
          <p className="text-[11px] text-[#49372C]/65">Đã lưu idempotency trên Firestore</p>
        </div>

        <div
          className={`rounded-2xl border p-4 space-y-1 ${
            syncOverviewStats.failedCount > 0
              ? 'bg-[#8C1D2B]/8 border-[#8C1D2B]/40'
              : 'bg-[#FFFBF2] border-[#CFA75B]/45'
          }`}
        >
          <p className="text-[11px] text-[#49372C]/70 font-medium">Mục đồng bộ thất bại</p>
          <p
            className={`font-display text-2xl font-bold tabular-nums ${
              syncOverviewStats.failedCount > 0 ? 'text-[#8C1D2B]' : 'text-[#49372C]'
            }`}
          >
            {syncOverviewStats.failedCount}
          </p>
          <p className="text-[11px] text-[#49372C]/65">
            {syncOverviewStats.failedCount > 0 ? 'Sẽ tự thử lại khi chạy đồng bộ' : 'Không có lỗi tồn đọng'}
          </p>
        </div>

        <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 p-4 space-y-1">
          <p className="text-[11px] text-[#49372C]/70 font-medium">Đồng bộ gần nhất</p>
          <p className="text-sm font-bold text-[#49372C] pt-1">
            {syncOverviewStats.latestSyncTimeLabel}
          </p>
          <p className="text-[11px] text-[#49372C]/65">
            {syncOverviewStats.latestSyncTriggerLabel || 'Chưa phát sinh lượt đồng bộ'}
          </p>
        </div>
      </div>

      {syncOverviewStats.failedRecords.length > 0 && (
        <div className="rounded-2xl bg-[#8C1D2B]/8 border border-[#8C1D2B]/35 p-4 space-y-1.5 text-xs text-[#8C1D2B]">
          <p className="font-bold">Chi tiết một số mục đang ở trạng thái thất bại:</p>
          {syncOverviewStats.failedRecords.map((rec) => (
            <p key={rec.syncKey} className="font-mono text-[11px] truncate">
              {rec.syncKey}: {rec.lastError || 'Lỗi kết nối GA4 MP'}
            </p>
          ))}
        </div>
      )}

      {serverStatus && !serverStatus.secretConfigured && (
        <div className="rounded-2xl bg-[#FFFBF2] border border-[#C9A227]/75 p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-[#9A5B13] shrink-0 mt-0.5" />
          <div className="text-xs text-[#49372C]/85 space-y-1 leading-relaxed">
            <p className="font-bold text-[#9A5B13]">
              Cần thêm biến môi trường GA4_MP_API_SECRET trên máy chủ trước khi gửi dữ liệu thật
            </p>
            <p>
              Vào{' '}
              <strong>
                Google Analytics → Admin → Data Streams → chọn luồng web → Measurement Protocol API
                secrets → Create
              </strong>
              , sau đó khai báo giá trị Secret vào biến môi trường{' '}
              <code className="font-mono font-semibold">GA4_MP_API_SECRET</code> trong cấu hình
              Secrets của ứng dụng và khởi động lại server.
            </p>
          </div>
        </div>
      )}

      {/* Sync Scope & Delta Preview */}
      <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/50 p-4 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-bold text-[#49372C]">
              Lập kế hoạch &amp; Chạy đồng bộ Delta
            </h3>
            <p className="text-xs text-[#49372C]/70 mt-0.5">
              Firebase Verified Metrics ({scope}):{' '}
              <strong className="tabular-nums">{summary.uniqueVisitors}</strong> người dùng ·{' '}
              <strong className="tabular-nums">{summary.newUsers}</strong> mới ·{' '}
              <strong className="tabular-nums">{summary.totalSessions}</strong> phiên · TB{' '}
              <strong>{formatDurationVi(summary.avgActiveSecPerSession)}</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/50 p-1">
              {SCOPE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setScope(opt.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    scope === opt.id
                      ? 'bg-[#8E292E] text-[#FFFBF2]'
                      : 'text-[#49372C] hover:text-[#8E292E]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Options */}
        <div className="flex flex-wrap gap-5 text-xs text-[#49372C]">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={includeHistorical}
              onChange={(e) => setIncludeHistorical(e.target.checked)}
              className="rounded border-[#CFA75B] accent-[#8E292E]"
            />
            <span>
              Bao gồm dữ liệu lịch sử &gt; 70 giờ (gắn{' '}
              <code className="font-mono">fb_is_historical=&quot;true&quot;</code>, dùng{' '}
              <code className="font-mono">fb_data_date</code>)
            </span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={includePeriodSnapshot}
              onChange={(e) => setIncludePeriodSnapshot(e.target.checked)}
              className="rounded border-[#CFA75B] accent-[#8E292E]"
            />
            <span>
              Kèm snapshot tổng hợp mới nhất (<code className="font-mono">fb_period_snapshot</code>)
            </span>
          </label>
        </div>

        {/* Pending Queue Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/35 p-3">
            <p className="text-[11px] text-[#49372C]/70">Phiên delta</p>
            <p className="mt-1 text-xl font-bold text-[#8E292E] tabular-nums">
              {breakdown.session}
            </p>
          </div>
          <div className="rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/35 p-3">
            <p className="text-[11px] text-[#49372C]/70">Sự kiện Marketing</p>
            <p className="mt-1 text-xl font-bold text-[#49372C] tabular-nums">
              {breakdown.marketing_event}
            </p>
          </div>
          <div className="rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/35 p-3">
            <p className="text-[11px] text-[#49372C]/70">Đơn hàng COD</p>
            <p className="mt-1 text-xl font-bold text-[#315B48] tabular-nums">
              {breakdown.order}
            </p>
          </div>
          <div className="rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/35 p-3">
            <p className="text-[11px] text-[#49372C]/70">Delta theo ngày</p>
            <p className="mt-1 text-xl font-bold text-[#9A5B13] tabular-nums">
              {breakdown.daily_summary}
            </p>
          </div>
          <div className="rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/35 p-3">
            <p className="text-[11px] text-[#49372C]/70">Period snapshot</p>
            <p className="mt-1 text-xl font-bold text-[#49372C] tabular-nums">
              {breakdown.period_snapshot}
            </p>
          </div>
          <div className="rounded-xl bg-[#315B48]/10 border border-[#315B48]/30 p-3">
            <p className="text-[11px] text-[#315B48]">Đã đồng bộ (bỏ qua)</p>
            <p className="mt-1 text-xl font-bold text-[#315B48] tabular-nums">
              {plan.skippedDuplicates}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5 sm:gap-3 pt-1">
          <button
            type="button"
            disabled={runningDebug || runningSync || !serverStatus?.secretConfigured}
            onClick={handleDebugCheck}
            className="w-full sm:w-auto justify-center inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FFFDF8] border border-[#CFA75B]/75 text-xs font-semibold text-[#49372C] hover:border-[#315B48] disabled:opacity-50 min-h-[42px] cursor-pointer"
          >
            <FlaskConical className="w-4 h-4 text-[#315B48] shrink-0" />
            <span>{runningDebug ? 'Đang kiểm tra Debug MP...' : 'Kiểm tra Debug MP'}</span>
          </button>

          <button
            type="button"
            disabled={
              runningSync ||
              runningDebug ||
              plan.items.length === 0 ||
              !serverStatus?.secretConfigured
            }
            onClick={handleExecuteSync}
            className="w-full sm:w-auto justify-center inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#8E292E] text-[#FFFBF2] text-xs font-semibold hover:bg-[#731F23] disabled:opacity-50 min-h-[42px] cursor-pointer"
          >
            <Send className="w-4 h-4 shrink-0" />
            <span>
              {runningSync
                ? 'Đang gửi tới GA4 & lưu trạng thái...'
                : `Đồng bộ Firebase → GA4 (${plan.items.length} mục mới)`}
            </span>
          </button>

          {plan.items.length === 0 && (
            <span className="text-xs text-[#315B48] font-medium">
              Toàn bộ dữ liệu trong phạm vi &quot;{scope}&quot; đã được đồng bộ, không có delta mới.
            </span>
          )}
        </div>

        {actionError && (
          <div
            role="alert"
            className="rounded-xl bg-[#8C1D2B]/10 border border-[#8C1D2B]/35 px-4 py-3 text-xs text-[#8C1D2B]"
          >
            {actionError}
          </div>
        )}

        {lastResult && (
          <div
            className={`rounded-xl border px-4 py-3.5 text-xs space-y-2 ${
              lastResult.ok
                ? 'bg-[#315B48]/10 border-[#315B48]/35 text-[#315B48]'
                : 'bg-[#8C1D2B]/10 border-[#8C1D2B]/35 text-[#8C1D2B]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 font-semibold">
              <span>
                Kết quả gần nhất: trạng thái <strong>{lastResult.status}</strong> · Đã gửi{' '}
                {lastResult.sentCount}/{lastResult.totalAttempted} · Bỏ qua trùng:{' '}
                {lastResult.skippedDuplicateCount} · Lỗi: {lastResult.failedCount} · Retry:{' '}
                {lastResult.retryCount}
              </span>
              <span className="font-mono text-[11px]">
                persistedIdempotency: {lastResult.persistedIdempotency ? 'true' : 'false'}
              </span>
            </div>
            {lastResult.errorDetails && (
              <p className="text-[11px] font-mono break-all">{lastResult.errorDetails}</p>
            )}
            {lastResult.validationMessages && lastResult.validationMessages.length > 0 && (
              <div className="rounded-lg bg-[#FFFBF2] border border-[#CFA75B]/45 p-2.5 text-[#49372C] space-y-1">
                <p className="font-semibold">Thông báo từ GA4 /debug/mp/collect:</p>
                {lastResult.validationMessages.map((msg, idx) => (
                  <p key={idx} className="font-mono text-[11px]">
                    [{msg.validationCode || 'VALIDATION'}] {msg.fieldPath || ''}:{' '}
                    {msg.description || ''}
                  </p>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Sync Execution Logs */}
      <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
          <h3 className="font-display text-lg font-bold text-[#49372C] flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#8E292E] shrink-0" />
            <span>Nhật ký đồng bộ GA4 (ga4SyncLogs)</span>
          </h3>
          <span className="text-xs text-[#49372C]/65 tabular-nums">
            {syncLogs.length} bản ghi gần nhất
          </span>
        </div>

        {syncLogs.length === 0 ? (
          <p className="text-xs text-[#49372C]/65 py-4 text-center">
            Chưa có lượt đồng bộ GA4 Measurement Protocol nào được ghi nhận.
          </p>
        ) : (
          <div className="overflow-x-auto -mx-4 sm:mx-0 px-4 sm:px-0">
            <table className="w-full text-left text-xs min-w-[640px]">
              <thead>
                <tr className="border-b border-[#CFA75B]/40 text-[#49372C]/70">
                  <th className="py-2 pr-3 font-semibold">Thời gian</th>
                  <th className="py-2 pr-3 font-semibold">Chế độ</th>
                  <th className="py-2 pr-3 font-semibold">Trạng thái</th>
                  <th className="py-2 pr-3 font-semibold">Đã gửi / Tổng</th>
                  <th className="py-2 pr-3 font-semibold">Bỏ qua trùng</th>
                  <th className="py-2 pr-3 font-semibold">Retry</th>
                  <th className="py-2 pr-3 font-semibold">Lưu idempotency</th>
                  <th className="py-2 font-semibold">Ghi chú</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#CFA75B]/25">
                {syncLogs.map((log) => (
                  <tr key={log.id} className="text-[#49372C]">
                    <td className="py-2.5 pr-3 whitespace-nowrap">
                      {formatVnLogTime(log.createdAt)}
                    </td>
                    <td className="py-2.5 pr-3 whitespace-nowrap">
                      {TRIGGER_LABELS[log.triggerMode] || log.triggerMode}
                    </td>
                    <td className="py-2.5 pr-3 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                          log.status === 'success'
                            ? 'bg-[#315B48]/12 text-[#315B48]'
                            : log.status === 'partial'
                              ? 'bg-[#9A5B13]/12 text-[#9A5B13]'
                              : 'bg-[#8C1D2B]/12 text-[#8C1D2B]'
                        }`}
                      >
                        {log.status}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 tabular-nums whitespace-nowrap">
                      {log.sentCount}/{log.totalAttempted}
                    </td>
                    <td className="py-2.5 pr-3 tabular-nums">{log.skippedDuplicateCount}</td>
                    <td className="py-2.5 pr-3 tabular-nums">{log.retryCount}</td>
                    <td className="py-2.5 pr-3 whitespace-nowrap">
                      <span
                        className={`font-mono text-[11px] font-semibold ${
                          log.persistedIdempotency ? 'text-[#315B48]' : 'text-[#8C1D2B]'
                        }`}
                      >
                        {log.persistedIdempotency ? 'OK' : 'CHƯA LƯU'}
                      </span>
                    </td>
                    <td className="py-2.5 text-[11px] text-[#49372C]/75 max-w-xs truncate">
                      {log.errorDetails || log.summaryNote || log.actorEmail}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* GA4 Custom Dimensions & Metrics + 5 Explorations Reference */}
      <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 p-4 sm:p-6 space-y-5">
        <div>
          <h3 className="font-display text-lg font-bold text-[#49372C]">
            Cấu hình Custom Definitions &amp; 5 GA4 Explorations
          </h3>
          <p className="text-xs text-[#49372C]/75 mt-0.5 leading-relaxed">
            Đăng ký các tham số phi PII dưới đây tại{' '}
            <strong>GA4 Admin → Data display → Custom definitions</strong> (phạm vi Event). Dữ liệu
            chỉ đổ vào Custom Dimensions mới kể từ thời điểm tạo định nghĩa (24–48 giờ để hiển thị
            trong Explorations); không gửi lại dữ liệu lịch sử đã đồng bộ.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
          <div className="rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/40 p-4 space-y-2 min-w-0">
            <p className="font-bold text-[#49372C]">Custom Dimensions (Event-scoped · Non-PII)</p>
            <p className="font-mono text-[11px] text-[#49372C]/85 leading-relaxed break-words">
              fb_entity_type, fb_data_date, fb_is_historical, fb_is_new_visitor, fb_device,
              fb_last_path, fb_event_name, fb_event_label, fb_combo_line, fb_order_status,
              fb_timeframe, fb_sync_seq, fb_snap_visitors_str, fb_snap_new_str, fb_snap_ret_str,
              fb_snap_sessions_str
            </p>
            <p className="text-[11px] text-[#49372C]/70 break-words">
              Không đăng ký <code className="font-mono">fb_visitor_id</code>,{' '}
              <code className="font-mono">fb_session_id</code>,{' '}
              <code className="font-mono">fb_event_id</code>,{' '}
              <code className="font-mono">fb_order_code</code> hay mã QR để tránh giới hạn quota &amp;
              rủi ro PII/high-cardinality.
            </p>
          </div>
          <div className="rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/40 p-4 space-y-2 min-w-0">
            <p className="font-bold text-[#49372C]">Custom Metrics (chỉ dành cho Delta events)</p>
            <p className="font-mono text-[11px] text-[#49372C]/85 leading-relaxed break-words">
              fb_session_delta, fb_active_sec_delta, fb_pages_delta, fb_event_count_delta,
              fb_order_total, fb_order_delta, fb_items_count, fb_visitors_delta, fb_new_users_delta,
              fb_returning_users_delta, fb_sessions_delta
            </p>
            <p className="text-[11px] text-[#49372C]/70 break-words">
              <code className="font-mono">fb_order_total</code> chọn Unit: Currency (VND); các chỉ
              số còn lại chọn Unit: Standard.
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-[#8E292E]/8 border border-[#8E292E]/30 px-4 py-3 text-xs text-[#8E292E]">
          <strong>Quy tắc chống cộng dồn sai snapshot:</strong> Chỉ tạo Custom Metrics cho các
          trường Delta &amp; đơn hàng.{' '}
          <strong>
            KHÔNG tạo Custom Metric cho <code className="font-mono">fb_period_snapshot</code> hay{' '}
            <code className="font-mono">fb_session_total_sec</code>
          </strong>{' '}
          — snapshot tổng hợp (<code className="font-mono">fb_snap_*_str</code>) giữ ở dạng text +{' '}
          <code className="font-mono">fb_sync_seq</code> để lọc bản mới nhất.
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 text-[11px]">
          <div className="rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/35 p-3 space-y-1">
            <p className="font-bold text-[#8E292E]">1. Người dùng &amp; Phiên</p>
            <p className="text-[#49372C]/80">
              Filter: <code className="font-mono">fb_daily_delta</code> · Rows:{' '}
              <code className="font-mono">fb_data_date</code> · Values:{' '}
              <code className="font-mono">fb_visitors_delta</code>,{' '}
              <code className="font-mono">fb_new_users_delta</code>,{' '}
              <code className="font-mono">fb_sessions_delta</code>.
            </p>
          </div>
          <div className="rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/35 p-3 space-y-1">
            <p className="font-bold text-[#8E292E]">2. Thời gian hoạt động</p>
            <p className="text-[#49372C]/80">
              Filter: <code className="font-mono">fb_session_tracked</code> · Rows:{' '}
              <code className="font-mono">fb_device</code>,{' '}
              <code className="font-mono">fb_last_path</code> · Values:{' '}
              <code className="font-mono">fb_session_delta</code>,{' '}
              <code className="font-mono">fb_active_sec_delta</code>,{' '}
              <code className="font-mono">fb_pages_delta</code>.
            </p>
          </div>
          <div className="rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/35 p-3 space-y-1">
            <p className="font-bold text-[#8E292E]">3. Marketing &amp; Combo</p>
            <p className="text-[#49372C]/80">
              Filter: <code className="font-mono">fb_marketing_event</code> · Rows:{' '}
              <code className="font-mono">fb_combo_line</code>,{' '}
              <code className="font-mono">fb_event_label</code> · Cols:{' '}
              <code className="font-mono">fb_event_name</code> · Values:{' '}
              <code className="font-mono">fb_event_count_delta</code>.
            </p>
          </div>
          <div className="rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/35 p-3 space-y-1">
            <p className="font-bold text-[#8E292E]">4. Bán hàng COD</p>
            <p className="text-[#49372C]/80">
              Filter: <code className="font-mono">fb_order_cod</code> · Rows:{' '}
              <code className="font-mono">fb_data_date</code>,{' '}
              <code className="font-mono">fb_order_status</code> · Values:{' '}
              <code className="font-mono">fb_order_delta</code>,{' '}
              <code className="font-mono">fb_order_total</code>,{' '}
              <code className="font-mono">fb_items_count</code>.
            </p>
          </div>
          <div className="rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/35 p-3 space-y-1">
            <p className="font-bold text-[#8E292E]">5. Trải nghiệm Tết &amp; QR</p>
            <p className="text-[#49372C]/80">
              Filter: <code className="font-mono">fb_marketing_event</code> + event cây đào/thư
              pháp/xin quẻ/QR · Rows: <code className="font-mono">fb_event_name</code>,{' '}
              <code className="font-mono">fb_event_label</code>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
