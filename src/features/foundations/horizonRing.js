// Layout of the horizon cycle as a ring: vertex i of the cycle sits on a circle,
// the first one at the top, and the following ones going counter-clockwise on
// screen (SVG y points down). Pure, so it can be tested without the DOM.
export function ringLayout(cycle, radius, cx = 0, cy = 0) {
    const n = cycle.length
    return cycle.map((e, i) => {
        const theta = -Math.PI / 2 - (2 * Math.PI * i) / n
        return { ...e, index: i, x: cx + radius * Math.cos(theta), y: cy + radius * Math.sin(theta) }
    })
}

// Index of the active edge, kept inside [0, n-1] when q moves and n changes.
export const clampWalk = (walk, n) => (n === 0 ? 0 : Math.min(Math.max(walk, 0), n - 1))