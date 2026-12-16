import ConceptSection from '../../foundations/components/ConceptSection'
import Theorem from '../../../components/ui/Theorem.jsx'
import Tex from '../../../components/ui/Tex.jsx'
import Cite from '../../../components/ui/Cite.jsx'
import SortingFigure from './SortingFigure.jsx'

const T = ({ children }) => <Tex>{children}</Tex>

function LowerBoundSection() {
  return (
    <ConceptSection
      id="lower-bound"
      number="06"
      title="Lower bound and optimality"
      description="Could another algorithm be asymptotically faster in the worst case? A hull can sort, so it cannot."
      wide={
        <>
          <Theorem
            number="A.6"
            name="Ω(n log n) for 3D convex hulls"
            status="proved"
            hypothesis="randomized algebraic decision trees of bounded degree; output: the facets; inputs in general position. Uses a cited lower bound for Element Distinctness"
            proofTitle="Proof (reduction)"
            proof={
              <>
                <p>
                  <strong>Cited bound.</strong> Deciding whether <T>{String.raw`x_1,\dots,x_n`}</T> are all
                  distinct needs depth <T>{String.raw`\Omega(n\log n)`}</T> for randomized algebraic decision
                  trees of bounded degree, with error below 1/2{' '}
                  (<Cite id="grigoriev1996" locator="Main Corollary (b)" />).
                </p>
                <p>
                  <strong>Lifting.</strong> Map <T>x_i</T> to <T>{String.raw`(x_i,x_i^2,x_i^3)`}</T>. The
                  orientation of four lifted points is a Vandermonde determinant, of degree 6 in x, and it
                  is zero only if two of the values are equal.
                </p>
                <p>
                  <strong>Facets.</strong> Let <T>{String.raw`t_1<\dots<t_n`}</T> be distinct values. The side
                  of t with respect to the plane through <T>a&lt;b&lt;c</T> has the sign of{' '}
                  <T>(t-a)(t-b)(t-c)</T>. It is a facet when all other values give the same sign, that is,
                  for <T>{String.raw`\{t_1,t_k,t_{k+1}\}`}</T> and <T>{String.raw`\{t_k,t_{k+1},t_n\}`}</T>.
                  So the neighbours of <T>t_1</T> form the cycle <T>{String.raw`t_2,\dots,t_n`}</T>.
                </p>
                <p>
                  <strong>Algorithm for distinctness.</strong> Let E be the worst-case expected cost of the
                  hull algorithm. Run it on the lifted points for 3E steps, read the cycle around the
                  minimum, and check with <T>n-1</T> comparisons that it is strictly increasing. Accept only
                  if it is. Repeated values are never accepted; distinct values are accepted with
                  probability at least 2/3 (Markov).
                </p>
                <p>
                  <strong>Conclusion.</strong> This decides distinctness with cost <T>3E+O(n)</T>, so{' '}
                  <T>{String.raw`E=\Omega(n\log n)`}</T>. ∎
                </p>
              </>
            }
          >
            <p>
              Every such algorithm that reports the facets of the hull of n points in{' '}
              <T>{String.raw`\mathbb{R}^3`}</T> has worst-case expected cost{' '}
              <T>{String.raw`\Omega(n\log n)`}</T>. With Theorem 11.7, the randomized incremental
              algorithm is asymptotically optimal: <T>{String.raw`\Theta(n\log n)`}</T>.
            </p>
            <p>
              The conditions matter. The model branches only on signs of bounded-degree polynomials
              (orientation tests do); it says nothing about word-level tricks on integers. The hard
              inputs have all n points on the hull, so the bound does not rule out faster
              output-sensitive algorithms on inputs with few hull vertices.
            </p>
          </Theorem>
          <SortingFigure />
        </>
      }
    />
  )
}

export default LowerBoundSection
