import { afterEach, describe, it } from 'vitest'
import assert from 'node:assert/strict'
import { cleanup, render } from '@testing-library/react'
import VariantTable from './VariantTable.jsx'
import { VARIANT_ROWS } from '../variantRows.js'
import { STATUS_LABELS } from '../../../components/ui/statusLabels.js'

afterEach(cleanup)

describe('VariantTable', () => {
    it('has six rows with a row header and three source cells each', () => {
        const { container } = render(<VariantTable />)
        const rows = container.querySelectorAll('tbody tr')
        assert.equal(rows.length, 6)
        for (const row of rows) {
            assert.equal(row.querySelectorAll('th[scope="row"]').length, 1)
            assert.equal(row.querySelectorAll('td').length, 4)
        }
        assert.equal(container.querySelectorAll('thead th[scope="col"]').length, 5)
    })

    it('uses only known statuses, and every row has a status or a note', () => {
        for (const row of VARIANT_ROWS) {
            assert.ok(row.status === null || Object.hasOwn(STATUS_LABELS, row.status))
            assert.ok(row.status !== null || typeof row.note === 'string')
        }
    })

    it('states that coplanar faces are not merged', () => {
        const { container } = render(<VariantTable />)
        const row = container.querySelector('[data-row="coplanar"]')
        assert.ok(row.textContent.includes('Nothing is merged'))
        assert.ok(row.textContent.includes('Experimental'))
    })
})
