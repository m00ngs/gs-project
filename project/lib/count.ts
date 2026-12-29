export const COUNT_LABELS = {
  one: '1대',
  few: '2~4대',
  many: '5대 이상',
} as const

export type Count = keyof typeof COUNT_LABELS

export const isCount = (value: unknown): value is Count => typeof value === 'string' && Object.hasOwn(COUNT_LABELS, value)
