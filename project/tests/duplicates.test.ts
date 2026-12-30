// 실행: node --test tests/duplicates.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { type StoredReport, REMIND_AFTER_MS, distanceMeters, judge } from '../lib/duplicates.ts'
import { weekStart } from '../lib/week.ts'

const kst = (text: string) => Date.parse(`${text}+09:00`)
const now = kst('2026-12-30T12:00:00')
const place = { lat: 37.282913, lng: 127.04607 }
/** 북쪽으로 m미터 옮긴 곳 */
const north = (m: number) => ({ lat: place.lat + m / 111_195, lng: place.lng })
const stored = (over: Partial<StoredReport> = {}): StoredReport => ({ id: 'a', ...place, count: 'few', at: now - 1000, ...over })

test('거리를 미터로 잰다', () => {
  assert.ok(Math.abs(distanceMeters(place, north(10)) - 10) < 0.05)
  assert.equal(distanceMeters(place, place), 0)
})

test('10m 안이면 같은 곳, 넘으면 새 제보다', () => {
  assert.equal(judge({ ...north(9.5), count: 'few' }, [stored()], now).kind, 'duplicate')
  assert.equal(judge({ ...north(10.5), count: 'few' }, [stored()], now).kind, 'new')
  assert.equal(judge({ ...place, count: 'few' }, [], now).kind, 'new')
})

test('대수가 늘었을 때만 다시 알린다', () => {
  assert.equal(judge({ ...place, count: 'many' }, [stored()], now).kind, 'increased')
  assert.equal(judge({ ...place, count: 'few' }, [stored()], now).kind, 'duplicate')
  assert.equal(judge({ ...place, count: 'one' }, [stored()], now).kind, 'duplicate')
})

test('가장 가까운 곳과 비교한다', () => {
  const verdict = judge({ ...place, count: 'one' }, [stored({ id: 'far', ...north(8) }), stored({ id: 'near', ...north(2) })], now)
  assert.ok(verdict.kind === 'duplicate' && verdict.existing.id === 'near')
})

test('3시간이 지나도 치우지 않았으면 다시 알린다', () => {
  const at = now - REMIND_AFTER_MS
  assert.equal(judge({ ...place, count: 'one' }, [stored({ at: at + 1 })], now).kind, 'duplicate')
  const verdict = judge({ ...place, count: 'one' }, [stored({ at })], now)
  assert.ok(verdict.kind === 'reminder' && verdict.existing.id === 'a')
})

test('한 주는 한국 시간으로 월요일 0시에 시작한다', () => {
  assert.equal(weekStart(kst('2026-12-30T12:00:00')), kst('2026-12-28T00:00:00'))
  assert.equal(weekStart(kst('2026-12-28T00:00:00')), kst('2026-12-28T00:00:00'))
  assert.equal(weekStart(kst('2027-01-03T23:59:59')), kst('2026-12-28T00:00:00'))
})
