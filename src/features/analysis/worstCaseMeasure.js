import { computeConvexHull3D } from '../../algorithms/convex-hull/algorithm.js'
import { createOperationStats } from '../../algorithms/experiments/operationStats.js'
import { IDENTITY_ORDER, worstCasePoints, predictedChecks } from './worstCaseInput.js'

// sizes: [[m, K], ...]. `ratio` = checks / previous row's checks (meaningful
// when n doubles from one row to the next).
export function measureWorstCase(sizes) {
    let previous = null
    return sizes.map(([m, K]) => {
        const stats = createOperationStats()
        computeConvexHull3D(worstCasePoints(m, K), { random: IDENTITY_ORDER, stats })
        const checks = stats.snapshot().conflictChecks
        const n = m + K
        const row = {
            m, K, n, checks,
            predicted: predictedChecks(m, K),
            perN3: checks / n ** 3,
            ratio: previous === null ? null : checks / previous,
        }
        previous = checks
        return row
    })
}