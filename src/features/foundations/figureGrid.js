export const GRID = 10
export const UNIT = 40
export const MARGIN = 30
export const SIZE = GRID * UNIT + 2 * MARGIN

export const X = (x) => MARGIN + x * UNIT
export const Y = (y) => MARGIN + (GRID - y) * UNIT
export const clamp = (v) => Math.min(GRID, Math.max(0, v))

export const KEY_STEPS = {
    ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1],
}

export function eventToGrid(svg, e) {
    const rect = svg.getBoundingClientRect()
    const sx = ((e.clientX - rect.left) * SIZE) / rect.width
    const sy = ((e.clientY - rect.top) * SIZE) / rect.height
    return {
        x: Math.round((sx - MARGIN) / UNIT),
        y: GRID - Math.round((sy - MARGIN) / UNIT),
    }
}