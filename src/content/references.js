// Single source of truth for citations. Every citation in the UI goes through
// a key from this file. `status`:
//   'read'   -> the text itself was read in this project (can back a claim)
//   'listed' -> only its bibliographic data was checked: must not back a claim.
// `bibtex` holds the fields that cannot be derived from the ones above.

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
        provides: 'Algorithm CONVEXHULL, Theorem 11.1, Lemmas 11.3–11.6 and Theorem 11.7 (chapter 11); Theorem 9.15 on configuration spaces (chapter 9).',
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
        provides: 'Incremental 2D and 3D algorithm, conflict graph update and degenerate cases.',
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
        bibtex: {
            type: 'inproceedings',
            booktitle: 'Proceedings of the 28th ACM Symposium on Theory of Computing (STOC)',
            pages: '612--619',
        },
    },
    mulzerRandinc3d: {
        kind: 'notes',
        short: 'Mulzer',
        authors: 'W. Mulzer',
        title: 'Randomized Incremental Construction of a 3D-Convex Hull',
        publisher: 'Lecture notes, FU Berlin',
        year: null,
        url: 'https://page.mi.fu-berlin.de/mulzer/notes/alggeo/randinc3d.pdf',
        status: 'read',
        provides: 'A different variant: each pending point keeps one conflict pointer instead of the full conflict graph.',
    },
    mulzerRic3d: {
        kind: 'notes',
        short: 'Mulzer',
        authors: 'W. Mulzer',
        title: 'Analysis of the Randomized Incremental Construction of Convex Hulls in Space',
        publisher: 'Lecture notes, FU Berlin',
        year: null,
        url: 'https://page.mi.fu-berlin.de/mulzer/notes/alggeo/ric3d.pdf',
        status: 'read',
        provides: 'An alternative analysis based on Clarkson’s theorem.',
    },
    cvutConvexHull3d: {
        kind: 'slides',
        short: 'Felkel',
        authors: 'P. Felkel',
        title: 'Convex Hull in 3 Dimensions',
        publisher: 'Lecture slides, Czech Technical University in Prague',
        year: 2019,
        url: 'https://cw.fel.cvut.cz/b211/_media/courses/cg/lectures/05-convexhull-3d.pdf',
        status: 'read',
        provides: 'A survey of 3D convex hull algorithms in lecture form.',
    },
    cgalConvexHull3: {
        kind: 'documentation',
        short: 'CGAL',
        authors: 'CGAL Project',
        title: '3D Convex Hulls: User Manual',
        publisher: 'CGAL 6.2.1',
        year: null,
        url: 'https://doc.cgal.org/latest/Convex_hull_3/',
        status: 'read',
        provides: 'A production library for 3D hulls. It uses quickhull, not the algorithm studied here.',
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
        provides: 'Credited by de Berg et al. (§11.6) with the randomized algorithm and the conflict graph.',
        bibtex: {
            journal: 'Discrete & Computational Geometry',
            volume: '4', number: '5', pages: '387--421',
        },
    },
    mulmuley1994: {
        kind: 'book',
        short: 'Mulmuley',
        authors: 'K. Mulmuley',
        title: 'Computational Geometry: An Introduction Through Randomized Algorithms',
        publisher: 'Prentice Hall',
        year: 1994,
        isbn: '978-0-13-336363-0',
        url: null,
        status: 'listed',
        provides: 'Credited by de Berg et al. (§11.6) with the analysis they present.',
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
        provides: 'Error bounds for orientation predicates. Only the author’s public code was consulted.',
        bibtex: {
            journal: 'Discrete & Computational Geometry',
            volume: '18', number: '3', pages: '305--363',
        },
    },
}

// "de Berg et al., ch. 11". Throws on an unknown key so that a typo in a
// strings module fails at import time instead of rendering silently wrong.
export function formatCitation(id, locator = '') {
    const ref = references[id]
    if (!ref) throw new Error(`Unknown reference key: ${id}`)
    return locator ? `${ref.short}, ${locator}` : ref.short
}
