// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { confirmation, MessageBox, settleConfirmation } from './feedback'
describe('confirmation service', () => {
  it('rejects cancellation and resolves explicit confirmation', async () => {
    const cancelled = MessageBox.confirm('Delete?')
    const rejected = expect(cancelled).rejects.toBe('cancel')
    settleConfirmation(false)
    await rejected
    const confirmed = MessageBox.confirm('Delete?')
    settleConfirmation(true)
    await expect(confirmed).resolves.toBe('confirm')
  })
  it('keeps an invalid rejection reason open until corrected', async () => {
    const prompt = MessageBox.prompt('Reason', 'Reject', { inputValidator: (value) => !!value.trim() || 'Required' })
    settleConfirmation(true)
    expect(confirmation.open).toBe(true)
    expect(confirmation.error).toBe('Required')
    confirmation.value = 'Outdated information'
    settleConfirmation(true)
    await expect(prompt).resolves.toMatchObject({ value: 'Outdated information' })
  })
})
