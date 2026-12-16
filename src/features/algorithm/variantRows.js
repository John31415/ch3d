// Rows of the "variant used" table. `status` is a key of STATUS_LABELS;
// `note` is plain text for claims that no status label covers.

export const VARIANT_COLUMNS = {
    topic: 'Aspect',
    deBerg: 'de Berg et al.',
    here: 'This implementation',
    sacks: 'Sacks',
    status: 'Status',
}

export const VARIANT_ROWS = [
    {
        id: 'first-four',
        topic: 'First four points',
        deBerg: 'Scans P for four points that are not coplanar; the rest is permuted afterwards.',
        here: 'The whole input is permuted first. a is the first point, b the first distinct one, c the first not collinear with a and b, d the first not coplanar with a, b, c. These tests are exact: an exact collinearity test for c, and the sign of the filtered orientation predicate for d.',
        sacks: 'Permutes all points and starts from p₁p₂p₃p₄, assuming they are not coplanar.',
        status: 'cited',
        note: null,
    },
    {
        id: 'random-order',
        topic: 'Random order of the rest',
        deBerg: 'Uniform permutation of p₅, …, pₙ.',
        here: 'The order induced by the permutation of all points.',
        sacks: 'All points are permuted.',
        status: null,
        note: 'Own reasoning, not in the sources: in general position the four points are the first four of the permutation and, given them, the rest is uniform. Not checked with degeneracies.',
    },
    {
        id: 'coplanar',
        topic: 'Point coplanar with a face',
        deBerg: 'The face is not visible. The new triangles coplanar with it are merged into it (lines 12–13).',
        here: 'Strict test: the face is not visible. Nothing is merged; coplanar triangles stay separate.',
        sacks: 'The slide is ambiguous (visible if it does not contain pᵣ, new facet not a triangle). Not resolved here.',
        status: 'experimental',
        note: 'Measured on a cube: 12 triangles, 8 vertices. A point on a face or an edge gives an order-dependent output.',
    },
    {
        id: 'graph-removal',
        topic: 'When G loses pᵣ and the visible faces',
        deBerg: 'Line 20, at the end of the stage.',
        here: 'Before the new conflicts are computed.',
        sacks: 'First step of the update.',
        status: null,
        note: 'Own reasoning: both orders give the same final graph, because the candidates of each edge are collected before anything is removed.',
    },
    {
        id: 'p-of-e',
        topic: 'The set P(e)',
        deBerg: 'Pconflict(f₁) ∪ Pconflict(f₂), which still contains pᵣ.',
        here: 'The same union without pᵣ, so one point fewer is tested per edge.',
        sacks: 'S = the points that conflict with f₁ or f₂.',
        status: 'experimental',
        note: 'Checked against brute force on four runs.',
    },
    {
        id: 'guarantees',
        topic: 'Guarantees',
        deBerg: 'At most 6n − 20 facets created in expectation (Lemma 11.3); the analysis uses flaps to handle degeneracies.',
        here: 'Assumes general position. Only the global degeneracy (all points coplanar, collinear or identical) is detected.',
        sacks: 'The same lemma, 6n − 20.',
        status: 'cited',
        note: 'One run, n = 30, seed 42: 95 facets created against a bound of 160.',
    },
]
