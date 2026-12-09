import { orient3d } from '../../algorithms/geometry/orientation.js'
import { cross, subtract } from '../../algorithms/geometry/vector3.js'

// Rows b-a, c-a, q-a. det(rows) = ((b-a) x (c-a)) . (q-a) = orient3d(a,b,c,q).
export function orientationMatrix(a, b, c, q) {
    const u = subtract(b, a)
    const v = subtract(c, a)
    const w = subtract(q, a)
    return [
        [u.x, u.y, u.z],
        [v.x, v.y, v.z],
        [w.x, w.y, w.z],
    ]
}

export function determinant3(m) {
    const d =
        m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
        m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
        m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
    return d === 0 ? 0 : d // never return -0
}

// The real predicate of the algorithm (algorithms/geometry/orientation.js).
export function orientValue(a, b, c, q) {
    const v = orient3d(a, b, c, q)
    return v === 0 ? 0 : v
}

export function sideOf(value) {
    return value > 0 ? 'positive' : value < 0 ? 'negative' : 'zero'
}

export function planeNormal(a, b, c) {
    return cross(subtract(b, a), subtract(c, a))
}

export const WORLD_CENTER = { x: 3, y: 3, z: 0 }

// Orthographic view with z up. The camera sits above the xy-plane at the given
// elevation (radians): 0 = horizontal, so the plane z = 0 is seen edge-on;
// PI/2 = looking straight down. `azimuth` rotates the scene about the vertical
// axis. Returns x to the right, y DOWN (SVG convention) and depth (toward the
// camera is positive), all relative to `center`.
export function projectPoint(p, azimuth, elevation, center = WORLD_CENTER) {
    const x = p.x - center.x
    const y = p.y - center.y
    const z = p.z - center.z
    const ca = Math.cos(azimuth)
    const sa = Math.sin(azimuth)
    const xr = x * ca - y * sa
    const yr = x * sa + y * ca
    const ce = Math.cos(elevation)
    const se = Math.sin(elevation)
    return { x: xr, y: -(yr * se + z * ce), depth: -yr * ce + z * se }
}