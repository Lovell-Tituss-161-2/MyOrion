import { useMemo, useState } from 'react';
import {
  Activity,
  Clock,
  Globe,
  Monitor,
  RefreshCw,
  Search,
  ShieldCheck,
  Smartphone,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import type { AnalyticsEvent, UserProfileRecord } from '../types/campaign';
import {
  computeUserTrackingSummary,
  extractTimestampMs,
  formatDurationVi,
  type TrackingTimeframe,
} from '../utils/userTrackingStats';

interface AdminUserTrackingTabProps {
  events: AnalyticsEvent[];
  userProfiles?: UserProfileRecord[];
  onRefresh: () => Promise<void> | void;
  refreshing?: boolean;
}

type SessionFilter = 'all' | 'signed-in' | 'new' | 'returning' | 'mobile' | 'desktop';

const TIMEFRAME_OPTIONS: Array<{ id: TrackingTimeframe; label: string }> = [
  { id: 'today', label: 'Hôm nay' },
  { id: '7d', label: '7 ngày' },
  { id: '30d', label: '30 ngày' },
];

const SESSION_FILTERS: Array<{ id: SessionFilter; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'signed-in', label: 'Đã đăng nhập Google' },
  { id: 'new', label: 'Người mới' },
  { id: 'returning', label: 'Quay lại' },
  { id: 'mobile', label: 'Điện thoại' },
  { id: 'desktop', label: 'Máy tính' },
];

function formatRelativeTime(ms: number): string {
  if (!ms) return 'Vừa xong';
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 60) return `${diffSec} giây trước`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} phút trước`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} giờ trước`;
  return new Date(ms).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getFriendlyPathLabel(path: string): string {
  if (path === '/' || !path) return 'Trang chủ (Cây Đào)';
  if (path === '/combos') return 'Combo Tết';
  if (path === '/snack') return 'Snack Orion';
  if (path === '/banh-keo') return 'Bánh & Kẹo';
  if (path === '/thuc-uong') return 'Thức uống';
  if (path === '/gioi-thieu') return 'Giới thiệu';
  if (path === '/lien-he') return 'Liên hệ';
  if (path === '/gui-loi-chuc') return 'Tạo lời chúc & QR';
  if (path === '/tai-khoan') return 'Tài khoản cá nhân';
  if (path === '/don-hang') return 'Đơn hàng của tôi';
  if (path === '/chinh-sach-bao-mat') return 'Chính sách bảo mật';
  if (path === '/dieu-khoan-su-dung') return 'Điều khoản sử dụng';
  if (path.startsWith('/combo/')) return `Combo: ${path.replace('/combo/', '')}`;
  if (path.startsWith('/san-pham/')) return `SP: ${path.replace('/san-pham/', '')}`;
  return path;
}

