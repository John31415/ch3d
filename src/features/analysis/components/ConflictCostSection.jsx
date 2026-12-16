import ConceptSection from '../../foundations/components/ConceptSection'
import Theorem from '../../../components/ui/Theorem.jsx'
import Lemma from '../../../components/ui/Lemma.jsx'
import Tex from '../../../components/ui/Tex.jsx'

const T = ({ children }) => <Tex>{children}</Tex>

function ConflictCostSection() {
  return (
    <ConceptSection
      id="conflict-cost"
      number="04"
      title="Cost of maintaining conflicts"
      description="Lines 17–19 test every candidate of every horizon edge. How many candidates are there, on average?"
      wide={
        <>
          <Theorem
            number="9.15"
            name="Configuration space bound"
            status="cited"
            hypothesis="configuration space (X, Π, D, K) of maximum degree d; uniform permutation of all of X"
            source={{ id: 'deBerg2008', locator: '§9.5' }}
            proofTitle="Proof (after the book)"
            proof={
              <>
                <p>
                  A configuration is active from the insertion of its last defining object until
                  the insertion of its first killer, so it appears only once. Write{' '}
                  <T>{String.raw`T_r=T(X_r)`}</T>.
                </p>
                <p>
                  <strong>1. New configurations.</strong> Fix the set <T>{String.raw`X_r`}</T> and let{' '}
                  <T>{String.raw`k(y)`}</T> be the number of <T>{String.raw`\Delta\in T_r`}</T> with{' '}
                  <T>{String.raw`y\in K(\Delta)`}</T>. A configuration is new at stage r only if{' '}
                  <T>{String.raw`x_r\in D(\Delta)`}</T>, which has probability at most{' '}
                  <T>{String.raw`d/r`}</T>. Hence the expected total conflict size of the new
                  configurations is at most <T>{String.raw`\frac{d}{r}\sum_{y\notin X_r}k(y)`}</T>.
                </p>
                <p>
                  <strong>2. Look one step ahead.</strong> <T>{String.raw`x_{r+1}`}</T> is uniform in{' '}
                  <T>{String.raw`X\setminus X_r`}</T>, and <T>{String.raw`k(x_{r+1})`}</T> is the number
                  of configurations destroyed at stage r+1. So the bound becomes{' '}
                  <T>{String.raw`d\,\frac{n-r}{r}\,E\,|T_r\setminus T_{r+1}|`}</T>.
                </p>
                <p>
                  <strong>3. Charge destructions to creations.</strong> A configuration created at
                  stage i and destroyed at stage j has <T>{String.raw`i\le j-1`}</T>, and{' '}
                  <T>{String.raw`(n-r)/r`}</T> decreases with r. So, summed over r, the destroyed term
                  is at most <T>{String.raw`\sum_r d\,\frac{n-r}{r}\,E\,|T_r\setminus T_{r-1}|`}</T>.
                </p>
                <p>
                  <strong>4. Backwards analysis (Theorem 9.14).</strong> Removing a random object of{' '}
                  <T>{String.raw`X_r`}</T> destroys a given <T>{String.raw`\Delta`}</T> with probability
                  at most <T>{String.raw`d/r`}</T>, so{' '}
                  <T>{String.raw`E\,|T_r\setminus T_{r-1}|\le\frac{d}{r}E\,|T_r|`}</T>. ∎
                </p>
                <p>
                  Note: in step 1 the book prints “y ∈ D(Δ)”; the probability meant is that of{' '}
                  <T>{String.raw`x_r\in D(\Delta)`}</T>.
                </p>
              </>
            }
          >
            <p>
              A <strong>configuration</strong> <T>{String.raw`\Delta`}</T> has a defining set{' '}
              <T>{String.raw`D(\Delta)`}</T> of at most d objects and a disjoint set{' '}
              <T>{String.raw`K(\Delta)`}</T> of objects that kill it; each defining set carries a bounded
              number of configurations. It is active over S when <T>{String.raw`D(\Delta)\subseteq S`}</T>{' '}
              and <T>{String.raw`K(\Delta)\cap S=\emptyset`}</T>; T(S) is the set of active ones. Then,
              over all configurations that are ever active,
            </p>
            <p>
              <T>{String.raw`E\Big[\sum_{\Delta}|K(\Delta)|\Big]\le\sum_{r=1}^{n}d^2\,\frac{n-r}{r}\,\frac{E\,|T(X_r)|}{r}.`}</T>
            </p>
          </Theorem>

          <Lemma
            number="11.6"
            name="Expected size of the candidate sets"
            status="proved"
            hypothesis="general position (no four points coplanar); uniform permutation of all points"
            source={{ id: 'deBerg2008', locator: '§11.3' }}
            proofTitle="Proof (edges as configurations)"
            proof={
              <>
                <p>
                  <strong>Configurations.</strong> An edge pq with two triangles pqs and pqt, where
                  neither of s, t is outside the plane of the other triangle. So{' '}
                  <T>{String.raw`D(\Delta)=\{p,q,s,t\}`}</T>, <T>d=4</T>, and{' '}
                  <T>{String.raw`K(\Delta)`}</T> holds the points strictly outside one of the two
                  planes. <T>{String.raw`\Delta`}</T> is active over S exactly when both triangles are
                  faces of CH(S). Therefore <T>{String.raw`|T(S)|`}</T> is the number of edges, at most{' '}
                  <T>{String.raw`3r-6`}</T> for <T>{String.raw`|S|=r\ge4`}</T>, and 0 for smaller S.
                </p>
                <p>
                  <strong>Each horizon edge is one configuration.</strong> A horizon edge e of{' '}
                  <T>{String.raw`p_r`}</T>, with its faces <T>{String.raw`f_1,f_2`}</T>, is active over{' '}
                  <T>{String.raw`P_{r-1}`}</T>, and <T>{String.raw`P(e)\subseteq K(\Delta)`}</T>. Since{' '}
                  <T>{String.raw`p_r`}</T> sees <T>{String.raw`f_1`}</T>, this configuration dies at
                  stage r and never returns. Different pairs (stage, horizon edge) give different
                  configurations.
                </p>
                <p>
                  <strong>Sum.</strong> By Theorem 9.15,{' '}
                  <T>{String.raw`E\Big[\sum_e|P(e)|\Big]\le\sum_{r=4}^{n}16\,\frac{n-r}{r}\,\frac{3r-6}{r}\le48\sum_{r=1}^{n}\frac{n-r}{r}=48\,n\,(H_n-1)\le48\,n\ln n.`}</T>{' '}
                  ∎
                </p>
              </>
            }
          >
            <p>
              In general position, summed over all horizon edges of all stages,{' '}
              <T>{String.raw`E\big[\sum_e|P(e)|\big]\le48\,n\ln n`}</T>.
            </p>
            <p>
              The book proves <T>{String.raw`96\,n\ln n`}</T> with “flaps”, two per edge, which also
              cover degenerate inputs (its Lemma 11.5 is left to the reader). Without degeneracies one
              configuration per edge is enough, which halves the constant.
            </p>
          </Lemma>
        </>
      }
    >
      <p>
        Counting faces is not enough: the price of a new face is the number of pending points
        that have to be tested against it. The trick is to describe the algorithm abstractly,
        as objects that appear and are later killed, and to prove the bound once for that
        description.
      </p>
    </ConceptSection>
  )
}

export default ConflictCostSection
