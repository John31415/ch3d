import { computeConvexHull3D } from '../../algorithms/convex-hull/algorithm.js'
import {
    validateHull,
    validateConflictGraph,
} from '../../algorithms/convex-hull/validateHull.js'
import {
    generateRandomPointCloud,
    createSeededRandom,
} from '../../algorithms/geometry/pointCloud.js'

// Same independent stream for the insertion order as runHullExperiment.
const SHUFFLE_OFFSET = 2654435769

// Runs the real algorithm and, after every stage r = 4..n, checks with exact
// arithmetic:
//   I1  the structure is a valid closed triangulated surface and every
//       processed point lies inside or on it (validateHull(hull, P_r));
//   I2  the conflict graph equals the exact visibility relation between the
//       faces and the pending points (validateConflictGraph).
// This is evidence for the stages that were run, not a proof.
export function verifyInvariants({ pointCount, seed, points = null }) {
    const cloud =
        points ??
        generateRandomPointCloud(pointCount, {
            min: -1,
            max: 1,
            random: createSeededRandom(seed),
        })
    const rows = []

    computeConvexHull3D(cloud, {
        random: createSeededRandom((seed + SHUFFLE_OFFSET) >>> 0),
        onStep: ({ index, hull, graph, remainingPoints, processedPoints }) => {
            const h = validateHull(hull, processedPoints)
            const g = validateConflictGraph(hull, graph, remainingPoints)
            rows.push({
                r: processedPoints.length,
                index,
                hullValid: h.valid,
                graphValid: g.valid,
                faces: h.F ?? null,
                pending: remainingPoints.length,
                errors: [...h.errors, ...g.errors].slice(0, 5),
            })
        },
    })

    return {
        pointCount: cloud.length,
        seed,
        rows,
        allValid: rows.every((row) => row.hullValid && row.graphValid),
    }
}