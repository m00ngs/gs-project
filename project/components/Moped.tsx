import type { Face } from '@/lib/faces'

const INK = '#15171c'

type Stop = [offset: number, color: string]
const DOWN = { x1: 0, y1: 0, x2: 0, y2: 1 }
const ACROSS = { x1: 0, y1: 0, x2: 1, y2: 0 }

function Linear({ id, stops, dir = DOWN }: { id: string; stops: Stop[]; dir?: typeof DOWN }) {
  return (
    <linearGradient id={id} {...dir}>
      {stops.map(([offset, color]) => (
        <stop key={offset} offset={offset} stopColor={color} />
      ))}
    </linearGradient>
  )
}

function Radial({ id, stops }: { id: string; stops: Stop[] }) {
  return (
    <radialGradient id={id} cx={0.35} cy={0.28} r={0.85}>
      {stops.map(([offset, color]) => (
        <stop key={offset} offset={offset} stopColor={color} />
      ))}
    </radialGradient>
  )
}

/** 그림들이 함께 쓰는 색. AppShell에서 한 번만 그린다. display: none이면 색이 사라지므로 크기만 0으로 둔다. */
export function ArtDefs() {
  return (
    <svg aria-hidden="true" width="0" height="0" className="absolute">
      <defs>
        <Linear id="art-body" stops={[[0, '#fff08a'], [0.35, '#ffd61f'], [0.8, '#f7b500'], [1, '#d98c00']]} />
        <Linear id="art-deck" stops={[[0, '#ff9f6e'], [1, '#f76a2c']]} />
        <Linear id="art-fork" stops={[[0, '#7b8494'], [0.35, '#4a515f'], [1, '#22262e']]} />
        <Linear id="art-glass" stops={[[0, '#8fdcf7'], [1, '#2c7fb8']]} />
        <Linear id="art-lens" dir={ACROSS} stops={[[0, '#3c4454'], [1, '#14171d']]} />
        <Radial id="art-rubber" stops={[[0, '#69717f'], [0.5, '#383e49'], [1, '#191c22']]} />
        <Radial id="art-hub" stops={[[0, '#fff'], [0.6, '#dbe2ea'], [1, '#97a4b3']]} />
        <Radial id="art-face" stops={[[0, '#fffdf5'], [0.7, '#fff0cf'], [1, '#f3cf8e']]} />
      </defs>
    </svg>
  )
}

function Line({ d, color, width }: { d: string; color: string; width: number }) {
  return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
}

function Tire({ x, y, rx, ry }: { x: number; y: number; rx: number; ry: number }) {
  return (
    <>
      <ellipse cx={x + 8} cy={y - 3} rx={rx} ry={ry} fill="#14161b" />
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="url(#art-rubber)" />
      <ellipse cx={x - 1} cy={y + 1} rx={rx * 0.56} ry={ry * 0.56} fill="#15181d" />
      <ellipse cx={x - 2} cy={y} rx={rx * 0.5} ry={ry * 0.5} fill="url(#art-hub)" />
    </>
  )
}

function Mirror({ from, x, y }: { from: string; x: number; y: number }) {
  return (
    <>
      <Line d={`M${from}L${x} ${y}`} color="#23262d" width={8} />
      <circle cx={x} cy={y + 2} r={20} fill="#101216" />
      <circle cx={x} cy={y} r={20} fill="url(#art-rubber)" />
      <circle cx={x} cy={y} r={13} fill="url(#art-glass)" />
      <Line d={`M${x - 6} ${y - 3}q3 -6 8 -6`} color="#fff" width={3} />
    </>
  )
}

function Grip({ transform }: { transform: string }) {
  return (
    <g transform={transform}>
      <rect x={-32} y={-15} width={64} height={34} rx={17} fill={INK} />
      <rect x={-32} y={-15} width={64} height={29} rx={15} fill="url(#art-rubber)" />
      <Line d="M-16 -7H12" color="#8d96a5" width={4} />
    </g>
  )
}

function Eye({ face, x }: { face: Face; x: number }) {
  const side = x < 0 ? -1 : 1
  return (
    <>
      <ellipse cx={x} cy={0} rx={16} ry={face === 'what' ? 20 : 18} fill="#fff" />
      {face === 'smug' ? (
        <>
          <ellipse cx={x + 5} cy={5} rx={8} ry={9} fill={INK} />
          <ellipse cx={x + 8} cy={2} rx={2.6} ry={3} fill="#fff" />
          <path
            d={`M${x - 16.5} -1A16.5 18.5 0 0 1 ${x + 16.5} -1Q${x} -7 ${x - 16.5} -1Z`}
            fill="#ffd9a0"
          />
          <Line d={`M${x - 17} -2Q${x} -7 ${x + 17} -2`} color={INK} width={4} />
        </>
      ) : face === 'what' ? (
        <>
          <ellipse cx={x} cy={1} rx={7} ry={8} fill={INK} />
          <ellipse cx={x + 3} cy={-2} rx={2.4} ry={3} fill="#fff" />
        </>
      ) : (
        <>
          <ellipse cx={x} cy={5} rx={8} ry={9} fill={INK} />
          <ellipse cx={x + 3} cy={2} rx={3} ry={3} fill="#fff" />
          <Line d={`M${x + side * 14} -18L${x - side * 12} -27`} color={INK} width={5} />
          <ellipse cx={x + side * 9} cy={25} rx={5} ry={8} fill="#6cc7f5" className="tear" />
        </>
      )}
    </>
  )
}

