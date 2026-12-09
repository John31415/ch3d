import { runSeeded } from '../home/homeData.js'
import { orient3d } from '../../algorithms/geometry/orientation.js'
import { cross, dot, normalize, subtract } from '../../algorithms/geometry/vector3.js'
import { projectPoint } from './orientation3d.js'

export const VIS_N = 30
export const VIS_SEED = 42
export const NEAR = 0.05
// Half field of view of the camera at q: tan(40 degrees).
const FOV_HALF_TAN = Math.tan((40 * Math.PI) / 180)

// The real hull of the Laboratory's default run. Only hull vertices are kept.
export function buildHull(n = VIS_N, seed = VIS_SEED) {
    const snap = runSeeded(n, seed).snapshots.at(-1)
    const used = new Set(snap.faces.flatMap((f) => f.vertexIds))
    const hullVertices = snap.vertices.filter((v) => used.has(v.id))
    const positions = new Map(hullVertices.map((v) => [v.id, v.position]))
    const center = { x: 0, y: 0, z: 0 }
    for (const v of hullVertices) {
        center.x += v.position.x / hullVertices.length
        center.y += v.position.y / hullVertices.length
        center.z += v.position.z / hullVertices.length
    }
    const faces = snap.faces.map((f) => ({ id: f.id, ids: [...f.vertexIds] }))
    return { positions, faces, center }
}

// q around `center`: azimuth and elevation in degrees (z is up), then distance.
export function qFromSpherical(center, azimuthDeg, elevationDeg, distance) {
    const az = (azimuthDeg * Math.PI) / 180
    const el = (elevationDeg * Math.PI) / 180
    return {
        x: center.x + distance * Math.cos(el) * Math.cos(az),
        y: center.y + distance * Math.cos(el) * Math.sin(az),
        z: center.z + distance * Math.sin(el),
    }
}

// The same predicate as the algorithm: visible <=> orient3d(a, b, c, q) > 0.
export function faceVisibility(hull, q) {
    return hull.faces.map((f) => {
        const [a, b, c] = f.ids.map((id) => hull.positions.get(id))
        const value = orient3d(a, b, c, q)
        return { id: f.id, ids: f.ids, value, visible: value > 0 }
    })
}

// Directed edges of visible faces whose twin belongs to a non-visible face.
export function horizonEdges(hull, vis) {
    const visibleIds = new Set(vis.filter((f) => f.visible).map((f) => f.id))
    const owner = new Map()
    for (const f of hull.faces) {
        for (let i = 0; i < 3; i++) owner.set(`${f.ids[i]}>${f.ids[(i + 1) % 3]}`, f.id)
    }
    const edges = []
    for (const f of hull.faces) {
        if (!visibleIds.has(f.id)) continue
        for (let i = 0; i < 3; i++) {
            const from = f.ids[i]
            const to = f.ids[(i + 1) % 3]
            const twin = owner.get(`${to}>${from}`)
            if (twin !== undefined && !visibleIds.has(twin)) edges.push({ from, to })
        }
    }
    return edges
}

// Orbit camera (orthographic, z up). Faces come sorted far -> near so that
// translucent faces can be painted back to front.
export function orbitView(hull, vis, azimuthDeg, elevationDeg) {
    const az = (azimuthDeg * Math.PI) / 180
    const el = (elevationDeg * Math.PI) / 180
    const point = (p) => projectPoint(p, az, el, hull.center)
    const faces = vis
        .map((f) => {
            const ps = f.ids.map((id) => point(hull.positions.get(id)))
            return {
                id: f.id,
                visible: f.visible,
                points: ps.map(({ x, y }) => ({ x, y })),
                depth: (ps[0].depth + ps[1].depth + ps[2].depth) / 3,
            }
        })
        .sort((a, b) => a.depth - b.depth)
    return { faces, point }
}

export function signedArea(points) {
    let s = 0
    for (let i = 0; i < points.length; i++) {
        const p = points[i]
        const n = points[(i + 1) % points.length]
        s += p.x * n.y - n.x * p.y
    }
    return s / 2
}

// Camera at q looking at `target`, z up (y up if the view is vertical).
export function cameraBasis(q, target) {
    const f = normalize(subtract(target, q))
    const up = Math.abs(f.z) > 0.999 ? { x: 0, y: 1, z: 0 } : { x: 0, y: 0, z: 1 }
    const r = normalize(cross(f, up))
    const u = cross(r, f)
    return { f, r, u }
}

