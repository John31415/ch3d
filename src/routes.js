import {
    Home,
    Box,
    Workflow,
    FlaskConical,
    Sigma,
    ChartNoAxesCombined,
    Library,
} from 'lucide-react'

export const SITE_NAME = 'CH3D'
export const DEFAULT_TITLE = 'CH3D · Randomized 3D Convex Hull'

// Single source of truth for navigation and document titles.
// `title: null` means "use DEFAULT_TITLE".
export const routes = [
    { path: '/', label: 'Overview', title: null, icon: Home, end: true },
    { path: '/foundations', label: 'Foundations', title: 'Foundations', icon: Box },
    { path: '/algorithm', label: 'Algorithm', title: 'Algorithm', icon: Workflow },
    { path: '/laboratory', label: 'Laboratory', title: 'Laboratory', icon: FlaskConical },
    { path: '/analysis', label: 'Analysis', title: 'Analysis', icon: Sigma },
    { path: '/experiments', label: 'Experiments', title: 'Experiments', icon: ChartNoAxesCombined },
    { path: '/bibliography', label: 'Bibliography', title: 'Bibliography', icon: Library },
]
