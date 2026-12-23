import { AlertTriangle, CheckCircle2, Eye, EyeOff, Hand, X } from 'lucide-react'
import type { ArmPair, PluginContext, RobotHandle } from '@robonine/plugin-sdk'
import { fill, type Translations } from './translations'
import { isReady } from './useTeleopPairs'

interface ArmRowProps {
  context: PluginContext
  arm: RobotHandle
  label: string
  connectLabel: string
}

/** One arm of a pair: which robot it is, or the button that connects it. */
function ArmRow({ context, arm, label, connectLabel }: ArmRowProps) {
  const { Button } = context.ui
  const { connected, robotName } = arm.connection
  const name = robotName ?? arm.robotConfig?.modelId

  if (!connected) {
    return (
      <Button variant="outline" size="sm" className="w-full" onClick={arm.openConnectDialog}>
        {connectLabel}
      </Button>
    )
  }

  return (
    <div className="flex items-start gap-2 text-sm">
      <CheckCircle2 className="w-4 h-4 mt-0.5 text-green-500 shrink-0" />
      <div className="min-w-0">
        <p>{label}</p>
        {name && (
          <p className="truncate text-xs text-muted-foreground" title={name}>
            {name}
          </p>
        )}
      </div>
    </div>
  )
}

/** A line of advice in a pair's card. */
function Warning({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2 rounded-md border border-amber-500/40 bg-amber-500/5 px-3 py-2 text-xs text-amber-700 dark:text-amber-400">
      <AlertTriangle className="w-4 h-4 shrink-0" />
      <div className="space-y-2">{children}</div>
    </div>
  )
}

interface PairCardProps {
  context: PluginContext
  t: Translations
  arms: ArmPair
  /** Several pairs are listed: name this one and give it its own start/stop. */
  numbered: boolean
  running: boolean
  /** Whether the pair's 3D view is shown; undefined when there is nothing to choose. */
  viewed?: boolean
  onStart: () => void
  onStop: () => void
  onToggleView: () => void
  /** Set for an added pair with no arms yet. */
  onRemove?: () => void
}

/** One leader/follower pair: its two arms, what is wrong with them, and its own controls. */
export function PairCard({ context, t, arms, numbered, running, viewed, onStart, onStop, onToggleView, onRemove }: PairCardProps) {
  const { Button } = context.ui
  const { follower, leader, pair } = arms
  const bothConnected = follower.connection.connected && leader.connection.connected
  const unconfigured = bothConnected && (!follower.robotConfig || !leader.robotConfig)
  const mismatch = follower.robotConfig && leader.robotConfig && follower.robotConfig.modelId !== leader.robotConfig.modelId
  const viewLabel = viewed ? t.hideView : t.showView

  return (
    <div className="rounded-lg border bg-card p-4 space-y-3" data-id="teleop-pair" data-pair={pair} data-running={running}>
      {numbered && (
        <div className="flex items-center gap-1">
          <p className="mr-auto text-sm font-semibold">{fill(t.pair, pair)}</p>
          {viewed !== undefined && (
            <Button size="icon" variant="ghost" className="size-7" title={viewLabel} aria-label={viewLabel} onClick={onToggleView}>
              {viewed ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            </Button>
          )}
          {onRemove && (
            <Button size="icon" variant="ghost" className="size-7" title={t.removePair} aria-label={t.removePair} onClick={onRemove}>
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>
      )}

      <ArmRow context={context} arm={follower} label={t.follower} connectLabel={t.connectFollower} />
      <ArmRow context={context} arm={leader} label={t.leader} connectLabel={t.connectLeader} />

      {/* A simulated leader has no handle to hold: its joints are moved in a panel. */}
      {leader.connection.virtual && (
        <Button size="sm" variant="outline" className="w-full" onClick={leader.showVirtualPanel}>
          <Hand className="w-4 h-4 mr-2" />
          {t.moveLeader}
        </Button>
      )}

      {unconfigured && <Warning>{t.calibrationWarning}</Warning>}
      {mismatch && <Warning>{t.modelMismatch}</Warning>}
      {leader.connection.holding && (
        <Warning>
          <p>{t.leaderHolding}</p>
          <Button size="sm" variant="outline" onClick={() => void leader.servo.disableTorque()}>
            {t.releaseLeader}
          </Button>
        </Warning>
      )}

      {numbered && bothConnected && (
        <Button size="sm" variant={running ? 'outline' : 'secondary'} className="w-full" disabled={!running && !isReady(arms)} onClick={running ? onStop : onStart}>
          {fill(running ? t.stopPair : t.startPair, pair)}
        </Button>
      )}
    </div>
  )
}
