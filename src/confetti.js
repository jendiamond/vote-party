// Tiny confetti burst: colored pieces fall from the top of the screen and clean themselves up.
// Colors follow the open party's theme (red/green/gold/white for Christmas).
import { THEMES } from './store.js'

export function confetti(count = 90) {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  const theme = THEMES[document.documentElement.dataset.theme] || THEMES.party
  const colors = theme.confetti
  for (let i = 0; i < count; i++) {
    const el = document.createElement('div')
    el.className = 'confetti-piece'
    const duration = 2.2 + Math.random() * 1.8
    el.style.left = Math.random() * 100 + 'vw'
    el.style.background = colors[i % colors.length]
    el.style.animationDuration = duration + 's'
    el.style.animationDelay = Math.random() * 0.6 + 's'
    el.style.setProperty('--dx', (Math.random() - 0.5) * 240 + 'px')
    el.style.setProperty('--spin', (Math.random() > 0.5 ? 1 : -1) * (360 + Math.random() * 720) + 'deg')
    if (i % 3 === 0) el.style.borderRadius = '50%'
    if (i % 4 === 0) { el.style.width = '6px'; el.style.height = '20px' }
    document.body.appendChild(el)
    setTimeout(() => el.remove(), (duration + 0.8) * 1000)
  }
}
