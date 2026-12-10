import { orient3d } from '../../algorithms/geometry/orientation.js'
import { createSeededRandom } from '../../algorithms/geometry/pointCloud.js'

// Exact integers on a common power-of-two scale. Every finite double is
// m * 2^-e exactly, and multiplying by 2 never rounds, so this is exact.
function scaled(values) {
    const parts = values.map((x) => {
        let e = 0
        let y = x
        while (Number.isInteger(y) === false) {
            y *= 2
            e++
        }
        return { m: BigInt(y), e }
    })
    const top = Math.max(...parts.map((p) => p.e))
    return parts.map((p) => p.m << BigInt(top - p.e))
}

// Sign of orient(a, b, c, p) computed exactly from the same doubles the
// floating-point predicate receives. Returns -1, 0 or 1.
export function exactOrientSign(a, b, c, p) {
    const S = scaled([a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, p.x, p.y, p.z])
    const [A, B, C, Q] = [0, 3, 6, 9].map((i) => S.slice(i, i + 3))
    const sub = (u, v) => u.map((x, k) => x - v[k])
    const u = sub(B, A)
    const v = sub(C, A)
    const w = sub(Q, A)
    const d =
        (u[1] * v[2] - u[2] * v[1]) * w[0] +
        (u[2] * v[0] - u[0] * v[2]) * w[1] +
        (u[0] * v[1] - u[1] * v[0]) * w[2]
    return d > 0n ? 1 : d < 0n ? -1 : 0
}

const K = 2 ** 20
const obj = (t) => ({ x: t[0], y: t[1], z: t[2] })

// A face and a point on its plane, from the measurement of the audit
// (all values are doubles; the point was checked to be exactly coplanar).
export const FIXED_FACE = {
    a: { x: 0.4887876510620117, y: 0.1389331817626953, z: 0.4037446975708008 },
    b: { x: 0.24752330780029297, y: 0.15449237823486328, z: 0.48914337158203125 },
    c: { x: 0.06736946105957031, y: 0.3946189880371094, z: 0.7671079635620117 },
    p: { x: 0.33938182419502794, y: 0.19218462450077278, z: 0.4975133522885107 },
}

// The point of FIXED_FACE moved 2^-k along x, with both signs.
export function probe(k, face = FIXED_FACE) {
    const p = { ...face.p, x: face.p.x + 2 ** -k }
    const exact = exactOrientSign(face.a, face.b, face.c, p)
    const value = orient3d(face.a, face.b, face.c, p)
    const float = Math.sign(value)
    return { k, value, float, exact, agree: float === exact }
}

// Random faces on the 2^-20 grid of [0,1), a point on each plane computed in
// floating point and moved 2^-k along x. Deterministic for a given seed.
export function failureRate(k, trials, seed) {
    const rnd = createSeededRandom(seed)
    const grid = () => [0, 1, 2].map(() => Math.floor(rnd() * K) / K)
    let mismatches = 0
    let floatZero = 0
    let opposite = 0
    for (let i = 0; i < trials; i++) {
        const a = grid()
        const b = grid()
        const c = grid()
        const s = rnd()
        const t = rnd()
        const p = [0, 1, 2].map((j) => a[j] + s * (b[j] - a[j]) + t * (c[j] - a[j]))
        p[0] += 2 ** -k
        const exact = exactOrientSign(obj(a), obj(b), obj(c), obj(p))
        const float = Math.sign(orient3d(obj(a), obj(b), obj(c), obj(p)))
        if (float !== exact) {
            mismatches++
            if (float === 0) floatZero++
            else opposite++
        }
    }
    return { k, trials, mismatches, floatZero, opposite, rate: mismatches / trials }
}

const pt3 = ([x, y, z]) => ({ x, y, z })

const BASE_ZERO_X = 1.54179121149355
const BASE_COPLANAR_X = 1.1144472556020162

export const MISS_ZERO = {
    label: 'Off the plane, seen as coplanar',
    a: pt3([0.0037069320678710938, 0.18297100067138672, 0.028349876403808594]),
    b: pt3([0.9842510223388672, 0.32971763610839844, 0.7206745147705078]),
    c: pt3([0.8654088973999023, 0.09385204315185547, 0.2506084442138672]),
    p: pt3([BASE_ZERO_X + 2 ** -52, 0.23973806774333473, 0.8072555545362763]),
}

export const MISS_COPLANAR = {
    label: 'On the plane, given a sign',
    a: pt3([0.26671504974365234, 0.34002685546875, 0.3052253723144531]),
    b: pt3([0.7370977401733398, 0.6406240463256836, 0.3771829605102539]),
    c: pt3([0.8023977279663086, 0.6868314743041992, 0.015712738037109375]),
    p: pt3([BASE_COPLANAR_X, 0.8862014016462891, 0.06716130843977353]),
}

export const MISS_OPPOSITE = {
    label: 'Opposite sign',
    a: pt3([0.63120269775390625, 0.07425117492675781, 0.7679080963134766]),
    b: pt3([0.9875669479370117, 0.34442996978759766, 0.47570133209228516]),
    c: pt3([0.04688739776611328, 0.55938720703125, 0.1514129638671875]),
    p: pt3([0.08641579708285474, 0.5438651029145309, 0.17270025507537712]),
}

// Floating-point sign against the exact one for any face {a, b, c, p}.
export function compare(face) {
    const exact = exactOrientSign(face.a, face.b, face.c, face.p)
    const value = orient3d(face.a, face.b, face.c, face.p)
    const float = Math.sign(value)
    return { value, float, exact, agree: float === exact }
}