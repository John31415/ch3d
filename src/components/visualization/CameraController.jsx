
import { useEffect, useRef, useCallback } from 'react'
import * as THREE from 'three'
import { useThree, useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { calculateCameraFrame } from './cameraFraming.js'

export function CameraController({ points, onReady }) {
    const { camera } = useThree()
    const controlsRef = useRef(null)
    const initialFrame = useRef(null)
    const transition = useRef(null)

    if (initialFrame.current == null) {
        initialFrame.current = calculateCameraFrame(
            points,
            camera.fov,
        )
    }

    const setView = useCallback((direction, up = [0, 1, 0]) => {
        const controls = controlsRef.current

        if (!controls) return

        const { center, distance } = initialFrame.current
        const directionVector = new THREE.Vector3(...direction).normalize()

        const destination = center.clone().addScaledVector(
            directionVector,
            distance,
        )

        transition.current = {
            elapsed: 0,
            duration: 0.3,
            startPosition: camera.position.clone(),
            endPosition: destination,
            startTarget: controls.target.clone(),
            endTarget: center.clone(),
            startUp: camera.up.clone(),
            endUp: new THREE.Vector3(...up).normalize(),
        }
    }, [camera])

    const reset = useCallback(() => {
        setView([4, 4, 5])
    }, [setView])

    const front = useCallback(() => {
        setView([0, 0, 1])
    }, [setView])

    const top = useCallback(() => {
        setView([0, 1, 0], [0, 0, -1])
    }, [setView])

    const side = useCallback(() => {
        setView([1, 0, 0])
    }, [setView])

    // Animate camera position, target and up vector.
    useFrame((_, delta) => {
        const current = transition.current
        const controls = controlsRef.current

        if (!current || !controls) return

        current.elapsed += delta

        const progress = Math.min(
            current.elapsed / current.duration,
            1,
        )

        // Smoothstep easing.
        const eased = progress * progress * (3 - 2 * progress)

        camera.position.lerpVectors(
            current.startPosition,
            current.endPosition,
            eased,
        )

        controls.target.lerpVectors(
            current.startTarget,
            current.endTarget,
            eased,
        )

        camera.up.lerpVectors(
            current.startUp,
            current.endUp,
            eased,
        ).normalize()

        controls.update()

        if (progress >= 1) {
            camera.position.copy(current.endPosition)
            controls.target.copy(current.endTarget)
            camera.up.copy(current.endUp)

            controls.update()
            transition.current = null
        }
    })

    // Cancel an animation as soon as the user manipulates the camera.
    useEffect(() => {
        const controls = controlsRef.current

        if (!controls) return

        const cancelTransition = () => {
            transition.current = null
        }
        controls.addEventListener('start', cancelTransition)

        return () => {
            controls.removeEventListener('start', cancelTransition)
        }
    }, [])

    useEffect(() => {
        reset()
    }, [reset])

    useEffect(() => {
        onReady?.({ reset, front, top, side })

        return () => onReady?.(null)
    }, [onReady, reset, front, top, side])

    return <OrbitControls ref={controlsRef} makeDefault />
}
