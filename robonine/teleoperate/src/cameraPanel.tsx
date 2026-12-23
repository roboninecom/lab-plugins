import type { CameraHandle, PluginContext } from '@robonine/plugin-sdk'
import { Camera, CameraOff, Maximize2 } from 'lucide-react'
import type { Translations } from './translations'

interface CameraPickerProps {
  cameras: CameraHandle[]
  selectedId: string | null
  t: Translations
  onSelect: (id: string | null) => void
}

/** Choice of the camera to watch while teleoperating; a second click on it clears the choice. */
export function CameraPicker({ cameras, selectedId, t, onSelect }: CameraPickerProps) {
  return (
    <div className="rounded-lg border bg-card p-5 space-y-3">
      <p className="font-semibold text-sm">{t.cameraTitle}</p>
      <div className="space-y-1.5">
        {cameras.map((cam) => (
          <button
            key={cam.id}
            onClick={() => onSelect(cam.id === selectedId ? null : cam.id)}
            className={`w-full flex items-center gap-2 rounded-md border px-3 py-2 text-sm text-left transition-colors ${cam.id === selectedId ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted/50'}`}
          >
            <Camera className="w-4 h-4 shrink-0 text-muted-foreground" />
            <span className="flex-1 truncate">{cam.label}</span>
            <span
              className={`text-xs px-1.5 py-0.5 rounded ${cam.source === 'local' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'}`}
            >
              {cam.source === 'local' ? t.local : t.remote}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

interface CameraPreviewProps {
  context: PluginContext
  camera: CameraHandle
  t: Translations
  visible: boolean
  /** The feed is already shown large, under the 3D view. */
  split: boolean
  onToggleVisible: () => void
  onSplit: () => void
}

/** The camera in the side column while teleoperation runs. */
export function CameraPreview({ context, camera, t, visible, split, onToggleVisible, onSplit }: CameraPreviewProps) {
  const { Button, CameraView } = context.ui
  const ToggleIcon = visible ? CameraOff : Camera

  return (
    <>
      {visible && !split && (
        <CameraView stream={camera.stream} className="w-full aspect-video">
          <Button
            size="icon"
            variant="secondary"
            className="absolute bottom-2 right-2 size-8 opacity-80 hover:opacity-100"
            title={t.splitView}
            aria-label={t.splitView}
            onClick={onSplit}
          >
            <Maximize2 className="w-4 h-4" />
          </Button>
        </CameraView>
      )}
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground px-1">
        <Camera className="w-3.5 h-3.5 shrink-0" />
        <span className="flex-1 truncate">{camera.label}</span>
        <span className="rounded px-1.5 py-0.5 bg-muted">{camera.source === 'local' ? t.local : t.remote}</span>
      </div>
      <Button variant="outline" className="w-full" onClick={onToggleVisible}>
        <ToggleIcon className="w-4 h-4 mr-2" />
        {visible ? t.hideCamera : t.showCamera}
      </Button>
    </>
  )
}
