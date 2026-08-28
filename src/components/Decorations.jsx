import { motion } from 'framer-motion'

/**
 * Things printed straight onto the cork — stickers, tape, a heading film.
 * Purely decorative, sits under every note, never intercepts a pointer and is
 * never touched by "tidy" (which only moves notes), so it always stays put.
 * Positions are normalised against the world canvas, a fixed world sized
 * backdrop centred on the origin of the infinite canvas.
 */
export default function Decorations({ world }) {
  const u = world.w / 1520
  const px = (n) => `${n * u}px`
  const at = (nx, ny) => ({ left: `${nx * 100}%`, top: `${ny * 100}%` })

  return (
    <>
      {/* the heading film — a static banner printed on the board. It lives in
          the world (decoration) space, so tidying the notes never moves it. */}
      <div
        className="deco deco-film-wrap"
        style={{ ...at(0, 0.04), width: '100%' }}
      >
        <motion.div
          className="deco-film"
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="deco-film-main">everything in your mind</span>
          <span className="deco-film-sep" aria-hidden>
            ✦
          </span>
          <span className="deco-film-sub">put it in here — you can stop carrying it</span>
        </motion.div>
      </div>

      {/* washi strips holding nothing in particular */}
      <div
        className="deco deco-tape deco-drift"
        style={{ ...at(0.62, 0.2), width: px(96), height: px(27), '--r': '-8deg' }}
      />
      <div
        className="deco deco-tape deco-drift"
        style={{
          ...at(0.14, 0.78),
          width: px(72),
          height: px(24),
          '--r': '14deg',
          animationDelay: '-4s',
          background:
            'repeating-linear-gradient(45deg, rgba(255,246,214,.65) 0 7px, rgba(160,196,240,.7) 7px 14px)',
        }}
      />

      {/* a couple of stars */}
      <div
        className="deco deco-star deco-glow"
        style={{ ...at(0.88, 0.1), '--r': '-12deg' }}
      >
        <Star size={54 * u} fill="#F7D46B" />
      </div>
      <div
        className="deco deco-star deco-glow"
        style={{ ...at(0.055, 0.6), '--r': '9deg', animationDelay: '-2.5s' }}
      >
        <Star size={34 * u} fill="#F29BC0" />
      </div>
      <div
        className="deco deco-star deco-drift"
        style={{ ...at(0.46, 0.88), '--r': '-4deg', animationDelay: '-6s' }}
      >
        <Star size={26 * u} fill="#9FC0F0" />
      </div>

      {/* smiley, straight off the inspo board */}
      <div
        className="deco deco-drift"
        style={{ ...at(0.72, 0.66), '--r': '7deg', animationDelay: '-8s' }}
      >
        <svg width={44 * u} height={44 * u} viewBox="0 0 44 44">
          <rect x="1" y="1" width="42" height="42" rx="10" fill="#FBE38F" />
          <circle cx="15" cy="18" r="2.6" fill="#4A3A18" />
          <circle cx="29" cy="18" r="2.6" fill="#4A3A18" />
          <path
            d="M13 26c2.6 4 15.4 4 18 0"
            stroke="#4A3A18"
            strokeWidth="2.6"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      </div>

      {/* checkerboard swatch */}
      <div
        className="deco"
        style={{
          ...at(0.955, 0.06),
          width: px(64),
          height: px(64),
          backgroundImage:
            'linear-gradient(45deg,#3A63C8 25%,transparent 25% 75%,#3A63C8 75%),linear-gradient(45deg,#3A63C8 25%,transparent 25% 75%,#3A63C8 75%)',
          backgroundColor: '#F5D96B',
          backgroundSize: `${16 * u}px ${16 * u}px`,
          backgroundPosition: `0 0, ${8 * u}px ${8 * u}px`,
          transform: 'rotate(6deg)',
          opacity: 0.85,
          boxShadow: '0 4px 10px rgba(70,40,12,.28)',
        }}
      />
    </>
  )
}

function Star({ size = 40, fill = '#F7D46B' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
      <path
        d="M20 1.5c1.2 8.6 9.9 17.3 18.5 18.5-8.6 1.2-17.3 9.9-18.5 18.5C18.8 29.9 10.1 21.2 1.5 20 10.1 18.8 18.8 10.1 20 1.5Z"
        fill={fill}
      />
    </svg>
  )
}
