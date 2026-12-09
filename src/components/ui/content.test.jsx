import { describe, it, afterEach } from 'vitest'
import assert from 'node:assert/strict'
import { render, screen, cleanup } from '@testing-library/react'
import StatusBadge from './StatusBadge.jsx'
import { STATUS_LABELS } from './statusLabels.js'
import Callout from './Callout.jsx'
import Figure from './Figure.jsx'

afterEach(cleanup)

describe('StatusBadge', () => {
    it('always renders a text label for every status', () => {
        for (const [key, label] of Object.entries(STATUS_LABELS)) {
            render(<StatusBadge status={key} />)
            assert.ok(screen.getByText(label) !== null)
            cleanup()
        }
    })

    it('flags an unknown status visibly', () => {
        render(<StatusBadge status="nope" />)
        assert.ok(screen.getByText('unknown status: nope') !== null)
    })
})

describe('Callout', () => {
    it('is a labelled complementary region', () => {
        render(<Callout>Visibility is the only question.</Callout>)
        assert.ok(screen.getByRole('complementary', { name: 'Why it matters' }) !== null)
    })
})

describe('Figure', () => {
    it('renders caption, status and readouts as a status region', () => {
        render(
            <Figure
                label="Fig. 4.1"
                caption="A point and a face."
                status="experimental"
                readouts={[{ label: 'orient3d', value: '+12' }]}
            >
                <svg />
            </Figure>,
        )
        assert.ok(screen.getByText('A point and a face.') !== null)
        assert.ok(screen.getByText('Experimental') !== null)
        assert.equal(screen.getByRole('status').textContent, 'orient3d+12')
    })

    it('omits controls and readouts when not given', () => {
        const { container } = render(<Figure caption="x"><svg /></Figure>)
        assert.ok(container.querySelector('.figure-controls') === null)
        assert.ok(container.querySelector('.figure-readouts') === null)
    })
})