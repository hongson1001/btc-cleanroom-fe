/**
 * Test chuẩn ISO 14644-1 (chạy bằng node:test — không cần framework).
 * Chạy: transpile bằng typescript sẵn có rồi `node --test` (xem lệnh trong PR/README).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ISO_14644_LIMITS,
  ISO_PARTICLE_SIZES,
  isoConcentration,
  isoLimitsFor,
  buildIsoFillRows,
  normalizeIsoClass,
  type IsoLimits,
} from './isoStandard';

const SIZE_OF: Record<keyof IsoLimits, number> = {
  p03: 0.3,
  p05: 0.5,
  p10: 1.0,
  p50: 5.0,
};

test('bảng công bố ≈ công thức ISO Cn=10^N×(0.1/D)^2.08 (sai số < 1%)', () => {
  for (const [cls, limits] of Object.entries(ISO_14644_LIMITS)) {
    const n = Number(cls);
    for (const key of Object.keys(limits) as (keyof IsoLimits)[]) {
      const published = limits[key]!;
      const formula = isoConcentration(n, SIZE_OF[key]);
      const relErr = Math.abs(formula - published) / published;
      assert.ok(
        relErr < 0.01,
        `ISO ${cls} ${key}: bảng ${published} vs công thức ${formula.toFixed(1)} lệch ${(relErr * 100).toFixed(2)}%`,
      );
    }
  }
});

test('giá trị chuẩn KHÓA đúng số ISO 14644-1 đã công bố', () => {
  // ISO 5 (class hay dùng) — 4 cỡ hạt.
  assert.deepEqual(ISO_14644_LIMITS['5'], {
    p03: 10200,
    p05: 3520,
    p10: 832,
    p50: 29,
  });
  // ISO 6 = ISO 5 × 10.
  assert.equal(ISO_14644_LIMITS['6'].p05, 35200);
  assert.equal(ISO_14644_LIMITS['6'].p50, 293);
  // ISO 7: 0.5µm = 352 000 (đúng số mà trước đây khách GÁN NHẦM cho 0.3µm).
  assert.equal(ISO_14644_LIMITS['7'].p05, 352000);
});

test('0.3µm chỉ tới ISO 6; ISO 7/8 KHÔNG có 0.3µm', () => {
  assert.equal(ISO_14644_LIMITS['6'].p03, 102000);
  assert.equal(ISO_14644_LIMITS['7'].p03, undefined);
  assert.equal(ISO_14644_LIMITS['8'].p03, undefined);
  // ISO 4 không có 5µm.
  assert.equal(ISO_14644_LIMITS['4'].p50, undefined);
});

test('10µm (p100) KHÔNG thuộc chuẩn ISO — không có trong bất kỳ class nào', () => {
  for (const limits of Object.values(ISO_14644_LIMITS)) {
    assert.ok(!('p100' in limits), '10µm không được đưa vào bảng ISO');
  }
  // ISO_PARTICLE_SIZES cũng không chứa p100.
  assert.ok(!ISO_PARTICLE_SIZES.some((s) => (s.metric as string) === 'p100'));
});

test('normalizeIsoClass nhận nhiều dạng nhập', () => {
  assert.equal(normalizeIsoClass('ISO 5'), '5');
  assert.equal(normalizeIsoClass('iso5'), '5');
  assert.equal(normalizeIsoClass('5'), '5');
  assert.equal(normalizeIsoClass('ISO Class 7'), '7');
  assert.equal(normalizeIsoClass('Phòng sạch ISO 6 - khu A'), '6');
  assert.equal(normalizeIsoClass('lung tung'), null);
  assert.equal(normalizeIsoClass(''), null);
  assert.equal(normalizeIsoClass(null), null);
  // Ngoài dải [4..9] → không nhận (tránh ISO 1/2/3 chưa hỗ trợ đủ cỡ ở đây).
  assert.equal(normalizeIsoClass('ISO 3'), null);
});

test('isoLimitsFor trả đúng bảng theo class; đầu vào lạ → null', () => {
  assert.deepEqual(isoLimitsFor('ISO 5'), ISO_14644_LIMITS['5']);
  assert.deepEqual(isoLimitsFor('7'), ISO_14644_LIMITS['7']);
  assert.equal(isoLimitsFor('không rõ'), null);
  assert.equal(isoLimitsFor(null), null);
});

test('buildIsoFillRows (dữ liệu nút "Điền theo chuẩn") — ISO 5 điền đủ 4 cỡ', () => {
  const rows = buildIsoFillRows('ISO 5');
  assert.ok(rows);
  assert.deepEqual(rows, [
    { metric: 'p03', high: '10200', sourceClass: 'ISO 5' },
    { metric: 'p05', high: '3520', sourceClass: 'ISO 5' },
    { metric: 'p10', high: '832', sourceClass: 'ISO 5' },
    { metric: 'p50', high: '29', sourceClass: 'ISO 5' },
  ]);
});

test('buildIsoFillRows — ISO 7 để TRỐNG 0.3µm (class không định nghĩa) → dòng đó bị xoá khi lưu', () => {
  const rows = buildIsoFillRows('7');
  assert.ok(rows);
  const p03 = rows!.find((r) => r.metric === 'p03')!;
  assert.deepEqual(p03, { metric: 'p03', high: '', sourceClass: '' });
  // 0.5/1.0/5.0µm vẫn điền số ISO 7.
  assert.equal(rows!.find((r) => r.metric === 'p05')!.high, '352000');
  assert.equal(rows!.find((r) => r.metric === 'p50')!.high, '2930');
  // Luôn đúng 4 dòng theo thứ tự ISO_PARTICLE_SIZES (không dính 10µm).
  assert.equal(rows!.length, ISO_PARTICLE_SIZES.length);
});

test('buildIsoFillRows — class lạ → null (không điền gì)', () => {
  assert.equal(buildIsoFillRows('ISO 99'), null);
  assert.equal(buildIsoFillRows('abc'), null);
  assert.equal(buildIsoFillRows(null), null);
});
