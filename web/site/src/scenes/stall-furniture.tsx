// The bookstall itself: a striped cloth awning with its board, a lantern, and what stands on the platform.
import { memo } from 'react'

/** Awning of striped cloth with a scalloped edge. w and h are in rem, so it never stretches. */
export const Awning = memo(({ w, h }: { w: number; h: number }) => {
  const n = Math.max(8, Math.round(w / 2.7)), s = w / n, r = s / 2, drop = h - r * 0.72 - 0.15
  return (
    <svg className="bs-awning" viewBox={`0 0 ${w} ${h}`} width={`${w}rem`} height={`${h}rem`} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => {
        const x = i * s, c = i % 2 ? '#f5f3ec' : '#b8323a', d = `M${x} 0H${x + s}V${drop}C${x + s} ${drop + r * 0.95} ${x} ${drop + r * 0.95} ${x} ${drop}Z`
        return (
          <g key={i}>
            <path d={d} fill={c} />
            <path d={`M${x + s * 0.7} 0H${x + s}V${drop}C${x + s} ${drop + r * 0.5} ${x + s * 0.86} ${drop + r * 0.68} ${x + s * 0.7} ${drop + r * 0.7}Z`} fill="rgb(40 6 30 / .13)" />
            <path d={`M${x + 0.16} ${drop - 0.05}C${x + 0.24} ${drop + r * 0.68} ${x + s - 0.24} ${drop + r * 0.68} ${x + s - 0.16} ${drop - 0.05}`} fill="none" stroke={i % 2 ? '#b8323a' : '#f5f3ec'} strokeWidth=".07" strokeDasharray=".28 .22" />
          </g>
        )
      })}
      <rect width={w} height=".5" fill="#5a3720" /><path d={`M0 .72H${w}`} stroke="#f2b01e" strokeWidth=".1" strokeDasharray=".5 .36" />
    </svg>
  )
})

/** A hurricane lantern, hung on a cord. */
export const Lantern = memo(({ className }: { className: string }) => (
  <svg className={className} viewBox="0 0 40 92" aria-hidden="true">
    <path d="M20 0V24" stroke="#2a1b12" strokeWidth="2" />
    <path d="M10 36C10 20 30 20 30 36" fill="none" stroke="#c9a24a" strokeWidth="2.6" />
    <path d="M9 36H31L28 30H12Z" fill="#8a6a2a" />
    <path d="M11 37C5 52 6 64 12 74H28C34 64 35 52 29 37Z" fill="#ffd98a" />
    <path d="M20 66C14 66 13 58 20 47C27 58 26 66 20 66Z" fill="#f2b01e" /><path d="M20 65C17.500 64 17.500 60 20 55C22.500 60 22.500 64 20 65Z" fill="#fff6d6" />
    <path d="M14 38C10 52 10 62 15 73M26 38C30 52 30 62 25 73M8.500 55H31.500" fill="none" stroke="#8a6a2a" strokeWidth="1.800" />
    <path d="M9 74H31L33 84H7Z" fill="#8a6a2a" /><path d="M5 84H35V89H5Z" fill="#c9a24a" />
  </svg>
))

