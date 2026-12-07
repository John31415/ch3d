import { useEffect } from 'react'
import { DEFAULT_TITLE, SITE_NAME } from '../routes'

export function formatTitle(title) {
    return title ? `${title} · ${SITE_NAME}` : DEFAULT_TITLE
}

function usePageTitle(title) {
    useEffect(() => {
        document.title = formatTitle(title)
    }, [title])
}

export default usePageTitle
