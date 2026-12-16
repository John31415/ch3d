import { computeConvexHull3D } from '../../algorithms/convex-hull/algorithm.js'
import { createOperationStats } from '../../algorithms/experiments/operationStats.js'
import { createSeededRandom } from '../../algorithms/geometry/pointCloud.js'

const GENERATORS = {
    // Uniform in the unit ball (rejection): few points are hull vertices.
    ball(random) {
        for (;;) {
            const p = { x: 2 * random() - 1, y: 2 * random() - 1, z: 2 * random() - 1 }
            if (p.x ** 2 + p.y ** 2 + p.z ** 2 <= 1) return p
        }
    },
    // Uniform on the unit sphere: every point is a hull vertex.
    sphere(random) {
        const z = 2 * random() - 1
        const angle = 2 * Math.PI * random()
        const s = Math.sqrt(1 - z * z)
        return { x: s * Math.cos(angle), y: s * Math.sin(angle), z }
    },
}

// Sum of |P(e)| as the book defines it. conflictChecks also counts the 4(n - 4)
// initial tests and skips p_r once per horizon edge (= non-initial face).
export function measureRun(shape, n, seed) {
    const random = createSeededRandom(seed)
    const points = Array.from({ length: n }, (_, i) => ({ id: `p${i}`, position: GENERATORS[shape](random) }))
    const stats = createOperationStats()
    const { hull } = computeConvexHull3D(points, { random: createSeededRandom(1000 + seed), stats })
    const s = stats.snapshot()
    return { sum: s.conflictChecks - 4 * (n - 4) + s.createdFaces, h: hull.vertices.length }
}

export function summarize(shape, n, runs) {
    const mean = (values) => values.reduce((a, b) => a + b, 0) / values.length
    const sums = runs.map((r) => r.sum)
    const average = mean(sums)
    const variance = sums.reduce((a, x) => a + (x - average) ** 2, 0) / Math.max(1, sums.length - 1)
    const unit = n * Math.log(n)
    return {
        shape,
        n,
        h: mean(runs.map((r) => r.h)),
        mean: average,
        sd: Math.sqrt(variance),
        ratio: average / unit,
        ratios: sums.map((x) => x / unit),
        bound: 48 * unit,
    }
}