function Mouth({ face }: { face: Face }) {
  if (face === 'what') return <ellipse cx={0} cy={34} rx={6} ry={8} fill={INK} />
  return <Line d={face === 'smug' ? 'M-12 30Q4 40 18 25' : 'M-12 38Q0 28 12 38'} color={INK} width={5} />
}

/** 스쿠터 길막이. 전조등이 얼굴이고 거울이 귀처럼 보인다. */
export function Moped({ face, className }: { face: Face; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 348 348" className={className}>
      <g transform="translate(20 34)">
        <ellipse cx={172} cy={294} rx={136} ry={14} fill="#0c2140" opacity={0.25} />
        {/* 뒷바퀴와 뒤쪽 몸통 */}
        <rect x={196} y={236} width={60} height={18} rx={9} fill="#2b303a" />
        <Tire x={258} y={248} rx={33} ry={39} />
        <path
          d="M168 236Q166 176 206 166H270Q306 172 312 216Q314 240 296 240Q286 206 258 206Q228 206 224 246Q196 256 168 236Z"
          fill="url(#art-body)"
        />
        <path d="M184 240Q180 190 212 182Q196 206 206 250Q194 250 184 240Z" fill="#e8a800" opacity={0.6} />
        <Line d="M212 176H266" color="#fff6b8" width={5} />
        <ellipse cx={304} cy={196} rx={11} ry={15} fill="#c8261a" />
        <ellipse cx={302} cy={193} rx={7} ry={10} fill="#ff5a48" />
        {/* 안장 */}
        <rect x={176} y={132} width={126} height={42} rx={21} fill="#101216" />
        <rect x={176} y={130} width={126} height={36} rx={18} fill="url(#art-rubber)" />
        <Line d="M196 140H262" color="#7d8695" width={5} />
        {/* 발판 */}
        <path d="M112 226Q150 244 196 226L206 246Q170 274 124 260Z" fill="url(#art-deck)" />
        <path d="M118 250Q164 266 204 242L206 248Q170 278 124 262Z" fill="#b83c0d" />
        {/* 앞바퀴와 앞쪽 몸통 */}
        <Tire x={82} y={252} rx={36} ry={42} />
        <path d="M76 130Q134 108 146 158Q152 206 184 226Q160 252 130 236Q104 214 78 204Z" fill="url(#art-body)" />
        <path
          d="M128 128Q140 134 146 158Q152 206 184 226Q172 240 156 240Q128 206 128 128Z"
          fill="#d98c00"
          opacity={0.4}
        />
        <Line d="M92 142Q86 168 90 192" color="#fff6b8" width={6} />
        <path
          d="M34 240Q34 188 84 184Q132 186 138 236Q128 246 118 236Q108 210 82 210Q56 212 50 240Q38 250 34 240Z"
          fill="url(#art-deck)"
        />
        <Line d="M54 212Q66 198 86 197" color="#ffc4a3" width={5} />
        <rect x={74} y={214} width={18} height={46} rx={9} fill="url(#art-fork)" />
        {/* 거울과 손잡이 */}
        <Mirror from="72 54" x={34} y={14} />
        <Mirror from="136 54" x={176} y={12} />
        <Grip transform="translate(24 96) rotate(8)" />
        <Grip transform="translate(186 92) rotate(-8)" />
        {/* 얼굴 */}
        <g transform="translate(104 92) scale(1.02)">
          <circle cy={4} r={56} fill="#b87300" />
          <circle r={56} fill="url(#art-body)" />
          <circle r={45} fill="#23262d" />
          <circle r={42} fill="url(#art-face)" />
          <Line d="M-36 -34Q-22 -50 2 -51" color="#fffbdc" width={5} />
          <g transform="translate(0 -5) scale(.82)">
            <Eye face={face} x={-22} />
            <Eye face={face} x={22} />
            <Mouth face={face} />
          </g>
        </g>
      </g>
    </svg>
  )
}

export function PaperPlane({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 110 76" className={className}>
      <path d="M4 34L106 6L62 70L46 46Z" fill="#fff" />
      <path d="M106 6L46 46L62 70Z" fill="#c9dcee" />
      <path d="M106 6L46 46L44 66L56 58Z" fill="#9db9d3" />
      <path d="M4 34L106 6L46 46Z" fill="#fff" />
    </svg>
  )
}

/** 완료 화면의 표정. 선글라스가 위에서 내려온다. */
export function CoolFace({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 214 92" className={className}>
      <Line d="M34 8Q8 46 34 84M180 8Q206 46 180 84" color={INK} width={11} />
      <circle cx={74} cy={42} r={9} fill={INK} />
      <circle cx={140} cy={42} r={9} fill={INK} />
      <Line d="M94 68H120" color={INK} width={8} />
      <g className="shades">
        <Line d="M44 26H170" color={INK} width={9} />
        <path
          d="M46 24H101V46Q99 64 76 64Q48 64 46 40ZM113 24H168V40Q166 64 138 64Q115 64 113 46Z"
          fill="url(#art-lens)"
        />
        <Line d="M57 36h13M124 36h13" color="#fff" width={5} />
      </g>
    </svg>
  )
}
