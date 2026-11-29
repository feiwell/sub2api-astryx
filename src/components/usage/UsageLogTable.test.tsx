import { expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Theme } from '@astryxdesign/core/theme'
import { neutralTheme } from '@astryxdesign/theme-neutral/built'
import type { UsageLog } from '@/types'
import { UsageLogTable, usageLogColumnChoices } from './UsageLogTable'
import { t } from '~/i18n'

it.each([undefined, null, 'requested', 'actual'])('renders only a distinct API-disclosed model (%s)', (response_model) => {
  const row = { id: 1, created_at: '2026-11-29', model: 'requested', response_model, model_mapping_chain: 'private-route', upstream_response_model: 'private-upstream' } as unknown as UsageLog
  render(<Theme theme={neutralTheme} mode="light"><UsageLogTable rows={[row]} hiddenColumns={usageLogColumnChoices(t).map(c => c.key).filter(k => k !== 'model')} sort={{ by: 'created_at', order: 'desc' }} onSortChange={() => {}} /></Theme>)
  expect(screen.getByText('requested')).toBeVisible()
  expect(!!screen.queryByText(new RegExp(t('usage.responseModel')))).toBe(response_model === 'actual')
  expect(screen.queryByText(/private-route|private-upstream/)).toBeNull()
})
