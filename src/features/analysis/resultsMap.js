// Single source of truth for the results map (section 00). `dependsOn` lists
// ids in this same array. `source: null` without `pending` = proof of this site.
const book = (locator) => ({ id: 'deBerg2008', locator })
const row = (id, label, status, hypothesis, source, dependsOn, section) =>
    ({ id, label, status, hypothesis, source, dependsOn, section })

export const resultsMap = [
    row('euler', "Euler's formula", 'cited', 'planar connected graph', book('§11.1'), [], 'bounds'),
    row('thm-11-1', 'Theorem 11.1: E ≤ 3n − 6, F ≤ 2n − 4', 'proved', 'convex polytope',
        book('§11.1'), ['euler'], 'bounds'),
    row('visible-region', 'Lemma A.1: the visible region is a disk bounded by the horizon cycle', 'cited',
        'p outside a convex polytope; strict visibility', book('§11.2 (stated without proof)'), [], 'correctness'),
    row('wedge', 'Lemma A.2: wedge lemma', 'proved', 'horizon edge; no general position', null, [], 'correctness'),
    row('correctness', 'Theorem A.3: invariants and correctness', 'proved',
        'no coplanar merge (H7); embeddedness taken from A.1', null, ['visible-region', 'wedge'], 'correctness'),
    row('worst-case', 'Theorem A.4: worst case O(n³)', 'exercise', 'none', book('Exercise 11.2'),
        ['thm-11-1'], 'worst-case'),
    row('worst-case-lower', 'Theorem A.5: worst case Ω(n³)', 'exercise', 'one input and insertion order',
        book('Exercise 11.2'), ['correctness'], 'worst-case'),
    row('lemma-11-3', 'Lemma 11.3: E[faces created] ≤ 6n − 20', 'proved', 'general position (H8)',
        book('§11.3'), ['thm-11-1', 'correctness'], 'expected-structure'),
    row('thm-9-15', 'Theorem 9.15: configuration space bound', 'cited', 'uniform permutation',
        book('§9.5'), [], 'conflict-cost'),
    row('lemma-11-6', 'Lemma 11.6: E[Σ|P(e)|] ≤ 48 n ln n', 'proved', 'general position (H8)',
        book('§11.3'), ['thm-9-15', 'thm-11-1'], 'conflict-cost'),
    row('thm-11-7', 'Theorem 11.7: O(n log n) expected time', 'proved', 'general position (H8)',
        book('§11.3'), ['lemma-11-3', 'lemma-11-6'], 'assembly'),
    row('lower-bound', 'Theorem A.6: lower bound Ω(n log n)', 'proved',
        'randomized decision trees of bounded degree',
        { id: 'grigoriev1996', locator: 'Main Corollary (b)' }, [], 'lower-bound'),
]
