/** 길막이의 표정. smug는 뻔뻔함, what은 놀람, sad는 울음이다. */
export type Face = 'smug' | 'what' | 'sad'

export const FACES = {
  report: 'what',
  sending: 'what',
  done: 'sad',
  fail: 'smug',
  duplicate: 'smug',
  map: 'smug',
  mapBad: 'sad',
  lost: 'what',
  broken: 'sad',
  /** LINES.start의 대사와 순서가 같다. */
  start: ['smug', 'what', 'what', 'smug'],
  count: { one: 'sad', few: 'smug', many: 'what' },
} as const satisfies Record<string, Face | readonly Face[] | Record<string, Face>>
