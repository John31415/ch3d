// Sections that cite each source. bibliographyData.test.jsx renders the pages
// and fails if this table and the <Cite> links disagree.
export const usage = {
    deBerg2008: {
        '/foundations': ['convex-hull', 'incremental-2d', 'orientation', 'visibility', 'horizon', 'half-edge', 'bounds'],
        '/algorithm': ['overview', 'variant', 'initialization', 'insertion', 'update'],
        '/analysis': ['results-map', 'correctness', 'worst-case', 'expected-structure', 'conflict-cost', 'assembly'],
    },
    sacks: {
        '/foundations': ['incremental-2d', 'visibility', 'horizon', 'half-edge', 'bounds'],
        '/algorithm': ['variant', 'update'],
    },
    grigoriev1996: {
        '/analysis': ['results-map', 'lower-bound'],
    },
}

export const pages = {
    '/foundations': {
        label: 'Foundations',
        sections: {
            'convex-hull': 'Convex hull',
            'incremental-2d': 'Incremental 2D',
            orientation: 'Orientation',
            visibility: 'Visibility',
            horizon: 'Horizon',
            'half-edge': 'Half-edge',
            bounds: 'Bounds',
            predicates: 'Predicates',
        },
    },
    '/algorithm': {
        label: 'Algorithm',
        sections: {
            overview: 'Overview',
            variant: 'Variant',
            initialization: 'Initialization',
            insertion: 'Insertion',
            'conflict-graph': 'Conflict graph',
            update: 'Update',
            pseudocode: 'Pseudocode',
            invariants: 'Invariants',
        },
    },
    '/analysis': {
        label: 'Analysis',
        sections: {
            'results-map': 'Results map',
            correctness: 'Correctness',
            'worst-case': 'Worst case',
            'expected-structure': 'Expected structure',
            'conflict-cost': 'Conflict cost',
            assembly: 'Assembly',
            'lower-bound': 'Lower bound',
            empirical: 'Theory and experiment',
        },
    },
}
