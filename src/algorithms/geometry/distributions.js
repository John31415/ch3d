import { generateRandomPointCloud } from './pointCloud.js'

export const DISTRIBUTIONS = ['cube', 'ball', 'sphere']

export const GENERATORS = {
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

// min and max only apply to the cube; ball and sphere have radius 1.
export function generateDistribution(distribution, count, { random, min = -1, max = 1 }) {
    if (distribution === 'cube') {
        return generateRandomPointCloud(count, { min, max, random })
    }

    if (!DISTRIBUTIONS.includes(distribution)) {
        throw new RangeError(`Unknown distribution: ${distribution}`)
    }

    if (!Number.isInteger(count) || count < 4) {
        throw new RangeError('At least four points are required')
    }

    return Array.from({ length: count }, (_, i) => ({ id: `p${i}`, position: GENERATORS[distribution](random) }))
}
