/**
 * Name the values of a pose, leaving out the joints that are not recorded.
 * @param names - Joint names in servo order
 * @param pose - Joint values in the same order
 * @param excluded - Joints the user took out of the training data
 * @returns Value by joint name, rounded like the recorded state
 */
export function namedPose(names: string[], pose: number[], excluded: ReadonlySet<string>): Record<string, number> {
  const entries = names.map((name, i) => [name, pose[i]] as const)

  return Object.fromEntries(entries.filter(([name, value]) => value !== undefined && !excluded.has(name)).map(([name, value]) => [name, parseFloat(value.toFixed(4))]))
}
