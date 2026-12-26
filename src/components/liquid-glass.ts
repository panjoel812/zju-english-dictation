export { GlassActionButton } from './liquid-glass/glass-action-button'
export { default as GlassCard } from './PerformanceGlassCard'
export { GlassBadge, GlassButton, GlassCounter, GlassLayer, GlassLens, GlassSelect, GlassTabs } from './StudyControls'

// A dialog floats above text and numbers. Frost them without bending them into the rim.
export const overlayGlass = { blur: 16, optics: { refraction: 0, mirror: 0, frostMix: 1 } } as const
