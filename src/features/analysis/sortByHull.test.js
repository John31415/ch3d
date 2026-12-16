import assert from 'node:assert/strict'
import { test } from 'vitest'
import { parseValues, sortByHull } from './sortByHull.js'

const sorted = (values, result) => result.order.map((i) => values[i])

test('reads the sorted list from the hull', () => {
    const values = [7, 2, 9, 4, 1]
    const result = sortByHull(values)
    assert.deepEqual(sorted(values, result), [1, 2, 4, 7, 9])
    const faces = result.faces.map((f) => f.map((i) => values[i]).sort((a, b) => a - b).join(''))
    assert.deepEqual(faces.sort(), ['124', '129', '147', '179', '249', '479'])
})

test('works for any insertion order, negatives and large values', () => {
    const values = [-999, 999, 0, 5, -3, 998, 4, -998, 1]
    for (let seed = 1; seed <= 20; seed++) {
        const result = sortByHull(values, { seed })
        assert.deepEqual(sorted(values, result), [...values].sort((a, b) => a - b))
    }
})

test('never accepts repeated values', () => {
    for (const values of [[1, 1, 2, 3, 4], [1, 2, 3, 9, 9], [5, 5, 5, 5], [1, 1, 2, 2]]) {
        for (let seed = 1; seed <= 20; seed++) {
            assert.equal(sortByHull(values, { seed }).distinct, false)
        }
    }
})

test('parses only 4 to 9 integers in range', () => {
    assert.deepEqual(parseValues('7, 2 9;4'), [7, 2, 9, 4])
    for (const text of ['1 2 3', '1 2 3 4.5', '1 2 3 1000', 'a b c d']) {
        assert.equal(parseValues(text), null)
    }
})
