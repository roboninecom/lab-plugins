export const translations = {
  en: {
    title: 'Teleoperate',
    description: 'Mirror a leader arm to a follower arm in real time. Add a pair for every further leader and follower.',
    connectFollower: 'Connect follower arm',
    connectLeader: 'Connect leader arm',
    calibrationWarning: 'One or both arms have no configuration loaded. Run the calibration tools first for best results.',
    modelMismatch: 'The arms have different models. Joint positions may not map correctly.',
    cameraTitle: 'Camera (optional)',
    startTeleoperation: 'Start teleoperation',
    // Camera
    local: 'Local',
    remote: 'Remote',
    // Running
    follower: 'Follower arm',
    leader: 'Leader arm',
    hideCamera: 'Hide camera',
    showCamera: 'Show camera',
    splitView: 'Show camera below the 3D view',
    exitSplitView: 'Back to small preview',
    stop: 'Stop',
    // Several pairs
    pair: 'Pair {n}',
    addPair: 'Add another pair',
    removePair: 'Remove this pair',
    startMany: 'Start all pairs ({n})',
    stopAll: 'Stop all pairs',
    startPair: 'Start pair {n}',
    stopPair: 'Stop pair {n}',
    showView: 'Show the 3D view',
    hideView: 'Hide the 3D view',
    leaderHolding: 'The motors of the leader arm are on, so it cannot be moved by hand. Hold the arm before you release it: it will go limp.',
    releaseLeader: 'Release motors',
    moveLeader: 'Move the virtual leader',
    notShownTitle: 'Only running pairs are shown in 3D',
    notShownNoArms: 'Pair {n} has no arms yet. Connect its follower and leader, then start it.',
    notShownNoLeader: 'Pair {n} has no leader arm, so nothing can move its follower. Connect a leader, then start the pair.',
    notShownNoFollower: 'Pair {n} has no follower arm. Connect one, then start the pair.',
    notShownStopped: 'Pair {n} is emergency-stopped. Resume it, then start it again.',
    notShownNoConfig: 'Pair {n} has an arm without a configuration, so it cannot be started. Run the calibration tools first.',
    notShownNotStarted: 'Pair {n} is connected but not running. Press “Start pair {n}”.',
    notShownHidden: 'Pair {n} is running, but its 3D view is hidden. Press the eye button in its card to show it.',
    leaderSilent: 'Pair {n} stopped: its leader arm does not answer. Check its cable and power.',
  },
  ru: {
    title: 'Телеуправление',
    description: 'Синхронизируйте ведущую руку с ведомой в реальном времени. Для каждой следующей ведущей и ведомой руки добавьте пару.',
    connectFollower: 'Подключить ведомую руку',
    connectLeader: 'Подключить ведущую руку',
    calibrationWarning: 'У одной или обеих рук не загружена конфигурация. Для лучших результатов сначала выполните калибровку.',
    modelMismatch: 'Руки имеют разные модели. Позиции суставов могут не совпасть.',
    cameraTitle: 'Камера (необязательно)',
    startTeleoperation: 'Начать телеуправление',
    local: 'Локальная',
    remote: 'Удалённая',
    follower: 'Ведомая рука',
    leader: 'Ведущая рука',
    hideCamera: 'Скрыть камеру',
    showCamera: 'Показать камеру',
    splitView: 'Показать камеру под 3D-видом',
    exitSplitView: 'Вернуть маленькое превью',
    stop: 'Остановить',
    pair: 'Пара {n}',
    addPair: 'Добавить ещё пару',
    removePair: 'Убрать эту пару',
    startMany: 'Запустить все пары ({n})',
    stopAll: 'Остановить все пары',
    startPair: 'Запустить пару {n}',
    stopPair: 'Остановить пару {n}',
    showView: 'Показать 3D-вид',
    hideView: 'Скрыть 3D-вид',
    leaderHolding: 'Моторы ведущей руки включены, поэтому её нельзя двигать руками. Придержите руку, прежде чем отпустить моторы: она обмякнет.',
    releaseLeader: 'Отпустить моторы',
    moveLeader: 'Двигать виртуальную ведущую',
    notShownTitle: 'В 3D показаны только запущенные пары',
    notShownNoArms: 'В паре {n} ещё нет рук. Подключите ведомую и ведущую, затем запустите пару.',
    notShownNoLeader: 'В паре {n} нет ведущей руки, поэтому ведомой нечем управлять. Подключите ведущую и запустите пару.',
    notShownNoFollower: 'В паре {n} нет ведомой руки. Подключите её и запустите пару.',
    notShownStopped: 'Пара {n} остановлена аварийной кнопкой. Возобновите её работу и запустите снова.',
    notShownNoConfig: 'В паре {n} у одной из рук нет конфигурации, поэтому пару нельзя запустить. Сначала выполните калибровку.',
    notShownNotStarted: 'Пара {n} подключена, но не запущена. Нажмите «Запустить пару {n}».',
    notShownHidden: 'Пара {n} работает, но её 3D-вид скрыт. Чтобы показать его, нажмите кнопку с глазом в карточке пары.',
    leaderSilent: 'Пара {n} остановлена: ведущая рука не отвечает. Проверьте кабель и питание.',
  },
} satisfies Record<string, Record<string, string>>

export type Translations = Record<keyof (typeof translations)['en'], string>

/**
 * Put a number into a translated text.
 * @param text - Text with an `{n}` placeholder
 * @param n - The number
 * @returns The finished text
 */
export function fill(text: string, n: number): string {
  return text.replaceAll('{n}', String(n))
}
