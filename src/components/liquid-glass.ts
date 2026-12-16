export { GlassActionButton } from './liquid-glass/glass-action-button'
export { GlassBadge } from './liquid-glass/glass-badge'
export { GlassButton } from './liquid-glass/glass-button'
export { GlassTabs } from './liquid-glass/glass-tabs'
export { GlassCard } from './liquid-glass/glass-card'
export { GlassCounter } from './liquid-glass/glass-counter'
export { GlassLayer } from './liquid-glass/glass-layer'
export { GlassLens } from './liquid-glass/glass-lens'

// A dialog floats above text and numbers. Frost them without bending them into the rim.
export const overlayGlass = { blur: 16, optics: { refraction: 0, mirror: 0, frostMix: 1 } } as const
