import { computeConvexHull3D } from '../../algorithms/convex-hull/algorithm.js'
import {
    generateRandomPointCloud,
    createSeededRandom,
} from '../../algorithms/geometry/pointCloud.js'

// Fixed point set (cloudSeed), many insertion orders (baseSeed + k). For every
// run, the faces created at stage r are step.createdFaceIds.length (the degree
// d_r of Lemma 11.3). Total created = 4 + sum of those (project convention).
// This samples the expectation of the lemma; it does not prove it.
export function sampleCreatedFaces({ pointCount, cloudSeed, runs, baseSeed = 1 }) {
    if (!Number.isInteger(runs) || runs < 1) {
        throw new RangeError('runs must be a positive integer')
    }
    const cloud = generateRandomPointCloud(pointCount, {
        min: -1,
        max: 1,
        random: createSeededRandom(cloudSeed),
    })
    const n = cloud.length
    const totals = []
    const stageSums = new Array(n - 4).fill(0)
    const counts = new Map()

    for (let k = 0; k < runs; k++) {
        const { steps } = computeConvexHull3D(cloud, {
            random: createSeededRandom(baseSeed + k),
        })
        let total = 4
        steps.forEach((step, i) => {
            const d = step.createdFaceIds.length
            total += d
            stageSums[i] += d
            counts.set(d, (counts.get(d) ?? 0) + 1)
        })
        totals.push(total)
    }

    const stageMeans = stageSums.map((sum, i) => ({ r: i + 5, mean: sum / runs }))
    return {
        n,
        runs,
        bound: 6 * n - 20,
        mean: totals.reduce((a, b) => a + b, 0) / runs,
        min: Math.min(...totals),
        max: Math.max(...totals),
        stageMeans,
        maxStageMean: Math.max(...stageMeans.map((s) => s.mean)),
        histogram: [...counts.entries()].sort((a, b) => a[0] - b[0]),
        samples: runs * (n - 4),
    }
}