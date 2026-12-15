export const figureStrings = {
    group:
        'Seven points and a test point q on an integer grid. ' +
        'Drag a point or focus it and use the arrow keys.',
    reset: 'Reset',
    showFan: 'Show fan triangulation',
    label: 'Fig. 1.1',
    caption:
        'Convex hull of seven points and a test point q. Inside, the weights of the fan ' +
        'triangle containing q certify that q is a convex combination of hull vertices. ' +
        'Outside, an edge whose line strictly separates q certifies that it is not. ' +
        'The fan is a visualization choice: weights are not unique in general.',
    inside: 'inside (closed hull)',
    outside: 'outside',
    degenerate: 'hull has fewer than 3 vertices',
    keysHint: 'Arrow keys move it.',
}

export const incrementalStrings = {
    group:
        'Convex polygon on an integer grid and a candidate point q. ' +
        'Drag q or focus it and use the arrow keys.',
    insert: 'Insert q',
    undo: 'Undo',
    random: 'Random q',
    reset: 'Reset',
    label: 'Fig. 2.1',
    caption:
        'Counter-clockwise polygon and a candidate point q. Each edge carries a visibility ' +
        'value: positive means q lies strictly on its outer side. The positive edges form the ' +
        'visible chain, and its two end vertices a1 and ak are the horizon. Inserting q ' +
        'replaces the chain by the edges a1 → q and q → ak. After an insertion q moves to a ' +
        'new random grid point.',
    inside: 'inside or on the boundary: nothing changes',
    sees: (k) => `sees ${k} edge${k === 1 ? '' : 's'}`,
    tableLabel: 'Visibility value of each polygon edge with respect to q',
    keysHint: 'Arrow keys move it.',
}

export const orientationStrings = {
    label: 'Fig. 3.1',
    caption:
        'Oriented plane through a, b, c and a point q. Seen from the side the normal n points ' +
        'to, a → b → c turns counter-clockwise. The determinant of the rows b − a, c − a, ' +
        'q − a is orient(a, b, c, q): its sign tells on which side of the plane q lies, and ' +
        'it is 0 exactly when q is on the plane. Swap b and c to reverse the orientation. ' +
        'All coordinates are integers, so every value is exact.',
    positive: 'positive side (where n points)',
    negative: 'negative side',
    zero: 'on the plane (coplanar)',
    above: 'Above plane',
    onPlane: 'On plane',
    below: 'Below plane',
    swap: 'Swap b and c',
    edgeOn: 'Edge-on view',
    reset: 'Reset',
    describe: ({ azimuth, edgeOn, q, side, value }) =>
        `Triangle a, b, c in the plane z = 0, ${edgeOn ? 'edge-on' : 'oblique'} view rotated ` +
        `${azimuth} degrees. Point q at (${q.x}, ${q.y}, ${q.z}) is on the ` +
        `${side === 'zero' ? 'plane itself' : `${side} side`}; orient is ${value}.`,
}

export const visibilityStrings = {
    label: 'Fig. 4.1',
    caption:
        'The hull of 30 random points (seed 42: 16 vertices, 28 faces) and a point q outside it. ' +
        'Above, an orbit view: the faces q sees, those with orient(a, b, c, q) > 0, are filled and ' +
        'the others are faint and dashed; drag to rotate. Below, what a camera placed at q sees: ' +
        'exactly the filled faces. If q is inside the hull it sees no face.',
    qHint: 'Position of q around the center of the hull: azimuth, elevation, distance.',
    inspect: 'Inspect face',
    none: 'None',
    reset: 'Reset',
    fromQ: 'View from q',
    nothing: 'q is inside the hull: it sees no face',
    visible: 'visible',
    hidden: 'not visible',
    orbitLabel: ({ k, total, q }) =>
        `Orbit view of the 16-vertex hull of 30 random points. The point q at ` +
        `(${q.x.toFixed(2)}, ${q.y.toFixed(2)}, ${q.z.toFixed(2)}) sees ${k} of ${total} faces. ` +
        `Drag, or use the arrow keys, to rotate the view.`,
    fromQLabel: (k) =>
        k === 0
            ? 'View from q: q is inside the hull and sees no face.'
            : `View from q: the ${k} visible faces as a camera at q sees them.`,
}

export const horizonStrings = {
    label: 'Fig. 5.1',
    caption:
        'The same hull and point q as Fig. 4.1. The horizon edges are the directed edges of visible ' +
        'faces whose twin belongs to a face that is not visible. They form one closed cycle, numbered ' +
        'here in counter-clockwise order as seen from q. The ring draws that cycle without perspective: ' +
        'joining q to every vertex gives one new triangle (a, b, q) per edge. Use the slider, the table ' +
        'or a click on an edge to walk along the cycle.',
    walkAria: 'Walk along the horizon',
    prev: 'Previous horizon edge',
    next: 'Next horizon edge',
    rowAria: (k) => `Horizon edge ${k}`,
    tableLabel: 'Horizon edges in cycle order with their faces',
    notSimple: 'not a simple cycle',
    nothing: 'q is inside the hull: no face is replaced',
    ringLabel: (cycle) =>
        `Horizon cycle of ${cycle.length} edges: ${cycle.map((e) => e.from).join(', ')} and back to ` +
        `${cycle[0].from}. The point q is joined to every vertex.`,
}

