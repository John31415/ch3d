import { measureRow } from '../home/homeData.js'

// One run of the real algorithm, with the quantities of Theorem 11.1.
// `edges` is counted independently of `faces` (from the final snapshot), so the
// Euler check h - E + F = 2 is a real check, not an identity.
export function boundsRow(n, seed) {
    const r = measureRow(n, seed)
    return {
        n,
        seed,
        h: r.h,
        faces: r.faces,
        edges: r.edges,
        euler: r.h - r.edges + r.faces,
        facesBound: 2 * r.h - 4,
        edgesBound: 3 * r.h - 6,
        facesBoundN: 2 * n - 4,
        edgesBoundN: 3 * n - 6,
        simplicial: 3 * r.faces === 2 * r.edges,
        tight: r.faces === 2 * r.h - 4 && r.edges === 3 * r.h - 6,
    }
}

export const boundsSeries = (sizes, seed) => sizes.map((n) => boundsRow(n, seed))