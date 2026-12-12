import { describe, it, expect } from 'vitest'
import { openAICodexFiles, grokCodexFiles, routedCodexFiles } from './codexFiles'
import type { CodexSetup, ConfigRequest } from './types'
import { buildConfigFiles } from './configFiles'
import { openCodeFile } from './openCodeConfig'
import { clientsFor } from './clients'
import { getModelsByPlatform, getPresetMappingsByPlatform } from '@/composables/useModelWhitelist'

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


const t = (key: string) => key
const setup: CodexSetup = {
  shell: 'unix',
  apiKey: 'fixture-key',
  authMode: 'api-key',
  catalog: { mode: 'remote', models: [] },
}

describe('Codex generated configurations', () => {
  it.each(['unix', 'windows'] as const)('preserves catalog discovery and API-key authentication on %s', shell => {
    for (const webSocket of [false, true]) {
      const files = openAICodexFiles('https://gateway.example.test/prefix/v1/', { ...setup, shell }, webSocket, t)
      const content = files.find(file => file.language === 'toml')!.content
      expect(content).toContain('model_catalog_url = "https://gateway.example.test/prefix/v1/models"')
      expect(content).toContain('api_key_model_discovery = true')
      expect(content).not.toMatch(/client_version|0\.158\.0/)
      expect(content).toContain('experimental_bearer_token = "fixture-key"')
      expect(content).toContain('"x-openai-actor-authorization" = "local-image-extension"')
      expect(content).toContain('image_generation = true')
      expect(content.includes('supports_websockets = true')).toBe(webSocket)
      expect(content.includes('responses_websockets_v2 = true')).toBe(webSocket)
      expect(files.some(file => file.path.endsWith('auth.json'))).toBe(false)
    }
  })

  it('uses the downloaded catalog model and its supported reasoning level', () => {
    const catalog: CodexSetup['catalog'] = {
      mode: 'file',
      models: [{ slug: 'gpt-6.3-astra', default_reasoning_level: 'high', supported_reasoning_levels: [{ effort: 'high' }] }],
    }
    const content = openAICodexFiles('https://gateway.example.test/v1', { ...setup, catalog }, false, t)[0].content
    expect(content).toContain('model = "gpt-6.3-astra"')
    expect(content).toContain('review_model = "gpt-6.3-astra"')
    expect(content).toContain('model_reasoning_effort = "high"')
    expect(content).toContain('model_catalog_json = "~/.codex/codex-models.json"')
    expect(content).not.toMatch(/model_catalog_url|api_key_model_discovery/)
  })

  it('preserves the legacy auth.json setup', () => {
    const files = openAICodexFiles('https://gateway.example.test/v1', { ...setup, authMode: 'legacy' }, false, t)
    const content = files[0].content
    expect(content).toContain('requires_openai_auth = true')
    expect(content).not.toMatch(/experimental_bearer_token|image_generation/)
    expect(JSON.parse(files.find(file => file.path.endsWith('auth.json'))!.content))
      .toEqual({ OPENAI_API_KEY: 'fixture-key' })
  })

  it('routes Ollama Cloud with the expected default model and provider label', () => {
    const files = routedCodexFiles('https://gateway.example.test/prefix/v1', 'ollama_cloud', setup, t)
    expect(files[0].content).toContain('SUB2API_API_KEY="fixture-key"')
    const content = files.find(file => file.language === 'toml')!.content
    expect(content).toContain('model = "gpt-oss:120b"')
    expect(content).toContain('name = "Sub2API Ollama Cloud"')
    expect(content).toContain('model_catalog_url = "https://gateway.example.test/prefix/v1/models"')
    expect(content).toContain('supports_websockets = false')
  })

  it.each(['claude', 'codex'] as const)('generates Ollama %s setup through the normal entry point', client => {
    const group = { platform: 'ollama_cloud', claudeCodeOnly: false, allowMessagesDispatch: false }
    expect(clientsFor(group)).toContain(client)
    const request: ConfigRequest = {
      group, client, shell: 'unix', apiKey: 'fixture-key',
      baseUrl: 'https://gateway.example.test/prefix/v1/',
      codexAuthMode: 'api-key', codexCatalog: { mode: 'remote', models: [] },
    }
    const files = buildConfigFiles(request, t)
    if (client === 'codex') {
      expect(files.find(file => file.language === 'toml')!.content).toContain('model = "gpt-oss:120b"')
    } else {
      expect(files[0].content).toContain('ANTHROPIC_BASE_URL="https://gateway.example.test/prefix"')
    }
  })
})

describe('OpenCode model catalog', () => {
  it('includes GPT-6.3 Astra in generated configuration and model choices', () => {
    const file = openCodeFile('openai', 'https://gateway.example.test/v1', 'fixture-key', t)
    const config = JSON.parse(file.content)
    const models = config.provider.openai.models
    expect(models['gpt-6.3-astra']).toEqual({
      name: 'GPT-6.3 Astra',
      limit: { context: 1050000, output: 128000 },
      options: { store: false },
      variants: { low: {}, medium: {}, high: {}, xhigh: {}, max: {} },
    })
    for (const model of ['gpt-6.2-sol', 'gpt-6.2-astra', 'gpt-6.1-sol']) {
      expect(models[model].limit).toEqual(models['gpt-6.3-astra'].limit)
      expect(models[model].variants).toEqual(models['gpt-6.3-astra'].variants)
    }
    expect(config.provider.openai.options).toEqual({ baseURL: 'https://gateway.example.test/v1', apiKey: 'fixture-key' })
    expect(getModelsByPlatform('openai')).toContain('gpt-6.3-astra')
    expect(getPresetMappingsByPlatform('openai')).toContainEqual(expect.objectContaining({ from: 'gpt-6.3-astra', to: 'gpt-6.3-astra' }))
  })
})
