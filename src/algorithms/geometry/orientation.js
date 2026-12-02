import { subtract, cross, dot } from './vector3.js'

/**
 * Computes the signed orientation of four points in 3D.
 *
 * Positive: p lies in the positive half-space of oriented face (a, b, c).
 * Negative: p lies in the negative half-space.
 * Zero: the four points are coplanar.
 */
export function orient3d(a, b, c, p, stats = null) {
  stats?.increment('orientationTests')

  const ab = subtract(b, a)
  const ac = subtract(c, a)
  const ap = subtract(p, a)

  return dot(cross(ab, ac), ap)
}

export function classifyPointAgainstFace(a, b, c, p) {
  const orientation = orient3d(a, b, c, p)

  if (orientation > 0) return 'positive'
  if (orientation < 0) return 'negative'

  return 'coplanar'
}

export function isVisibleFrom(a, b, c, point, stats = null) {
  stats?.increment('visibilityTests')
  const orientation = orient3d(a, b, c, point, stats)
  return orientation > 0
}