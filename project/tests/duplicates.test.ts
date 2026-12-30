// 실행: node --test tests/duplicates.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { type StoredReport, distanceMeters, expiresAt, judge } from '../lib/duplicates.ts'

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

test('24시간은 평일만 센다', () => {
  assert.equal(expiresAt(kst('2026-12-29T10:00:00')), kst('2026-12-30T10:00:00'))
  // 금요일 저녁 -> 월요일 저녁
  assert.equal(expiresAt(kst('2027-01-08T18:00:00')), kst('2027-01-11T18:00:00'))
  // 주말 제보는 월요일 0시부터 센다
  assert.equal(expiresAt(kst('2027-01-09T15:00:00')), kst('2027-01-12T00:00:00'))
})

test('끝난 제보와는 비교하지 않는다', () => {
  const at = kst('2026-12-29T12:00:00')
  assert.equal(judge({ ...place, count: 'few' }, [stored({ at })], now - 1).kind, 'duplicate')
  assert.equal(judge({ ...place, count: 'few' }, [stored({ at })], now).kind, 'new')
})
