/** @vitest-environment jsdom */
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { Walkthrough } from './Walkthrough.tsx'

afterEach(() => cleanup())

async function open(name: string) {
  const user = userEvent.setup()
  render(<Walkthrough />)
  await user.click(screen.getByRole('button', { name }))
  return user
}

async function replace(user: ReturnType<typeof userEvent.setup>, label: string, value: string) {
  const field = screen.getByRole('textbox', { name: label })
  await user.clear(field)
  if (value !== '') await user.type(field, value)
}

function results() {
  return within(screen.getByRole('region', { name: 'Results' }))
}

describe('results', () => {
  it('shows 54,750 TB, one server, and no load balancer for the pinned write-only case', async () => {
    const user = await open('Twitter')
    await replace(user, 'Replication', '1')
    const logical = results().getByText(/Logical storage/)
    const replicated = results().getByText(/Replicated storage/)
    expect(logical.textContent).toContain('54,750 TB')
    expect(logical.textContent).toContain('≈ 55 PB')
    expect(replicated.textContent).toContain('54,750 TB')
    expect(replicated.textContent).not.toContain('55 PB')
    expect(results().getByText(/Server count/).textContent).toContain('= 1')
    expect(screen.getByText(/one box absorbs the peak/i)).toBeTruthy()
    expect(screen.queryByText('Load balancer')).toBeNull()
  })

  it('shows 36 servers and one load balancer when reads are added', async () => {
    const user = await open('Twitter')
    await replace(user, 'Replication', '1')
    await replace(user, 'Requests per user per day', '102')
    await replace(user, 'Write share', '2/102')
    expect(results().getByText(/Server count/).textContent).toContain('= 36')
    expect(results().getByText(/Logical storage/).textContent).toContain('54,750 TB')
    expect(results().getByText(/Replicated storage/).textContent).toContain('54,750 TB')
    expect(screen.getAllByText('Load balancer')).toHaveLength(1)
    expect(results().getByText(/Server count/).textContent).not.toContain('37')
  })

  it('shows zero storage when daily users are 0', async () => {
    const user = await open('Twitter')
    await replace(user, 'Daily users', '0')
    expect(results().getByText(/Logical storage/).textContent).toContain('0 TB')
    expect(results().getByText(/Replicated storage/).textContent).toContain('0 TB')
  })

  it('keeps storage and omits the server estimate when QPS per box is 0', async () => {
    const user = await open('Twitter')
    await replace(user, 'QPS per box', '0')
    expect(results().getByText(/Logical storage/).textContent).toMatch(/TB/)
    expect(results().getByText(/Server count/).textContent).toContain('no estimate')
    expect(results().getByText(/Cores/).textContent).toContain('no estimate')
  })

  it('blanks the estimate in monthly mode until both monthly inputs are set', async () => {
    const user = await open('Twitter')
    await user.click(screen.getByRole('button', { name: 'Monthly' }))
    expect(results().queryByText(/TB/)).toBeNull()
    await replace(user, 'Monthly users', '300000000')
    await replace(user, 'Daily active fraction', '0.5')
    expect(results().getByText(/Logical storage/).textContent).toContain('54,750 TB')
  })

  it('blanks every computed number when daily users are cleared', async () => {
    const user = await open('Twitter')
    await replace(user, 'Daily users', '')
    expect(results().getByText(/Logical storage/).textContent).toContain('—')
    expect(results().queryByText(/TB/)).toBeNull()
    expect(results().queryByText(/54,750/)).toBeNull()
  })
})
