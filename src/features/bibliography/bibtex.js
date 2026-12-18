const TYPES = { book: 'book', article: 'article' }
// Organizations are braced so that BibTeX does not split them into names.
const ORGANIZATIONS = new Set(['CGAL Project'])

const escape = (value) => String(value).replace(/[&%#_]/g, '\\$&')

export function toBibtex(key, ref) {
    const extra = ref.bibtex ?? {}
    const type = extra.type ?? TYPES[ref.kind] ?? 'misc'
    const author = ORGANIZATIONS.has(ref.authors)
        ? `{${ref.authors}}`
        : ref.authors.split(', ').join(' and ')

    const fields = [
        ['author', author],
        ['title', `{${escape(ref.title)}}`],
        ['journal', extra.journal && escape(extra.journal)],
        ['booktitle', extra.booktitle && escape(extra.booktitle)],
        ['volume', extra.volume],
        ['number', extra.number],
        ['pages', extra.pages],
        ['edition', ref.edition?.replace(' edition', '')],
        ['publisher', type === 'book' && ref.publisher],
        ['howpublished', type === 'misc' && ref.publisher && escape(ref.publisher)],
        ['year', ref.year],
        ['isbn', ref.isbn],
        ['doi', ref.doi],
        ['url', !ref.doi && ref.url],
    ]

    const body = fields
        .filter(([, value]) => value)
        .map(([name, value]) => `  ${name} = {${value}}`)
        .join(',\n')

    return `@${type}{${key},\n${body}\n}`
}
