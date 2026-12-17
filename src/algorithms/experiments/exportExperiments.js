
const COLUMNS = [
    'pointCount',
    'repetition',
    'seed',
    'elapsedMs',
    'hullVertices',
    'hullEdges',
    'hullFaces',
    'processedPoints',
    'externalInsertions',
    'interiorPoints',
    'totalVisibleFaces',
    'totalHorizonEdges',
    'maxActiveFaces',
    'finalConflictCount',
    'distribution',
    'createdFaces',
    'totalCreatedFaces',
    'conflictChecks',
    'conflictSum',
    'visibilityTests',
    'orientationTests',
]

function escapeCsvValue(value) {
    const text = String(value ?? '')

    if (/[",\n\r]/.test(text)) {
        return `"${text.replaceAll('"', '""')}"`
    }

    return text
}

export function createExperimentCsv(batch) {
    if (!batch || !Array.isArray(batch.results)) {
        throw new TypeError('Invalid experiment batch')
    }

    const metadata = [
        ['baseSeed', batch.configuration.baseSeed],
        ['repetitions', batch.configuration.repetitions],
        ['minCoordinate', batch.configuration.min],
        ['maxCoordinate', batch.configuration.max],
    ]

    const metadataRows = metadata
        .map(row => row.map(escapeCsvValue).join(','))
        .join('\n')

    const header = COLUMNS.join(',')

    const rows = batch.results.map(run =>
        COLUMNS.map(column => escapeCsvValue(run[column])).join(',')
    )

    return [
        metadataRows,
        '',
        header,
        ...rows,
    ].join('\n')
}

export function downloadExperimentCsv(batch) {
    const csv = createExperimentCsv(batch)
    const blob = new Blob([`\uFEFF${csv}`], {
        type: 'text/csv;charset=utf-8;',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = `ch3d-experiments-${new Date()
        .toISOString()
        .replaceAll(':', '-')}.csv`

    document.body.appendChild(link)
    link.click()
    link.remove()

    URL.revokeObjectURL(url)
}
