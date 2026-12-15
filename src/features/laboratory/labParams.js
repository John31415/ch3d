import { PRESET_IDS } from './presets.js'

// Query parameters of the Laboratory deep link: #/laboratory?n=30&seed=42.
export const LAB_MIN_POINTS = 4
export const LAB_MAX_POINTS = 100
export const LAB_DEFAULT_POINTS = 30
export const LAB_DEFAULT_SEED = 42

function parseInteger(value) {
    if (typeof value !== 'string') return null
    const text = value.trim()
    if (!/^-?\d+$/.test(text)) return null
    const number = Number(text)
    return Number.isSafeInteger(number) ? number : null
}

// `params` is a URLSearchParams. Invalid or missing values fall back to the
// defaults; n is clamped to [4, 100].
export function parseLabParams(params) {
    const n = parseInteger(params.get('n'))
    const seed = parseInteger(params.get('seed'))

    return {
        n: n === null
            ? LAB_DEFAULT_POINTS
            : Math.min(LAB_MAX_POINTS, Math.max(LAB_MIN_POINTS, n)),
        seed: seed === null ? LAB_DEFAULT_SEED : seed,
    }
}

// Route path (for <Link to>) of the Laboratory with a given input.
export function labPath(n, seed) {
    return `/laboratory?n=${n}&seed=${seed}`
}

// `?preset=<id>` of the Laboratory deep link; null if absent or unknown.
export function parsePresetParam(params) {
    const id = params.get('preset')
    return PRESET_IDS.includes(id) ? id : null
}