import test from 'node:test';
import assert from 'node:assert/strict';
import type { AnalyticsEvent, Ga4SyncStateRecord, OrderRecord } from '../types/campaign';
import {
  buildGa4SyncPlan,
  formatDateKeyVn,
  GA4_AGGREGATOR_CLIENT_ID,
  resolveDeterministicGaClientId,
} from './ga4SyncEngine';
import type { DailyActivityPoint, SessionSummaryRow, UserTrackingSummary } from './userTrackingStats';

function makeSummary(overrides: Partial<UserTrackingSummary> = {}): UserTrackingSummary {
  return {
    timeframe: '7d',
    uniqueVisitors: 57,
    newUsers: 57,
    returningUsers: 0,
    newUserRatePct: 100,
    totalSessions: 63,
    totalActiveSec: 3150,
    avgActiveSecPerSession: 50,
    avgPagesPerSession: 2.1,
    mobileSessions: 40,
    desktopSessions: 23,
    mobilePct: 63,
    dailySeries: [],
    topPages: [],
    recentSessions: [],
    sampledEventCount: 100,
    ...overrides,
  };
}

test('resolveDeterministicGaClientId prefers stitched _ga client_id and stays deterministic as fallback', () => {
  assert.equal(
    resolveDeterministicGaClientId('v9k2m7a1', '123456789.1700000000'),
    '123456789.1700000000'
  );
  const fallbackA = resolveDeterministicGaClientId('v9k2m7a1', null);
  const fallbackB = resolveDeterministicGaClientId('v9k2m7a1', 'invalid-cid');
  assert.equal(fallbackA, fallbackB);
  assert.match(fallbackA, /^[0-9]+\.[0-9]+$/);
});

test('buildGa4SyncPlan produces exact 57/57/63 metrics on first sync and skips all duplicates on re-sync', () => {
  const nowMs = Date.parse('2026-12-20T10:00:00+07:00');
  const todayKey = formatDateKeyVn(nowMs);

  const sessions: SessionSummaryRow[] = Array.from({ length: 63 }, (_, i) => ({
    sessionId: `s${i + 1}`,
    visitorId: `v${(i % 57) + 1}`,
    isNew: true,
    device: i % 2 === 0 ? 'mobile' : 'desktop',
    activeSec: 50,
    pagesCount: 2,
    lastPath: '/',
    firstSeenMs: nowMs - 3600_000,
    lastSeenMs: nowMs - 1800_000,
  }));

  const dailySeries: DailyActivityPoint[] = [
    {
      dateKey: todayKey,
      label: '20/12',
      visitors: 57,
      newUsers: 57,
      returningUsers: 0,
      sessions: 63,
      avgActiveSec: 50,
    },
  ];

  const firstPlan = buildGa4SyncPlan({
    sessions,
    marketingEvents: [],
    orders: [],
    dailySeries,
    periodSummary: makeSummary({ dailySeries }),
    syncStates: new Map(),
    identityLinks: new Map([['v1', '111222333.1700000001']]),
    nowMs,
  });

  const sessionEvents = firstPlan.items.filter((i) => i.kind === 'session');
  assert.equal(sessionEvents.length, 63);
  assert.equal(sessionEvents[0]?.clientId, '111222333.1700000001');
  const sumSessionDeltas = sessionEvents.reduce(
    (sum, i) => sum + Number(i.event.params.fb_session_delta || 0),
    0
  );
  assert.equal(sumSessionDeltas, 63);

  const dailyEvent = firstPlan.items.find((i) => i.kind === 'daily_summary');
  assert.ok(dailyEvent);
  assert.equal(dailyEvent.clientId, GA4_AGGREGATOR_CLIENT_ID);
  assert.equal(dailyEvent.event.params.fb_visitors_delta, 57);
  assert.equal(dailyEvent.event.params.fb_new_users_delta, 57);
  assert.equal(dailyEvent.event.params.fb_sessions_delta, 63);

  // Persist states and re-run sync without changes -> 0 items sent, all skipped!
  const persistedStates = new Map<string, Ga4SyncStateRecord>();
  for (const item of firstPlan.items) {
    persistedStates.set(item.syncKey, { ...item.nextState, updatedAt: nowMs });
  }

  const secondPlan = buildGa4SyncPlan({
    sessions,
    marketingEvents: [],
    orders: [],
    dailySeries,
    periodSummary: makeSummary({ dailySeries }),
    syncStates: persistedStates,
    identityLinks: new Map([['v1', '111222333.1700000001']]),
    nowMs: nowMs + 60_000,
  });

  assert.equal(secondPlan.items.length, 0);
  assert.equal(secondPlan.skippedDuplicates, 65); // 63 sessions + 1 daily + 1 period
});

