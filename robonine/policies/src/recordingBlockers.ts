/** Something the user still has to do before recording; names the text that says so. */
export type RecordingBlocker = 'needTask' | 'needCamera' | 'needCameraChoice'

/**
 * What keeps the "Start recording" button disabled.
 * @param task - Task description typed so far
 * @param cameraCount - Connected cameras
 * @param selectedCameraId - The camera to record, or null
 * @returns Everything that is missing, in the order it stands on the page; empty when recording can start
 */
export function recordingBlockers(task: string, cameraCount: number, selectedCameraId: string | null): RecordingBlocker[] {
  const blockers: RecordingBlocker[] = []

  if (!task.trim()) {
    blockers.push('needTask')
  }

  if (!selectedCameraId) {
    blockers.push(cameraCount === 0 ? 'needCamera' : 'needCameraChoice')
  }

  return blockers
}
