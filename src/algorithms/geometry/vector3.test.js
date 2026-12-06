
import { describe, it } from 'vitest'
import assert from 'node:assert/strict'

import {
    subtract,
    dot,
    cross,
    magnitude,
    normalize,
} from './vector3.js'

describe('vector3', () => {
    describe('subtract', () => {
        it('subtracts vectors component-wise', () => {
            assert.deepEqual(
                subtract(
                    { x: 5, y: 7, z: 9 },
                    { x: 2, y: 3, z: 4 },
                ),
                { x: 3, y: 4, z: 5 },
            )
        })
    })

    describe('dot', () => {
        it('computes the scalar product', () => {
            assert.equal(
                dot(
                    { x: 1, y: 2, z: 3 },
                    { x: 4, y: 5, z: 6 },
                ),
                32,
            )
        })

        it('returns zero for orthogonal vectors', () => {
            assert.equal(
                dot(
                    { x: 1, y: 0, z: 0 },
                    { x: 0, y: 1, z: 0 },
                ),
                0,
            )
        })
    })

    describe('cross', () => {
        it('computes the cross product', () => {
            assert.deepEqual(
                cross(
                    { x: 1, y: 0, z: 0 },
                    { x: 0, y: 1, z: 0 },
                ),
                { x: 0, y: 0, z: 1 },
            )
        })

        it('produces a vector perpendicular to both operands', () => {
            const a = { x: 2, y: 3, z: 5 }
            const b = { x: 7, y: 11, z: 13 }
            const result = cross(a, b)

            assert.ok(Math.abs(dot(result, a)) < 1e-10)
            assert.ok(Math.abs(dot(result, b)) < 1e-10)
        })

        it('is antisymmetric', () => {
            const a = { x: 2, y: 3, z: 5 }
            const b = { x: 7, y: 11, z: 13 }

            const ab = cross(a, b)
            const ba = cross(b, a)

            assert.deepEqual(ab, {
                x: -ba.x,
                y: -ba.y,
                z: -ba.z,
            })
        })
    })

    describe('magnitude', () => {
        it('computes the Euclidean norm', () => {
            assert.equal(
                magnitude({ x: 2, y: 3, z: 6 }),
                7,
            )
        })

        it('returns zero for the zero vector', () => {
            assert.equal(
                magnitude({ x: 0, y: 0, z: 0 }),
                0,
            )
        })
    })

    describe('normalize', () => {
        it('returns a unit vector with the same direction', () => {
            const result = normalize({ x: 2, y: 3, z: 6 })

            assert.ok(Math.abs(magnitude(result) - 1) < 1e-10)
            assert.deepEqual(
                result,
                { x: 2 / 7, y: 3 / 7, z: 6 / 7 },
            )
        })

        it('throws when normalizing the zero vector', () => {
            assert.throws(
                () => normalize({ x: 0, y: 0, z: 0 }),
                {
                    message: 'Cannot normalize a zero vector',
                },
            )
        })
    })
})
