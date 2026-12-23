import { startTeleopLoop, type TeleopLoopIO } from '../src/teleopLoop'
import assert from 'node:assert/strict'
import { test } from 'node:test'

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** A pair with a scripted leader; the last reading repeats. */
function fakePair(readings: Array<Array<number | null> | null>, overrides: Partial<TeleopLoopIO> = {}) {
  const sent: number[][] = []
  const ended: string[] = []
  let frame = 0

  const io: TeleopLoopIO = {
    readLeader: async () => readings[Math.min(frame++, readings.length - 1)]?.map((value) => ({ value })) ?? null,
    writeFollower: async (positions) => void sent.push(positions),
    isSamePair: () => true,
    onEnd: (reason) => ended.push(reason),
    ...overrides,
  }

  return { io, sent, ended }
}

test('a joint that misses a reading keeps its last value', async () => {
  const { io, sent } = fakePair([[1, 2, 3], [4, null, 6]])
  const stop = startTeleopLoop(io)

  await sleep(80)
  stop()
  assert.deepEqual(sent.slice(0, 2), [[1, 2, 3], [4, 2, 6]])
})

test('nothing is sent until every joint has been read once', async () => {
  const { io, sent } = fakePair([[1, null], [null, 5]])
  const stop = startTeleopLoop(io)

  await sleep(60)
  stop()
  assert.deepEqual(sent[0], [1, 5])
})

test('no command goes out after stop, even with a reading in flight', async () => {
  const { io, sent } = fakePair([[1]], { readLeader: () => sleep(30).then(() => [{ value: 1 }]) })

  startTeleopLoop(io)()
  await sleep(60)
  assert.deepEqual(sent, [])
})

test('ends without a command when another arm takes the slot', async () => {
  const { io, sent, ended } = fakePair([[1]], { isSamePair: () => false })

  startTeleopLoop(io)
  await sleep(40)
  assert.deepEqual([sent, ended], [[], ['pair-changed']])
})

test('ends when the leader stops answering', async () => {
  const { io, ended } = fakePair([[1], null])

  startTeleopLoop(io)
  await sleep(1500)
  assert.deepEqual(ended, [])
  await sleep(800)
  assert.deepEqual(ended, ['leader-silent'])
})

test('a stuck pair does not slow another one', async () => {
  const stuck = fakePair([[1]], { readLeader: () => new Promise(() => {}) })
  const healthy = fakePair([[7]])
  const stops = [startTeleopLoop(stuck.io), startTeleopLoop(healthy.io)]

  await sleep(300)
  stops.forEach((stop) => stop())
  assert.equal(stuck.sent.length, 0)
  assert.ok(healthy.sent.length >= 8, `${healthy.sent.length} frames`)
})
