import type { CameraHandle } from '@robonine/plugin-sdk'
import { useCallback, useEffect, useMemo, useState } from 'react'

const SPLIT_VIEW_STORAGE_KEY = 'robonine.teleoperate.splitView'

function readSplitViewPreference(): boolean {
  try {
    return localStorage.getItem(SPLIT_VIEW_STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

/**
 * Which camera is shown and how: in the side column, or large under the 3D view (remembered).
 * @param cameras - Cameras available to the plugin
 * @returns The choice and its setters
 */
export function useCameraChoice(cameras: CameraHandle[]) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [visible, setVisible] = useState(true)
  // Split view: the 3D area is divided top/bottom between the world view and the camera feed.
  const [splitView, setSplitView] = useState(readSplitViewPreference)
  const camera = useMemo<CameraHandle | null>(() => cameras.find((c) => c.id === selectedId) ?? null, [cameras, selectedId])

  // Keep selection in sync: auto-select when there's exactly one camera and nothing is
  // selected; clear selection when the selected camera disappears.
  useEffect(() => {
    if (!selectedId && cameras.length === 1) {
      setSelectedId(cameras[0].id)
    } else if (selectedId && !cameras.find((c) => c.id === selectedId)) {
      setSelectedId(null)
    }
  }, [cameras, selectedId])

  const toggleSplit = useCallback(() => {
    setSplitView((prev) => {
      try {
        localStorage.setItem(SPLIT_VIEW_STORAGE_KEY, prev ? '0' : '1')
      } catch {
        // storage unavailable — the toggle still works for this session
      }

      return !prev
    })
  }, [])

  const toggleVisible = useCallback(() => setVisible((v) => !v), [])

  return { camera, selectedId, setSelectedId, visible, toggleVisible, split: splitView && visible && camera !== null, toggleSplit }
}
