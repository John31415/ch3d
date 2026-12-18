import { Link } from 'react-router-dom'
import useSectionScroll, { sectionPath } from '../hooks/useSectionScroll'
import ConceptSection from '../features/foundations/components/ConceptSection'
import PseudocodeBlock from '../features/algorithm/components/PseudocodeBlock.jsx'
import VariantTable from '../features/algorithm/components/VariantTable.jsx'
import Tex from '../components/ui/Tex.jsx'
import Cite from '../components/ui/Cite.jsx'
import '../styles/content.css'
import '../styles/foundations.css'
import '../styles/algorithm.css'
import { lazy, Suspense } from 'react'
const ExecutionPlayer = lazy(
  () => import('../features/algorithm/components/ExecutionPlayer.jsx'),
)
import MountWhenNear from '../features/algorithm/components/MountWhenNear.jsx'

// `foundations-page` is reused on purpose: it carries the layout of numbered
// sections and the sticky index (to be renamed to a shared class in F8).
function Algorithm() {
  useSectionScroll()
  return (
    <article className="algorithm-page foundations-page">
      <header className="page-header">
        <span className="section-eyebrow">RANDOMIZED INCREMENTAL CONSTRUCTION</span>
        <h1>The 3D Convex Hull Algorithm</h1>
        <p>
          Randomized point insertion and conflict graph maintenance for
          three-dimensional convex hull construction, following algorithm
          CONVEXHULL of <Cite id="deBerg2008" locator="ch. 11.2" />.
        </p>
      </header>

      <nav className="section-index" aria-label="Algorithm sections">
        <Link to={sectionPath('/algorithm', 'overview')}>01. Overview</Link>
        <Link to={sectionPath('/algorithm', 'variant')}>02. Variant used</Link>
        <Link to={sectionPath('/algorithm', 'initialization')}>03. Initialization</Link>
        <Link to={sectionPath('/algorithm', 'insertion')}>04. Point insertion</Link>
        <Link to={sectionPath('/algorithm', 'conflict-graph')}>05. Conflict graph</Link>
        <Link to={sectionPath('/algorithm', 'update')}>06. Conflict update</Link>
        <Link to={sectionPath('/algorithm', 'pseudocode')}>07. Pseudocode and execution</Link>
        <Link to={sectionPath('/algorithm', 'invariants')}>08. Invariants</Link>
      </nav>

      <ConceptSection
        id="overview"
        number="01"
        title="Overview"
        description="Insert the points one at a time, in random order, keeping the hull of the points seen so far."
        status="cited"
        why={
          <>
            Testing every face for every new point costs <Tex>O(r)</Tex> per
            insertion and gives <Tex>{String.raw`O(n^2)`}</Tex> overall. The conflict
            graph does that work ahead of time, so that the visible faces of the
            next point are simply read off its list.
          </>
        }
      >
        <p>
          Let <Tex>{String.raw`P_r=\{p_1,\dots,p_r\}`}</Tex>. Starting from a tetrahedron,
          the algorithm turns <Tex>{String.raw`\mathrm{CH}(P_{r-1})`}</Tex> into{' '}
          <Tex>{String.raw`\mathrm{CH}(P_r)`}</Tex> for <Tex>{String.raw`r=5,\dots,n`}</Tex>.
          If <Tex>{String.raw`p_r`}</Tex> lies inside the current hull or on its boundary,
          nothing changes. Otherwise the faces visible from <Tex>{String.raw`p_r`}</Tex> are
          removed and replaced by triangles joining <Tex>{String.raw`p_r`}</Tex> to the
          horizon (see <Link to={sectionPath('/foundations', 'visibility')}>Foundations 04</Link> and{' '}
          <Link to={sectionPath('/foundations', 'horizon')}>05</Link>).
        </p>
        <p>
          The random order does not change the output; it controls the cost. The
          expected running time is <Tex>{String.raw`O(n\log n)`}</Tex>, where the expectation
          is over the permutation (<Cite id="deBerg2008" locator="Thm 11.7" />). The proof
          belongs to the Analysis page.
        </p>
      </ConceptSection>

      <ConceptSection
        id="variant"
        number="02"
        title="Variant used and differences from other sources"
        description="The sources do not describe exactly the same algorithm, and neither does this code."
        wide={<VariantTable />}
      >
        <p>
          The canonical reference is <Cite id="deBerg2008" locator="ch. 11.2" />. The
          slides of <Cite id="sacks" /> are the second source. The table compares both
          with the code that runs in the Laboratory.
        </p>
        <p>
          The most important difference: the book merges new triangles that are
          coplanar with an existing face (lines 12–13); this implementation never does,
          and it detects only the global degeneracy. Its guarantees are stated for
          points in general position.
        </p>
      </ConceptSection>

      <ConceptSection
        id="initialization"
        number="03"
        title="Randomization and initialization"
        description="Lines 1–4: a tetrahedron, a random order for the rest, and the first conflicts."
        status="cited"
      >
        <p>
          The book looks for four points of <Tex>P</Tex> that are not coplanar: any two
          points, a third off their line, a fourth off their plane. If there is no such
          fourth point all of <Tex>P</Tex> is planar and the planar algorithm applies;
          this implementation raises an error instead.
        </p>
        <Tex display>{String.raw`C \leftarrow \mathrm{CH}(\{p_1,p_2,p_3,p_4\})`}</Tex>
        <p>
          The remaining points are permuted at random as{' '}
          <Tex>{String.raw`p_5,\dots,p_n`}</Tex>. The conflict graph is initialized by
          testing each of them against the four faces of the tetrahedron, which takes
          linear time (<Cite id="deBerg2008" locator="ch. 11.2" />).
        </p>
      </ConceptSection>

      <ConceptSection
        id="insertion"
        number="04"
        title="Inserting a point"
        description="Lines 5–13: the stage for one point pᵣ."
        status="cited"
      >
        <h3>1. Is it outside?</h3>
        <p>
          A face is visible from <Tex>{String.raw`p_r`}</Tex> when <Tex>{String.raw`p_r`}</Tex> lies
          in the open half-space on the outer side of its plane. If no face is visible,{' '}
          <Tex>{String.raw`p_r`}</Tex> is inside the hull or on its boundary and{' '}
          <Tex>{String.raw`\mathrm{CH}(P_r)=\mathrm{CH}(P_{r-1})`}</Tex>. Line 7 reads this
          from the conflict graph.
        </p>
        <h3>2. Visible faces and horizon</h3>
        <p>
          The visible faces form a connected region of the surface, enclosed by a
          closed curve of edges: the horizon. That the region is connected is stated
          without proof in the book (<Cite id="deBerg2008" locator="ch. 11.2" />).
          Line 9 lists the horizon edges in order around <Tex>{String.raw`p_r`}</Tex>.
        </p>
        <h3>3. Rebuild the boundary</h3>
        <p>
          The visible faces are deleted (line 8). For each horizon edge <Tex>e</Tex> a
          triangle joins <Tex>e</Tex> to <Tex>{String.raw`p_r`}</Tex> (line 11). The book would
          merge such a triangle with a coplanar neighbour; here it is kept as is.
          Deleting and creating faces costs time linear in the number of faces that
          disappear.
        </p>
      </ConceptSection>

      <ConceptSection
        id="conflict-graph"
        number="05"
        title="The conflict graph"
        description="A bipartite graph between the points not yet inserted and the faces of the current hull."
        status="cited"
      >
        <p>
          There is an arc between <Tex>{String.raw`p_t`}</Tex> and a face <Tex>f</Tex> of{' '}
          <Tex>{String.raw`\mathrm{CH}(P_r)`}</Tex> exactly when <Tex>{String.raw`t>r`}</Tex> and{' '}
          <Tex>f</Tex> is visible from <Tex>{String.raw`p_t`}</Tex>. Seen from each side:
        </p>
        <ul>
          <li>
            <strong><Tex>{String.raw`F_{\mathrm{conflict}}(p_t)`}</Tex></strong>: the faces
            visible from <Tex>{String.raw`p_t`}</Tex>.
          </li>
          <li>
            <strong><Tex>{String.raw`P_{\mathrm{conflict}}(f)`}</Tex></strong>: the points
            not yet inserted that see <Tex>f</Tex>.
          </li>
        </ul>
        <p>
          Either list is reported in time linear in its size. Inserting{' '}
          <Tex>{String.raw`p_r`}</Tex> therefore starts with{' '}
          <Tex>{String.raw`F_{\mathrm{conflict}}(p_r)`}</Tex>, the faces to delete.
        </p>
      </ConceptSection>

      <ConceptSection
        id="update"
        number="06"
        title="Updating the conflict graph"
        description="Lines 15–20: only the new faces need new conflict lists."
        status="cited"
        why={
          <>
            Without this observation each new face would be tested against every
            remaining point. With it, only the points that could see one of the two
            old faces on the horizon edge are tested.
          </>
        }
      >
        <p>
          The faces deleted by the insertion are the neighbours of{' '}
          <Tex>{String.raw`p_r`}</Tex> in the graph, so they are easy to find. A face that
          survives keeps its conflict list unchanged. For a new triangle <Tex>f</Tex> built
          on horizon edge <Tex>e</Tex>, let <Tex>{String.raw`f_1`}</Tex> and{' '}
          <Tex>{String.raw`f_2`}</Tex> be the two faces incident on <Tex>e</Tex> in the old hull.
        </p>
        <Tex display>{String.raw`P(e)=P_{\mathrm{conflict}}(f_1)\cup P_{\mathrm{conflict}}(f_2)`}</Tex>
        <p>
          If a point sees <Tex>f</Tex> it sees <Tex>e</Tex>, and in the old hull it
          must have seen <Tex>{String.raw`f_1`}</Tex> or <Tex>{String.raw`f_2`}</Tex>. So the
          conflict list of <Tex>f</Tex> is found by testing the points of{' '}
          <Tex>{String.raw`P(e)`}</Tex> only (<Cite id="deBerg2008" locator="ch. 11.2" />;{' '}
          <Cite id="sacks" />). The full proof, with the degenerate cases, is left to
          the Analysis page.
        </p>
        <p>
          Order in this code: the candidates of every horizon edge are collected first,
          then <Tex>{String.raw`p_r`}</Tex> and the deleted faces leave the graph, then the
          new conflicts are computed. The book removes them last (line 20). Both give the
          same graph for the reason in the variant table.
        </p>
      </ConceptSection>

      <ConceptSection
        id="pseudocode"
        number="07"
        title="Pseudocode and execution"
        description="The book’s numbering, in our own wording. Run it on a real input: the highlighted lines follow the phase."
        wide={
          <MountWhenNear fallback={<PseudocodeBlock />}>
            <Suspense fallback={<PseudocodeBlock />}>
              <ExecutionPlayer n={30} seed={42} />
            </Suspense>
          </MountWhenNear>
        }
      >
        <p>
          Lines marked “differs” or “not executed” are the places where this
          implementation departs from the book (see the variant table). The
          “P(e)” tab shows, for each horizon edge, how lines 16–19 build the
          conflict list of the new face.
        </p>
      </ConceptSection>

      <ConceptSection
        id="invariants"
        number="08"
        title="Invariants"
        description="What holds at the end of every stage r."
        status="stated"
      >
        <ol className="invariant-list">
          <li>
            <Tex>{String.raw`C=\mathrm{CH}(P_r)`}</Tex>. Every point of{' '}
            <Tex>{String.raw`P_r`}</Tex> lies in <Tex>C</Tex>, inside or on its boundary.
          </li>
          <li>
            <Tex>G</Tex> has the arc <Tex>{String.raw`(p_t,f)`}</Tex> if and only if{' '}
            <Tex>{String.raw`t>r`}</Tex> and the face <Tex>f</Tex> of <Tex>C</Tex> is visible
            from <Tex>{String.raw`p_t`}</Tex> (the definition in section 05).
          </li>
          <li>
            Every face of <Tex>C</Tex> is a triangle, counter-clockwise seen from outside,
            and its half-edges are paired by <code>twin</code> (the implementation’s
            convention, see Foundations 06).
          </li>
        </ol>
        <p>
          They are stated here and proved in Analysis. The book takes the first two as
          the meaning of the algorithm; the third is specific to this code.
        </p>
      </ConceptSection>
    </article>
  )
}

export default Algorithm
