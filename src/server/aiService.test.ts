import assert from 'node:assert/strict';
import test from 'node:test';
import {
  extractJsonObject,
  handleCalligraphyPayload,
  handleChatPayload,
  sanitizeChatMessages,
} from './aiService.ts';

test('sanitizeChatMessages normalizes roles and drops leading assistant greeting', () => {
  const result = sanitizeChatMessages([
    { role: 'assistant', content: 'Chào bạn!' },
    { role: 'user', content: '  Gợi ý combo biếu bố mẹ  ' },
    { role: 'user', content: 'Tầm 389k nhé' },
  ]);

  assert.deepEqual(result, [
    { role: 'user', content: 'Gợi ý combo biếu bố mẹ  \n\nTầm 389k nhé'.replace('  \n\n', '\n\n') },
  ]);
});

test('sanitizeChatMessages rejects empty or invalid payloads', () => {
  assert.equal(sanitizeChatMessages([]), null);
  assert.equal(sanitizeChatMessages([{ role: 'assistant', content: 'Only assistant' }]), null);
  assert.equal(sanitizeChatMessages([{ role: 'user', content: '   ' }]), null);
  assert.equal(sanitizeChatMessages([{ role: 'system', content: 'hack' }]), null);
});

test('extractJsonObject parses fenced JSON cleanly', () => {
  const parsed = extractJsonObject(
    '```json\n{"character":"Phúc","meaning":"Đủ đầy","blessing":"An khang"}\n```'
  );
  assert.deepEqual(parsed, {
    character: 'Phúc',
    meaning: 'Đủ đầy',
    blessing: 'An khang',
  });
});

test('handleChatPayload returns 400 on invalid message payload', async () => {
  const res = await handleChatPayload({ messages: [] }, '198.51.100.1');
  assert.equal(res.status, 400);
  assert.equal(typeof res.body.error, 'string');
});

test('handleChatPayload returns 503 with guidance when no AI key is set', async () => {
  const prevGemini = process.env.GEMINI_API_KEY;
  const prevOpenRouter = process.env.OPENROUTER_API_KEY;
  delete process.env.GEMINI_API_KEY;
  delete process.env.OPENROUTER_API_KEY;

  try {
    const res = await handleChatPayload(
      { messages: [{ role: 'user', content: 'Tư vấn combo Phúc Viên Mãn' }] },
      '198.51.100.2'
    );
    assert.equal(res.status, 503);
    assert.match(String(res.body.error), /GEMINI_API_KEY/);
  } finally {
    if (prevGemini !== undefined) process.env.GEMINI_API_KEY = prevGemini;
    if (prevOpenRouter !== undefined) process.env.OPENROUTER_API_KEY = prevOpenRouter;
  }
});

test('handleCalligraphyPayload rejects empty wishText with 400', async () => {
  const res = await handleCalligraphyPayload({ wishText: '   ' }, '198.51.100.3');
  assert.equal(res.status, 400);
});
