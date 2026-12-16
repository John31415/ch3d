// Single source of truth for citations. Every citation in the UI goes through
// a key from this file. `status`:
//   'read'   -> read in this project (can back a claim)
//   'listed' -> provided as a starting point in prompt.md §5, not yet read:
//               must not back a claim until verified.

export const references = {
    deBerg2008: {
        kind: 'book',
        short: 'de Berg et al.',
        authors: 'M. de Berg, O. Cheong, M. van Kreveld, M. Overmars',
        title: 'Computational Geometry: Algorithms and Applications',
        edition: '3rd edition',
        publisher: 'Springer',
        year: 2008,
        isbn: '978-3-540-77973-5',
        doi: '10.1007/978-3-540-77974-2',
        url: 'https://doi.org/10.1007/978-3-540-77974-2',
        status: 'read',
        provides: 'Chapter 11: algorithm CONVEXHULL, Theorem 11.1, Lemmas 11.3–11.6, Theorem 11.7.',
    },
    sacks: {
        kind: 'slides',
        short: 'Sacks',
        authors: 'E. Sacks',
        title: '3D Convex Hulls (chapter 11)',
        publisher: 'Lecture slides',
        year: null,
        url: null,
        status: 'read',
        provides: 'Incremental 2D/3D algorithm, conflict graph update, degenerate cases.',
    },
    mulzerRandinc3d: {
        kind: 'notes',
        short: 'Mulzer',
        authors: 'W. Mulzer',
        title: 'Randomized Incremental Construction of a 3D-Convex Hull',
        publisher: 'Lecture notes, FU Berlin',
        year: null,
        url: 'https://page.mi.fu-berlin.de/mulzer/notes/alggeo/randinc3d.pdf',
        status: 'listed',
        provides: '',
    },
    mulzerRic3d: {
        kind: 'notes',
        short: 'Mulzer',
        authors: 'W. Mulzer',
        title: 'Analysis of the Randomized Incremental Construction of Convex Hulls in Space',
        publisher: 'Lecture notes, FU Berlin',
        year: null,
        url: 'https://page.mi.fu-berlin.de/mulzer/notes/alggeo/ric3d.pdf',
        status: 'listed',
        provides: '',
    },
    cvutConvexHull3d: {
        kind: 'slides',
        short: 'CTU',
        authors: 'Czech Technical University in Prague',
        title: 'Convex Hull in 3 Dimensions',
        publisher: 'Lecture slides',
        year: null,
        url: 'https://cw.fel.cvut.cz/b211/_media/courses/cg/lectures/05-convexhull-3d.pdf',
        status: 'listed',
        provides: '',
    },
    shewchuk1997: {
        kind: 'article',
        short: 'Shewchuk',
        authors: 'J. R. Shewchuk',
        title: 'Adaptive Precision Floating-Point Arithmetic and Fast Robust Geometric Predicates',
        publisher: 'Discrete & Computational Geometry 18(3):305–363',
        year: 1997,
        doi: '10.1007/PL00009321',
        url: 'https://doi.org/10.1007/PL00009321',
        status: 'listed',
        provides: '',
    },
    clarksonShor1989: {
        kind: 'article',
        short: 'Clarkson and Shor',
        authors: 'K. L. Clarkson, P. W. Shor',
        title: 'Applications of Random Sampling in Computational Geometry, II',
        publisher: 'Discrete & Computational Geometry 4(5):387–421',
        year: 1989,
        doi: '10.1007/BF02187740',
        url: 'https://doi.org/10.1007/BF02187740',
        status: 'listed',
        provides: '',
    },
    mulmuley1994: {
        kind: 'book',
        short: 'Mulmuley',
        authors: 'K. Mulmuley',
        title: 'Computational Geometry: An Introduction Through Randomized Algorithms',
        publisher: 'Prentice Hall',
        year: 1994,
        url: null,
        status: 'listed',
        provides: '',
    },
    cgalConvexHull3: {
        kind: 'documentation',
        short: 'CGAL',
        authors: 'CGAL Project',
        title: '3D Convex Hulls — User Manual',
        publisher: 'CGAL',
        year: null,
        url: 'https://doc.cgal.org/latest/Convex_hull_3/',
        status: 'listed',
        provides: '',
    },
    grigoriev1996: {
        kind: 'article',
        short: 'Grigoriev et al.',
        authors: 'D. Grigoriev, M. Karpinski, F. Meyer auf der Heide, R. Smolensky',
        title: 'A Lower Bound for Randomized Algebraic Decision Trees',
        publisher: 'STOC 1996, pp. 612–619 (journal version: Computational Complexity 6, 1997)',
        year: 1996,
        url: 'https://theory.informatik.uni-bonn.de/marek/publications/stoc96.pdf',
        status: 'read',
        provides: 'Ω(n log n) randomized lower bound for Element Distinctness.',
    },
}

// "de Berg et al., ch. 11". Throws on an unknown key so that a typo in a
// strings module fails at import time instead of rendering silently wrong.
export function formatCitation(id, locator = '') {
    const ref = references[id]
    if (!ref) throw new Error(`Unknown reference key: ${id}`)
    return locator ? `${ref.short}, ${locator}` : ref.short
}