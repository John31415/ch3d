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
    label: 'Fig. N.1',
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