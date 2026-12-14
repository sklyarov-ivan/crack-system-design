/** @vitest-environment jsdom */
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import { Walkthrough } from './Walkthrough.tsx'

afterEach(() => cleanup())

const feedTradeoff =
  'Hybrid fan-out writes a timeline per follower and reads that timeline back.'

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

function diagram() {
  return within(screen.getByRole('group', { name: 'Diagram' }))
}

describe('diagram', () => {
  it('omits the load balancer and says one box absorbs the peak at one server', async () => {
    const user = await open('Twitter')
    await replace(user, 'Replication', '1')
    expect(diagram().getByText('App tier 1')).toBeTruthy()
    expect(diagram().getByText(/one box absorbs the peak/i)).toBeTruthy()
    expect(diagram().queryByText('Load balancer')).toBeNull()
  })

  it('draws one load balancer at 36 servers and does not count it', async () => {
    const user = await open('Twitter')
    await replace(user, 'Replication', '1')
    await replace(user, 'Requests per user per day', '102')
    await replace(user, 'Write share', '2/102')
    expect(diagram().getAllByText('Load balancer')).toHaveLength(1)
    expect(diagram().getByText('App tier 36')).toBeTruthy()
    expect(diagram().queryByText('App tier 37')).toBeNull()
  })

  it('labels the serving tier 0 and omits the balancer and the one-box line', async () => {
    const user = await open('Twitter')
    await replace(user, 'Daily users', '0')
    expect(diagram().getByText('App tier 0')).toBeTruthy()
    expect(diagram().queryByText('Load balancer')).toBeNull()
    expect(diagram().queryByText(/one box absorbs the peak/i)).toBeNull()
  })

  it('drops the count, the balancer, and the one-box line when QPS per box is 0', async () => {
    const user = await open('Twitter')
    await replace(user, 'QPS per box', '0')
    expect(diagram().getByText('App tier')).toBeTruthy()
    expect(diagram().queryByText(/App tier \d/)).toBeNull()
    expect(diagram().queryByText('Load balancer')).toBeNull()
    expect(diagram().queryByText(/one box absorbs the peak/i)).toBeNull()
  })

  it('draws the ranker on Facebook and removes it on Twitter while keeping the feed tradeoff', async () => {
    const user = await open('Facebook')
    expect(diagram().getByText('Ranker')).toBeTruthy()
    expect(screen.getByText(feedTradeoff)).toBeTruthy()
    await replace(user, 'Daily users', '12345')
    await replace(user, 'Bytes per write', '7')
    await user.click(screen.getByRole('button', { name: 'Twitter' }))
    expect(diagram().queryByText('Ranker')).toBeNull()
    expect((screen.getByRole('textbox', { name: 'Daily users' }) as HTMLInputElement).value).toBe('12345')
    expect((screen.getByRole('textbox', { name: 'Bytes per write' }) as HTMLInputElement).value).toBe('100000')
    expect(screen.getByText(feedTradeoff)).toBeTruthy()
  })

  it('draws the client and the primary store without counts when daily users are empty', async () => {
    const user = await open('Twitter')
    await replace(user, 'Daily users', '')
    expect(diagram().getByText('Client')).toBeTruthy()
    expect(diagram().getByText('Client').parentElement?.querySelector('svg')).toBeTruthy()
    expect(diagram().getByText('Timeline store')).toBeTruthy()
    expect(diagram().getByText('App tier')).toBeTruthy()
    expect(diagram().queryByText(/App tier \d/)).toBeNull()
    expect(diagram().queryByText(/one box absorbs the peak/i)).toBeNull()
  })

  it('draws the raw upload store and the segment store without a checkbox', async () => {
    const user = await open('YouTube')
    const before = screen.getByRole('region', { name: 'Results' }).textContent
    expect(diagram().getByText('Raw upload store')).toBeTruthy()
    expect(diagram().getByText('Transcode workers')).toBeTruthy()
    expect(diagram().getByText('Segment store')).toBeTruthy()
    await user.click(screen.getByRole('checkbox', { name: 'CDN' }))
    expect(diagram().getByText('CDN')).toBeTruthy()
    expect(screen.getByRole('region', { name: 'Results' }).textContent).toBe(before)
  })

  it('draws a model provider for the coding agent', async () => {
    await open('Coding agent')
    expect(diagram().getByText('Model provider')).toBeTruthy()
  })
})
