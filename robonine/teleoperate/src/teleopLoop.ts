/** Pause between frames of a pair's loop. */
const FRAME_PAUSE_MS = 20
/** A leader that answers nothing for this long is treated as lost. */
const LEADER_SILENCE_MS = 2000

export interface TeleopLoopIO {
  /** The leader's joints in servo order; `value` is null for a motor that did not answer. */
  readLeader: () => Promise<Array<{ value: number | null }> | null>
  /** Send the pose to the follower. */
  writeFollower: (positions: number[]) => Promise<void>
  /** False once the arms are no longer the ones the loop was started with. */
  isSamePair: () => boolean
  /** The pose just mirrored (for the 3D view). */
  onPose?: (positions: number[]) => void
  /** The loop ended by itself. */
  onEnd: (reason: 'leader-silent' | 'pair-changed') => void
}

/**
 * Mirror one leader onto its follower until stopped. Every pair runs its own loop on its own
 * two buses, so a slow or failing pair never holds up another one.
 *
 * A motor that misses a reading keeps its last value: the follower's joint waits instead of
 * jumping somewhere made up. Nothing is sent until every joint has been read once.
 * @param io - The pair's arms
 * @returns Stops the loop; no command is sent after it returns
 */
export function startTeleopLoop(io: TeleopLoopIO): () => void {
  let running = true
  let last: Array<number | null> = []
  let lastAnswerAt = Date.now()

  const end = (reason: Parameters<TeleopLoopIO['onEnd']>[0]) => {
    running = false
    io.onEnd(reason)
  }

  const frame = async () => {
    const reading = await io.readLeader().catch(() => null)

    if (!running) {
      return
    }

    if (!io.isSamePair()) {
      end('pair-changed')

      return
    }

    if (reading?.some((joint) => joint.value !== null)) {
      lastAnswerAt = Date.now()
    } else if (Date.now() - lastAnswerAt > LEADER_SILENCE_MS) {
      end('leader-silent')

      return
    } else {
      return
    }

    last = reading.map((joint, i) => joint.value ?? last[i] ?? null)

    const pose = last.filter((value) => value !== null)

    if (pose.length === last.length) {
      io.onPose?.(pose)
      await io.writeFollower(pose).catch(() => {}) // transient write errors: the next frame repeats the pose
    }
  }

  const loop = async () => {
    while (running) {
      await frame()
      await new Promise<void>((resolve) => setTimeout(resolve, FRAME_PAUSE_MS))
    }
  }

  void loop()

  return () => {
    running = false
  }
}
