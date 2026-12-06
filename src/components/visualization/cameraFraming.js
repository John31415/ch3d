import * as THREE from 'three'

export function calculateCameraFrame(points, fov) {
    const box = new THREE.Box3()

    points.forEach((point) => {
        const { x, y, z } = point.position
        box.expandByPoint(new THREE.Vector3(x, y, z))
    })

    const sphere = new THREE.Sphere()

    if (box.isEmpty()) {
        sphere.center.set(0, 0, 0)
        sphere.radius = 2
    } else {
        box.getBoundingSphere(sphere)
    }

    const radius = Math.max(sphere.radius, 1)
    const distance =
        radius /
        Math.sin(THREE.MathUtils.degToRad(fov / 2)) *
        1.25

    return {
        center: sphere.center.clone(),
        distance,
    }
}