// Sutherland-Hodgman against the near plane z = near (camera coordinates).
export function clipNear(poly, near) {
    const out = []
    for (let i = 0; i < poly.length; i++) {
        const a = poly[i]
        const b = poly[(i + 1) % poly.length]
        const aIn = a.z >= near
        const bIn = b.z >= near
        if (aIn) out.push(a)
        if (aIn !== bIn) {
            const t = (near - a.z) / (b.z - a.z)
            out.push({ x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y), z: near })
        }
    }
    return out
}

// What a camera placed at q sees: only the visible faces matter (the others are
// hidden behind them). Screen coordinates are normalized: x, y in [-1, 1] span
// the horizontal field of view, y pointing down. Faces are counter-clockwise
// seen from q, which is negative signed area in these screen coordinates.
export function viewFromQ(hull, vis, q, horizon = []) {
    const { r, u, f } = cameraBasis(q, hull.center)
    const toCamera = (p) => {
        const v = subtract(p, q)
        return { x: dot(v, r), y: dot(v, u), z: dot(v, f) }
    }
    const toScreen = (c) => ({
        x: c.x / c.z / FOV_HALF_TAN,
        y: -c.y / c.z / FOV_HALF_TAN,
    })

    const faces = []
    let clipped = 0
    for (const face of vis) {
        if (!face.visible) continue
        const cam = face.ids.map((id) => toCamera(hull.positions.get(id)))
        if (cam.some((c) => c.z < NEAR)) clipped += 1
        const poly = clipNear(cam, NEAR)
        if (poly.length >= 3) faces.push({ id: face.id, points: poly.map(toScreen) })
    }

    const outline = horizon.flatMap((e) => {
        const a = toCamera(hull.positions.get(e.from))
        const b = toCamera(hull.positions.get(e.to))
        return a.z >= NEAR && b.z >= NEAR ? [{ from: toScreen(a), to: toScreen(b) }] : []
    })

    return { faces, clipped, outline }
}

// Horizon as an ordered cycle (counter-clockwise as seen from q, because each
// directed edge belongs to a visible face, which is counter-clockwise seen from
// outside). Returns [] when nothing is visible and null if the horizon edges do
// not form one simple closed cycle (the cited connectivity claim failing).
// The cycle starts at the vertex with the smallest id, so it is deterministic.
export function horizonCycle(hull, vis) {
    const visibleIds = new Set(vis.filter((f) => f.visible).map((f) => f.id))
    if (visibleIds.size === 0) return []

    const owner = new Map()
    for (const f of hull.faces) {
        for (let i = 0; i < 3; i++) owner.set(`${f.ids[i]}>${f.ids[(i + 1) % 3]}`, f.id)
    }

    const byFrom = new Map()
    let count = 0
    for (const f of hull.faces) {
        if (!visibleIds.has(f.id)) continue
        for (let i = 0; i < 3; i++) {
            const from = f.ids[i]
            const to = f.ids[(i + 1) % 3]
            const hiddenFaceId = owner.get(`${to}>${from}`)
            if (hiddenFaceId === undefined || visibleIds.has(hiddenFaceId)) continue
            if (byFrom.has(from)) return null // two outgoing horizon edges: not simple
            byFrom.set(from, {
                from, to, visibleFaceId: f.id, hiddenFaceId, newFace: [from, to, 'q'],
            })
            count++
        }
    }
    if (count === 0) return null

    const start = [...byFrom.keys()].sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))[0]
    const cycle = []
    let cur = start
    do {
        const e = byFrom.get(cur)
        if (!e || cycle.length > count) return null
        cycle.push(e)
        cur = e.to
    } while (cur !== start)

    return cycle.length === count ? cycle : null
}

// Largest distance from the center to a hull vertex.
export function hullRadius(hull) {
    let r = 0
    for (const p of hull.positions.values()) {
        r = Math.max(r, Math.hypot(p.x - hull.center.x, p.y - hull.center.y, p.z - hull.center.z))
    }
    return r
}

// Pixels per world unit so that everything within `extent` of the center fits in
// `half` user units (the viewBox is 360x330, centered, so 150 leaves a margin).
export const fitScale = (extent, half = 150) => half / Math.max(extent, 1e-9)