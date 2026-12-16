// Input and insertion order that force many conflict tests (F4, A.2 lower
// half). Base: p_i = (i, i^2, 0), i = 0..m-1, strictly convex and exact in
// doubles. Axis: q_j = (1, 3/2, j), j = 1..K, above the interior point
// (1, 3/2) of the triangle p0 p1 p2. Insertion order: p's, then q's.
// This input is NOT in general position (all p_i are coplanar).

// A "random" that makes the Fisher-Yates shuffle of the algorithm the
// identity permutation: j = floor(r * (i + 1)) = i for every i < 2^40.
export const IDENTITY_ORDER = () => 1 - 2 ** -40

export function worstCasePoints(m, K) {
    if (!Number.isInteger(m) || m < 3 || !Number.isInteger(K) || K < 2) {
        throw new RangeError('Need m >= 3 and K >= 2')
    }
    const points = []
    for (let i = 0; i < m; i++) {
        points.push({ id: `p${i}`, position: { x: i, y: i * i, z: 0 } })
    }
    for (let j = 1; j <= K; j++) {
        points.push({ id: `q${j}`, position: { x: 1, y: 1.5, z: j } })
    }
    return points
}

// Predicted lower bound on conflictChecks (see the test: it is measured, not
// assumed): m (K-1)(K-2) / 2.
export const predictedChecks = (m, K) => (m * (K - 1) * (K - 2)) / 2