import type { ArmPair, PluginContext } from '@robonine/plugin-sdk'
import { fill, type Translations } from './translations'
import { Plus } from 'lucide-react'

interface Props {
  context: PluginContext
  t: Translations
  arms: ArmPair[]
  /** Pair number of the robot being moved. */
  active: number
  onSelect: (pair: number) => void
  onConnect: () => void
}

/** Which of the connected robots the sliders move, and the button that connects one more. */
export function ArmPicker({ context, t, arms, active, onSelect, onConnect }: Props) {
  const { Button } = context.ui

  return (
    <div className="space-y-2" data-id="arm-picker">
      {arms.length > 1 && (
        <>
          <p className="text-sm font-medium">{t.whichRobot}</p>
          {arms.map(({ pair, follower }) => (
            <button
              key={pair}
              aria-pressed={pair === active}
              data-pair={pair}
              onClick={() => onSelect(pair)}
              className={`w-full rounded-md border px-3 py-2 text-left text-sm transition-colors ${pair === active ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted/50'}`}
            >
              <span className="block font-medium">{fill(t.robot, pair)}</span>
              <span className="block truncate text-xs text-muted-foreground">{follower.connection.robotName ?? follower.robotConfig?.modelId}</span>
            </button>
          ))}
          <p className="text-xs text-muted-foreground">{t.othersHold}</p>
        </>
      )}
      <Button variant="outline" size="sm" className="w-full" onClick={onConnect}>
        <Plus className="w-4 h-4 mr-2" />
        {t.connectAnother}
      </Button>
    </div>
  )
}