/** A kettle on its little stove, and clay cups. */
export const Chai = memo(({ className }: { className: string }) => (
  <svg className={className} viewBox="0 0 190 100" aria-hidden="true">
    <path d="M18 98L24 66H82L88 98Z" fill="#2b2a33" /><path d="M30 82H76V92H30Z" fill="#14131a" /><path d="M38 90C40 84 44 82 46 86C48 80 54 82 54 87C58 82 64 85 62 90Z" fill="#f2b01e" />
    <path d="M20 66H86" stroke="#4a4856" strokeWidth="5" strokeLinecap="round" />
    <path d="M28 62C22 40 32 26 53 26C74 26 84 40 78 62Z" fill="#b9bfcb" /><path d="M30 58C28 42 36 32 50 30" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="4" strokeLinecap="round" />
    <path d="M76 50C92 46 92 34 104 28L108 33C98 40 100 56 77 60Z" fill="#a4abb9" /><path d="M36 28C36 12 70 12 70 28" fill="none" stroke="#5a3720" strokeWidth="6" strokeLinecap="round" />
    <path d="M43 27H63L60 20H46Z" fill="#8d93a2" /><circle cx="53" cy="18" r="4" fill="#2b2a33" />
    {[112, 138, 164].map((x, i) => <g key={x} transform={`translate(${x} ${i === 1 ? 0 : 2})`}><path d="M0 70H22L18 98H4Z" fill="#b4623a" /><path d="M0 70H22V75H0Z" fill="#8f4827" /><path d="M4 84H18" stroke="#e59a6e" strokeWidth="2" strokeDasharray="3 3" /></g>)}
    <path d="M118 62C112 54 126 52 120 42M146 60C140 52 154 50 148 40" fill="none" stroke="#f5f3ec" strokeOpacity=".55" strokeWidth="3" strokeLinecap="round" />
  </svg>
))

/** A tin trunk with newspapers tied up on it. */
export const Trunk = memo(({ className }: { className: string }) => (
  <svg className={className} viewBox="0 0 190 100" aria-hidden="true">
    <path d="M20 54H170V98H20Z" fill="#1f5f66" /><path d="M20 54H170V64H20Z" fill="#174a50" /><path d="M30 72H160V92H30Z" fill="none" stroke="#f2d9a0" strokeWidth="1.600" strokeDasharray="6 4" />
    <path d="M52 54V98M138 54V98" stroke="#c9a24a" strokeWidth="5" /><rect x="84" y="60" width="22" height="14" rx="2" fill="#c9a24a" /><circle cx="95" cy="68" r="2.600" fill="#3a2a12" />
    {[0, 1, 2, 3].map((k) => <g key={k} transform={`translate(${44 + (k % 2) * 5} ${45 - k * 9})`}><path d="M0 0H96V9H0Z" fill={k % 2 ? '#e9e4d5' : '#f5f3ec'} /><path d="M6 4.500H40M48 4.500H88" stroke="#8b8876" strokeWidth="1.200" strokeDasharray="5 2" /></g>)}
    <path d="M94 18V54" stroke="#b8323a" strokeWidth="3" /><path d="M94 18C86 8 80 16 94 18C108 16 102 8 94 18Z" fill="none" stroke="#b8323a" strokeWidth="2.600" />
  </svg>
))

/** The one book nobody has put on the stall yet: wrapped in brown paper and tied with string. */
export const Wrapped = memo(() => (
  <svg className="bs-wrapped" viewBox="0 0 600 840" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 6L596 0L600 838L4 840Z" fill="#b98a55" />
    <path d="M0 6L596 0L510 92L84 96ZM4 840L600 838L512 748L86 752Z" fill="#a87a47" />
    <path d="M84 96L0 6M510 92L596 0M86 752L4 840M512 748L600 838M84 96H510M86 752H512" stroke="#7c5630" strokeWidth="5" fill="none" />
    <path d="M300 0V840M0 590H600" stroke="#f0e2c4" strokeWidth="16" /><path d="M300 0V840M0 590H600" stroke="#c7a875" strokeWidth="16" strokeDasharray="12 16" />
    <path d="M300 590C240 520 190 590 300 590C410 590 360 520 300 590M300 590L262 676M300 590L346 668" stroke="#f0e2c4" strokeWidth="13" fill="none" strokeLinecap="round" />
    <path d="M76 146H524V478H76Z" fill="#f5f3ec" /><path d="M98 168H502V456H98Z" fill="none" stroke="#7c5630" strokeWidth="6" strokeDasharray="20 14" />
    <text x="300" y="300" textAnchor="middle" className="bs-wrapped-t">Your own</text><text x="300" y="404" textAnchor="middle" className="bs-wrapped-t">book</text>
  </svg>
))
