import { recordingBlockers } from '../src/recordingBlockers.ts'
import { namedPose } from '../src/namedPose.ts'
import assert from 'node:assert/strict'
import { test } from 'node:test'

test('the record button names everything that is missing', () => {
  assert.deepEqual(recordingBlockers('  ', 0, null), ['needTask', 'needCamera'])
  assert.deepEqual(recordingBlockers('', 1, 'a'), ['needTask'])
  assert.deepEqual(recordingBlockers('pick', 0, null), ['needCamera'])
})

test('with several cameras it asks to choose one, not to connect one', () => {
  assert.deepEqual(recordingBlockers('pick', 2, null), ['needCameraChoice'])
})

test('nothing is missing once there is a task and a camera', () => {
  assert.deepEqual(recordingBlockers('pick', 2, 'a'), [])
})

test('a pose is named in servo order without the excluded joints', () => {
  assert.deepEqual(namedPose(['pan', 'lift', 'grip'], [0.123456, -1, 0], new Set(['lift'])), { pan: 0.1235, grip: 0 })
})
