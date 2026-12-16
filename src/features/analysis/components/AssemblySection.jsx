import ConceptSection from '../../foundations/components/ConceptSection'
import Theorem from '../../../components/ui/Theorem.jsx'
import Tex from '../../../components/ui/Tex.jsx'

const T = ({ children }) => <Tex>{children}</Tex>

function AssemblySection() {
  return (
    <ConceptSection
      id="assembly"
      number="05"
      title="Putting it together"
      description="Every cost of the algorithm is charged to faces or to conflict tests, and both are now bounded."
      wide={
        <>
          <Theorem
            number="11.7"
            name="Expected time and space"
            status="proved"
            hypothesis="general position; unit-cost exact predicates; DCEL and doubly linked conflict lists (the book's algorithm)"
            source={{ id: 'deBerg2008', locator: 'Theorem 11.7' }}
            proofTitle="Proof"
            proof={
              <>
                <p>
                  <strong>Before the loop.</strong> Four points, the permutation and the initial graph
                  (at most <T>4n</T> tests) cost <T>O(n)</T>.
                </p>
                <p>
                  <strong>A stage with <T>p_r</T> inside</strong> costs <T>O(1)</T>.
                </p>
                <p>
                  <strong>Other stages.</strong> Deleting the visible faces and walking the horizon is
                  linear in the faces deleted. Each horizon edge creates one face. Forming{' '}
                  <T>P(e)</T> and testing it costs <T>{String.raw`O(1+|P(e)|)`}</T>. Line 20 is linear in
                  the nodes and arcs removed, each removed once, so it is charged to its creation.
                </p>
                <p>
                  <strong>Sum.</strong> <T>O(n)</T> expected faces (Lemma 11.3) and{' '}
                  <T>{String.raw`O(n\log n)`}</T> expected candidates (Lemma 11.6) give{' '}
                  <T>{String.raw`O(n\log n)`}</T> expected time.
                </p>
                <p>
                  <strong>Space.</strong> The hull has <T>O(n)</T> size. The arcs alive at any moment
                  were all created by some test, so their expected number is{' '}
                  <T>{String.raw`O(n\log n)`}</T>. ∎
                </p>
              </>
            }
          >
            <p>
              In general position CONVEXHULL takes <T>{String.raw`O(n\log n)`}</T> expected time and{' '}
              <T>{String.raw`O(n\log n)`}</T> expected space, for every input, over its own random order.
              The book notes (§11.6) that the original algorithm of Clarkson and Shor can be improved to
              linear space.
            </p>
          </Theorem>
          <p>
            <strong>This implementation does not reach that bound.</strong> It finds visible faces by
            scanning all of them. If every point is a hull vertex, stage r scans{' '}
            <T>2r-6</T> faces, so for every order it makes at least{' '}
            <T>{String.raw`\sum_{r=5}^{n}(2r-6)=(n-1)(n-4)`}</T> face tests: <T>{String.raw`\Omega(n^2)`}</T>.
            It also rebuilds the half-edge links and copies the state at each step, for the
            step-by-step views. It is built to be inspected, not to be optimal.
          </p>
        </>
      }
    />
  )
}

export default AssemblySection
