
import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { calculateCameraFrame } from './cameraFraming.js'

describe('calculateCameraFrame', () => {
    const fov = 50

    it('uses a default sphere when the point cloud is empty', () => {
        const result = calculateCameraFrame([], fov)

        expect(result.center).toBeInstanceOf(THREE.Vector3)
        expect(result.center.toArray()).toEqual([0, 0, 0])
        expect(result.distance).toBeCloseTo(
            2 / Math.sin(THREE.MathUtils.degToRad(fov / 2)) * 1.25,
        )
    })

    it('centers the frame on a single point', () => {
        const points = [
            { position: { x: 3, y: -2, z: 5 } },
        ]

        const result = calculateCameraFrame(points, fov)

        expect(result.center.toArray()).toEqual([3, -2, 5])
        expect(result.distance).toBeCloseTo(
            1 / Math.sin(THREE.MathUtils.degToRad(fov / 2)) * 1.25,
        )
    })

    it('calculates the bounding sphere for multiple points', () => {
        const points = [
            { position: { x: -1, y: 0, z: 0 } },
            { position: { x: 1, y: 0, z: 0 } },
        ]

        const result = calculateCameraFrame(points, fov)

        expect(result.center.toArray()).toEqual([0, 0, 0])
        expect(result.distance).toBeCloseTo(
            1 / Math.sin(THREE.MathUtils.degToRad(fov / 2)) * 1.25,
        )
    })

    it('uses the bounding sphere center for an asymmetric point cloud', () => {
        const points = [
            { position: { x: 0, y: 0, z: 0 } },
            { position: { x: 4, y: 0, z: 0 } },
        ]

        const result = calculateCameraFrame(points, fov)

        expect(result.center.toArray()).toEqual([2, 0, 0])
        expect(result.distance).toBeCloseTo(
            2 / Math.sin(THREE.MathUtils.degToRad(fov / 2)) * 1.25,
        )
    })

    it('uses a minimum radius of 1 for small point clouds', () => {
        const points = [
            { position: { x: 0, y: 0, z: 0 } },
            { position: { x: 0.2, y: 0, z: 0 } },
        ]

        const result = calculateCameraFrame(points, fov)

        expect(result.center.toArray()).toEqual([0.1, 0, 0])
        expect(result.distance).toBeCloseTo(
            1 / Math.sin(THREE.MathUtils.degToRad(fov / 2)) * 1.25,
        )
    })

    it('returns a new center vector without modifying the input points', () => {
        const points = [
            { position: { x: -2, y: 1, z: 3 } },
            { position: { x: 2, y: 1, z: 3 } },
        ]

        const original = structuredClone(points)
        const result = calculateCameraFrame(points, fov)

        expect(points).toEqual(original)
        expect(result.center).not.toBe(points[0].position)
    })
})