test('daily delta sends +2 (never 59) when Firebase grows from 57 to 59, preventing 57+59=116 double-sum', () => {
  const nowMs = Date.parse('2026-12-20T12:00:00+07:00');
  const todayKey = formatDateKeyVn(nowMs);

  const stateMap = new Map<string, Ga4SyncStateRecord>([
    [
      `daily_${todayKey}`,
      {
        syncKey: `daily_${todayKey}`,
        kind: 'daily_summary',
        status: 'synced',
        lastVisitors: 57,
        lastNewUsers: 57,
        lastReturningUsers: 0,
        lastSessions: 63,
        syncSeq: 1,
        attemptCount: 1,
      },
    ],
  ]);

  const plan = buildGa4SyncPlan({
    sessions: [],
    marketingEvents: [],
    orders: [],
    dailySeries: [
      {
        dateKey: todayKey,
        label: '20/12',
        visitors: 59,
        newUsers: 58,
        returningUsers: 1,
        sessions: 66,
        avgActiveSec: 55,
      },
    ],
    periodSummary: makeSummary({ uniqueVisitors: 59, newUsers: 58, returningUsers: 1, totalSessions: 66 }),
    syncStates: stateMap,
    identityLinks: new Map(),
    includePeriodSnapshot: false,
    nowMs,
  });

  assert.equal(plan.items.length, 1);
  assert.equal(plan.items[0]?.event.name, 'fb_daily_delta');
  assert.equal(plan.items[0]?.event.params.fb_visitors_delta, 2);
  assert.equal(plan.items[0]?.event.params.fb_new_users_delta, 1);
  assert.equal(plan.items[0]?.event.params.fb_returning_users_delta, 1);
  assert.equal(plan.items[0]?.event.params.fb_sessions_delta, 3);
  assert.equal(plan.items[0]?.event.params.fb_latest_visitors_str, '59');
});

test('session incremental pings (0s -> 30s -> 120s -> 180s) produce exact sum activeSec=180 and session=1', () => {
  const nowMs = Date.parse('2026-12-20T14:00:00+07:00');
  const states = new Map<string, Ga4SyncStateRecord>();
  let totalSessionDelta = 0;
  let totalActiveDelta = 0;

  for (const sec of [0, 30, 120, 180]) {
    const plan = buildGa4SyncPlan({
      sessions: [
        {
          sessionId: 's_multi',
          visitorId: 'v_abc123',
          isNew: true,
          device: 'mobile',
          activeSec: sec,
          pagesCount: sec >= 120 ? 3 : 1,
          lastPath: '/combo-tet',
          firstSeenMs: nowMs - sec * 1000,
          lastSeenMs: nowMs,
        },
      ],
      marketingEvents: [],
      orders: [],
      dailySeries: [],
      periodSummary: makeSummary({ timeframe: 'today' }),
      syncStates: states,
      identityLinks: new Map(),
      includePeriodSnapshot: false,
      nowMs,
    });

    for (const item of plan.items) {
      totalSessionDelta += Number(item.event.params.fb_session_delta || 0);
      totalActiveDelta += Number(item.event.params.fb_active_sec_delta || 0);
      states.set(item.syncKey, { ...item.nextState, updatedAt: nowMs });
    }
  }

  assert.equal(totalSessionDelta, 1);
  assert.equal(totalActiveDelta, 180);
});

test('historical data older than 70h omits timestampMicros and tags fb_is_historical=true with original fb_data_date', () => {
  const nowMs = Date.parse('2026-12-20T14:00:00+07:00');
  const oldMs = nowMs - 96 * 3600_000; // 4 days ago (2026-12-16)
  const marketingEvents: AnalyticsEvent[] = [
    {
      id: 'evt_old_1',
      eventName: 'view_combo',
      path: '/combo/phuc-vien-man',
      label: 'Phúc Viên Mãn',
      createdAt: oldMs,
    },
    {
      id: 'usr_ping_ignored',
      eventName: 'view_home',
      path: '/_u',
      label: 'u|v1|s1|N|D|10|1|/',
      createdAt: nowMs - 1000,
    },
  ];
  const orders: OrderRecord[] = [
    {
      id: 'ord_recent_1',
      orderCode: 'ORION27-1001',
      userId: 'uid1',
      userEmail: 'test@example.com',
      items: [{ itemType: 'combo', id: 'phuc-vien-man', name: 'Phúc Viên Mãn', price: 389000, quantity: 2 }],
      totalAmount: 778000,
      shippingInfo: { recipientName: 'An', phone: '0901234567', address: '167 Tay Son' },
      status: 'pending',
      paymentMethod: 'COD',
      createdAt: nowMs - 3600_000,
    },
  ];

  const plan = buildGa4SyncPlan({
    sessions: [],
    marketingEvents,
    orders,
    dailySeries: [],
    periodSummary: makeSummary(),
    syncStates: new Map(),
    identityLinks: new Map(),
    includePeriodSnapshot: false,
    nowMs,
  });

  assert.equal(plan.items.length, 2);
  const oldItem = plan.items.find((i) => i.syncKey === 'evt_evt_old_1');
  assert.ok(oldItem);
  assert.equal(oldItem.timestampMicros, undefined);
  assert.equal(oldItem.event.params.fb_is_historical, 'true');
  assert.equal(oldItem.event.params.fb_data_date, formatDateKeyVn(oldMs));

  const recentOrder = plan.items.find((i) => i.syncKey === 'ord_ord_recent_1');
  assert.ok(recentOrder);
  assert.ok(recentOrder.timestampMicros);
  assert.equal(recentOrder.event.params.fb_is_historical, 'false');
  assert.equal(recentOrder.event.params.fb_order_total, 778000);
  // Confirm zero PII leaked into MP params
  assert.equal(recentOrder.event.params.userEmail, undefined);
  assert.equal(recentOrder.event.params.phone, undefined);
});

