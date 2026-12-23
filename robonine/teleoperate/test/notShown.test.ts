import type { RobotHandle } from '@robonine/plugin-sdk'
import { notShownReason } from '../src/notShown'
import assert from 'node:assert/strict'
import { test } from 'node:test'

const arm = (connected: boolean, { emergencyStopped = false, configured = connected } = {}) =>
  ({ connection: { connected, emergencyStopped }, robotConfig: configured ? {} : null }) as unknown as RobotHandle

test('a pair on screen needs no explanation', () => {
  assert.equal(notShownReason({ follower: arm(true), leader: arm(true) }, true, true), null)
})

test('a pair that is not running says what is in the way', () => {
  const reason = (follower: RobotHandle, leader: RobotHandle) => notShownReason({ follower, leader }, false, false)

  assert.equal(reason(arm(false), arm(false)), 'notShownNoArms')
  assert.equal(reason(arm(true), arm(false)), 'notShownNoLeader')
  assert.equal(reason(arm(false), arm(true)), 'notShownNoFollower')
  assert.equal(reason(arm(true, { emergencyStopped: true }), arm(true)), 'notShownStopped')
  assert.equal(reason(arm(true), arm(true, { configured: false })), 'notShownNoConfig')
  assert.equal(reason(arm(true), arm(true)), 'notShownNotStarted')
})

test('a running pair without a view was hidden', () => {
  assert.equal(notShownReason({ follower: arm(true), leader: arm(true) }, true, false), 'notShownHidden')
})
