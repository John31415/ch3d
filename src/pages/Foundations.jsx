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
import Orientation3DFigure from '../features/foundations/components/Orientation3DFigure.jsx'
import HullVisibilityFigure from '../features/foundations/components/HullVisibilityFigure.jsx'
import HalfEdgeFigure from '../features/foundations/components/HalfEdgeFigure.jsx'
import BoundsFigure from '../features/foundations/components/BoundsFigure.jsx'
import PredicateFigure from '../features/foundations/components/PredicateFigure.jsx'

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
        <Link to={sectionPath('/foundations', 'orientation')}>03. Orientation</Link>
        <Link to={sectionPath('/foundations', 'visibility')}>04. Visibility</Link>
        <Link to={sectionPath('/foundations', 'horizon')}>05. Horizon</Link>
        <Link to={sectionPath('/foundations', 'half-edge')}>06. Half-edge Structure</Link>
        <Link to={sectionPath('/foundations', 'bounds')}>07. Combinatorial Bounds</Link>
        <Link to={sectionPath('/foundations', 'predicates')}>08. Predicates and Robustness</Link>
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
            site’s 3D construction does not merge faces: the new triangles stay
            coplanar with the old one (see the robustness section).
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
        id="orientation"
        number="03"
        title="Orientation and Oriented Planes"
        description="One number, computed from four points, that the whole algorithm rests on."
        status="proved"
        why={
          <>
            Every geometric decision of the algorithm (is this face visible from the
            new point, does that point conflict with this face) is the sign of one
            determinant. Understanding what the sign means, and what happens when it
            is zero, is understanding what the algorithm can and cannot decide.
          </>
        }
        aside={<Orientation3DFigure />}
        wide={
          <>
            <Proof title="Proof of the sign rule">
              <p>
                Let <Tex>{String.raw`n=(b-a)\times(c-a)`}</Tex>. It is non-zero because{' '}
                <Tex>a,b,c</Tex> are not collinear (a cross product vanishes only for
                parallel vectors). The set{' '}
                <Tex>{String.raw`\pi=\{p : n\cdot(p-a)=0\}`}</Tex> is a plane through{' '}
                <Tex>a</Tex>; it contains <Tex>b</Tex> and <Tex>c</Tex> because{' '}
                <Tex>n</Tex> is perpendicular to <Tex>b-a</Tex> and <Tex>c-a</Tex>. Three
                non-collinear points lie on exactly one plane, so <Tex>{String.raw`\pi`}</Tex>{' '}
                is the plane through <Tex>a,b,c</Tex>. Hence{' '}
                <Tex>{String.raw`\operatorname{orient}(a,b,c,p)=n\cdot(p-a)`}</Tex> is{' '}
                <Tex>0</Tex> exactly when <Tex>p\in\pi</Tex>.
              </p>
              <p>
                For the sign, let{' '}
                <Tex>{String.raw`d(p)=n\cdot(p-a)/\lVert n\rVert`}</Tex> be the signed
                distance from <Tex>p</Tex> to <Tex>{String.raw`\pi`}</Tex>, measured along{' '}
                <Tex>n</Tex>. Then{' '}
                <Tex>{String.raw`\operatorname{orient}(a,b,c,p)=\lVert n\rVert\, d(p)`}</Tex>{' '}
                with <Tex>{String.raw`\lVert n\rVert>0`}</Tex>, so the two have the same
                sign: positive exactly when <Tex>p</Tex> lies strictly on the side{' '}
                <Tex>n</Tex> points to, negative exactly on the other side. Swapping{' '}
                <Tex>b</Tex> and <Tex>c</Tex> changes <Tex>n</Tex> into{' '}
                <Tex>{String.raw`-n`}</Tex>, so it reverses every sign. ∎
              </p>
            </Proof>

            <p>
              <strong>Magnitude.</strong> The triple product is the volume of the
              parallelepiped spanned by the three vectors, and the tetrahedron{' '}
              <Tex>abcp</Tex> is a sixth of it, so{' '}
              <Tex>{String.raw`\lvert\operatorname{orient}\rvert/6`}</Tex> is its volume.
              This is a standard fact that we use without proof; the figure shows it
              as a readout.
            </p>

            <p>
              <strong>Exactness.</strong> If all coordinates are integers with absolute
              value at most <Tex>{String.raw`2^{15}`}</Tex>, every intermediate value in
              the computation of <code>orient3d</code> is an integer of absolute value
              below <Tex>{String.raw`2^{51}`}</Tex>, so double-precision arithmetic is
              exact and so is the sign. With arbitrary real coordinates, such as the
              random points of the Laboratory, it is not: rounding can give the wrong
              sign for nearly coplanar points. For that reason the algorithm does
              not use the plain determinant alone: <code>orient3d</code> computes it
              with an error bound and, when the result is not clearly away from
              zero, recomputes the sign in exact integer arithmetic. The robustness
              section measures what the plain version does.
            </p>
          </>
        }
      >
        <p>
          Let <Tex>a,b,c</Tex> be three non-collinear points. The vector{' '}
          <Tex>{String.raw`n=(b-a)\times(c-a)`}</Tex> is perpendicular to the plane
          through them, and by the right-hand rule the path{' '}
          <Tex>{String.raw`a\to b\to c`}</Tex> turns counter-clockwise when seen from
          the side <Tex>n</Tex> points to. The plane together with this choice of{' '}
          <Tex>n</Tex> is the <em>oriented plane</em> <Tex>(a,b,c)</Tex>; swapping two
          of the points reverses it.
        </p>

        <Tex display>{String.raw`\begin{aligned}\operatorname{orient}(a,b,c,p)&=\bigl((b-a)\times(c-a)\bigr)\cdot(p-a)\\&=\det\bigl(b-a,\;c-a,\;p-a\bigr)\end{aligned}`}</Tex>

        <ul>
          <li><Tex>{String.raw`\operatorname{orient}>0`}</Tex>: <Tex>p</Tex> is on the positive side, where <Tex>n</Tex> points.</li>
          <li><Tex>{String.raw`\operatorname{orient}<0`}</Tex>: <Tex>p</Tex> is on the negative side.</li>
          <li><Tex>{String.raw`\operatorname{orient}=0`}</Tex>: <Tex>p</Tex> lies in the plane.</li>
        </ul>

        <p>
          The algorithm stores every face counter-clockwise as seen from outside{' '}
          <Cite id="deBerg2008" locator="§11.2" />, so <Tex>n</Tex> points outwards
          and <em>positive means outside</em>. This is also the convention of the
          code (<code>orient3d &gt; 0</code>), and a test of this site checks it on
          real hulls: every other vertex lies on the negative side of every face.
          The next section turns it into the definition of visibility.
        </p>
      </ConceptSection>

      <ConceptSection
        id="visibility"
        number="04"
        title="Visibility"
        description="Determining which faces of the current hull can be seen from an external point."
        status="cited"
        why={
          <>
            The strict inequality is a design decision with consequences: a point in
            the plane of a face does not see it, and that single case is what makes
            the faces of the new hull come out non-triangular unless they are merged.
          </>
        }
        aside={<HullVisibilityFigure />}
      >
        <p>
          Let <Tex>f</Tex> be a face of the current hull with vertices{' '}
          <Tex>a,b,c</Tex> counter-clockwise seen from outside, and{' '}
          <Tex>{String.raw`h_f`}</Tex> its plane. By convexity the hull lies in one
          closed half-space of <Tex>{String.raw`h_f`}</Tex>. The face <Tex>f</Tex> is{' '}
          <em>visible</em> from a point <Tex>p</Tex> when <Tex>p</Tex> lies in the
          open half-space on the other side of <Tex>{String.raw`h_f`}</Tex>{' '}
          <Cite id="deBerg2008" locator="§11.2" />.
        </p>

        <p>
          With the convention of the previous section, that open half-space is the
          positive one:
        </p>

        <Tex display>{String.raw`f \text{ is visible from } p \iff \operatorname{orient}(a,b,c,p) > 0.`}</Tex>

        <p>
          This is the same statement as “<Tex>q</Tex> sees the front side of{' '}
          <Tex>f</Tex>”: by the previous section the normal{' '}
          <Tex>{String.raw`n=(b-a)\times(c-a)`}</Tex> of a hull face points outwards, and{' '}
          <Tex>{String.raw`n\cdot(q-a)>0`}</Tex> says that <Tex>q</Tex> is on the side
          it points to. That is why the lower panel of the figure, a camera placed at{' '}
          <Tex>q</Tex>, shows exactly the visible faces.
        </p>

        <p>
          The inequality is strict. If <Tex>{String.raw`\operatorname{orient}=0`}</Tex>,
          the point lies in the plane of <Tex>f</Tex> and does not see it. Then the
          new triangles through that point are coplanar with <Tex>f</Tex>: de Berg et
          al. merge them into one facet{' '}
          <Cite id="deBerg2008" locator="§11.2, lines 12–13" />, and Sacks’s slides
          discuss the same case and also end with a non-triangular facet{' '}
          <Cite id="sacks" locator="Degenerate cases" />. In this site, <code>isVisibleFrom</code>{' '}
          uses the strict inequality; what the construction does in the coplanar case
          is examined in the robustness section.
        </p>

        <p>
          For a point outside the hull, the visible faces form a connected region
          whose boundary is a closed curve of edges, the horizon (next section). The
          book states this without proof, so it is cited here, not proved{' '}
          <Cite id="deBerg2008" locator="§11.2" />.
        </p>
      </ConceptSection>

      <ConceptSection
        id="horizon"
        number="05"
        title="The Horizon"
        description="The closed curve that separates what is replaced from what is kept."
        status="cited"
        why={
          <>
            The horizon is what makes an insertion local. Only the visible faces and
            the horizon edges are touched; every other face of the hull stays exactly
            as it was. The cost of an insertion is therefore tied to the size of that
            region, not to the size of the hull, which is what the analysis counts.
          </>
        }
        aside={<HullVisibilityFigure showHorizon />}
        wide={
          <Proof title="Proof that the new triangles close the surface">
            <p>
              Let <Tex>{String.raw`a_1\to a_2\to\dots\to a_m\to a_1`}</Tex> be the horizon
              cycle, as in the figure, and let{' '}
              <Tex>{String.raw`T_i=(a_i,a_{i+1},q)`}</Tex> with indices modulo{' '}
              <Tex>m</Tex>. Every face is stored counter-clockwise seen from outside, so
              a closed surface has, for each directed edge, its twin running the other
              way. We check that the visible faces can be replaced by the{' '}
              <Tex>T_i</Tex> without breaking this.
            </p>
            <p>
              <strong>The horizon edges.</strong> By definition, the directed edge{' '}
              <Tex>{String.raw`a_i\to a_{i+1}`}</Tex> belongs to a visible face{' '}
              <Tex>{String.raw`f_i`}</Tex>, which is removed, and its twin{' '}
              <Tex>{String.raw`a_{i+1}\to a_i`}</Tex> belongs to a face{' '}
              <Tex>{String.raw`g_i`}</Tex> that is not visible and stays. Once{' '}
              <Tex>{String.raw`f_i`}</Tex> is gone, the edge of <Tex>{String.raw`g_i`}</Tex>{' '}
              has no twin. The triangle <Tex>{String.raw`T_i`}</Tex> contains the directed
              edge <Tex>{String.raw`a_i\to a_{i+1}`}</Tex>, so it supplies exactly that
              twin. This is why the new face is <Tex>{String.raw`(a_i,a_{i+1},q)`}</Tex> and
              not <Tex>{String.raw`(a_{i+1},a_i,q)`}</Tex>.
            </p>
            <p>
              <strong>The edges at q.</strong> The triangle{' '}
              <Tex>{String.raw`T_i`}</Tex> has the directed edges{' '}
              <Tex>{String.raw`a_i\to a_{i+1}`}</Tex>,{' '}
              <Tex>{String.raw`a_{i+1}\to q`}</Tex> and{' '}
              <Tex>{String.raw`q\to a_i`}</Tex>. The next triangle{' '}
              <Tex>{String.raw`T_{i+1}`}</Tex> has <Tex>{String.raw`q\to a_{i+1}`}</Tex>. So
              the edge <Tex>{String.raw`a_{i+1}\to q`}</Tex> of <Tex>{String.raw`T_i`}</Tex>{' '}
              and the edge <Tex>{String.raw`q\to a_{i+1}`}</Tex> of{' '}
              <Tex>{String.raw`T_{i+1}`}</Tex> are twins. This holds for every{' '}
              <Tex>i</Tex>, including the wrap-around, because the cycle is closed. ∎
            </p>
            <p>
              <strong>What this does not prove.</strong> It shows that the pieces fit
              together combinatorially. It does not show that each{' '}
              <Tex>{String.raw`T_i`}</Tex> is a face of <Tex>{String.raw`\operatorname{CH}(P_r)`}</Tex>,
              that is, that every other point lies on its negative side. That is part of
              the correctness proof. The ring in the figure shows the same structure
              (the cycle, and q joined to each vertex).
            </p>
          </Proof>
        }
      >
        <p>
          Let <Tex>q</Tex> lie outside the current hull. The faces visible from{' '}
          <Tex>q</Tex> form a connected region of the surface, and its boundary is a
          closed curve of hull edges, the <em>horizon</em>{' '}
          <Cite id="deBerg2008" locator="§11.2" />. The edges of that curve are exactly
          the edges that belong to one visible and one non-visible face. The algorithm
          walks along it to list the horizon edges in order{' '}
          <Cite id="deBerg2008" locator="§11.2, line 9" />, and Sacks notes that they
          must be listed counter-clockwise around <Tex>q</Tex>{' '}
          <Cite id="sacks" locator="Incremental 3D algorithm" />.
        </p>

        <p>
          Each horizon edge is directed as it appears in its visible face, which is
          counter-clockwise seen from outside and therefore from <Tex>q</Tex>. Following
          the directions gives the cycle numbered in the figure. In the reference case
          it is
        </p>

        <Tex display>{String.raw`p_4\to p_9\to p_{19}\to p_{29}\to p_{25}\to p_{18}\to p_8\to p_4,`}</Tex>

        <p>
          seven edges. The insertion removes the 7 visible faces and creates 7 new
          triangles, one per horizon edge, so this hull keeps its 28 faces. That equality
          is a property of this <Tex>q</Tex>, not a general rule: move <Tex>q</Tex> and
          the two numbers change.
        </p>

        <p>
          That the visible faces form one connected region bounded by a single closed
          curve is cited, not proved here. The code does check it: for the hull of the
          figure and 792 positions of <Tex>q</Tex> (three distances, 24 azimuths, 11
          elevations), the horizon edges form exactly one simple cycle. That is{' '}
          <em>experimental evidence</em> on one hull, not a proof.
        </p>

        <p>
          If <Tex>q</Tex> lies in the plane of a face next to the horizon, that face is
          not visible and the new triangle through it is coplanar with it. This site does
          not merge such faces, so the new triangle stays coplanar with its neighbour;
          the robustness section reports what the code does with such inputs.
        </p>
      </ConceptSection>

      <ConceptSection
        id="half-edge"
        number="06"
        title="The Half-edge Structure"
        description="How the hull is stored so that neighbours, stars and horizons can be walked."
        status="proved"
        why={
          <>
            Everything the insertion needs is a walk: from the visible faces to the
            horizon edges, from each horizon edge to the face that stays on the other
            side, around <Tex>q</Tex> when the new triangles are glued. With these
            pointers each step costs constant time, so the work of an insertion is
            proportional to the number of faces it removes and creates, which is what
            Lemma 11.3 bounds.
          </>
        }
        aside={<HalfEdgeFigure />}
        wide={
          <Proof title="Proof that e ← e.twin.next turns clockwise and closes the star">
            <p>
              Let <Tex>e</Tex> be a half-edge with origin <Tex>v</Tex>, destination{' '}
              <Tex>a</Tex>, and face <Tex>{String.raw`(v,a,x)`}</Tex>, counter-clockwise
              seen from outside. Its twin runs from <Tex>a</Tex> to <Tex>v</Tex> in the
              neighbouring face, which is counter-clockwise as well, so it is{' '}
              <Tex>{String.raw`(a,v,b)`}</Tex> for some vertex <Tex>b</Tex>, or the same
              cycle written as <Tex>{String.raw`(v,b,a)`}</Tex>. Then{' '}
              <Tex>{String.raw`\mathrm{twin}.\mathrm{next}`}</Tex> is the half-edge{' '}
              <Tex>{String.raw`v\to b`}</Tex>: the next edge of the twin leaves{' '}
              <Tex>v</Tex> and goes to the third vertex of the neighbouring face.
            </p>
            <p>
              Seen from outside, in the face <Tex>{String.raw`(v,a,x)`}</Tex> the ray{' '}
              <Tex>va</Tex> comes before <Tex>vx</Tex> in the counter-clockwise order
              around <Tex>v</Tex>. In the face <Tex>{String.raw`(v,b,a)`}</Tex> the ray{' '}
              <Tex>vb</Tex> comes before <Tex>va</Tex>. Both angles are smaller than a
              half-turn, because they are angles of triangles. So{' '}
              <Tex>vb</Tex> is reached from <Tex>va</Tex> by turning{' '}
              <em>clockwise</em> through the neighbouring face.
            </p>
            <p>
              Each step therefore crosses one face and moves to the next outgoing
              half-edge of <Tex>v</Tex>, always in the same sense. The set of outgoing
              half-edges of <Tex>v</Tex> is finite and the map{' '}
              <Tex>{String.raw`e\mapsto e.\mathrm{twin}.\mathrm{next}`}</Tex> is
              injective on it (it is a composition of two bijections of the set of all
              half-edges, and it preserves the origin), so repeating it returns to the
              start: the orbit is one cycle, and its length is the degree of{' '}
              <Tex>v</Tex>. That this cycle contains <em>all</em> the outgoing
              half-edges is the connectedness of the faces around a vertex of a convex
              polytope, which we use without proof. ∎
            </p>
          </Proof>
        }
      >
        <p>
          The hull is a closed triangulated surface. De Berg et al. store it in a
          doubly-connected edge list <Cite id="deBerg2008" locator="§11.2" />, and
          Sacks describes the same idea as a boundary representation in which an edge
          has a tail, a twin, a next edge and a facet{' '}
          <Cite id="sacks" locator="Boundary representation" />. This site uses the{' '}
          <em>half-edge</em> form of it, in the module the algorithm itself uses for
          the tetrahedron, the insertion and the snapshots.
        </p>

        <p>
          Every undirected edge is split into two directed <em>half-edges</em>, one
          for each face that contains it. A half-edge <Tex>e</Tex> stores its{' '}
          <code>origin</code> vertex, its <code>face</code>, and three pointers:{' '}
          <code>next</code> and <code>prev</code> (the following and preceding
          half-edge in the same face, counter-clockwise seen from outside) and{' '}
          <code>twin</code> (the opposite half-edge, in the neighbouring face). The
          destination is not stored: it is <code>e.next.origin</code>. A vertex keeps one
          outgoing half-edge and a face keeps one of its own.
        </p>

        <Tex display>{String.raw`e.\mathrm{twin}.\mathrm{twin}=e,\qquad e.\mathrm{next}^3=e,\qquad e.\mathrm{next}.\mathrm{origin}=e.\mathrm{twin}.\mathrm{origin}.`}</Tex>

        <p>
          Those three identities are checked by a test on all 84 half-edges of the
          hull in the figure (16 vertices, 42 edges, 28 faces), and building the mesh
          fails if any half-edge lacks a twin, which is the combinatorial meaning of
          “closed”. Since every half-edge has exactly one origin, the degrees add up to
          the number of half-edges: <Tex>{String.raw`\sum_v \deg v = 84 = 2E`}</Tex>.
          The degrees in this hull range from 3 (<code>p3</code>, <code>p16</code>) to
          9 (<code>p7</code>, <code>p18</code>).
        </p>

        <p>
          Walking around a vertex is the operation behind the horizon of the
          previous section. In the figure, switch to <em>Vertex</em> with{' '}
          <code>p4</code>: it is a horizon vertex of the reference <Tex>q</Tex>, and
          the star shows that three of its four faces are visible and one is not. The
          degree of the inserted point is also the number of faces its insertion
          creates, which the analysis uses.
        </p>
      </ConceptSection>
      <ConceptSection
        id="bounds"
        number="07"
        title="Combinatorial Bounds"
        description="How many vertices, edges and faces a convex polytope can have."
        status="cited"
        why={
          <>
            These bounds are why a hull is cheap to store and to rebuild: with{' '}
            <Tex>{String.raw`r`}</Tex> vertices it has fewer than <Tex>{String.raw`6r`}</Tex>{' '}
            half-edges, whatever the points are. The analysis of the next phase uses
            exactly this: the degrees of the vertices add up to at most{' '}
            <Tex>{String.raw`6r-12`}</Tex>, so their average is below 6.
          </>
        }
        wide={
          <>
            <BoundsFigure />
            <Proof title="Proof of Theorem 11.1 (assuming Euler’s formula)">
              <p>
                Let <Tex>h</Tex>, <Tex>E</Tex> and <Tex>F</Tex> be the numbers of vertices,
                edges and facets of a convex polytope. We take Euler’s formula{' '}
                <Tex>{String.raw`h-E+F=2`}</Tex> as given (it is cited, not proved here).
                Every facet has at least three edges, and every edge belongs to exactly two
                facets. Counting the pairs (facet, edge on its boundary) in two ways gives
              </p>
              <Tex display>{String.raw`2E=\sum_{f}\#\{\text{edges of }f\}\;\ge\;3F.`}</Tex>
              <p>
                From Euler, <Tex>{String.raw`E=h+F-2`}</Tex>. Substituting in{' '}
                <Tex>{String.raw`2E\ge 3F`}</Tex> gives{' '}
                <Tex>{String.raw`2h+2F-4\ge 3F`}</Tex>, that is,
              </p>
              <Tex display>{String.raw`F\le 2h-4,\qquad E=h+F-2\le 3h-6.`}</Tex>
              <p>
                Both are equalities exactly when <Tex>{String.raw`2E=3F`}</Tex>, that is,
                when every facet has exactly three edges (the polytope is{' '}
                <em>simplicial</em>): then the inequality used above is an equality and the
                two bounds follow from Euler as equalities. ∎
              </p>
              <p>
                <strong>Consequence in n.</strong> The vertices of{' '}
                <Tex>{String.raw`\operatorname{CH}(P)`}</Tex> are points of <Tex>P</Tex>, so{' '}
                <Tex>{String.raw`h\le n`}</Tex> and the two bounds are monotone in{' '}
                <Tex>h</Tex>: <Tex>{String.raw`F\le 2n-4`}</Tex> and{' '}
                <Tex>{String.raw`E\le 3n-6`}</Tex>. This is <Tex>{String.raw`O(n)`}</Tex>{' '}
                combinatorial complexity, the book’s Corollary 11.2.
              </p>
            </Proof>
          </>
        }
      >
        <p>
          <strong>Theorem 11.1.</strong> A convex polytope with <Tex>h</Tex> vertices has
          at most <Tex>{String.raw`3h-6`}</Tex> edges and at most{' '}
          <Tex>{String.raw`2h-4`}</Tex> facets, and both bounds are exact when every
          facet is a triangle <Cite id="deBerg2008" locator="Theorem 11.1" />. Sacks
          states and proves it the same way <Cite id="sacks" locator="Space complexity" />.
          Both rely on Euler’s formula for polyhedra, which neither proves; it is cited.
        </p>

        <p>
          In the book a <em>facet</em> is a maximal set of coplanar points of the
          boundary, so a facet can have more than three edges. This is why the bounds
          are inequalities. A cube has <Tex>{String.raw`h=8`}</Tex>,{' '}
          <Tex>{String.raw`E=12`}</Tex> and <Tex>{String.raw`F=6`}</Tex>: it satisfies
          Euler (<Tex>{String.raw`8-12+6=2`}</Tex>) and is far from both bounds (18 and 12),
          because its facets are quadrilaterals. The counts for the cube are a hand count.
          A run of this site on its eight vertices returns 8 vertices and 12 faces:
          each square is split into two triangles, a triangulation of the surface rather
          than the six facets of the book. The robustness section reports this.
        </p>

        <p>
          On random points every face of the hull is a triangle, so every run of the
          figure is tight: <Tex>{String.raw`F=2h-4`}</Tex> and{' '}
          <Tex>{String.raw`E=3h-6`}</Tex>. Panel C shows why, with the structure of the
          previous section: the 84 half-edges of the reference hull are 3 for each of
          its 28 faces and 2 for each of its 42 edges, and <Tex>{String.raw`3F=2E`}</Tex>{' '}
          is exactly the statement that both counts give the same number. The runs also
          show that the bounds in <Tex>n</Tex> are far from tight: for 500 points of the
          Laboratory’s generator the hull had 74 vertices (seed 42) and 57 (seed 7), against{' '}
          <Tex>{String.raw`2n-4=996`}</Tex>. That is experimental evidence on that
          generator only.
        </p>
      </ConceptSection>
      <ConceptSection
        id="predicates"
        number="08"
        title="Predicates and Robustness"
        description="What the code decides with floating-point numbers, and where that stops being reliable."
        status="experimental"
        why={
          <>
            The correctness argument of the next phase assumes that every sign is the
            true sign. This section measures what a plain floating-point predicate does
            when that fails, and states what the code of this site does instead.
          </>
        }
        wide={<PredicateFigure />}
      >
        <p>
          Every decision of the algorithm is the sign of{' '}
          <Tex>{String.raw`\operatorname{orient}(a,b,c,p)`}</Tex>: a face is visible when
          the value is <em>greater than</em> zero, and the search for the initial
          tetrahedron rejects a candidate only when the value <em>equals</em> zero.
          The obvious implementation is a plain floating-point determinant compared
          with <Tex>0</Tex> exactly (<code>orient3dFloat</code> in the code). When every
          coordinate is a small integer it is exact (section 03); with arbitrary real
          coordinates it is not. The algorithm uses <code>orient3d</code> instead: the
          same determinant with an error bound, and an exact integer recomputation of
          the sign when the bound cannot decide. The panels below measure the plain
          version.
        </p>

        <p>
          Panel A uses four faces found by measurement,
          evaluated with the plain predicate. In the control the floating-point
          sign and the exact sign agree. In the other three they do not: a point that is
          off the plane gets the value <Tex>0</Tex>, a point that is exactly on the plane
          gets a sign, and a point gets the opposite sign. The “exact” sign is computed
          with integers from the same doubles the predicate receives, and the comparator
          was checked on cases with a known answer. A wrong sign here changes the
          outcome of a visibility test, since only a positive value counts as visible.
        </p>

        <p>
          Panel B measures how often this happens. For random faces on a grid of{' '}
          <Tex>{String.raw`2^{-20}`}</Tex>, with a point on the plane of the face moved a
          distance <Tex>{String.raw`2^{-k}`}</Tex> along <Tex>x</Tex>, the signs never
          differed for <Tex>{String.raw`k\le 46`}</Tex> in the runs we made, and the share
          of mismatches grows as the point gets closer: it is well below one percent at{' '}
          <Tex>{String.raw`k=48`}</Tex> and a few percent at{' '}
          <Tex>{String.raw`k=52`}</Tex>. Most mismatches are a false zero; opposite signs
          are rarer but do occur. This is one generator, one kind of perturbation and one
          seed. It says where this predicate starts to fail on this family of inputs,
          not where any predicate does.
        </p>

        <p>
          <strong>Degenerate inputs.</strong> Panel C shows what the algorithm returns when
          the input is not in general position (measured with the robust predicate, on
          integer coordinates). A global degeneracy raises an error: all points coplanar,
          all collinear, or all identical. Local degeneracies are neither detected nor
          rejected. A duplicate point never becomes a vertex. The eight vertices of a cube
          give 12 triangles, so each square is split in two instead of being one facet as
          in the book. A point that lies on a face or on an edge gives a result that
          depends on the insertion order: with the tetrahedron of the panel, the same
          input produced five vertices in some orders and four in others, according to
          whether the point entered the initial tetrahedron. We checked this reading 
          on these two inputs: in all 300 orders the point was a vertex exactly when 
          it was among the first four points chosen. It is not proved in general. 
          In the cases we ran, an exact
          validator found each result to be a valid triangulation of the surface.
        </p>

        <p>
          <strong>Hypothesis used in this site.</strong> The statements of the previous
          sections hold under general position: no point lies in the plane of three others.
          The code does not enforce it, so outside it the output is a triangulation that
          may not be the one the theory describes (for instance, with coplanar neighbouring
          faces). The signs of the predicate, on the other hand, are the true ones by
          construction, because of the exact fallback. The error bound of the filter is
          taken by analogy with Shewchuk’s work and checked only on the test inputs of
          this site, not proved here.
        </p>
      </ConceptSection>
    </article>
  )
}

export default Foundations