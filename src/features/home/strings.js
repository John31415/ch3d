import { formatCitation } from '../../content/references.js'

// UI text for the Home page (English interface).

export const heroStrings = {
    pause: 'Pause rotation',
    resume: 'Resume rotation',
    describe: ({ n, h, faces, edges, seed }) =>
        `Orthographic view of the convex hull of ${n} random points ` +
        `(seed ${seed}): ${h} vertices, ${faces} triangular faces and ` +
        `${edges} edges. Dashed lines are edges hidden behind the surface; ` +
        `hollow rings are points inside the hull.`,
}

export const homeStrings = {
    eyebrow: 'RANDOMIZED INCREMENTAL CONSTRUCTION',
    title: 'Understanding 3D Convex Hulls',
    lead:
        'Study the randomized incremental construction of the convex hull of ' +
        'points in space and its conflict graph: from the geometry of ' +
        'visibility, through the algorithm, to the expected-time analysis.',
    view3d: 'View in 3D',
    readFoundations: 'Read the foundations',

    tableTitle: 'Measured vs. proven',
    tableIntro:
        'The algorithm of this site runs in your browser for a single fixed ' +
        'seed. Measurements are evidence, not proof. Faces and edges meet ' +
        'the Theorem 11.1 bounds with equality because the hulls are ' +
        'simplicial; 6n − 20 bounds an expectation over random insertion ' +
        'orders, so a single run only has to be consistent with it.',
    tableCaption: (seed) => `Hull of n random points, seed ${seed}`,
    experimental: 'Experimental',
    cited: `Cited: ${formatCitation('deBerg2008', 'ch. 11')}`,
    columns: {
        n: 'n',
        h: 'h',
        faces: 'Faces',
        facesBound: '2h − 4',
        edges: 'Edges',
        edgesBound: '3h − 6',
        created: 'Faces created',
        createdBound: '6n − 20',
    },
    tableNote:
        'h is the number of hull vertices. Faces created counts the 4 ' +
        'faces of the initial tetrahedron plus those created by each insertion.',

    levelsTitle: 'Three levels of understanding',
    levels: [
        {
            key: 'intuition',
            name: 'Intuition',
            text:
                'What a convex hull is, what it means for a face to see a ' +
                'point, and what the horizon is.',
            action: 'Explore the foundations',
            path: '/foundations',
            section: 'convex-hull',
        },
        {
            key: 'algorithm',
            name: 'Algorithm',
            text:
                'The incremental construction step by step, and the conflict ' +
                'graph that finds the visible faces without testing them all.',
            action: 'Follow the algorithm',
            path: '/algorithm',
            section: 'overview',
        },
        {
            key: 'rigor',
            name: 'Rigor',
            text:
                'Correctness and the expected O(n log n) running time, with ' +
                'each result stated, sourced and labeled.',
            action: 'Study the analysis',
            path: '/analysis',
            section: null,
        },
    ],
}
