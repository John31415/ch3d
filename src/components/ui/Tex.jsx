import { useMemo } from 'react'
import katex from 'katex'
import 'katex/dist/katex.min.css'

// Do not name this component `Math`: it would shadow the global Math in every
// file that imports it.
// KaTeX's `htmlAndMathml` output hides the visual HTML from assistive
// technology and exposes the MathML, so no extra aria-label is needed.
function Tex({ children, display = false }) {
    const html = useMemo(
        () =>
            katex.renderToString(String(children), {
                displayMode: display,
                throwOnError: false,
                output: 'htmlAndMathml',
                errorColor: 'var(--color-danger)',
            }),
        [children, display],
    )

    const Tag = display ? 'div' : 'span'
    return (
        <Tag
            className={display ? 'tex tex-block' : 'tex'}
            dangerouslySetInnerHTML={{ __html: html }}
        />
    )
}

export default Tex