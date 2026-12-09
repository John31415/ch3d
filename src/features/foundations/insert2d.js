import { cross2 } from './hull2d.js'

// Visibility of the directed edge a->b of a counter-clockwise polygon from q.
// Positive = q lies strictly on the outer (right-hand) side, i.e. the edge is
// visible. The sign is the opposite of cross2 so that "positive = visible" in
// 2D and in 3D (orient3d > 0). `0 - x` avoids returning -0.
export function visibilityValue(a, b, q) {
    return 0 - cross2(a, b, q)
}

// Removes vertices that became collinear with their neighbours.
function removeCollinear(list) {
    const dropped = []
    let pts = list
    let changed = true
    while (changed && pts.length > 3) {
        changed = false
        for (let i = 0; i < pts.length; i++) {
            const prev = pts[(i - 1 + pts.length) % pts.length]
            const next = pts[(i + 1) % pts.length]
            if (cross2(prev, pts[i], next) === 0) {
                dropped.push(pts[i])
                pts = pts.filter((_, j) => j !== i)
                changed = true
                break
            }
        }
    }
    return { hull: pts, dropped }
}

// One incremental step (Sacks, "Incremental 2D Algorithm"): `hull` is a strictly
// convex polygon in counter-clockwise order with at least 3 vertices.
// Returns the visibility value of every edge i (hull[i] -> hull[i+1]), the
// visible chain, its end vertices (the 2D horizon), the removed vertices, the
// new hull and any vertex left collinear (no longer a vertex).
export function insertPoint2D(hull, q) {
    const n = hull.length
    if (n < 3) throw new Error('insertPoint2D needs a polygon with at least 3 vertices')

    const values = hull.map((a, i) => visibilityValue(a, hull[(i + 1) % n], q))
    const isVisible = values.map((v) => v > 0)
    const visible = isVisible.flatMap((v, i) => (v ? [i] : []))

    if (visible.length === 0) {
        return { inside: true, values, visible, horizon: null, removed: [], dropped: [], created: [], hull }
    }
    if (visible.length === n) {
        throw new Error('every edge is visible: the polygon is not strictly convex')
    }

    // The visible edges must form ONE consecutive (cyclic) chain. Sacks states
    // this without proof; we cite it and check it at every step.
    const starts = isVisible.flatMap((v, i) => (v && !isVisible[(i - 1 + n) % n] ? [i] : []))
    if (starts.length !== 1) throw new Error('visible edges are not a single chain')

    const s = starts[0]
    const k = visible.length
    const first = hull[s] // a1
    const last = hull[(s + k) % n] // ak

    const removed = []
    for (let j = 1; j < k; j++) removed.push(hull[(s + j) % n])

    // ak, ..., a1 along the non-visible chain, then q: edges a1->q and q->ak.
    const kept = []
    for (let j = k; j <= n; j++) kept.push(hull[(s + j) % n])

    const { hull: next, dropped } = removeCollinear([...kept, q])

    return {
        inside: false,
        values,
        visible,
        horizon: { first, last },
        removed,
        dropped,
        created: [
            { from: first, to: q },
            { from: q, to: last },
        ],
        hull: next,
    }
}

// Deterministic pseudo-random grid point (same seed -> same point).
export function randomGridPoint(seed, grid = 10) {
    let s = (seed * 2654435761) >>> 0
    const next = () => {
        s = (Math.imul(s, 1664525) + 1013904223) >>> 0
        return s / 4294967296
    }
    return { x: Math.floor(next() * (grid + 1)), y: Math.floor(next() * (grid + 1)) }
}

// First free grid point after `counter`. Returns the point and the new counter.
export function nextFreePoint(points, counter, grid = 10) {
    let c = counter
    for (let tries = 0; tries < 1000; tries++) {
        c += 1
        const p = randomGridPoint(c, grid)
        if (!points.some((o) => o.x === p.x && o.y === p.y)) return { point: p, counter: c }
    }
    throw new Error('no free grid point')
}