import { Link } from 'react-router-dom'
import useSectionScroll, { sectionPath } from '../hooks/useSectionScroll'
import ConceptSection from '../features/foundations/components/ConceptSection'
import Tex from '../components/ui/Tex.jsx'
import '../styles/content.css'
import '../styles/foundations.css'
import Cite from '../components/ui/Cite.jsx'
import Proof from '../components/ui/Proof.jsx'
import ConvexCombinationFigure from '../features/foundations/components/ConvexCombinationFigure.jsx'
import Incremental2DFigure from '../features/foundations/components/Incremental2DFigure.jsx'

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
        <Link to={sectionPath('/foundations', 'incremental-2d')}>02. Incremental in 2D</Link>
        <Link to={sectionPath('/foundations', 'representation')}>03. 3D Representation</Link>
        <Link to={sectionPath('/foundations', 'visibility')}>04. Visibility</Link>
        <Link to={sectionPath('/foundations', 'horizon')}>05. Horizon</Link>
        <Link to={sectionPath('/foundations', 'data-structures')}>06. Data Structures</Link>
      </nav>

      <ConceptSection
        id="convex-hull"
        number="01"
        title="The Convex Hull"
        description="The fundamental geometric object computed by the algorithm."
        status="exercise"
        why={
          <>
            The first definition says why the hull is the tightest container: a
            statement about all convex sets at once. The second is constructive:
            it lets you certify that a point belongs to the hull by exhibiting
            weights. The figure shows both certificates: weights for “inside”,
            a separating edge for “outside”.
          </>
        }
        aside={<ConvexCombinationFigure />}
        wide={
          <>
            {
              <Proof title="Proof of the equivalence">
                <p>
                  Write <Tex>{String.raw`K(P)`}</Tex> for the intersection of all convex
                  sets containing <Tex>P</Tex> (a non-empty family, since{' '}
                  <Tex>{String.raw`\mathbb{R}^3`}</Tex> belongs to it).
                </p>
                <p>
                  <strong>(<Tex>{String.raw`K(P)\subseteq C(P)`}</Tex>).</strong> First,{' '}
                  <Tex>{String.raw`P\subseteq C(P)`}</Tex>: each <Tex>{String.raw`p_j`}</Tex>{' '}
                  is the combination with <Tex>{String.raw`\lambda_j=1`}</Tex> and all other
                  weights 0. Second, <Tex>{String.raw`C(P)`}</Tex> is convex: if{' '}
                  <Tex>{String.raw`x=\sum\lambda_i p_i`}</Tex>,{' '}
                  <Tex>{String.raw`y=\sum\mu_i p_i`}</Tex> and{' '}
                  <Tex>{String.raw`t\in[0,1]`}</Tex>, then
                </p>
                <Tex display>{String.raw`(1-t)x+ty=\sum_i\bigl((1-t)\lambda_i+t\mu_i\bigr)p_i,`}</Tex>
                <p>
                  and the new weights are non-negative and sum to{' '}
                  <Tex>{String.raw`(1-t)+t=1`}</Tex>. So <Tex>{String.raw`C(P)`}</Tex> is one
                  of the sets being intersected, and <Tex>{String.raw`K(P)\subseteq C(P)`}</Tex>.
                </p>
                <p>
                  <strong>(<Tex>{String.raw`C(P)\subseteq K(P)`}</Tex>).</strong> Let{' '}
                  <Tex>S</Tex> be convex with <Tex>{String.raw`P\subseteq S`}</Tex>. We show
                  by induction on <Tex>k</Tex> that every convex combination of{' '}
                  <Tex>k</Tex> points of <Tex>S</Tex> lies in <Tex>S</Tex>. For{' '}
                  <Tex>{String.raw`k=1`}</Tex> it is trivial. For{' '}
                  <Tex>{String.raw`k\ge2`}</Tex>, let{' '}
                  <Tex>{String.raw`x=\sum_{i\le k}\lambda_i q_i`}</Tex>. If{' '}
                  <Tex>{String.raw`\lambda_k=1`}</Tex> then <Tex>{String.raw`x=q_k\in S`}</Tex>.
                  Otherwise
                </p>
                <Tex display>{String.raw`x=(1-\lambda_k)\,y+\lambda_k\,q_k,\qquad y=\sum_{i<k}\frac{\lambda_i}{1-\lambda_k}\,q_i.`}</Tex>
                <p>
                  Here <Tex>y</Tex> is a convex combination of <Tex>{String.raw`k-1`}</Tex>{' '}
                  points of <Tex>S</Tex>, so <Tex>{String.raw`y\in S`}</Tex> by induction, and{' '}
                  <Tex>{String.raw`x\in S`}</Tex> by convexity. As <Tex>S</Tex> was arbitrary,{' '}
                  <Tex>{String.raw`C(P)\subseteq K(P)`}</Tex>. ∎
                </p>
              </Proof>
            }
            {
              <p>
                The figure is planar because the two definitions hold in any dimension and
                the plane is where intuition is built (next section). In{' '}
                <Tex>{String.raw`\mathbb{R}^3`}</Tex>,{' '}
                <Tex>{String.raw`\operatorname{CH}(P)`}</Tex> is a convex polytope whose
                vertices are points of <Tex>P</Tex>{' '}
                <Cite id="deBerg2008" locator="§11.1" />. It has non-empty interior exactly
                when <Tex>P</Tex> is not contained in a plane; otherwise the problem is
                two-dimensional, and the algorithm needs four non-coplanar points to start{' '}
                <Cite id="deBerg2008" locator="§11.2" />.
              </p>
            }
          </>


        }
      >
        <p>
          A set <Tex>S</Tex> is <em>convex</em> if the segment between any two of
          its points lies in <Tex>S</Tex>. For a finite set{' '}
          <Tex>{String.raw`P \subset \mathbb{R}^3`}</Tex>, the convex hull{' '}
          <Tex>{String.raw`\operatorname{CH}(P)`}</Tex> is the intersection of all
          convex sets containing <Tex>P</Tex>, hence the smallest one{' '}
          <Cite id="deBerg2008" locator="ch. 11" />.
        </p>

        <p>
          A <em>convex combination</em> of <Tex>{String.raw`p_1,\dots,p_n`}</Tex> is
          a point of the form
        </p>

        <Tex display>{String.raw`x = \sum_{i=1}^{n} \lambda_i\, p_i, \qquad \lambda_i \ge 0, \quad \sum_{i=1}^{n} \lambda_i = 1.`}</Tex>

        <p>
          <strong>Theorem</strong> (textbook Exercise 11.1, which the book states
          without proof <Cite id="deBerg2008" locator="Ex. 11.1" />).{' '}
          <Tex>{String.raw`\operatorname{CH}(P)`}</Tex> equals the set{' '}
          <Tex>{String.raw`C(P)`}</Tex> of all convex combinations of points of{' '}
          <Tex>P</Tex>.
        </p>
      </ConceptSection>

      <ConceptSection
        id="incremental-2d"
        number="02"
        title="Incremental Construction in the Plane"
        description="The whole idea of the algorithm, one dimension lower."
        status="cited"
        why={
          <>
            Everything the 3D algorithm does per insertion is already here: one sign
            per boundary piece decides what is visible, the visible part is removed,
            and the two ends of the gap are joined to the new point. In 3D the gap is
            bounded by a closed curve of edges instead of two points.
          </>
        }
        aside={<Incremental2DFigure />}
        wide={
          <p>
            <strong>Degenerate case.</strong> If <Tex>q</Tex> lies on the line of an
            edge that is not visible, that edge keeps <Tex>q</Tex> on its line, so
            the vertex <Tex>a_1</Tex> (or <Tex>a_k</Tex>) ends up collinear with the
            two new edges and stops being a vertex. Place <Tex>q</Tex> on the
            extension of an edge, for example{' '}
            <Tex>{String.raw`q=(0,0)`}</Tex> after dragging it onto the line through{' '}
            <Tex>p_3</Tex> and <Tex>p_1</Tex>, and the table shows a <Tex>0</Tex> for
            that edge. In 3D the analogous situation is a point coplanar with a
            face: de Berg et al. merge the coplanar facets{' '}
            <Cite id="deBerg2008" locator="§11.2, lines 12–13" />, whereas this
            site’s 3D construction does not merge faces and treats such inputs as
            degenerate (see the robustness section).
          </p>
        }
      >
        <p>
          Take the points in a random order{' '}
          <Tex>{String.raw`p_1,\dots,p_n`}</Tex> and start with the triangle{' '}
          <Tex>{String.raw`H=p_1p_2p_3`}</Tex> in counter-clockwise order{' '}
          <Cite id="sacks" locator="Incremental 2D algorithm" />. For each remaining
          point <Tex>{String.raw`p_r`}</Tex>:
        </p>

        <ol>
          <li>If <Tex>{String.raw`p_r`}</Tex> is inside <Tex>H</Tex>, do nothing.</li>
          <li>
            Otherwise remove the visible edges{' '}
            <Tex>{String.raw`a_1a_2,\dots,a_{k-1}a_k`}</Tex>.
          </li>
          <li>
            Create the edges <Tex>{String.raw`a_1p_r`}</Tex> and{' '}
            <Tex>{String.raw`p_ra_k`}</Tex>.
          </li>
        </ol>

        <p>
          Visibility is decided edge by edge. With the polygon counter-clockwise the
          interior is on the left of each directed edge <Tex>{String.raw`a\to b`}</Tex>,
          so <Tex>q</Tex> sees the edge exactly when it lies strictly on the right:
        </p>

        <Tex display>{String.raw`v(a,b,q) \;=\; -\det\bigl(b-a,\; q-a\bigr) \;>\; 0.`}</Tex>

        <p>
          The sign is chosen so that “positive means visible” in the plane and in
          space. The visible edges form one consecutive chain whose end vertices{' '}
          <Tex>a_1</Tex> and <Tex>a_k</Tex> are the horizon: in the plane, just two
          points. Sacks’s slides state this without proof, so we cite it rather than
          prove it; the figure’s code checks it at every step.
        </p>
      </ConceptSection>

      <ConceptSection
        id="representation"
        number="03"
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

        <Tex display>{String.raw`\mathbf{n} = \mathbf{u} \times \mathbf{v}`}</Tex>

        <h3>Oriented planes</h3>
        <p>
          Three non-collinear points define a plane. Their ordering
          determines the orientation of that plane and therefore which
          side is considered positive or negative.
        </p>
      </ConceptSection>

      <ConceptSection
        id="visibility"
        number="04"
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

        <Tex display>{String.raw`\operatorname{orient}(a,b,c,p) = \det\bigl(b-a,\; c-a,\; p-a\bigr) = \bigl((b-a)\times(c-a)\bigr)\cdot(p-a)`}</Tex>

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
        number="05"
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
        number="06"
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