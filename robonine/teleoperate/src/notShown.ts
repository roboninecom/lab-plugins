import type { ArmPair } from '@robonine/plugin-sdk'

/** Why a pair has no 3D view; names the text that says so. */
export type NotShownReason = 'notShownNoArms' | 'notShownNoLeader' | 'notShownNoFollower' | 'notShownStopped' | 'notShownNoConfig' | 'notShownNotStarted' | 'notShownHidden'

/**
 * Why a pair is missing from the 3D views while others are running.
 * @param arms - The pair
 * @param running - Whether it is being teleoperated
 * @param viewed - Whether its 3D view is on screen
 * @returns The first thing in the way, or null when the pair is shown
 */
export function notShownReason({ follower, leader }: Pick<ArmPair, 'follower' | 'leader'>, running: boolean, viewed: boolean): NotShownReason | null {
  if (running) {
    return viewed ? null : 'notShownHidden'
  }

  if (!follower.connection.connected) {
    return leader.connection.connected ? 'notShownNoFollower' : 'notShownNoArms'
  }

  if (!leader.connection.connected) {
    return 'notShownNoLeader'
  }

  if (follower.connection.emergencyStopped) {
    return 'notShownStopped'
  }

  return follower.robotConfig && leader.robotConfig ? 'notShownNotStarted' : 'notShownNoConfig'
}
