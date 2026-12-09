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