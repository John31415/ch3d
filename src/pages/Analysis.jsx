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
import InvariantsFigure from "../features/analysis/components/InvariantsFigure.jsx";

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
              number="N.1"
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
              number="N.2"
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
              number="N.3"
              name="Correctness of CONVEXHULL"
              status="proved"
              hypothesis="no general position needed (variant without coplanar merge); relies on Lemma N.1 (cited) and on invariance of domain"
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
                    <strong>Step, p<sub>r</sub> visible from some face.</strong> By Lemma N.1 the horizon
                    is a simple cycle, so replacing the visible disk by the cone over the horizon gives
                    a closed triangulated surface <Tex>{String.raw`C_r`}</Tex>. Let{' '}
                    <Tex>{String.raw`K=\mathrm{CH}(P_r)`}</Tex>. Every retained face has a plane that still
                    supports <Tex>{String.raw`P_r`}</Tex> (<Tex>{String.raw`p_r`}</Tex> is not strictly
                    outside it), and every new triangle does by Lemma N.2. A triangle whose vertices are in{' '}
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
                    closed side of <Tex>{String.raw`h`}</Tex> by Lemma N.2, a contradiction. So{' '}
                    <Tex>{String.raw`p_t\in P(e)=P_{conflict}(f_1)\cup P_{conflict}(f_2)`}</Tex>, and
                    testing exactly the points of <Tex>{String.raw`P(e)`}</Tex> yields the whole list of{' '}
                    <Tex>{String.raw`f`}</Tex>.
                  </p>
                  <p>
                    <strong>End.</strong> For r = n no point is pending, so the structure is{' '}
                    <Tex>{String.raw`\mathrm{CH}(P)`}</Tex>. ∎
                  </p>
                  <p>
                    Weakest step: embeddedness of <Tex>{String.raw`C_r`}</Tex> is taken from Lemma N.1 and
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
              number="N.4"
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
                CONVEXHULL runs in <Tex>{String.raw`O(n^3)`}</Tex> time. The matching lower bound
                (an input and an order that force <Tex>{String.raw`\Omega(n^3)`}</Tex>) is the other half
                of the exercise and is added once it has been measured.
              </p>
            </Theorem>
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
    </article>
  )
}

export default Analysis