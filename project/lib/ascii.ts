export type Face = '[^_^]' | '[o_o]' | '[O_O]' | '[;_;]' | '[~_~]'

export const FACES = {
  start: '[^_^]',
  report: '[o_o]',
  sending: '[O_O]',
  done: '[;_;]',
  fail: '[~_~]',
} as const satisfies Record<string, Face>

export function gilmakArt(face: Face): string[] {
  return [
    `o==${face}==o`,
    '     \\\\',
    '      \\\\',
    '       \\\\',
    '________\\\\_',
    '\\__________\\',
    ' (@)     (@)',
  ]
}

/** Lines of the art that form the footboard, painted orange. */
export const DECK_LINES = new Set([4, 5])

export const PLANE = ['\\`-._', ' \\   `-._', '  )------->', " /   _.-'", "/_.-'"]

/** 선글라스를 쓰는 세 컷. null 자리에는 선글라스 그림이 들어간다. */
export const SHADES = [['( •_•)'], ['( •_•)>', null], ['(', null, ')']] as const
