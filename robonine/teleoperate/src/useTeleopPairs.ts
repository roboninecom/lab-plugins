import type { ArmPair, PluginContext, WorldViewApi } from '@robonine/plugin-sdk'
import { useCallback, useEffect, useRef, useState } from 'react'
import { startTeleopLoop } from './teleopLoop'

/** 3D views shown at once: each is a WebGL scene of its own, and they share the thread with the control loops. */
const MAX_VIEWS = 4

/**
 * Whether a pair can be started.
 * @param pair - The pair
 * @returns True when both arms are connected, known and not emergency-stopped
 */
export function isReady({ follower, leader }: ArmPair): boolean {
  return follower.robotConfig !== null && leader.robotConfig !== null && follower.connection.connected && leader.connection.connected && !follower.connection.emergencyStopped
}

/**
 * Runs teleoperation for any number of leader/follower pairs, each started and stopped on its own.
 * @param context - Plugin context
 * @param onLeaderSilent - Called when a pair stops because its leader no longer answers
 * @returns Running pairs, the pairs with a 3D view, the pose each pair was last sent, and the controls
 */
export function useTeleopPairs(context: PluginContext, onLeaderSilent: (pair: number) => void) {
  const [running, setRunning] = useState<number[]>([])
  const [viewed, setViewed] = useState<number[]>([])
  const stops = useRef(new Map<number, () => void>())
  const views = useRef(new Map<number, WorldViewApi>())
  const poses = useRef(new Map<number, number[]>())
  // The loops outlive renders and always need the current handles.
  const contextRef = useRef(context)
  const onLeaderSilentRef = useRef(onLeaderSilent)
  const anyRunning = running.length > 0

  contextRef.current = context
  onLeaderSilentRef.current = onLeaderSilent

  const stop = useCallback((pairs: number[]) => {
    for (const pair of pairs) {
      stops.current.get(pair)?.()
      stops.current.delete(pair)
      poses.current.delete(pair)
    }
    setRunning((prev) => prev.filter((pair) => !pairs.includes(pair)))
    setViewed((prev) => prev.filter((pair) => !pairs.includes(pair)))
  }, [])

  const startOne = useCallback(
    (pair: number) => {
      const arms = () => contextRef.current.armPair(pair)
      const { follower, leader } = arms()
      const ids = [follower.connection.id, leader.connection.id]

      stops.current.get(pair)?.()
      stops.current.set(
        pair,
        startTeleopLoop({
          readLeader: () => arms().leader.servo.readJointPositionsStatus(),
          writeFollower: (positions) => arms().follower.servo.setJointPositions(positions),
          isSamePair: () => arms().follower.connection.id === ids[0] && arms().leader.connection.id === ids[1],
          onPose: (positions) => {
            const view = views.current.get(pair)
            const joints = Object.entries(arms().follower.robotConfig?.jointServoId ?? {}).sort(([, a], [, b]) => a - b)

            poses.current.set(pair, positions)
            joints.slice(0, positions.length).forEach(([name], i) => view?.setJoint(name, positions[i]))
          },
          onEnd: (reason) => {
            stop([pair])
            if (reason === 'leader-silent') {
              onLeaderSilentRef.current(pair)
            }
          },
        }),
      )
    },
    [stop],
  )

  const start = useCallback(
    async (pairs: number[]) => {
      const confirmed = await contextRef.current.showSafetyWarning()
      // An arm may have been unplugged while the warning was open.
      const ready = pairs.filter((pair) => isReady(contextRef.current.armPair(pair)))

      if (!confirmed || ready.length === 0) {
        return
      }

      ready.forEach(startOne)
      setRunning((prev) => [...new Set([...prev, ...ready])].sort((a, b) => a - b))
      setViewed((prev) => [...new Set([...prev, ...ready])].slice(0, MAX_VIEWS))
    },
    [startOne],
  )

  // Stop a pair whose arm disconnected or was emergency-stopped: resuming after the stop must
  // not send the follower off to wherever the leader is by then.
  useEffect(() => {
    const dead = running.filter((pair) => !isReady(context.armPair(pair)))

    if (dead.length > 0) {
      stop(dead)
    }
  }, [context, running, stop])

  // The emergency-stop button stays on screen while anything runs.
  useEffect(() => (anyRunning ? contextRef.current.servo.registerEmergencyStop() : undefined), [anyRunning])

  useEffect(() => {
    const active = stops.current

    return () => active.forEach((stopLoop) => stopLoop())
  }, [])

  const toggleView = useCallback((pair: number) => {
    setViewed((prev) => (prev.includes(pair) ? prev.filter((p) => p !== pair) : [...prev, pair].slice(-MAX_VIEWS)))
  }, [])

  const setView = useCallback((pair: number, view: WorldViewApi | null) => {
    if (view) {
      views.current.set(pair, view)
    } else {
      views.current.delete(pair)
    }
  }, [])

  /** The leader's pose last mirrored by a running pair, in servo order; null before the first one. */
  const lastPose = useCallback((pair: number): number[] | null => poses.current.get(pair) ?? null, [])

  return { running, viewed, start, stop, toggleView, setView, lastPose }
}
