// The 21 lines of algorithm CONVEXHULL (de Berg et al., ch. 11.2). The
// numbering and the structure are the book's; the wording is our own
// adaptation. `indent` is the nesting level; `kind` is 'code' or 'comment'.

export const PSEUDOCODE_LINES = [
    { n: 1, indent: 0, kind: 'code', text: 'find four points p₁, p₂, p₃, p₄ of P that are not coplanar' },
    { n: 2, indent: 0, kind: 'code', text: 'C ← CH({p₁, p₂, p₃, p₄})' },
    { n: 3, indent: 0, kind: 'code', text: 'randomly permute the remaining points as p₅, …, pₙ' },
    { n: 4, indent: 0, kind: 'code', text: 'G ← all pairs (pₜ, f) with t > 4, f a facet of C visible from pₜ' },
    { n: 5, indent: 0, kind: 'code', text: 'for r ← 5 to n' },
    { n: 6, indent: 1, kind: 'comment', text: '// insert pᵣ into C' },
    { n: 7, indent: 1, kind: 'code', text: 'if Fconflict(pᵣ) ≠ ∅        // pᵣ is outside C' },
    { n: 8, indent: 2, kind: 'code', text: 'delete the facets of Fconflict(pᵣ) from C' },
    { n: 9, indent: 2, kind: 'code', text: 'walk along the boundary of the visible region; list its horizon edges, in order, as L' },
    { n: 10, indent: 2, kind: 'code', text: 'for each e ∈ L' },
    { n: 11, indent: 3, kind: 'code', text: 'join e to pᵣ with a new triangular facet f' },
    { n: 12, indent: 3, kind: 'code', text: 'if f is coplanar with its neighbour f′ across e' },
    { n: 13, indent: 4, kind: 'code', text: 'merge f into f′; the conflict list is that of f′' },
    { n: 14, indent: 3, kind: 'code', text: 'else' },
    { n: 15, indent: 4, kind: 'code', text: 'add a node for f to G' },
    { n: 16, indent: 4, kind: 'code', text: 'f₁, f₂ ← the two facets incident on e in the old hull' },
    { n: 17, indent: 4, kind: 'code', text: 'P(e) ← Pconflict(f₁) ∪ Pconflict(f₂)' },
    { n: 18, indent: 4, kind: 'code', text: 'for each p ∈ P(e)' },
    { n: 19, indent: 5, kind: 'code', text: 'if p sees f, add the arc (p, f) to G' },
    { n: 20, indent: 2, kind: 'code', text: 'remove from G the node of pᵣ and those of Fconflict(pᵣ), with their arcs' },
    { n: 21, indent: 0, kind: 'code', text: 'return C' },
]
