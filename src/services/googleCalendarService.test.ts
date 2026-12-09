import test from 'node:test';
import assert from 'node:assert/strict';
import { ensureLembreiArtCalendar, LEMBREI_CALENDAR_SUMMARY } from './googleCalendarService.ts';

test('ensureLembreiArtCalendar reuses existing Lembrei.ART calendar without creating duplicate', async () => {
  const originalFetch = globalThis.fetch;
  let postCalled = false;

  globalThis.fetch = (async (_url: string | URL | Request, init?: RequestInit) => {
    if (init?.method === 'POST') {
      postCalled = true;
    }
    return new Response(
      JSON.stringify({
        items: [
          { id: 'primary', summary: 'user@gmail.com' },
          { id: 'cal-lembrei-123', summary: LEMBREI_CALENDAR_SUMMARY },
        ],
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }) as typeof fetch;

  try {
    const result = await ensureLembreiArtCalendar('valid-token');
    assert.equal(result.error, null);
    assert.equal(result.created, false);
    assert.equal(result.calendarId, 'cal-lembrei-123');
    assert.equal(result.calendarSummary, LEMBREI_CALENDAR_SUMMARY);
    assert.equal(postCalled, false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('ensureLembreiArtCalendar creates Lembrei.ART calendar when absent', async () => {
  const originalFetch = globalThis.fetch;
  let callCount = 0;

  globalThis.fetch = (async (_url: string | URL | Request, init?: RequestInit) => {
    callCount += 1;
    if (callCount === 1) {
      assert.equal(init?.method, 'GET');
      return new Response(JSON.stringify({ items: [{ id: 'primary', summary: 'user@gmail.com' }] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    assert.equal(init?.method, 'POST');
    return new Response(
      JSON.stringify({ id: 'cal-new-456', summary: LEMBREI_CALENDAR_SUMMARY }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }) as typeof fetch;

  try {
    const result = await ensureLembreiArtCalendar('valid-token');
    assert.equal(result.error, null);
    assert.equal(result.created, true);
    assert.equal(result.calendarId, 'cal-new-456');
    assert.equal(callCount, 2);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('ensureLembreiArtCalendar returns clear error on 401 expired token', async () => {
  const originalFetch = globalThis.fetch;

  globalThis.fetch = (async () => new Response('Unauthorized', { status: 401 })) as typeof fetch;

  try {
    const result = await ensureLembreiArtCalendar('expired-token');
    assert.equal(result.calendarId, null);
    assert.ok(result.error?.includes('401'));
  } finally {
    globalThis.fetch = originalFetch;
  }
});
