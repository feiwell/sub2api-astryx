import { it, expect } from 'vitest'
import { openAICodexFiles, grokCodexFiles, routedCodexFiles } from './codexFiles'
import type { CodexSetup } from './types'

it.each(['file','remote'] as const)('emits updated Codex examples with %s catalog', mode => {
  const setup: CodexSetup = { shell:'unix', apiKey:'fixture', authMode:'api-key', catalog:{ mode, models:[] } }
  const url = 'https://example.test', t = (key: string) => key
  for (const ws of [true,false]) {
    const text = openAICodexFiles(url,setup,ws,t).find(f => f.language === 'toml')!.content
    expect(text).toContain('[sandbox_workspace_write]\nnetwork_access = true')
    expect(text).toContain('[model_providers.OpenAI]')
    expect(text).not.toMatch(/windows_wsl_setup_acknowledged|disable_response_storage/)
  }
  for (const file of [...grokCodexFiles(url,setup,t), ...routedCodexFiles(url,'gemini',setup,t)])
    expect(file.content).not.toMatch(/windows_wsl_setup_acknowledged|disable_response_storage|network_access = "enabled"/)
})
