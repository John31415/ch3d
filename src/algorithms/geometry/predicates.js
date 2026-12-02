import { subtract, cross, dot } from './vector3'

/**
 * Signed six-times-volume of tetrahedron (a, b, c, p).
 *
 * Positive: p is in the positive half-space of oriented face abc.
 * Negative: p is in the negative half-space.
 * Zero:     p is coplanar with abc.
 *
 * The interpretation of visibility assumes the face is oriented
 * so that its exterior lies in the positive half-space.
 */
export function orient3d(a, b, c, p) {
  const ab = subtract(b, a)
  const ac = subtract(c, a)
  const ap = subtract(p, a)

  return dot(cross(ab, ac), ap)
}

export function classifyPointAgainstFace(a, b, c, p, epsilon = 1e-10) {
  const value = orient3d(a, b, c, p)

  if (value > epsilon) return 'positive'
  if (value < -epsilon) return 'negative'

  return 'coplanar'
}

export function isVisibleFromPoint(face, point, points, epsilon = 1e-10) {
  const [a, b, c] = face.vertexIds.map((id) => points[id])

  return orient3d(a, b, c, point) > epsilon
}
