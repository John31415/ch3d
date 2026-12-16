import { computeConvexHull3D } from '../../algorithms/convex-hull/algorithm.js'
import { createSeededRandom } from '../../algorithms/geometry/pointCloud.js'

// The reduction of Theorem A.6, run on the real algorithm. Integers up to 999
// keep x, x^2 and x^3 exact in floating point.
export function parseValues(text) {
    const parts = text.split(/[\s,;]+/).filter(Boolean)
    const values = parts.map(Number)
    const valid = values.length >= 4 && values.length <= 9 &&
        values.every((v) => Number.isInteger(v) && Math.abs(v) <= 999)
    return valid ? values : null
}

// Returns { distinct: false } unless a strictly increasing list of all the
// values is read from the hull. `faces` hold indices into `values`.
export function sortByHull(values, { seed = 1 } = {}) {
    const rejected = { distinct: false }
    let faces
    try {
        const points = values.map((x, i) => ({ id: i, position: { x, y: x * x, z: x * x * x } }))
        const { hull } = computeConvexHull3D(points, { random: createSeededRandom(seed) })
        faces = hull.faces.map(({ edge }) =>
            [edge.origin.id, edge.next.origin.id, edge.next.next.origin.id])
    } catch {
        return rejected
    }

    let comparisons = 0
    const less = (i, j) => {
        comparisons += 1
        return values[i] < values[j]
    }
    let lo = 0
    let hi = 0
    for (let i = 1; i < values.length; i++) {
        if (less(i, lo)) lo = i
        if (less(hi, i)) hi = i
    }

    // Link of the minimum: the cycle of its neighbours.
    const link = new Map()
    const join = (a, b) => link.set(a, [...(link.get(a) ?? []), b])
    for (const face of faces.filter((f) => f.includes(lo))) {
        const [a, b] = face.filter((v) => v !== lo)
        join(a, b)
        join(b, a)
    }
    const around = link.get(hi)
    if (!around || around.length !== 2) return rejected

    const order = [lo]
    let previous = hi
    let current = less(around[0], around[1]) ? around[0] : around[1]
    while (current !== hi && order.length < values.length) {
        order.push(current)
        const next = link.get(current)?.find((v) => v !== previous)
        if (next === undefined) return rejected
        previous = current
        current = next
    }
    order.push(hi)

    const increasing = order.every((v, i) => i === 0 || less(order[i - 1], v))
    if (order.length !== values.length || !increasing) return rejected
    return { distinct: true, order, faces, comparisons }
}
