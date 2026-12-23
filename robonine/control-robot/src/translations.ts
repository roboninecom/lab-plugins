export const translations = {
  en: {
    title: 'Control robot',
    description: 'Manually move each joint of your robot arm using on-screen sliders.',
    beforeYouStart: 'Before you start',
    step1: 'Make sure the area around the robot is clear.',
    step2: 'Connect the robot via USB or use a virtual connection.',
    step3: 'Click "Connect robot".',
    connectRobot: 'Connect robot',
    liveDescription: 'Use the sliders to move each joint. Press "Go home" to return the arm to its neutral position.',
    goHome: 'Go home',
    node: 'Node',
    computePosition: 'Compute position',
    debounce: 'Debounce',
    forwKinem: 'Forw. kinem.',
    revKinem: 'Inv. kinem.',
    targetPosition: 'Target position',
    applyXyzTo: 'Apply XYZ to',
    solving: 'Solving…',
    ikFailed: 'No solution found',
    otherJoints: 'Other joints',
    whichRobot: 'Robot to move',
    robot: 'Robot {n}',
    othersHold: 'The sliders move the selected robot. The others stay where they are.',
    connectAnother: 'Connect another robot',
  },
  ru: {
    title: 'Управление роботом',
    description: 'Управляйте каждым суставом руки-робота с помощью ползунков на экране.',
    beforeYouStart: 'Перед началом',
    step1: 'Убедитесь, что вокруг робота нет препятствий.',
    step2: 'Подключите робота через USB или используйте виртуальное подключение.',
    step3: 'Нажмите «Подключить робота».',
    connectRobot: 'Подключить робота',
    liveDescription: 'Используйте ползунки для перемещения каждого сустава. Нажмите «Домой», чтобы вернуть руку в нейтральное положение.',
    goHome: 'Домой',
    node: 'Узел',
    computePosition: 'Вычислить позицию',
    debounce: 'Дебаунс',
    forwKinem: 'Пр. кинем.',
    revKinem: 'Обр. кинем.',
    targetPosition: 'Целевая позиция',
    applyXyzTo: 'Применить XYZ к',
    solving: 'Решение…',
    ikFailed: 'Решение не найдено',
    otherJoints: 'Прочие суставы',
    whichRobot: 'Каким роботом управлять',
    robot: 'Робот {n}',
    othersHold: 'Ползунки двигают выбранного робота. Остальные остаются на месте.',
    connectAnother: 'Подключить ещё одного робота',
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
  return text.replace('{n}', String(n))
}
