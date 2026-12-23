import type { RecordingBlocker } from './recordingBlockers'
import type { PluginContext } from '@robonine/plugin-sdk'
import type { Copies } from './translations'
import { Info } from 'lucide-react'

interface RecordHintProps {
  blockers: RecordingBlocker[]
  teleoperating: boolean
  copies: Copies
}

/** Above the record button: why it is disabled, or what pressing it does to the arm. */
export function RecordHint({ blockers, teleoperating, copies }: RecordHintProps) {
  if (blockers.length > 0) {
    return (
      <div className="flex items-start gap-2 rounded-md border border-amber-500/40 bg-amber-500/5 px-3 py-2 text-sm text-amber-700 dark:text-amber-400" data-id="record-blockers">
        <Info className="w-4 h-4 mt-0.5 shrink-0" />
        <div className="space-y-1">
          <p className="font-medium">{copies.recordBlocked}</p>
          <ul className="list-disc pl-4 space-y-0.5">
            {blockers.map((blocker) => (
              <li key={blocker}>{copies[blocker]}</li>
            ))}
          </ul>
        </div>
      </div>
    )
  }

  return <p className="text-xs text-muted-foreground">{teleoperating ? copies.teleopRecording : copies.handGuided}</p>
}

interface RecordCameraPickerProps {
  context: PluginContext
  copies: Copies
  selectedId: string | null
  onSelect: (id: string) => void
}

/** Which of several cameras goes into the episode. */
export function RecordCameraPicker({ context, copies, selectedId, onSelect }: RecordCameraPickerProps) {
  const { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } = context.ui

  return (
    <div className="space-y-2" data-id="record-camera">
      <p className="text-sm font-medium">{copies.chooseCamera}</p>
      <Select value={selectedId ?? ''} onValueChange={onSelect}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder={copies.noCameraSelected} />
        </SelectTrigger>
        <SelectContent>
          {context.cameras.map((camera) => (
            <SelectItem key={camera.id} value={camera.id}>
              {camera.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
