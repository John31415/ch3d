import { Link } from 'react-router-dom'
import useSectionScroll, { sectionPath } from '../hooks/useSectionScroll'
import ConceptSection from '../features/foundations/components/ConceptSection'
import ResultsTable from '../features/analysis/components/ResultsTable.jsx'
import { analysisStrings as s } from '../features/analysis/strings.js'
import Cite from '../components/ui/Cite.jsx'
import '../styles/content.css'
import '../styles/foundations.css'
import '../styles/analysis.css'
import Theorem from '../components/ui/Theorem.jsx'
import Lemma from '../components/ui/Lemma.jsx'
import Tex from '../components/ui/Tex.jsx'
import InvariantsFigure from "../features/analysis/components/InvariantsFigure.jsx"
import WorstCaseFigure from "../features/analysis/components/WorstCaseFigure.jsx"
import ExpectedFacesFigure from '../features/analysis/components/ExpectedFacesFigure.jsx'
import ConflictCostSection from '../features/analysis/components/ConflictCostSection.jsx'
import AssemblySection from '../features/analysis/components/AssemblySection.jsx'
import LowerBoundSection from '../features/analysis/components/LowerBoundSection.jsx'


import EmpiricalSection from '../features/analysis/components/EmpiricalSection.jsx'

// `foundations-page` is reused for the numbered-section layout and the index
// (to be renamed to a shared class in F8, like Algorithm).
function Analysis() {
  useSectionScroll()
  return (
    <article className="analysis-page foundations-page">
      <header className="page-header">
        <span className="section-eyebrow">{s.eyebrow}</span>
        <h1>{s.title}</h1>
        <p>
          {s.lead} The reference analysis is <Cite id="deBerg2008" locator="ch. 11.3" />.
        </p>
      </header>

      <nav className="section-index" aria-label="Analysis sections">
        <Link to={sectionPath('/analysis', 'results-map')}>00. {s.mapTitle}</Link>
        <Link to={sectionPath('/analysis', 'correctness')}>01. Invariants and correctness</Link>
        <Link to={sectionPath('/analysis', 'worst-case')}>02. Cost and worst case</Link>
        <Link to={sectionPath('/analysis', 'expected-structure')}>03. Expected structural change</Link>
        <Link to={sectionPath('/analysis', 'conflict-cost')}>04. Cost of conflicts</Link>
        <Link to={sectionPath('/analysis', 'assembly')}>05. Putting it together</Link>
        <Link to={sectionPath('/analysis', 'lower-bound')}>06. Lower bound</Link>
        <Link to={sectionPath('/analysis', 'empirical')}>07. Theory vs experiment</Link>
      </nav>

      <ConceptSection
        id="results-map"
        number="00"
        title={s.mapTitle}
        description={s.mapDescription}
        wide={<ResultsTable />}
      >
        <p>
          <strong>General position</strong> means that no four points of the input are
          coplanar. Under it the hull is simplicial and unique, so the sources and this
          implementation compute the same object. Results that need it say so; results
          without that hypothesis hold for the variant that does not merge coplanar faces.
        </p>
        <p>
          <strong>Status</strong> tells where each claim stands: proved on this site,
          a textbook exercise proved here, cited from a source, or measured. A measurement
          is evidence, never a proof.
        </p>
      </ConceptSection>

      <ConceptSection
        id="correctness"
        number="01"
        title="Invariants and correctness"
        description="After every insertion the structure is the hull of the points seen so far, and the conflict graph is exact."
        wide={
          <>
            <Lemma
              number="A.1"
              name="Visible region"
              status="cited"
              hypothesis="p strictly outside a convex polytope P; a face is visible iff p lies in the open half-space on its outer side"
              source={{ id: 'deBerg2008', locator: '§11.2' }}
            >
              <p>
                The visible faces form a connected region whose boundary is a simple
                closed cycle of edges, the horizon. Every horizon edge has exactly one
                visible adjacent face. The book states this without proof and this site
                does not prove it either; the theorem below depends on it.
              </p>
            </Lemma>

            <Lemma
              number="A.2"
              name="Wedge lemma"
              status="proved"
              hypothesis="e = ab is a horizon edge of p; f₁ visible, f₂ not visible. No general position needed"
              proofTitle="Proof (2D cross-section)"
              proof={
                <>
                  <p>
                    Let <Tex>{String.raw`\ell`}</Tex> be the line of <Tex>{String.raw`e`}</Tex>,
                    and <Tex>{String.raw`h_1,h_2`}</Tex> the planes of{' '}
                    <Tex>{String.raw`f_1,f_2`}</Tex>. They are distinct: <Tex>{String.raw`p`}</Tex> lies
                    strictly outside <Tex>{String.raw`h_1`}</Tex> and not strictly outside{' '}
                    <Tex>{String.raw`h_2`}</Tex>. Both contain <Tex>{String.raw`\ell`}</Tex>, so{' '}
                    <Tex>{String.raw`W=H_1^-\cap H_2^-`}</Tex> is a wedge with edge{' '}
                    <Tex>{String.raw`\ell`}</Tex> and opening angle in <Tex>{String.raw`(0,\pi)`}</Tex>.
                  </p>
                  <p>
                    Project along <Tex>{String.raw`\ell`}</Tex>: <Tex>{String.raw`W`}</Tex> becomes a planar
                    convex angle with apex <Tex>{String.raw`o`}</Tex>, and <Tex>{String.raw`p`}</Tex> a point{' '}
                    <Tex>{String.raw`q`}</Tex> with <Tex>{String.raw`q\in H_1^+`}</Tex> (strictly) and{' '}
                    <Tex>{String.raw`q\in H_2^-`}</Tex>. The plane <Tex>{String.raw`h`}</Tex> through{' '}
                    <Tex>{String.raw`a,b,p`}</Tex> projects to the line <Tex>{String.raw`oq`}</Tex>
                    (<Tex>{String.raw`q\ne o`}</Tex>, because <Tex>{String.raw`p\notin h_1\supset\ell`}</Tex>).
                  </p>
                  <p>
                    If <Tex>{String.raw`q`}</Tex> is on <Tex>{String.raw`\partial H_2`}</Tex> then{' '}
                    <Tex>{String.raw`h=h_2`}</Tex>, which supports <Tex>{String.raw`W`}</Tex>. Otherwise{' '}
                    <Tex>{String.raw`q\notin W`}</Tex> (since <Tex>{String.raw`q\in H_1^+`}</Tex>) and{' '}
                    <Tex>{String.raw`-q`}</Tex> (the opposite ray) lies strictly in{' '}
                    <Tex>{String.raw`H_2^+`}</Tex>, so it is not in <Tex>{String.raw`W`}</Tex> either. The
                    line <Tex>{String.raw`oq`}</Tex> meets the convex angle only at{' '}
                    <Tex>{String.raw`o`}</Tex>, hence the angle lies on one side of it:{' '}
                    <Tex>{String.raw`W\subset h^{\pm}`}</Tex>. Orient <Tex>{String.raw`h`}</Tex> so that
                    this side is <Tex>{String.raw`h^-`}</Tex>. ∎
                  </p>
                  <p>
                    <strong>Orientation.</strong> Take the cross-section with <Tex>{String.raw`c_2`}</Tex> (the
                    third vertex of <Tex>{String.raw`f_2`}</Tex>) at angle 0 and <Tex>{String.raw`c_1`}</Tex> (that of{' '}
                    <Tex>{String.raw`f_1`}</Tex>) at angle <Tex>{String.raw`\theta\in(0,\pi)`}</Tex>. With outward
                    orientation <Tex>{String.raw`f_1`}</Tex> has the half-edge <Tex>{String.raw`a\to b`}</Tex>,{' '}
                    <Tex>{String.raw`f_2`}</Tex> has <Tex>{String.raw`b\to a`}</Tex>, and the new triangle{' '}
                    <Tex>{String.raw`(a,b,p)`}</Tex> has <Tex>{String.raw`a\to b`}</Tex>. The conditions read{' '}
                    <Tex>{String.raw`W=\{0\le\arg x\le\theta\}`}</Tex> and{' '}
                    <Tex>{String.raw`\arg p\in(\theta,\pi]`}</Tex>. The outer normal of <Tex>{String.raw`(a,b,p)`}</Tex>{' '}
                    is the +90° rotation of <Tex>{String.raw`p`}</Tex>, so its inner side is{' '}
                    <Tex>{String.raw`\arg x\in[\arg p-\pi,\arg p]`}</Tex>, which contains{' '}
                    <Tex>{String.raw`[0,\theta]`}</Tex>. ∎
                  </p>
                </>
              }
            >
              <p>
                The plane <Tex>{String.raw`h`}</Tex> through <Tex>{String.raw`a,b,p`}</Tex> leaves the whole
                wedge <Tex>{String.raw`W`}</Tex> on one closed side. In particular every point of{' '}
                <Tex>{String.raw`P`}</Tex> lies there, and so does every point that sees neither{' '}
                <Tex>{String.raw`f_1`}</Tex> nor <Tex>{String.raw`f_2`}</Tex>. The triangle{' '}
                <Tex>{String.raw`abp`}</Tex> never has zero area: <Tex>{String.raw`p`}</Tex> is strictly
                outside <Tex>{String.raw`h_1`}</Tex>, which contains the line of{' '}
                <Tex>{String.raw`e`}</Tex>.
              </p>
            </Lemma>

            <Theorem
              number="A.3"
              name="Correctness of CONVEXHULL"
              status="proved"
              hypothesis="no general position needed (variant without coplanar merge); relies on Lemma A.1 (cited) and on invariance of domain"
              proofTitle="Proof (induction on r)"
              proof={
                <>
                  <p>
                    <strong>Base, r = 4.</strong> The tetrahedron of four non-coplanar points is{' '}
                    <Tex>{String.raw`\mathrm{CH}(P_4)`}</Tex>, and I2 holds because the graph is
                    initialised with exact tests.
                  </p>
                  <p>
                    <strong>Step, p<sub>r</sub> not visible from any face.</strong> Then{' '}
                    <Tex>{String.raw`p_r`}</Tex> lies on the closed inner side of every face plane, and a
                    convex polytope is the intersection of those half-spaces, so{' '}
                    <Tex>{String.raw`p_r\in\mathrm{CH}(P_{r-1})`}</Tex>. The hull and the faces do not
                    change; only the node of <Tex>{String.raw`p_r`}</Tex> is removed from the graph.
                  </p>
                  <p>
                    <strong>Step, p<sub>r</sub> visible from some face.</strong> By Lemma A.1 the horizon
                    is a simple cycle, so replacing the visible disk by the cone over the horizon gives
                    a closed triangulated surface <Tex>{String.raw`C_r`}</Tex>. Let{' '}
                    <Tex>{String.raw`K=\mathrm{CH}(P_r)`}</Tex>. Every retained face has a plane that still
                    supports <Tex>{String.raw`P_r`}</Tex> (<Tex>{String.raw`p_r`}</Tex> is not strictly
                    outside it), and every new triangle does by Lemma A.2. A triangle whose vertices are in{' '}
                    <Tex>{String.raw`K`}</Tex> and whose plane supports <Tex>{String.raw`K`}</Tex> lies in{' '}
                    <Tex>{String.raw`\partial K`}</Tex>. So <Tex>{String.raw`C_r\subseteq\partial K`}</Tex>.
                    A closed surface contained in the connected 2-sphere <Tex>{String.raw`\partial K`}</Tex>{' '}
                    is open (invariance of domain) and closed in it, hence equal to it. This is I1.
                  </p>
                  <p>
                    <strong>I2 after the step.</strong> A retained face keeps its plane, so its conflict
                    list is unchanged. Take a new face <Tex>{String.raw`f=abp_r`}</Tex> and a pending point{' '}
                    <Tex>{String.raw`p_t`}</Tex> that sees <Tex>{String.raw`f`}</Tex>. If{' '}
                    <Tex>{String.raw`p_t`}</Tex> saw neither <Tex>{String.raw`f_1`}</Tex> nor{' '}
                    <Tex>{String.raw`f_2`}</Tex> it would be in <Tex>{String.raw`W`}</Tex>, hence on the
                    closed side of <Tex>{String.raw`h`}</Tex> by Lemma A.2, a contradiction. So{' '}
                    <Tex>{String.raw`p_t\in P(e)=P_{conflict}(f_1)\cup P_{conflict}(f_2)`}</Tex>, and
                    testing exactly the points of <Tex>{String.raw`P(e)`}</Tex> yields the whole list of{' '}
                    <Tex>{String.raw`f`}</Tex>.
                  </p>
                  <p>
                    <strong>End.</strong> For r = n no point is pending, so the structure is{' '}
                    <Tex>{String.raw`\mathrm{CH}(P)`}</Tex>. ∎
                  </p>
                  <p>
                    Weakest step: embeddedness of <Tex>{String.raw`C_r`}</Tex> is taken from Lemma A.1 and
                    the cone construction, not proved separately.
                  </p>
                </>
              }
            >
              <p>
                Let <Tex>{String.raw`C_r`}</Tex> be the structure after stage <Tex>{String.raw`r`}</Tex>.
                Then <strong>I1</strong>: <Tex>{String.raw`C_r`}</Tex> is a closed triangulated surface with
                vertices in <Tex>{String.raw`P_r`}</Tex> bounding{' '}
                <Tex>{String.raw`\mathrm{CH}(P_r)`}</Tex>; and <strong>I2</strong>: the conflict graph
                joins <Tex>{String.raw`p_t`}</Tex> and a face exactly when <Tex>{String.raw`p_t`}</Tex> lies
                strictly outside its plane. Consequently the algorithm returns{' '}
                <Tex>{String.raw`\mathrm{CH}(P)`}</Tex>.
              </p>
            </Theorem>

            <InvariantsFigure />
          </>
        }
      />
      <ConceptSection
        id="worst-case"
        number="02"
        title="Cost per operation and worst case"
        description="What one stage costs, and why no permutation can push the total beyond cubic."
        status="exercise"
        why={
          <>
            The upper bound holds for every input and every permutation, so randomization
            is not needed for it. The point of randomizing is the expected bound of the
            next sections, not this one.
          </>
        }
        wide={
          <>
            <div className="results-table-wrap">
              <table className="results-table">
                <caption className="results-caption">
                  Cost of stage r (book algorithm) and of this implementation
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Operation</th>
                    <th scope="col">Book</th>
                    <th scope="col">This code</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Find the visible faces</th>
                    <td><Tex>{String.raw`O(|F_{conflict}(p_r)|)`}</Tex></td>
                    <td><Tex>{String.raw`O(\#\text{faces})`}</Tex>: scans every face</td>
                  </tr>
                  <tr>
                    <th scope="row">Horizon walk and new faces</th>
                    <td colSpan={2}><Tex>{String.raw`O(|F_{conflict}(p_r)|+\#\text{horizon edges})`}</Tex></td>
                  </tr>
                  <tr>
                    <th scope="row">Conflict lists of new faces</th>
                    <td colSpan={2}><Tex>{String.raw`O\big(\sum_{e}|P(e)|\big)`}</Tex> (lines 17–19)</td>
                  </tr>
                  <tr>
                    <th scope="row">Delete nodes and arcs</th>
                    <td colSpan={2}>linear in the arcs removed; each arc is removed once, so it is charged to its creation</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <Theorem
              number="A.4"
              name="Worst case, upper bound"
              status="exercise"
              hypothesis="none: every input, every permutation. Unit-cost exact predicates and set operations"
              source={{ id: 'deBerg2008', locator: 'Exercise 11.2' }}
              proofTitle="Proof"
              proof={
                <>
                  <p>
                    Fix a stage <Tex>{String.raw`r\ge5`}</Tex>. <Tex>{String.raw`C_{r-1}`}</Tex> has at most{' '}
                    <Tex>{String.raw`r-1`}</Tex> vertices and only triangular faces, so it has at most{' '}
                    <Tex>{String.raw`2r-6`}</Tex> faces and <Tex>{String.raw`3r-9`}</Tex> edges
                    (Theorem 11.1 with <Tex>{String.raw`3F=2E`}</Tex>). The pending points are{' '}
                    <Tex>{String.raw`p_r,\dots,p_n`}</Tex>: at most <Tex>{String.raw`n-r+1\le n`}</Tex>.
                  </p>
                  <p>
                    The graph has at most <Tex>{String.raw`(2r-6)\,n`}</Tex> arcs. Reading{' '}
                    <Tex>{String.raw`F_{conflict}(p_r)`}</Tex> and walking the horizon cost{' '}
                    <Tex>{String.raw`O(r)`}</Tex>. The horizon consists of hull edges, so it has at most{' '}
                    <Tex>{String.raw`3r`}</Tex> edges, and each <Tex>{String.raw`|P(e)|\le 2n`}</Tex>;
                    lines 17–19 cost <Tex>{String.raw`O(rn)`}</Tex>. Deleting arcs costs at most the
                    number of arcs, <Tex>{String.raw`O(rn)`}</Tex>. So stage <Tex>{String.raw`r`}</Tex> costs{' '}
                    <Tex>{String.raw`O(rn)`}</Tex>.
                  </p>
                  <p>
                    Summing, <Tex>{String.raw`\sum_{r=5}^{n}O(rn)=O(n^3)`}</Tex>. The preliminaries (finding the
                    tetrahedron, the permutation, the initial graph) cost <Tex>{String.raw`O(n)`}</Tex>. ∎
                  </p>
                  <p>
                    This implementation scans all faces per point, which adds at most{' '}
                    <Tex>{String.raw`n(2n-4)`}</Tex> face tests, so the total stays{' '}
                    <Tex>{String.raw`O(n^3)`}</Tex>.
                  </p>
                </>
              }
            >
              <p>
                For every set of <Tex>{String.raw`n`}</Tex> points and every insertion order, algorithm
                CONVEXHULL runs in <Tex>{String.raw`O(n^3)`}</Tex> time. A matching lower bound is Theorem A.5.
              </p>
            </Theorem>
            <Theorem
              number="A.5"
              name="Worst case, lower bound"
              status="exercise"
              hypothesis="a specific input and insertion order; not in general position (all p_i are coplanar). Exact predicates"
              source={{ id: 'deBerg2008', locator: 'Exercise 11.2' }}
              proofTitle="Proof (construction)"
              proof={
                <>
                  <p>
                    <strong>Input.</strong> <Tex>{String.raw`p_i=(i,i^2,0)`}</Tex> for{' '}
                    <Tex>{String.raw`0\le i<m`}</Tex> lie on a parabola, so they are in strictly convex
                    position. Let <Tex>{String.raw`c=(1,\tfrac32)`}</Tex>. At <Tex>{String.raw`x=1`}</Tex> the
                    triangle <Tex>{String.raw`p_0p_1p_2`}</Tex> spans <Tex>{String.raw`1\le y\le 2`}</Tex> and{' '}
                    <Tex>{String.raw`0<1<2`}</Tex>, so <Tex>{String.raw`c`}</Tex> is interior to it, hence to
                    the base polygon. Let <Tex>{String.raw`q_j=(1,\tfrac32,j)`}</Tex>. The points{' '}
                    <Tex>{String.raw`p_3,\dots,p_{m-1}`}</Tex> are coplanar with{' '}
                    <Tex>{String.raw`p_0p_1p_2`}</Tex>, so the first four points are{' '}
                    <Tex>{String.raw`p_0,p_1,p_2,q_1`}</Tex>, and the rest arrive as{' '}
                    <Tex>{String.raw`p_3,\dots,p_{m-1},q_2,\dots,q_K`}</Tex>.
                  </p>
                  <p>
                    <strong>Shape.</strong> After the <Tex>{String.raw`p_i`}</Tex> the hull is the pyramid with
                    apex <Tex>{String.raw`q_1`}</Tex> over the base polygon. Its lateral faces are the{' '}
                    <Tex>{String.raw`m`}</Tex> triangles <Tex>{String.raw`p_ip_{i+1}q_1`}</Tex> (indices mod{' '}
                    <Tex>{String.raw`m`}</Tex>); the base is some triangulation of the polygon.{' '}
                    This is forced: all these points are extreme, so each is a vertex of the surface of I1
                    (Theorem A.3), and a lateral facet of the pyramid contains only three of them, so it is
                    a single triangle.
                  </p>
                  <p>
                    <strong>Visibility.</strong> Suppose the hull is the pyramid with apex{' '}
                    <Tex>{String.raw`q_j`}</Tex>. Let <Tex>{String.raw`L`}</Tex> be the affine function that
                    vanishes on the line <Tex>{String.raw`p_ip_{i+1}`}</Tex>, with <Tex>{String.raw`L<0`}</Tex>{' '}
                    inside the polygon. The plane of the lateral face is{' '}
                    <Tex>{String.raw`L(x,y)+\kappa z=0`}</Tex> with{' '}
                    <Tex>{String.raw`\kappa=-L(c)/j>0`}</Tex>. The other base vertices have{' '}
                    <Tex>{String.raw`L<0`}</Tex>, so the positive side is the outer one. At the point{' '}
                    <Tex>{String.raw`(c,t)`}</Tex> the value is{' '}
                    <Tex>{String.raw`L(c)\,(1-t/j)`}</Tex>, which is positive exactly when{' '}
                    <Tex>{String.raw`t>j`}</Tex>. So every <Tex>{String.raw`q_t`}</Tex> with{' '}
                    <Tex>{String.raw`t>j`}</Tex> sees every lateral face. No pending point sees a base
                    triangle: the plane is <Tex>{String.raw`z=0`}</Tex>, the outer side is{' '}
                    <Tex>{String.raw`z<0`}</Tex>, and every <Tex>{String.raw`q_t`}</Tex> has{' '}
                    <Tex>{String.raw`z>0`}</Tex>.
                  </p>
                  <p>
                    <strong>Stage of <Tex>{String.raw`q_{j+1}`}</Tex>.</strong> The visible faces are the{' '}
                    <Tex>{String.raw`m`}</Tex> lateral faces. The horizon is the set of{' '}
                    <Tex>{String.raw`m`}</Tex> base edges: each borders one lateral face (visible) and one
                    base triangle (not visible); adjacent lateral faces are both visible. The new faces{' '}
                    <Tex>{String.raw`p_ip_{i+1}q_{j+1}`}</Tex> form the pyramid with apex{' '}
                    <Tex>{String.raw`q_{j+1}`}</Tex>, so the argument repeats. For each horizon edge,{' '}
                    <Tex>{String.raw`P(e)`}</Tex> holds the pending points of the lateral face, that is{' '}
                    <Tex>{String.raw`q_{j+1},\dots,q_K`}</Tex>, and none from the base triangle. Discarding{' '}
                    <Tex>{String.raw`q_{j+1}`}</Tex> leaves <Tex>{String.raw`K-j-1`}</Tex> tests per edge.
                  </p>
                  <p>
                    <strong>Total.</strong>{' '}
                    <Tex>{String.raw`\sum_{j=1}^{K-1} m(K-j-1)=m(K-1)(K-2)/2`}</Tex>, a lower bound because
                    the stages of the <Tex>{String.raw`p_i`}</Tex> add more tests. With{' '}
                    <Tex>{String.raw`m\approx n/3`}</Tex> and <Tex>{String.raw`K\approx 2n/3`}</Tex> this is
                    about <Tex>{String.raw`2n^3/27`}</Tex>. ∎
                  </p>
                </>
              }
            >
              <p>
                For every <Tex>{String.raw`m\ge3`}</Tex> and <Tex>{String.raw`K\ge2`}</Tex>, on the input above
                the number of candidate tests of lines 17&ndash;19 is at least{' '}
                <Tex>{String.raw`m(K-1)(K-2)/2`}</Tex>. Choosing <Tex>{String.raw`m\approx n/3`}</Tex> gives{' '}
                <Tex>{String.raw`\Omega(n^3)`}</Tex>. Together with Theorem A.4, the worst case of the
                algorithm is <Tex>{String.raw`\Theta(n^3)`}</Tex>.
              </p>
              <p>
                The input is degenerate, and the bound is for this algorithm with the stated order.
                It shows that a bad permutation costs cubic time; it says nothing about the expected cost.
              </p>
            </Theorem>

            <WorstCaseFigure />
          </>
        }
      >
        <p>
          The cost of a stage is dominated by the conflict lists of the new faces. The
          implementation differs from the book in how it finds the visible faces: it scans
          every face instead of reading the list <Tex>{String.raw`F_{conflict}(p_r)`}</Tex>, so the
          graph is maintained and checked but not consulted for that search. Counters
          based on <code>visibilityTests</code> therefore measure the scan, not the book's cost.
        </p>
      </ConceptSection>
      <ConceptSection
        id="expected-structure"
        number="03"
        title="Expected structural change"
        description="How many faces does the algorithm create, on average, over a random insertion order?"
        status="proved"
        why={
          <>
            Every later cost is charged to faces: each face is deleted at most once, and only
            after being created. Bounding the faces created by <Tex>{String.raw`6n-20`}</Tex> in
            expectation makes the visible-face work linear in expectation, even though one bad order
            can cost cubic time (Theorem A.5).
          </>
        }
        wide={
          <>
            <Lemma
              number="11.3"
              name="Expected number of faces created"
              status="proved"
              hypothesis="general position (no four points coplanar); expectation over the uniform permutation. The 4 initial faces are counted"
              source={{ id: 'deBerg2008', locator: '§11.3' }}
              proofTitle="Proof (backwards analysis)"
              proof={
                <>
                  <p>
                    <strong>Reduction.</strong> In general position every four points are non-coplanar, so
                    the first four points of a uniform permutation are some <Tex>{String.raw`Q=\{p_1,\dots,p_4\}`}</Tex>,
                    and given <Tex>{String.raw`Q`}</Tex> the other points follow in uniform order (own
                    reasoning; the book fixes <Tex>{String.raw`Q`}</Tex> and permutes the rest). It
                    suffices to bound the expectation given <Tex>{String.raw`Q`}</Tex>.
                  </p>
                  <p>
                    <strong>Faces created at stage r.</strong> For a vertex <Tex>{String.raw`p`}</Tex> of{' '}
                    <Tex>{String.raw`\mathrm{CH}(P_r)`}</Tex> let <Tex>{String.raw`d(p)`}</Tex> be the number of
                    its faces, and <Tex>{String.raw`d(p)=0`}</Tex> if <Tex>{String.raw`p`}</Tex> is not a vertex.
                    If <Tex>{String.raw`p_r`}</Tex> is inside <Tex>{String.raw`\mathrm{CH}(P_{r-1})`}</Tex>,
                    nothing is created and <Tex>{String.raw`d(p_r)=0`}</Tex>. Otherwise, by I1 (Theorem A.3) the new
                    surface is <Tex>{String.raw`\partial\mathrm{CH}(P_r)`}</Tex>; the new triangles contain{' '}
                    <Tex>{String.raw`p_r`}</Tex> and the retained faces do not. So the faces created at stage{' '}
                    <Tex>{String.raw`r`}</Tex> number exactly <Tex>{String.raw`d(p_r)`}</Tex>.
                  </p>
                  <p>
                    <strong>Sum of degrees.</strong> <Tex>{String.raw`\mathrm{CH}(P_r)`}</Tex> is simplicial, so{' '}
                    <Tex>{String.raw`\sum_{p}d(p)=3F`}</Tex>. Let <Tex>{String.raw`k`}</Tex> be the number of points of{' '}
                    <Tex>{String.raw`Q`}</Tex> that are not vertices of it. Then it has at most{' '}
                    <Tex>{String.raw`r-k`}</Tex> vertices and, by Theorem 11.1,{' '}
                    <Tex>{String.raw`3F\le 6(r-k)-12`}</Tex>. The other <Tex>{String.raw`4-k`}</Tex> points of{' '}
                    <Tex>{String.raw`Q`}</Tex> are vertices, each on at least 3 faces. Hence
                  </p>
                  <p>
                    <Tex>{String.raw`\sum_{i=5}^{r}d(p_i)=3F-\sum_{p\in Q}d(p)\le 6(r-k)-12-(12-3k)=6r-24-3k\le 6r-24.`}</Tex>
                  </p>
                  <p>
                    (The book writes that <Tex>{String.raw`p_1,\dots,p_4`}</Tex> have total degree at least 12.
                    That is false when some of them is interior to <Tex>{String.raw`\mathrm{CH}(P_r)`}</Tex>; the
                    count above covers that case and gives the same bound.)
                  </p>
                  <p>
                    <strong>Backwards step.</strong> Given the set <Tex>{String.raw`P_r`}</Tex>, the point{' '}
                    <Tex>{String.raw`p_r`}</Tex> is uniform among the <Tex>{String.raw`r-4`}</Tex> points of{' '}
                    <Tex>{String.raw`P_r\setminus Q`}</Tex>, and <Tex>{String.raw`d`}</Tex> depends only on{' '}
                    <Tex>{String.raw`P_r`}</Tex> and on the point. Therefore{' '}
                    <Tex>{String.raw`E[d(p_r)\mid P_r]=\frac{1}{r-4}\sum_{i=5}^{r}d(p_i)\le\frac{6r-24}{r-4}=6.`}</Tex>
                  </p>
                  <p>
                    <strong>Total.</strong> By linearity of expectation the faces created number at most{' '}
                    <Tex>{String.raw`4+\sum_{r=5}^{n}6=6n-20`}</Tex>. ∎
                  </p>
                </>
              }
            >
              <p>
                In general position, the expected number of faces created by the algorithm, counting the
                four faces of the initial tetrahedron, is at most <Tex>{String.raw`6n-20`}</Tex>. More precisely,
                the expected number created at stage <Tex>{String.raw`r\ge5`}</Tex> is at most 6.
              </p>
              <p>
                Since a face is deleted at most once and only after it exists, the expected total number
                of deleted faces is also <Tex>{String.raw`O(n)`}</Tex>. The bound is on structure, not on
                time; the conflict-list cost is bounded by Lemma 11.6.
              </p>
            </Lemma>

            <ExpectedFacesFigure />
          </>
        }
      >
        <p>
          The idea is to run the insertions backwards. Look at <Tex>{String.raw`\mathrm{CH}(P_r)`}</Tex> and
          ask which of its points was the last one inserted: given the set, every point outside the first
          four is equally likely. Removing it destroys exactly the faces around it, and by Theorem 11.1
          there are few faces to share among many points, so the average number around a point is at most 6.
        </p>
      </ConceptSection>
      <ConflictCostSection />
      <AssemblySection />
      <LowerBoundSection />
      <EmpiricalSection />
    </article>
  )
}

export default Analysis