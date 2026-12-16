import { Link } from 'react-router-dom'
import ConceptSection from '../../foundations/components/ConceptSection'
import Tex from '../../../components/ui/Tex.jsx'
import ConflictRatioFigure from './ConflictRatioFigure.jsx'

const T = ({ children }) => <Tex>{children}</Tex>

function EmpiricalSection() {
  return (
    <ConceptSection
      id="empirical"
      number="07"
      title="Theory against experiment"
      description="If the sum of candidates grows like n log n, dividing it by n ln n should stay bounded."
      status="experimental"
      wide={<ConflictRatioFigure />}
    >
      <p>
        With these seeds and n up to 400, the ratio for points in a ball grows slowly and seems to
        flatten near 8. For points on a sphere it is <strong>still rising</strong> at about 13. This does
        not contradict Lemma 11.6, which allows up to 48, but the measurement alone could not tell
        you that the ratio stays bounded: only the proof does.
      </p>
      <p>
        The count follows the book: <T>{String.raw`\sum_e|P(e)|`}</T> is{' '}
        <code>conflictChecks − 4(n − 4) + createdFaces</code>, because the code also counts the
        initial tests and never tests <T>p_r</T> again. More measurements are on the{' '}
        <Link to="/experiments">Experiments page</Link>.
      </p>
    </ConceptSection>
  )
}

export default EmpiricalSection
