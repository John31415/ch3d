import { computeConvexHull3D } from '../../algorithms/convex-hull/algorithm.js'
import {
    createSeededRandom,
    generateRandomPointCloud,
} from '../../algorithms/geometry/pointCloud.js'

// Same seed and derivation as the Laboratory, so the Home hero is the
// hull the Laboratory shows by default (n = 30, seed 42).
export const HOME_SEED = 42
export const HERO_SIZE = 30
export const TABLE_SIZES = [10, 30, 100]

export function runSeeded(n, seed = HOME_SEED) {
    const points = generateRandomPointCloud(n, {
        random: createSeededRandom(seed),
    })

    return computeConvexHull3D(points, {
        random: createSeededRandom(seed ^ 0x9e3779b9),
    })
}

// "Faces created" counts the 4 faces of the initial tetrahedron plus the
// faces created by every effective insertion (Lemma 11.3 convention).
export function summarizeRun(n, result) {
    const h = result.hull.vertices.length
    const faces = result.hull.faces.length
    const edges = result.snapshots.at(-1).edges.length
    const created =
        4 +
        result.steps.reduce(
            (sum, step) => sum + (step.createdFaceIds?.length ?? 0),
            0,
        )

    return {
        n,
        h,
        faces,
        edges,
        created,
        facesBound: 2 * h - 4,
        edgesBound: 3 * h - 6,
        createdBound: 6 * n - 20,
    }
}

export function measureRow(n, seed = HOME_SEED) {
    return summarizeRun(n, runSeeded(n, seed))
}

export function measureTable(sizes = TABLE_SIZES, seed = HOME_SEED) {
    return sizes.map((n) => measureRow(n, seed))
}
