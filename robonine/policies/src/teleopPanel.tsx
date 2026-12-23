import { translations as teleopTranslations } from '../../teleoperate/src/translations'
import type { ArmPair, PluginContext } from '@robonine/plugin-sdk'
import { isReady } from '../../teleoperate/src/useTeleopPairs'
import { PairCard } from '../../teleoperate/src/pairCard'
import type { Copies } from './translations'
import { Radio, Square } from 'lucide-react'

interface Props {
  context: PluginContext
  copies: Copies
  arms: ArmPair
  running: boolean
  /** A policy is driving the arm. */
  inferring: boolean
  onStart: () => void
  onStop: () => void
}

/** Connects a leader arm and has the robot follow it, so that demonstrations can be recorded by teleoperation. */
export function TeleopPanel({ context, copies, arms, running, inferring, onStart, onStop }: Props) {
  const { Button } = context.ui
  const t = teleopTranslations[context.locale as keyof typeof teleopTranslations] ?? teleopTranslations.en
  const leaderConnected = arms.leader.connection.connected
  const blocked = inferring ? copies.teleopBlockedByInference : arms.follower.connection.emergencyStopped ? copies.teleopBlockedByStop : null

  return (
    <div className="space-y-3" data-id="policies-teleop" data-running={running}>
      <p className="text-sm font-medium">{copies.teleoperation}</p>
      {!leaderConnected && <p className="text-xs text-muted-foreground">{copies.teleopHint}</p>}

      <PairCard context={context} t={t} arms={arms} numbered={false} running={running} onStart={onStart} onStop={onStop} onToggleView={() => {}} />

      {running ? (
        <Button variant="outline" className="w-full" onClick={onStop}>
          <Square className="w-4 h-4 mr-2" />
          {copies.stopTeleop}
        </Button>
      ) : (
        leaderConnected && (
          <Button className="w-full" disabled={blocked !== null || !isReady(arms)} onClick={onStart}>
            <Radio className="w-4 h-4 mr-2" />
            {copies.startTeleop}
          </Button>
        )
      )}
      {!running && leaderConnected && blocked && <p className="text-xs text-muted-foreground">{blocked}</p>}
    </div>
  )
}