test('masks raw QR tokens on create_greeting/share_greeting and derives fb_combo_line for Phuc/Loc/Tho', () => {
  const nowMs = Date.parse('2026-12-20T15:00:00+07:00');
  const marketingEvents: AnalyticsEvent[] = [
    {
      id: 'evt_create_greet',
      eventName: 'create_greeting',
      path: '/gui-loi-chuc',
      label: 'GIFT-SECRET-998877',
      createdAt: nowMs - 1000,
    },
    {
      id: 'evt_share_greet',
      eventName: 'share_greeting',
      path: '/qua-tang/GIFT-SECRET-998877',
      label: 'GIFT-SECRET-998877',
      createdAt: nowMs - 900,
    },
    {
      id: 'evt_combo_phuc',
      eventName: 'view_combo',
      path: '/combo/phuc-vien-man',
      label: 'Phúc Viên Mãn',
      createdAt: nowMs - 800,
    },
    {
      id: 'evt_combo_loc',
      eventName: 'scan_gift_qr',
      path: '/qua-tang/loc',
      label: 'loc-an-khang',
      createdAt: nowMs - 700,
    },
    {
      id: 'evt_combo_tho',
      eventName: 'add_to_cart',
      path: '/san-pham',
      label: 'Combo Thọ Trường Xuân',
      createdAt: nowMs - 600,
    },
  ];

  const plan = buildGa4SyncPlan({
    sessions: [],
    marketingEvents,
    orders: [],
    dailySeries: [],
    periodSummary: makeSummary({ uniqueVisitors: 0, newUsers: 0, totalSessions: 0 }),
    syncStates: new Map(),
    identityLinks: new Map(),
    includePeriodSnapshot: false,
    nowMs,
  });

  const createEvt = plan.items.find((i) => i.syncKey === 'evt_evt_create_greet');
  const shareEvt = plan.items.find((i) => i.syncKey === 'evt_evt_share_greet');
  assert.equal(createEvt?.event.params.fb_event_label, 'qr_greeting_card');
  assert.equal(shareEvt?.event.params.fb_event_label, 'qr_greeting_card');
  assert.equal(shareEvt?.event.params.fb_last_path, '/qua-tang/[token]');

  const phucEvt = plan.items.find((i) => i.syncKey === 'evt_evt_combo_phuc');
  const locEvt = plan.items.find((i) => i.syncKey === 'evt_evt_combo_loc');
  const thoEvt = plan.items.find((i) => i.syncKey === 'evt_evt_combo_tho');
  assert.equal(phucEvt?.event.params.fb_combo_line, 'phuc');
  assert.equal(locEvt?.event.params.fb_combo_line, 'loc');
  assert.equal(thoEvt?.event.params.fb_combo_line, 'tho');
});

test('327 already-synced historical records produce 0 pending items and 327 skipped duplicates', () => {
  const nowMs = Date.parse('2026-12-20T16:00:00+07:00');
  const syncStates = new Map<string, Ga4SyncStateRecord>();
  const marketingEvents: AnalyticsEvent[] = [];

  for (let i = 1; i <= 327; i += 1) {
    const id = `hist_evt_${i}`;
    marketingEvents.push({
      id,
      eventName: 'view_combo',
      path: '/combo/phuc-sum-vay',
      label: 'Phúc Sum Vầy',
      createdAt: nowMs - 10 * 3600_000,
    });
    syncStates.set(`evt_${id}`, {
      syncKey: `evt_${id}`,
      kind: 'marketing_event',
      status: 'synced',
      syncSeq: 1,
      attemptCount: 1,
    });
  }

  const plan = buildGa4SyncPlan({
    sessions: [],
    marketingEvents,
    orders: [],
    dailySeries: [],
    periodSummary: makeSummary({ uniqueVisitors: 0, newUsers: 0, totalSessions: 0 }),
    syncStates,
    identityLinks: new Map(),
    includePeriodSnapshot: false,
    nowMs,
  });

  assert.equal(plan.items.length, 0);
  assert.equal(plan.skippedDuplicates, 327);
});

