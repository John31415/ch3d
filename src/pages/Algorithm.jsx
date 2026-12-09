import { Link } from 'react-router-dom'
import useSectionScroll, { sectionPath } from '../hooks/useSectionScroll'
import '../styles/content.css'

function Algorithm() {
  useSectionScroll()
  return (
    <article className="algorithm-page">
      <header className="page-header">
        <span className="section-eyebrow">RANDOMIZED INCREMENTAL CONSTRUCTION</span>
        <h1>The 3D Convex Hull Algorithm</h1>
        <p>
          Randomized point insertion and conflict graph maintenance
          for three-dimensional convex hull construction.
        </p>
      </header>

      <nav className="section-index" aria-label="Algorithm sections">
        <Link to={sectionPath('/algorithm', 'overview')}>01. Overview</Link>
        <Link to={sectionPath('/algorithm', 'initialization')}>02. Initialization</Link>
        <Link to={sectionPath('/algorithm', 'insertion')}>03. Point insertion</Link>
        <Link to={sectionPath('/algorithm', 'conflict-graph')}>04. Conflict graph</Link>
        <Link to={sectionPath('/algorithm', 'update')}>05. Conflict update</Link>
        <Link to={sectionPath('/algorithm', 'pseudocode')}>06. Pseudocode</Link>
      </nav>

      <section id="overview" className="concept-section">
        <span className="section-number">01</span>
        <h2>Algorithm overview</h2>
        <p>
          The algorithm constructs the convex hull by inserting the input
          points one at a time in a randomized order. At every iteration,
          the current hull contains all previously processed points.
        </p>
        <p>
          If the next point lies inside the current hull, no geometric
          modification is necessary. Otherwise, the algorithm removes
          the visible facets and creates new facets connecting the
          inserted point to the horizon edges.
        </p>
        <p>
          A conflict graph maintains visibility relationships between
          uninserted points and current hull facets.
        </p>
      </section>

      <section id="initialization" className="concept-section">
        <span className="section-number">02</span>
        <h2>Randomization and initialization</h2>
        <p>
          Let P = (p₁, p₂, ..., pₙ) be the input point set. First,
          randomly permute its points. The first four points initialize
          the hull.
        </p>
        <div className="equation">
          H₄ = CH(p₁, p₂, p₃, p₄)
        </div>
        <p>
          Assuming these four points are not coplanar, their convex hull
          is a tetrahedron with four triangular facets.
        </p>
        <p>
          The remaining points p₅, ..., pₙ are uninserted. The initial
          conflict graph stores their visibility relationships with
          the four tetrahedron facets.
        </p>
        <p>
          The algorithm then processes the remaining points in order,
          from p₅ to pₙ.
        </p>
      </section>

      <section id="insertion" className="concept-section">
        <span className="section-number">03</span>
        <h2>Inserting a point</h2>

        <h3>1. Find visible facets</h3>
        <p>
          A facet is visible from pᵣ when pᵣ lies in its positive
          half-space, according to the facet's orientation. If no
          facet is visible, the point is inside the current hull
          and the geometric structure remains unchanged.
        </p>

        <h3>2. Determine the horizon</h3>
        <p>
          The visible facets form a surface region on the hull boundary.
          Its boundary is the horizon: the cycle of edges separating
          visible facets from non-visible facets.
        </p>
        <p>
          The horizon edges must be ordered consistently around the
          inserted point so that the new facets form a valid boundary.
        </p>

        <h3>3. Reconstruct the boundary</h3>
        <p>
          Remove all visible facets. For each horizon edge, create a
          triangular facet by joining that edge to pᵣ. The resulting
          surface is the boundary of the updated convex hull.
        </p>
        <div className="equation">
          Hᵣ = CH(Pᵣ), &nbsp; Pᵣ = (p₁, ..., pᵣ)
        </div>
      </section>

      <section id="conflict-graph" className="concept-section">
        <span className="section-number">04</span>
        <h2>The conflict graph</h2>
        <p>
          The conflict graph is bipartite. Its two types of nodes
          represent uninserted points and facets of the current hull.
          An edge connects a point to a facet exactly when that facet
          is visible from the point.
        </p>
        <div className="equation">
          p ~ f if and only if f is visible from p
        </div>
        <p>The same relation can be examined from either side:</p>
        <ul>
          <li>
            <strong>Point conflict list:</strong> the facets visible
            from a given uninserted point.
          </li>
          <li>
            <strong>Facet conflict list:</strong> the uninserted points
            that can see a given facet.
          </li>
        </ul>
        <p>
          Initially, the graph contains the four tetrahedron facets
          and the uninserted points p₅, ..., pₙ, with an edge for
          every point–facet visibility conflict.
        </p>
      </section>

      <section id="update" className="concept-section">
        <span className="section-number">05</span>
        <h2>Updating the conflict graph</h2>
        <p>
          When pᵣ is inserted, its point node and all incident conflict
          edges are removed. The graph must then be updated to reflect
          the new hull boundary.
        </p>
        <ol>
          <li>
            Remove the node corresponding to pᵣ and its incident edges.
          </li>
          <li>
            For every new horizon edge e, let f₁ and f₂ be the two
            old facets incident on e. Form S from the uninserted
            points that conflict with f₁ or f₂.
          </li>
          <li>
            Remove the old facet nodes and their incident edges.
          </li>
          <li>Create the node corresponding to the new facet f.</li>
          <li>
            Examine the points in S and connect f to those visible
            from it.
          </li>
        </ol>
        <p>
          The key observation is that if an uninserted point can see
          the new facet, it can also see the horizon edge from which
          that facet was created. Therefore, it must see at least one
          of the two old facets incident on that edge. The set S
          consequently contains every point that needs to be examined
          for the new facet.
        </p>
      </section>

      <section id="pseudocode" className="concept-section">
        <span className="section-number">06</span>
        <h2>Algorithm pseudocode</h2>
        <pre className="algorithm-pseudocode">
          <code>{`RANDOMIZED-3D-CONVEX-HULL(P)
    randomly permute P as p₁, p₂, ..., pₙ
    H ← CH(p₁, p₂, p₃, p₄)
    G ← initialize conflicts for H and p₅, ..., pₙ

    for r ← 5 to n:
        remove pᵣ and its edges from G
        V ← facets of H visible from pᵣ

        if V is not empty:
            E ← horizon edges of V, ordered around pᵣ
            remove V from H

            for each edge e in E:
                f₁, f₂ ← old facets incident on e
                S ← points conflicting with f₁ or f₂
                remove obsolete facet conflicts
                create new facet f joining e and pᵣ
                connect f to points in S visible from f
                add f to H

    return H`}</code>
        </pre>
        <p>
          This is high-level pseudocode. A concrete implementation
          must also maintain consistent face orientation, adjacency,
          and conflict-list references as the hull changes.
        </p>
      </section>
    </article>
  )
}

export default Algorithm
