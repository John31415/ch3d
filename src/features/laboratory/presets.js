// Special-case inputs of the Laboratory. Coordinates are centred in [-1, 1]
// and dyadic, so the exact predicate gives the same signs as on the inputs of
// ROBUSTNESS.md (a translation and a power-of-two scaling change no sign).
// `measured`: outcome of 300 runs, insertion orders createSeededRandom(1..300),
// re-checked by presets.test.js. Statuses follow the project convention.

import { createSeededRandom } from '../../algorithms/geometry/pointCloud.js'

const P = (list) => list.map(([x, y, z], i) => ({ id: `p${i}`, position: { x, y, z } }))

const CUBE = [
    [-1, -1, -1], [1, -1, -1], [-1, 1, -1], [1, 1, -1],
    [-1, -1, 1], [1, -1, 1], [-1, 1, 1], [1, 1, 1],
]
const TETRA = [
    [-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [-0.5, 0.5, -0.5], [-0.5, -0.5, 0.5],
]
const UNIT_TETRA = [[-1, -1, -1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]]

// The cloud of the F3.5 probe (C13): z = 0.1x + 0.2y rounded, so it is
// nearly but not exactly planar. Kept in [0, 1) exactly as it was tested.
function nearFlatCloud() {
    const random = createSeededRandom(7)
    return Array.from({ length: 20 }, () => {
        const x = random()
        const y = random()
        return [x, y, 0.1 * x + 0.2 * y]
    })
}

// kind: 'stable' (one outcome for every order), 'order' (outcome depends on
// the order) or 'error' (the algorithm rejects the input).
export const PRESETS = [
    {
        id: 'cube',
        label: 'Cube',
        kind: 'stable',
        points: P(CUBE),
        input: 'The 8 vertices of the cube [-1, 1]^3.',
        outcome:
            'Each square face is split into two triangles (12 faces, 8 vertices), not one facet as in the book: this site does not merge coplanar faces.',
        measured: [{ faces: 12, vertices: 8, runs: 300 }],
    },
    {
        id: 'cube-centre',
        label: 'Cube + centre',
        kind: 'stable',
        points: P([...CUBE, [0, 0, 0]]),
        input: 'The cube plus its centre.',
        outcome: 'The centre is interior and never changes the hull (12 faces, 8 vertices).',
        measured: [{ faces: 12, vertices: 8, runs: 300 }],
    },
    {
        id: 'on-face',
        label: 'Point on a face',
        kind: 'order',
        points: P([...TETRA, [-0.25, -0.25, -0.5]]),
        input: 'A tetrahedron plus a point inside its face z = -0.5.',
        outcome:
            'The point is a vertex only if it is among the first four points chosen; otherwise it lies on the boundary of the hull and is discarded.',
        measured: [
            { faces: 6, vertices: 5, runs: 237 },
            { faces: 4, vertices: 4, runs: 63 },
        ],
    },
    {
        id: 'on-edge',
        label: 'Point on an edge',
        kind: 'order',
        points: P([...TETRA, [0, -0.5, -0.5]]),
        input: 'The same tetrahedron plus a point on one of its edges.',
        outcome:
            'Same behaviour as a point on a face: it is a vertex only if it is among the first four points chosen.',
        measured: [
            { faces: 6, vertices: 5, runs: 209 },
            { faces: 4, vertices: 4, runs: 91 },
        ],
    },
    {
        id: 'coplanar-outside',
        label: 'Coplanar with a face, outside it',
        kind: 'stable',
        points: P([...TETRA, [1, 1, -0.5]]),
        input: 'The same tetrahedron plus a point in the plane of a face but outside that face.',
        outcome:
            'The point does not see that face (coplanar is not visible) but sees others, so it becomes a vertex; the new triangles through it stay coplanar with that face.',
        measured: [{ faces: 6, vertices: 5, runs: 300 }],
    },
    {
        id: 'duplicate',
        label: 'Duplicate vertex',
        kind: 'stable',
        points: P([...UNIT_TETRA, [-1, -1, -1]]),
        input: 'A tetrahedron plus a second point with the same coordinates as one of its vertices.',
        outcome: 'Only one of the two copies becomes a vertex (4 faces, 4 vertices); the other lies on a vertex of the hull and is discarded.',
        measured: [{ faces: 4, vertices: 4, runs: 300 }],
    },
    {
        id: 'near-flat',
        label: 'Nearly flat cloud',
        kind: 'stable',
        points: P(nearFlatCloud()),
        input: '20 points close to the plane z = 0.1x + 0.2y, with floating-point rounding.',
        outcome:
            'With the plain floating-point predicate this input failed in 200 of 200 orders; with the exact-sign predicate the hull is valid.',
        measured: null,
    },
    {
        id: 'all-coplanar',
        label: 'All coplanar',
        kind: 'error',
        points: P([[-1, -1, 0], [1, -1, 0], [-1, 1, 0], [1, 1, 0], [0, 0, 0]]),
        input: 'Five points in the plane z = 0.',
        outcome: 'The algorithm needs four non-coplanar points to start and reports an error.',
        error: 'All points are coplanar',
    },
    {
        id: 'collinear',
        label: 'All collinear',
        kind: 'error',
        points: P([[-1, 0, 0], [-0.5, 0, 0], [0.5, 0, 0], [1, 0, 0]]),
        input: 'Four points on a line.',
        outcome: 'The algorithm reports an error.',
        error: 'All points are collinear',
    },
]

export const PRESET_IDS = PRESETS.map((preset) => preset.id)

export function findPreset(id) {
    return PRESETS.find((preset) => preset.id === id) ?? null
}