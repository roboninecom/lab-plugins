import type { PluginContext, WorldViewApi } from '@robonine/plugin-sdk'
import { fill, translations, type Translations } from './translations'
import { isReady, useTeleopPairs } from './useTeleopPairs'
import { CameraPicker, CameraPreview } from './cameraPanel'
import { useCameraChoice } from './useCameraChoice'
import { Info, Minimize2, Plus, Radio } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { notShownReason } from './notShown'
import { PairCard } from './pairCard'

interface Props {
  context: PluginContext
}

interface PairViewProps {
  context: PluginContext
  pair: number
  /** Shown over the view when several pairs are on screen. */
  label: string | null
  /** Take the whole row: the last of an odd number of views. */
  wide: boolean
  setView: (pair: number, view: WorldViewApi | null) => void
}

/** The 3D view of one running pair's follower. */
function PairView({ context, pair, label, wide, setView }: PairViewProps) {
  const ref = useCallback((view: WorldViewApi | null) => setView(pair, view), [pair, setView])

  return (
    <div className={wide ? 'relative overflow-hidden rounded-lg border min-h-0 lg:col-span-2' : 'relative overflow-hidden rounded-lg border min-h-0'} data-id="teleop-view" data-pair={pair}>
      <context.WorldView ref={ref} role={context.armPair(pair).followerRole} motionMode="instant" />
      {label && <span className="absolute top-2 right-2 rounded bg-background/80 px-2 py-0.5 text-xs font-medium pointer-events-none">{label}</span>}
    </div>
  )
}

export function PluginRoot({ context }: Props) {
  const t: Translations = useMemo(() => translations[context.locale as keyof typeof translations] ?? translations.en, [context.locale])
  const { Button, CameraView } = context.ui
  const cam = useCameraChoice(context.cameras)
  const { running, viewed, start, stop, toggleView, setView } = useTeleopPairs(context, (pair) => context.toast.error(fill(t.leaderSilent, pair)))
  // Pairs added by the user that may have no arms yet; the first pair is always listed.
  const [added, setAdded] = useState<number[]>([1])
  const pairs = [...new Set([...added, ...context.connectedArmPairs])].sort((a, b) => a - b)
  const ready = pairs.filter((pair) => isReady(context.armPair(pair)))
  const numbered = pairs.length > 1

  const notShown = pairs.flatMap((pair) => {
    const reason = notShownReason(context.armPair(pair), running.includes(pair), viewed.includes(pair))

    return reason ? [{ pair, text: fill(t[reason], pair) }] : []
  })

  const pairList = (
    <>
      {pairs.map((pair) => (
        <PairCard
          key={pair}
          context={context}
          t={t}
          arms={context.armPair(pair)}
          numbered={numbered}
          running={running.includes(pair)}
          viewed={running.length > 1 && running.includes(pair) ? viewed.includes(pair) : undefined}
          onStart={() => void start([pair])}
          onStop={() => stop([pair])}
          onToggleView={() => toggleView(pair)}
          onRemove={pair > 1 && !context.connectedArmPairs.includes(pair) ? () => setAdded((prev) => prev.filter((p) => p !== pair)) : undefined}
        />
      ))}
      <Button variant="ghost" className="w-full" onClick={() => setAdded((prev) => [...prev, ...pairs, Math.max(...pairs) + 1])}>
        <Plus className="w-4 h-4 mr-2" />
        {t.addPair}
      </Button>
    </>
  )

  if (running.length === 0) {
    return (
      <div className="flex flex-1 justify-center overflow-y-auto">
        <div className="max-w-md w-full space-y-4 my-auto py-4">
          <div>
            <h1 className="text-xl font-semibold">{t.title}</h1>
            <p className="text-sm text-muted-foreground mt-1">{t.description}</p>
          </div>

          {pairList}
          {ready.length > 0 && context.cameras.length > 0 && <CameraPicker cameras={context.cameras} selectedId={cam.selectedId} t={t} onSelect={cam.setSelectedId} />}

          <Button className="w-full" disabled={ready.length === 0} onClick={() => void start(ready)}>
            <Radio className="w-4 h-4 mr-2" />
            {ready.length > 1 ? fill(t.startMany, ready.length) : t.startTeleoperation}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 flex-1 min-h-0 lg:flex-row">
      <div className="flex flex-col gap-3 flex-1 min-h-0">
        {notShown.length > 0 && (
          <div className="flex items-start gap-2 rounded-md border bg-muted/50 px-3 py-2 text-sm" data-id="pairs-not-shown">
            <Info className="w-4 h-4 mt-0.5 shrink-0 text-muted-foreground" />
            <div>
              <p className="font-medium">{t.notShownTitle}</p>
              {notShown.map(({ pair, text }) => (
                <p key={pair} className="text-muted-foreground">
                  {text}
                </p>
              ))}
            </div>
          </div>
        )}
        <div className={viewed.length > 1 ? 'grid gap-3 flex-1 min-h-0 auto-rows-fr lg:grid-cols-2' : 'grid gap-3 flex-1 min-h-0 auto-rows-fr'}>
          {viewed.map((pair, i) => (
            <PairView
              key={pair}
              context={context}
              pair={pair}
              label={running.length > 1 ? fill(t.pair, pair) : null}
              wide={viewed.length > 1 && viewed.length % 2 === 1 && i === viewed.length - 1}
              setView={setView}
            />
          ))}
        </div>

        {cam.split && cam.camera && (
          // CameraView applies the user's saved flip (set in any camera tool) and
          // owns the flip buttons in its top-right corner.
          <CameraView stream={cam.camera.stream} className="flex-1 min-h-0">
            <Button
              size="icon"
              variant="secondary"
              className="absolute bottom-2 right-2 size-8 opacity-80 hover:opacity-100"
              title={t.exitSplitView}
              aria-label={t.exitSplitView}
              onClick={cam.toggleSplit}
            >
              <Minimize2 className="w-4 h-4" />
            </Button>
          </CameraView>
        )}
      </div>

      <div className="space-y-4 lg:w-64 lg:shrink-0 lg:overflow-y-auto">
        <h2 className="hidden lg:block text-lg font-semibold">{t.title}</h2>
        {pairList}
        {cam.camera && <CameraPreview context={context} camera={cam.camera} t={t} visible={cam.visible} split={cam.split} onToggleVisible={cam.toggleVisible} onSplit={cam.toggleSplit} />}
        <Button variant="destructive" className="w-full" onClick={() => stop(running)}>
          {running.length > 1 ? t.stopAll : t.stop}
        </Button>
      </div>
    </div>
  )
}
