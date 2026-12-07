import { Link } from 'react-router-dom'
import useSectionScroll, { sectionPath } from '../hooks/useSectionScroll'
import ConceptSection from '../features/foundations/components/ConceptSection'

function Foundations() {
  useSectionScroll()
  return (
    <article className="foundations-page">
      <header className="page-header">
        <span className="section-eyebrow">GEOMETRIC PRELIMINARIES</span>
        <h1>Geometric Foundations</h1>
        <p>
          The mathematical and computational concepts behind the
          construction of three-dimensional convex hulls.
        </p>
      </header>

      <nav className="section-index" aria-label="Foundations sections">
        <Link to={sectionPath('/foundations', 'convex-hull')}>01. Convex Hull</Link>
        <Link to={sectionPath('/foundations', 'representation')}>02. 3D Representation</Link>
        <Link to={sectionPath('/foundations', 'visibility')}>03. Visibility</Link>
        <Link to={sectionPath('/foundations', 'horizon')}>04. Horizon</Link>
        <Link to={sectionPath('/foundations', 'data-structures')}>05. Data Structures</Link>
      </nav>

      <ConceptSection
        id="convex-hull"
        number="01"
        title="The Convex Hull"
        description="The fundamental geometric object computed by the algorithm."
      >
        <p>
          Given a finite set of points P in three-dimensional Euclidean
          space, its convex hull is the smallest convex set containing P.
        </p>

        <p>
          Equivalently, it is the intersection of all convex sets that
          contain the input points.
        </p>

        <p>
          A point belongs to the convex hull if it can be expressed as
          a convex combination of points in P:
        </p>

        <div className="equation">
          x = λ₁p₁ + λ₂p₂ + ··· + λₙpₙ
        </div>

        <p>
          where λᵢ ≥ 0 and the sum of all coefficients is 1.
        </p>

        <p>
          In three dimensions, the convex hull of a non-degenerate finite
          point set is a convex polyhedron. Its boundary consists of
          vertices, edges and polygonal faces.
        </p>
      </ConceptSection>

      <ConceptSection
        id="representation"
        number="02"
        title="Three-dimensional Representation"
        description="The geometric primitives used to represent and manipulate the hull."
      >
        <h3>Points and vectors</h3>
        <p>
          A point in three-dimensional space is represented by coordinates
          (x, y, z). Differences between points define vectors.
        </p>

        <h3>Cross product</h3>
        <p>
          Given two vectors u and v, their cross product produces a vector
          perpendicular to both. Its direction determines an orientation
          according to the right-hand rule.
        </p>

        <div className="equation">
          n = u × v
        </div>

        <h3>Oriented planes</h3>
        <p>
          Three non-collinear points define a plane. Their ordering
          determines the orientation of that plane and therefore which
          side is considered positive or negative.
        </p>
      </ConceptSection>

      <ConceptSection
        id="visibility"
        number="03"
        title="Visibility"
        description="Determining which faces of the current hull can be seen from an external point."
      >
        <p>
          A face is visible from a point when that point lies strictly
          on the exterior side of the plane supporting the face, according
          to the face's orientation.
        </p>

        <p>
          For a triangular face (a, b, c) and a point p, visibility can
          be determined using the orientation determinant:
        </p>

        <div className="equation">
          orient(a, b, c, p) =
          det(b − a, c − a, p − a)
        </div>

        <p>
          The sign indicates on which side of the oriented plane the
          point lies. The interpretation of positive and negative signs
          depends on the chosen orientation convention.
        </p>

        <p>
          This predicate is central to identifying the faces that must
          be removed during an incremental insertion.
        </p>
      </ConceptSection>

      <ConceptSection
        id="horizon"
        number="04"
        title="The Horizon"
        description="The boundary between visible and non-visible faces."
      >
        <p>
          When a point lies outside the current convex hull, some faces
          become visible from it. The horizon is formed by the edges
          separating visible faces from non-visible faces.
        </p>

        <p>
          These edges delimit the region of the current hull that must
          be replaced.
        </p>

        <p>
          For each horizon edge, a new triangular face is created by
          connecting that edge to the newly inserted point.
        </p>
      </ConceptSection>

      <ConceptSection
        id="data-structures"
        number="05"
        title="Geometric Data Structures"
        description="Representing the hull and the relationships needed by the algorithm."
      >
        <h3>Polyhedral representation</h3>
        <p>
          The current hull can be represented through its vertices,
          edges and faces, together with adjacency relationships between
          neighboring faces.
        </p>

        <h3>Conflict graph</h3>
        <p>
          During incremental construction, unprocessed points may lie
          outside the current hull. A point conflicts with a face when
          that face is visible from the point.
        </p>

        <p>
          The conflict graph represents these relationships between
          unprocessed points and faces. It allows the algorithm to
          maintain information about which faces may be affected by
          future insertions.
        </p>
      </ConceptSection>
    </article>
  )
}

export default Foundations