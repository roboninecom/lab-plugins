import type { ArmPair, PluginContext } from '@robonine/plugin-sdk'
import { useEffect, useMemo, useRef, useState } from 'react'
import { translations } from './translations'
import { ArmControl } from './armControl'
import { ArmPicker } from './armPicker'

interface Props {
  context: PluginContext
}

/** Moves any connected robot with sliders, one at a time; the others hold their pose meanwhile. */
export function PluginRoot({ context }: Props) {
  const t = useMemo(() => translations[context.locale as keyof typeof translations] ?? translations.en, [context.locale])
  const [selected, setSelected] = useState(1)
  // The robot being connected is the one to move next, unless its dialog is cancelled.
  const [awaited, setAwaited] = useState<number | null>(null)
  // Leaders are left out: they are moved by hand and stay limp.
  const arms = context.connectedArmPairs.map(context.armPair).filter(({ follower }) => follower.connection.connected)
  const active: ArmPair | undefined = arms.find(({ pair }) => pair === awaited) ?? arms.find(({ pair }) => pair === selected) ?? arms[0]
  const activeId = active?.follower.connection.id ?? null
  // Arms whose surroundings the user has confirmed to be clear.
  const warnedRef = useRef(new Set<string>())
  const free = Array.from({ length: arms.length + 1 }, (_, i) => i + 1).find((pair) => !arms.some((arm) => arm.pair === pair))!

  useEffect(() => {
    if (activeId && !warnedRef.current.has(activeId)) {
      warnedRef.current.add(activeId)
      void context.showSafetyWarning()
    }
  }, [activeId])

  useEffect(() => (activeId ? context.servo.registerEmergencyStop() : undefined), [activeId === null])

  const select = (pair: number) => {
    setAwaited(null)
    setSelected(pair)
  }

  const connectAnother = () => {
    setSelected(active?.pair ?? 1)
    setAwaited(free)
    context.armPair(free).follower.openConnectDialog()
  }

  if (!active) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="max-w-md w-full space-y-6">
          <div>
            <h1 className="text-xl font-semibold">{t.title}</h1>
            <p className="text-sm text-muted-foreground mt-1">{t.description}</p>
          </div>
          <div className="rounded-lg border bg-card p-5 space-y-3">
            <p className="font-semibold">{t.beforeYouStart}</p>
            <ol className="space-y-1.5 text-sm text-muted-foreground list-decimal list-inside">
              <li>{t.step1}</li>
              <li>{t.step2}</li>
              <li>{t.step3}</li>
            </ol>
          </div>
          <context.ui.Button className="w-full" onClick={context.openConnectDialog}>
            {t.connectRobot}
          </context.ui.Button>
        </div>
      </div>
    )
  }

  return (
    <ArmControl
      key={`${active.pair}/${activeId}`}
      context={context}
      t={t}
      arm={active.follower}
      role={active.followerRole}
      picker={<ArmPicker context={context} t={t} arms={arms} active={active.pair} onSelect={select} onConnect={connectAnother} />}
    />
  )
}