export function AdminUserTrackingTab({
  events,
  userProfiles = [],
  onRefresh,
  refreshing = false,
}: AdminUserTrackingTabProps) {
  const [timeframe, setTimeframe] = useState<TrackingTimeframe>('7d');
  const [sessionFilter, setSessionFilter] = useState<SessionFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const summary = useMemo(
    () => computeUserTrackingSummary(events, timeframe),
    [events, timeframe]
  );

  const sortedProfiles = useMemo(
    () =>
      [...userProfiles].sort(
        (a, b) =>
          (extractTimestampMs(b.updatedAt) || extractTimestampMs(b.lastLoginAt)) -
          (extractTimestampMs(a.updatedAt) || extractTimestampMs(a.lastLoginAt))
      ),
    [userProfiles]
  );

  const profileByVisitorId = useMemo(() => {
    const map = new Map<string, UserProfileRecord>();
    for (const profile of sortedProfiles) {
      if (profile.visitorId && !map.has(profile.visitorId)) {
        map.set(profile.visitorId, profile);
      }
      if (Array.isArray(profile.visitorIds)) {
        for (const vid of profile.visitorIds) {
          if (vid && !map.has(vid)) {
            map.set(vid, profile);
          }
        }
      }
    }
    return map;
  }, [sortedProfiles]);

  const filteredSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return summary.recentSessions.filter((s) => {
      const profile = profileByVisitorId.get(s.visitorId);
      if (sessionFilter === 'signed-in' && !profile) return false;
      if (sessionFilter === 'new' && !s.isNew) return false;
      if (sessionFilter === 'returning' && s.isNew) return false;
      if (sessionFilter === 'mobile' && s.device !== 'mobile') return false;
      if (sessionFilter === 'desktop' && s.device !== 'desktop') return false;
      if (q) {
        const hay = `${s.visitorId} ${s.sessionId} ${profile?.displayName ?? ''} ${
          profile?.email ?? ''
        } ${s.lastPath} ${getFriendlyPathLabel(s.lastPath)}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [summary.recentSessions, profileByVisitorId, sessionFilter, searchQuery]);

  const maxDailyVisitors = Math.max(
    1,
    ...summary.dailySeries.map((d) => Math.max(d.visitors, d.sessions))
  );
  const maxPageViews = Math.max(1, ...summary.topPages.map((p) => p.views));
  const desktopPct = summary.totalSessions > 0 ? 100 - summary.mobilePct : 0;

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/50 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#8E292E]/10 border border-[#8E292E]/25 text-[11px] font-bold text-[#8E292E]">
            Firebase Verified Metrics · Nguồn chuẩn nội bộ (Source of Truth)
          </span>
          <h2 className="font-display text-lg sm:text-xl font-bold text-[#49372C] flex items-center gap-2">
            <Users className="w-5 h-5 text-[#8E292E] shrink-0" />
            <span>Tracking người dùng &amp; Thời gian hoạt động</span>
          </h2>
          <p className="text-xs text-[#49372C]/72 mt-1 leading-relaxed">
            Theo dõi khách duy nhất, người dùng mới, quay lại, thiết bị và thời gian tương tác thực tế
            (chỉ tính khi tab đang mở và có thao tác). Chỉ số này đo trực tiếp trên Firestore, độc
            lập với bộ đếm Marketing mở rộng của Google Analytics 4.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="inline-flex rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/50 p-1">
            {TIMEFRAME_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTimeframe(opt.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  timeframe === opt.id
                    ? 'bg-[#8E292E] text-[#FFFBF2]'
                    : 'text-[#49372C] hover:text-[#8E292E]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            disabled={refreshing}
            onClick={() => void onRefresh()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FFFDF8] border border-[#CFA75B]/65 text-xs font-semibold text-[#8E292E] hover:border-[#8E292E] disabled:opacity-55 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Làm mới</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 p-3.5 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-[#49372C]/70">Người dùng</p>
            <Users className="w-4 h-4 text-[#8E292E]" />
          </div>
          <p className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[#8E292E] tabular-nums">
            {summary.uniqueVisitors}
          </p>
          <p className="mt-1 text-[11px] text-[#49372C]/65 tabular-nums">
            Quay lại: {summary.returningUsers}
          </p>
        </div>

        <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 p-3.5 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-[#49372C]/70">Người dùng mới</p>
            <UserPlus className="w-4 h-4 text-[#315B48]" />
          </div>
          <p className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[#315B48] tabular-nums">
            {summary.newUsers}
          </p>
          <p className="mt-1 text-[11px] text-[#315B48]/80 font-medium tabular-nums">
            Chiếm {summary.newUserRatePct}% tổng khách
          </p>
        </div>

        <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 p-3.5 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-[#49372C]/70">Phiên truy cập</p>
            <Activity className="w-4 h-4 text-[#9A5B13]" />
          </div>
          <p className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[#9A5B13] tabular-nums">
            {summary.totalSessions}
          </p>
          <p className="mt-1 text-[11px] text-[#49372C]/65 tabular-nums">
            Tổng TG: {formatDurationVi(summary.totalActiveSec)}
          </p>
        </div>

        <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 p-3.5 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-[#49372C]/70">TG hoạt động TB</p>
            <Clock className="w-4 h-4 text-[#8E292E]" />
          </div>
          <p className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[#49372C] tabular-nums">
            {formatDurationVi(summary.avgActiveSecPerSession)}
          </p>
          <p className="mt-1 text-[11px] text-[#49372C]/65">Mỗi phiên tương tác</p>
        </div>

        <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 p-3.5 sm:p-5 col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-[#49372C]/70">Trang TB / phiên</p>
            <Globe className="w-4 h-4 text-[#315B48]" />
          </div>
          <p className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[#49372C] tabular-nums">
            {summary.avgPagesPerSession}
          </p>
          <p className="mt-1 text-[11px] text-[#49372C]/65">
            {summary.mobilePct}% di động
          </p>
        </div>
      </div>

      {/* Daily Trend Chart + Device Split & Top Pages */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Bar Chart */}
        <div className="lg:col-span-7 rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold text-[#49372C]">
                Lượt người dùng theo ngày ({timeframe === '30d' ? '14 ngày gần nhất' : '7 ngày'})
              </h3>
              <p className="text-[11px] text-[#49372C]/65">
                Phân biệt khách mới và khách quay lại mỗi ngày
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-medium text-[#49372C]/80">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#315B48]" />
                Người mới
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#CFA75B]" />
                Quay lại
              </span>
            </div>
          </div>

          <div className="pt-4">
            <div className="h-[190px] flex items-end gap-2 sm:gap-3 border-b border-[#CFA75B]/40 pb-2 px-1">
              {summary.dailySeries.map((day) => {
                const newHeightPct = Math.round((day.newUsers / maxDailyVisitors) * 100);
                const retHeightPct = Math.round((day.returningUsers / maxDailyVisitors) * 100);
                const totalHeightPct = Math.min(100, newHeightPct + retHeightPct);
                return (
                  <div
                    key={day.dateKey}
                    className="flex-1 h-full flex flex-col items-center justify-end group relative"
                    title={`${day.label}: ${day.visitors} người (${day.newUsers} mới, ${day.returningUsers} quay lại) · ${day.sessions} phiên · TB ${formatDurationVi(day.avgActiveSec)}`}
                  >
                    <span className="text-[10px] font-semibold text-[#49372C]/75 tabular-nums mb-1">
                      {day.visitors > 0 ? day.visitors : ''}
                    </span>
                    <div
                      className="w-full max-w-[34px] rounded-t-lg overflow-hidden flex flex-col-reverse bg-[#F8EFDF] border border-[#CFA75B]/30 transition-all"
                      style={{ height: `${Math.max(day.visitors > 0 ? 8 : 3, totalHeightPct)}%` }}
                    >
                      {day.newUsers > 0 && (
                        <div
                          className="w-full bg-[#315B48]"
                          style={{
                            height: `${Math.round(
                              (day.newUsers / Math.max(1, day.visitors)) * 100
                            )}%`,
                          }}
                        />
                      )}
                      {day.returningUsers > 0 && (
                        <div
                          className="w-full bg-[#CFA75B]"
                          style={{
                            height: `${Math.round(
                              (day.returningUsers / Math.max(1, day.visitors)) * 100
                            )}%`,
                          }}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="flex items-center gap-2 sm:gap-3 pt-1.5 px-1">
              {summary.dailySeries.map((day) => (
                <div key={day.dateKey} className="flex-1 text-center">
                  <span className="text-[10px] font-medium text-[#49372C]/70 tabular-nums">
                    {day.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Device split + Top pages */}
        <div className="lg:col-span-5 space-y-5">
          {/* Device Split */}
          <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 p-4 sm:p-5 space-y-3">
            <h3 className="font-display text-lg font-bold text-[#49372C]">Thiết bị truy cập</h3>
            <div className="h-3 rounded-full overflow-hidden bg-[#F8EFDF] border border-[#CFA75B]/35 flex">
              <div
                className="bg-[#8E292E] transition-all"
                style={{ width: `${summary.mobilePct}%` }}
              />
              <div
                className="bg-[#315B48] transition-all"
                style={{ width: `${desktopPct}%` }}
              />
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/35 p-3 flex items-center gap-2.5">
                <Smartphone className="w-4 h-4 text-[#8E292E] shrink-0" />
                <div>
                  <p className="font-semibold text-[#49372C]">Điện thoại</p>
                  <p className="text-[11px] text-[#49372C]/70 tabular-nums">
                    {summary.mobileSessions} phiên ({summary.mobilePct}%)
                  </p>
                </div>
              </div>
              <div className="rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/35 p-3 flex items-center gap-2.5">
                <Monitor className="w-4 h-4 text-[#315B48] shrink-0" />
                <div>
                  <p className="font-semibold text-[#49372C]">Máy tính</p>
                  <p className="text-[11px] text-[#49372C]/70 tabular-nums">
                    {summary.desktopSessions} phiên ({desktopPct}%)
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Top Pages */}
          <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 p-4 sm:p-5 space-y-3">
            <h3 className="font-display text-lg font-bold text-[#49372C]">Trang xem nhiều nhất</h3>
            {summary.topPages.length === 0 ? (
              <p className="text-xs text-[#49372C]/65">Chưa có dữ liệu lượt xem trong khoảng thời gian này.</p>
            ) : (
              <div className="space-y-2.5">
                {summary.topPages.map((pg) => (
                  <div key={pg.path} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-[#49372C] truncate">
                        {getFriendlyPathLabel(pg.path)}
                      </span>
                      <span className="font-bold text-[#8E292E] tabular-nums shrink-0">
                        {pg.views}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#F8EFDF] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#8E292E] to-[#CFA75B]"
                        style={{ width: `${Math.max(8, Math.round((pg.views / maxPageViews) * 100))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Signed-in Google Accounts Summary */}
      <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-bold text-[#49372C] flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[#315B48]" />
              <span>Tài khoản Google đã đăng nhập ({sortedProfiles.length})</span>
            </h3>
            <p className="text-[11px] text-[#49372C]/65">
              Hiển thị tên Google, Gmail và mã trình duyệt (Visitor ID) để đối chiếu nhanh với các phiên bên dưới.
            </p>
          </div>
        </div>

        {sortedProfiles.length === 0 ? (
          <p className="text-xs text-[#49372C]/70 rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/30 p-4">
            Chưa ghi nhận lượt đăng nhập Google mới nào kể từ khi bật liên kết hồ sơ. Khi người dùng đăng nhập Google, tên hiển thị và Gmail sẽ tự động hiện tại đây và ở bảng phiên hoạt động.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-72 overflow-y-auto pr-1">
            {sortedProfiles.map((prof) => {
              const name = prof.displayName?.trim() || prof.email.split('@')[0];
              const initial = name.charAt(0).toUpperCase() || 'G';
              const updatedMs =
                extractTimestampMs(prof.updatedAt) || extractTimestampMs(prof.lastLoginAt);
              const linkedVids =
                Array.isArray(prof.visitorIds) && prof.visitorIds.length > 0
                  ? prof.visitorIds
                  : prof.visitorId
                    ? [prof.visitorId]
                    : [];

              return (
                <div
                  key={prof.uid}
                  className="rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/40 p-3 flex items-center gap-3 min-w-0"
                >
                  <div className="w-9 h-9 rounded-full overflow-hidden border border-[#C9A227]/70 bg-[#8E292E] text-[#F5DE93] flex items-center justify-center shrink-0 font-bold text-xs">
                    {prof.photoURL ? (
                      <img
                        src={prof.photoURL}
                        alt={name}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span>{initial}</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[#49372C] truncate">{name}</p>
                    <p className="text-[11px] text-[#315B48] font-medium truncate">{prof.email}</p>
                    <p className="text-[10px] font-mono text-[#49372C]/65 truncate mt-0.5">
                      ID: {linkedVids.length > 0 ? linkedVids.join(', ') : prof.uid.slice(0, 10)} ·{' '}
                      {formatRelativeTime(updatedMs)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Sessions Table */}
      <div className="rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold text-[#49372C]">
              Phiên hoạt động gần đây ({filteredSessions.length})
            </h3>
            <p className="text-[11px] text-[#49372C]/65">
              Dựa trên {summary.sampledEventCount} bản ghi sự kiện gần nhất trên Firestore
            </p>
          </div>
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2">
            <div className="relative w-full sm:w-56 min-w-0">
              <Search className="w-3.5 h-3.5 text-[#49372C]/55 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm tên Google, Gmail, ID hoặc trang..."
                className="w-full rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/55 pl-8 pr-3 py-2 sm:py-1.5 text-xs text-[#49372C] placeholder:text-[#49372C]/50 focus:outline-none focus:border-[#8E292E]"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SESSION_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSessionFilter(f.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                    sessionFilter === f.id
                      ? 'bg-[#8E292E] border-[#8E292E] text-[#FFFBF2]'
                      : 'bg-[#FFFDF8] border-[#CFA75B]/50 text-[#49372C] hover:border-[#8E292E]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredSessions.length === 0 ? (
          <div className="rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/35 p-6 text-center text-xs text-[#49372C]/75">
            Chưa có phiên truy cập nào khớp bộ lọc. Hãy mở trang chủ trên trình duyệt khác hoặc chờ
            vài giây rồi bấm <strong>Làm mới</strong>.
          </div>
        ) : (
          <div className="overflow-x-auto -mx-4 sm:-mx-5 px-4 sm:px-5">
            <table className="w-full text-left border-collapse min-w-[720px]">
              <thead>
                <tr className="border-b border-[#CFA75B]/45 text-[11px] font-semibold uppercase tracking-wide text-[#49372C]/65">
                  <th className="py-2.5 pr-3">Người dùng / ID</th>
                  <th className="py-2.5 px-3">Loại</th>
                  <th className="py-2.5 px-3">Thiết bị</th>
                  <th className="py-2.5 px-3">TG hoạt động</th>
                  <th className="py-2.5 px-3">Số trang</th>
                  <th className="py-2.5 px-3">Trang gần nhất</th>
                  <th className="py-2.5 pl-3 text-right">Cập nhật</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#CFA75B]/25 text-xs">
                {filteredSessions.map((s) => {
                  const matchedProfile = profileByVisitorId.get(s.visitorId);
                  const googleName = matchedProfile
                    ? matchedProfile.displayName?.trim() || matchedProfile.email.split('@')[0]
                    : '';
                  return (
                    <tr key={s.sessionId} className="hover:bg-[#F8EFDF]/60 transition-colors">
                      <td className="py-2.5 pr-3">
                        {matchedProfile ? (
                          <div className="flex items-center gap-2.5 min-w-[200px]">
                            <div className="w-7 h-7 rounded-full overflow-hidden border border-[#C9A227]/65 bg-[#8E292E] text-[#F5DE93] flex items-center justify-center shrink-0 text-[11px] font-bold">
                              {matchedProfile.photoURL ? (
                                <img
                                  src={matchedProfile.photoURL}
                                  alt={googleName}
                                  loading="lazy"
                                  decoding="async"
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <span>{googleName.charAt(0).toUpperCase() || 'G'}</span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-[#49372C] truncate">{googleName}</p>
                              <p className="text-[11px] text-[#315B48] truncate">
                                {matchedProfile.email}
                              </p>
                              <p className="text-[10px] font-mono text-[#49372C]/55">
                                {s.visitorId} #{s.sessionId}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <div>
                            <p className="font-mono font-semibold text-[#49372C]">
                              {s.visitorId}
                              <span className="ml-1.5 text-[10px] font-normal text-[#49372C]/50">
                                #{s.sessionId}
                              </span>
                            </p>
                            <p className="text-[10px] text-[#49372C]/55">Khách chưa đăng nhập</p>
                          </div>
                        )}
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold ${
                            s.isNew
                              ? 'bg-[#315B48]/14 text-[#315B48]'
                              : 'bg-[#CFA75B]/22 text-[#7A530B]'
                          }`}
                        >
                          {s.isNew ? 'Người mới' : 'Quay lại'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-[#49372C]/85">
                        <span className="inline-flex items-center gap-1">
                          {s.device === 'mobile' ? (
                            <Smartphone className="w-3.5 h-3.5 text-[#8E292E]" />
                          ) : (
                            <Monitor className="w-3.5 h-3.5 text-[#315B48]" />
                          )}
                          {s.device === 'mobile' ? 'Điện thoại' : 'Máy tính'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-[#8E292E] tabular-nums">
                        {formatDurationVi(s.activeSec)}
                      </td>
                      <td className="py-2.5 px-3 tabular-nums text-[#49372C]">{s.pagesCount}</td>
                      <td className="py-2.5 px-3 text-[#49372C]/85 max-w-[200px] truncate">
                        {getFriendlyPathLabel(s.lastPath)}
                      </td>
                      <td className="py-2.5 pl-3 text-right text-[#49372C]/65 whitespace-nowrap tabular-nums">
                        {formatRelativeTime(s.lastSeenMs)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <p className="pt-2 border-t border-[#CFA75B]/25 text-[11px] text-[#49372C]/65 flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#315B48] shrink-0" />
          <span>
            Bảo mật quyền riêng tư: Khách vãng lai chỉ lưu mã phiên ẩn danh; tên Google và Gmail chỉ
            được liên kết khi người dùng chủ động đăng nhập Google và chỉ Boss quản trị mới xem được.
          </span>
        </p>
      </div>
    </div>
  );
}
