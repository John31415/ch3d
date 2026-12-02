
const COUNTER_NAMES = [
    'orientationTests',
    'visibilityTests',
    'visibleFaces',
    'horizonEdges',
    'createdFaces',
    'removedFaces',
    'conflictChecks',
    'conflictsAdded',
    'conflictsRemoved',
]

export function createOperationStats() {
    const counters = Object.fromEntries(
        COUNTER_NAMES.map(name => [name, 0])
    )

    return {
        increment(name, amount = 1) {
            if (!Object.hasOwn(counters, name)) {
                throw new RangeError(`Unknown operation counter: ${name}`)
            }

            if (!Number.isFinite(amount) || amount < 0) {
                throw new RangeError('Counter increments must be non-negative.')
            }

            counters[name] += amount
        },

        snapshot() {
            return { ...counters }
        },

        reset() {
            for (const name of COUNTER_NAMES) {
                counters[name] = 0
            }
        },
    }
}
