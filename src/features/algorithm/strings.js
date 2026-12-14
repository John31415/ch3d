export const PSEUDOCODE_STRINGS = {
    title: 'Algorithm CONVEXHULL(P)',
    source: 'Adapted from de Berg et al., ch. 11.2. Line numbers are the book’s.',
    legendActive: 'Lines performed in the current phase',
    legendEarly: 'Performed earlier than the book says',
    badges: {
        differs: 'differs',
        notExecuted: 'not executed',
        early: 'early',
    },
    jump: (line) => `Go to the first phase of line ${line}`,
    counters: {
        visible: (k) => `|Fconflict| = ${k}`,
        horizon: (m) => `|L| = ${m}`,
        candidates: (s) => `Σ|P(e)| tested = ${s}`,
    },
    // Deviations of this implementation from the book. Experimental claims
    // about equivalence are our own reasoning, not results of the sources.
    notes: {
        1: 'The code permutes all points first, then takes a, b, c, d as the first point, the first distinct one, the first non-collinear one and the first non-coplanar one. In general position these are the first four of the permutation.',
        3: 'In the code this happens before line 1: the whole input is permuted and the remaining points keep that order.',
        12: 'Never executed. This implementation does not merge coplanar facets (see the variant box).',
        13: 'Never executed. See line 12.',
        17: 'The book’s P(e) still contains pᵣ. The code discards pᵣ before testing, so it tests one point fewer per edge.',
        20: 'The playback applies this removal before the new conflicts are computed, so the graph shown after “Remove visible faces” has already lost pᵣ and the visible facets.',
    },
}
