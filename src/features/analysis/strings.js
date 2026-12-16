export const analysisStrings = {
    eyebrow: 'CORRECTNESS AND COMPLEXITY',
    title: 'Analysis of the Algorithm',
    lead: 'Each result below states its hypothesis, its status and its source. Proofs are collapsed; open them to read the argument.',
    mapTitle: 'Map of results',
    mapDescription: 'What is proved on this site, what is cited, and what each result depends on.',
    caption: 'Results of the analysis, with status, hypothesis, source and dependencies',
    columns: {
        result: 'Result',
        status: 'Status',
        hypothesis: 'Hypothesis',
        source: 'Source',
        dependsOn: 'Depends on',
    },
    ownProof: 'This page',
    sourcePending: 'Source pending',
    none: '\u2014',
}

export const invariantStrings = {
    label: 'Fig. A.1',
    caption:
        'The real algorithm is run and, after every stage r, the exact oracle checks I1 ' +
        '(valid closed triangulated surface containing every processed point) and I2 ' +
        '(the conflict graph equals the exact strict-visibility relation). ' +
        'This is evidence for the stages that were run, not a proof.',
    sliderN: 'Number of points',
    sliderSeed: 'Random seed',
    run: 'Verify all stages',
    stale: 'Press the button to run the check for these values.',
    verdictOk: 'all stages valid',
    verdictBad: 'violations found',
    tableLabel: 'Invariant check per stage',
    ok: 'holds',
    fail: 'FAILS',
}

export const worstCaseStrings = {
    label: 'Fig. A.2',
    caption:
        'Measured on the real algorithm with the input of Theorem A.5. conflictChecks counts ' +
        'candidate points tested against new faces (lines 17\u201319). The bound is the value ' +
        'proved above; measured values may exceed it. n doubles from row to row, so a ratio ' +
        'near 8 is what cubic growth predicts. This is a measurement, not a proof.',
    run: 'Run measurement',
    stale: 'Press the button to run the algorithm on the worst-case input.',
    tableLabel: 'Conflict tests on the worst-case input',
}

export const expectedStrings = {
    label: 'Fig. A.3',
    caption:
        'One fixed random point set, many random insertion orders. For each order the faces ' +
        'created at every stage are read from the real run, and the total counts the 4 initial ' +
        'faces. The table shows how often a stage creates each number of faces (0 = the point ' +
        'was inside). This estimates the expectation of Lemma 11.3 for this set; it is not a proof.',
    sliderN: 'Number of points',
    sliderSeed: 'Point set seed',
    sliderRuns: 'Number of random orders',
    run: 'Sample random orders',
    stale: 'Press the button to sample insertion orders for these values.',
    tableLabel: 'Faces created per stage, over all sampled orders',
}
export const sortingStrings = {
    label: 'Figure 6.1. Sorting with a convex hull',
    caption: 'Each x becomes the point (x, x², x³). The faces of the hull split into two fans ' +
        'over the same polygon; walking its boundary from the minimum lists the input in order.',
    input: 'Your list (at least 4 and at most 9 integers, each from −999 to 999)',
    random: 'Random',
    stepInput: 'Your numbers:',
    stepLift: 'Turned into 3D points (x, x², x³):',
    stepRead: 'Read off the hull, already sorted:',
    run: 'Build hull',
    invalid: 'Enter 4 to 9 integers between −999 and 999.',
    rejected: 'No strictly increasing list can be read: the values are not all distinct.',
    fanMin: 'faces {min, k, k+1}',
    fanMax: 'faces {k, k+1, max}',
}
