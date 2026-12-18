export const SERIES = ['cube', 'ball', 'sphere']

const nLnN = n => n * Math.log(n)

export const FIGURES = [
    {
        id: 'faces', title: 'Created faces / n', status: 'Proved, general position', link: '/analysis?s=expected-structure',
        teaches: 'Random insertion order keeps the expected structural change linear (Lemma 11.3).',
        metric: 'totalCreatedFaces', scale: n => n, bound: n => 6 - 20 / n, boundLabel: '6 − 20/n',
    },
    {
        id: 'conflicts', title: 'Σ|P(e)| / (n ln n)', status: 'Proved, general position', link: '/analysis?s=conflict-cost',
        teaches: 'The conflict work actually done, and how it depends on the input (Lemma 11.6).',
        metric: 'conflictSum', scale: nLnN, note: 'Bound: 48 (book: 96), far above this scale.',
    },
    {
        id: 'hull', title: 'h / n', status: 'Experimental',
        teaches: 'How many points end up on the hull. Few extreme points is the hypothesis of Exercise 11.4.',
        metric: 'hullVertices', scale: n => n,
    },
]

export const COST_FIGURES = [
    {
        id: 'time', title: 'Median time (ms, log scale)', status: 'Experimental', log: true,
        teaches: 'Wall-clock cost of this implementation on this machine.',
        metric: 'elapsedMs', stat: 'median', scale: () => 1,
    },
    {
        id: 'tests', title: 'Visibility tests / n²', status: 'Experimental',
        teaches: 'Every insertion scans all faces, so on the sphere the cost is quadratic, not O(n log n).',
        metric: 'visibilityTests', scale: n => n * n,
    },
]

export function buildSeries(figure, history) {
    const stat = figure.stat ?? 'mean'

    return SERIES.filter(name => history[name]).map(name => ({
        name,
        points: [...history[name].summaries]
            .sort((a, b) => a.pointCount - b.pointCount)
            .map(({ pointCount: n, metrics }) => ({
                n,
                y: metrics[figure.metric][stat] / figure.scale(n),
                sd: stat === 'mean' ? metrics[figure.metric].sd / figure.scale(n) : 0,
            })),
    }))
}
