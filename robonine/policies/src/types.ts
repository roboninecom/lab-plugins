export type RecordingFrame = {
  seq: number
  ts: number
  /** Where the arm is. */
  joints: Record<string, number>
  /** Where the leader arm told it to be; only in teleoperated episodes. */
  action?: Record<string, number>
  sensors?: Record<string, number>
  image: string | null
  imageWidth: number | null
  imageHeight: number | null
}

export type SavedEpisode = {
  id: string
  task: string
  success: boolean | null
  frameCount: number
  source: string
  robotModel: string
  recordedAt: number
  frames: RecordingFrame[]
}
