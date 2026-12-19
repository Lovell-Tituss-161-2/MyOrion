import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeUserTrackingSummary,
  encodeUserTrackingLabel,
  formatDurationVi,
  parseUserTrackingEvent,
  USER_TRACKING_PATH,
} from './userTrackingStats';
import type { AnalyticsEvent } from '../types/campaign';

test('encodeUserTrackingLabel and parseUserTrackingEvent round-trip cleanly under 120 chars', () => {
  const label = encodeUserTrackingLabel({
    visitorId: 'v9k2m7a1',
    sessionId: 's4p8x2',
    isNew: true,
    device: 'mobile',
    activeSec: 145,
    pagesCount: 4,
    lastPath: '/combo/phuc-sum-vay',
  });
  assert.ok(label.length <= 120);

  const parsed = parseUserTrackingEvent({
    eventName: 'view_home',
    path: USER_TRACKING_PATH,
    label,
    createdAt: 1700000000000,
  });
  assert.ok(parsed);
  assert.equal(parsed.visitorId, 'v9k2m7a1');
  assert.equal(parsed.sessionId, 's4p8x2');
  assert.equal(parsed.isNew, true);
  assert.equal(parsed.device, 'mobile');
  assert.equal(parsed.activeSec, 145);
  assert.equal(parsed.pagesCount, 4);
  assert.equal(parsed.lastPath, '/combo/phuc-sum-vay');
});

test('computeUserTrackingSummary deduplicates sessions and separates new vs returning users', () => {
  const now = new Date('2026-12-19T12:00:00Z').getTime();
  const events: AnalyticsEvent[] = [
    // New mobile visitor — two snapshots of same session (0s and 120s)
    {
      eventName: 'view_home',
      path: USER_TRACKING_PATH,
      label: encodeUserTrackingLabel({
        visitorId: 'vnew1',
        sessionId: 's1',
        isNew: true,
        device: 'mobile',
        activeSec: 0,
        pagesCount: 1,
        lastPath: '/',
      }),
      createdAt: now - 120_000,
    },
    {
      eventName: 'view_home',
      path: USER_TRACKING_PATH,
      label: encodeUserTrackingLabel({
        visitorId: 'vnew1',
        sessionId: 's1',
        isNew: true,
        device: 'mobile',
        activeSec: 120,
        pagesCount: 3,
        lastPath: '/combo/loc-thinh-vuong',
      }),
      createdAt: now - 10_000,
    },
    // Returning desktop visitor
    {
      eventName: 'view_home',
      path: USER_TRACKING_PATH,
      label: encodeUserTrackingLabel({
        visitorId: 'vret1',
        sessionId: 's2',
        isNew: false,
        device: 'desktop',
        activeSec: 60,
        pagesCount: 2,
        lastPath: '/combos',
      }),
      createdAt: now - 3600_000,
    },
    // Regular storefront pageview
    {
      eventName: 'view_combo',
      path: '/combo/loc-thinh-vuong',
      label: 'Lộc Thịnh Vượng',
      createdAt: now - 60_000,
    },
  ];

  const summary = computeUserTrackingSummary(events, '7d', now);
  assert.equal(summary.uniqueVisitors, 2);
  assert.equal(summary.newUsers, 1);
  assert.equal(summary.returningUsers, 1);
  assert.equal(summary.newUserRatePct, 50);
  assert.equal(summary.totalSessions, 2);
  assert.equal(summary.totalActiveSec, 180);
  assert.equal(summary.avgActiveSecPerSession, 90);
  assert.equal(summary.avgPagesPerSession, 2.5);
  assert.equal(summary.mobileSessions, 1);
  assert.equal(summary.desktopSessions, 1);
  assert.equal(summary.topPages[0]?.path, '/combo/loc-thinh-vuong');
});

test('formatDurationVi formats seconds, minutes, and hours cleanly', () => {
  assert.equal(formatDurationVi(45), '45g');
  assert.equal(formatDurationVi(120), '2p');
  assert.equal(formatDurationVi(145), '2p 25g');
  assert.equal(formatDurationVi(3660), '1g 1p');
});
