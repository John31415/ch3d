
export function createSeededRandom(seed) {
    if (!Number.isInteger(seed)) {
        throw new TypeError('Seed must be an integer')
    }

    let state = seed >>> 0

    return function random() {
        state += 0x6D2B79F5

        let value = state
        value = Math.imul(value ^ (value >>> 15), value | 1)
        value ^= value + Math.imul(value ^ (value >>> 7), value | 61)

        return ((value ^ (value >>> 14)) >>> 0) / 4294967296
    }
}

export function generateRandomPointCloud(
    count,
    {
        min = -1,
        max = 1,
        random = Math.random,
    } = {},
) {
    if (!Number.isInteger(count) || count < 4) {
        throw new RangeError('At least four points are required')
    }

    if (!Number.isFinite(min) || !Number.isFinite(max) || min >= max) {
        throw new RangeError('Invalid coordinate range')
    }

    if (typeof random !== 'function') {
        throw new TypeError('Random must be a function')
    }

    const points = []

    for (let i = 0; i < count; i++) {
        const coordinates = [
            random(),
            random(),
            random(),
        ]

        if (coordinates.some((value) => !Number.isFinite(value) || value < 0 || value >= 1)) {
            throw new RangeError('Random function must return values in [0, 1)')
        }

        points.push({
            id: `p${i}`,
            position: {
                x: min + coordinates[0] * (max - min),
                y: min + coordinates[1] * (max - min),
                z: min + coordinates[2] * (max - min),
            },
        })
    }

    return points
}
