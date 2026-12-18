import { exactOrientSign } from './exactOrientation.js'

// Static error filter for the floating-point determinant below. Same
// rounding structure as the first stage of Shewchuk's orient3d (every entry
// is one rounded difference; three 2x2 minors; left-to-right sum of three
// terms), expanded along w instead of along the z column: the matrix is the
// transpose, which does not change the error analysis. His bound for that
// stage is (7 + 56e)e ~ 7.8e-16 with e = 2^-53; we use 2^-49 (~1.8e-15)
// for margin. It assumes no underflow, hence MIN_PERMANENT below.
// [Checked against the author's public code (predicates.c), not against the
// paper: the bound is still not verified there.]
const ERROR_BOUND = 2 ** -49
// Below this permanent, intermediate products may underflow: skip the filter.
const MIN_PERMANENT = 2 ** -900

function determinant(a, b, c, p) {
  const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z
  const vx = c.x - a.x, vy = c.y - a.y, vz = c.z - a.z
  const wx = p.x - a.x, wy = p.y - a.y, wz = p.z - a.z

  const m0 = uy * vz, n0 = uz * vy
  const m1 = uz * vx, n1 = ux * vz
  const m2 = ux * vy, n2 = uy * vx

  return {
    det: (m0 - n0) * wx + (m1 - n1) * wy + (m2 - n2) * wz,
    permanent:
      (Math.abs(m0) + Math.abs(n0)) * Math.abs(wx) +
      (Math.abs(m1) + Math.abs(n1)) * Math.abs(wy) +
      (Math.abs(m2) + Math.abs(n2)) * Math.abs(wz),
  }
}

/**
 * Plain floating-point orientation: dot(cross(b - a, c - a), p - a).
 * Kept unchanged to measure what an unfiltered predicate does (Foundations 08).
 * The algorithm does NOT use it.
 */
export function orient3dFloat(a, b, c, p, stats = null) {
  stats?.increment('orientationTests')
  return determinant(a, b, c, p).det
}

/**
 * Signed orientation of four points in 3D, with an exact sign.
 *
 * Positive: p lies in the positive half-space of oriented face (a, b, c).
 * Negative: p lies in the negative half-space.
 * Zero: the four points are exactly coplanar.
 *
 * Only the sign is guaranteed. When the floating-point filter cannot decide,
 * the sign comes from exact BigInt arithmetic and the magnitude is not
 * meaningful (it is the noisy value, or Number.MIN_VALUE if that is 0).
 */
export function orient3d(a, b, c, p, stats = null) {
  stats?.increment('orientationTests')

  const { det, permanent } = determinant(a, b, c, p)

  if (
    Number.isFinite(permanent) &&
    permanent >= MIN_PERMANENT &&
    Math.abs(det) > ERROR_BOUND * permanent
  ) {
    return det
  }

  const exact = exactOrientSign(a, b, c, p)
  if (exact === 0) return 0
  if (Math.sign(det) === exact) return det
  return exact * (Math.abs(det) || Number.MIN_VALUE)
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