export const halfEdgeStrings = {
    label: 'Fig. 6.1',
    caption:
        'The half-edge structure of the 28-face hull of Figs. 4.1 and 5.1, built with the module the ' +
        'algorithm uses. The cursor e is one half-edge: its face and the face of e.twin are shaded ' +
        '(the second one dashed). Face mode shows the three pointers of the face and its three ' +
        'neighbours; vertex mode walks the star of a vertex with e ← e.twin.next, which turns ' +
        'clockwise seen from outside. Click an arrow, a table cell or a button to move the cursor.',
    modeFace: 'Face',
    modeVertex: 'Vertex',
    chooseFace: 'Choose face',
    chooseVertex: 'Choose vertex',
    reset: 'Reset',
    tableLabel: 'Half-edges and their pointers',
    orbitLabel: 'Orbit view of the half-edge mesh of the 16-vertex hull. The cursor half-edge is drawn ' +
        'as an arrow. Drag, or use the arrow keys, to rotate the view.',
    diagramLabel: ({ mode, id, e }) =>
        mode === 'face'
            ? `Local diagram: face ${id} with its three half-edges and its three neighbouring faces. ` +
            `The cursor is ${e.id}, from ${e.origin.id} to ${e.next.origin.id}.`
            : `Local diagram: the star of vertex ${id}. The cursor is ${e.id}.`,
    pick: (id) => `Select half-edge ${id}`,
    go: (id) => `Go to ${id}`,
    legend: 'Stroke: thick = e (the cursor) · solid = next · dashed = prev · dotted = twin.',
}

export const boundsStrings = {
    label: 'Fig. 7.1',
    caption:
        'Theorem 11.1 on real runs. Panel A runs the algorithm on n random points of the ' +
        'Laboratory generator (the slider runs from 4 to 200 points) and compares F and E with ' +
        'the bounds. Panel B measures one run for each of eleven sizes: experimental evidence on ' +
        'this generator, not a proof, and no statement about other distributions. Panel C counts ' +
        'the 84 half-edges of the hull of Figs. 4.1 to 6.1 in groups of three (one per face) and ' +
        'in groups of two (one per edge).',
    sliderN: 'Number of points n',
    sliderSeed: 'Seed',
    tableLabel: 'Measured values against the bounds',
    measure: 'Measure sizes 4 to 200',
    measureHint: 'Runs the algorithm eleven times (about a second) with the current seed.',
    chartLabel: (seed) =>
        `Measured h, F and E for eleven sizes of n from 4 to 200, seed ${seed}, against the lines ` +
        `2n minus 4 and 3n minus 6. The measured curves stay far below both lines.`,
    byFaces: 'Count by faces (3 each)',
    byEdges: 'Count by edges (2 each)',
    groups: 'Groups counted',
    gridLabel: (mode, k, total) =>
        `${total} half-edges in a grid. ${k} ${mode === 'faces' ? 'faces' : 'edges'} counted, ` +
        `${k * (mode === 'faces' ? 3 : 2)} half-edges highlighted.`,
    panelA: (n, seed) => `A \u00b7 Measured against the bounds \u00b7 n = ${n}, seed ${seed}`,
    panelB: (seed) =>
        seed == null
            ? 'B \u00b7 One run for each of eleven sizes'
            : `B \u00b7 One run for each of eleven sizes \u00b7 seed ${seed}`,
    panelC: 'C \u00b7 Double count on the reference hull of Figs. 4.1\u20136.1 (28 faces, 42 edges)',
    zoom: 'Zoom to measured values',
    zoomHint: '2n\u22124 and 3n\u22126 are above this range.',
}

export const predicateStrings = {
    label: 'Fig. 8.1',
    caption:
        'What the plain floating-point predicate does (orient3dFloat). The algorithm does not use it: ' +
        'orient3d adds an error filter and an exact fallback. Panel A compares the plain predicate with ' +
        'the exact sign (computed with integers, from the same doubles) on four faces found by ' +
        'measurement: one where they agree and three where they do not. Panel B measures, for points ' +
        'moved a distance 2^-k off the plane of a random face, how often the two signs differ. Panel C ' +
        'lists what the algorithm returns on degenerate inputs, measured with the robust predicate. ' +
        'Everything here is experimental evidence: one generator, one pattern of perturbation, a ' +
        'fixed seed. It proves nothing in general.',
    exampleLabel: 'Example',
    examples: {
        control: 'Control: both signs agree',
        zero: 'Off the plane, seen as coplanar',
        coplanar: 'On the plane, given a sign',
        opposite: 'Opposite sign',
    },
    coordsLabel: 'Coordinates of the face a, b, c and of the point p',
    measure: 'Measure k = 40 to 52',
    measureHint: 'Runs 2000 random faces for each of 13 values of k (about half a second), seed 1.',
    sweepTableLabel: 'Sign mismatches by distance',
    degTableLabel: 'Output of the algorithm on degenerate inputs',
    panelA: 'A \u00b7 Floating-point sign against the exact sign',
    panelB: 'B \u00b7 Share of wrong signs for a point 2^-k off the plane (2000 faces per k, seed 1)',
    panelC: 'C \u00b7 Degenerate inputs, 300 insertion orders each',
    chartLabel:
        'Share of sign mismatches against the distance 2 to the minus k from the plane, for k from 40 ' +
        'to 52: total, floating-point zero instead of a sign, and opposite sign.',
    verdict: {
        agree: 'agree',
        zero: 'float says coplanar, exact says not',
        coplanar: 'exact says coplanar, float gives a sign',
        opposite: 'opposite signs',
    },
}