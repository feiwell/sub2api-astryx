/**
 * Model tables of the OpenCode example configuration, copied line for line from the Vue dialog
 * (frontend/src/components/keys/UseKeyModal.vue, generateOpenCodeConfig). The tables are
 * serialized as written, so key order is part of the output.
 */

const solAstraOptions = {
  limit: { context: 1050000, output: 128000 },
  options: { store: false },
  variants: { low: {}, medium: {}, high: {}, xhigh: {}, max: {} },
}

export const openaiModels = {
  'gpt-6': {
    name: 'GPT-6 (Astra)',
    limit: {
      context: 1050000,
      output: 128000
    },
    options: {
      store: false
    },
    variants: {
      low: {},
      medium: {},
      high: {},
      xhigh: {},
      max: {}
    }
  },
  'gpt-6-astra': {
    name: 'GPT-6 Astra',
    limit: {
      context: 1050000,
      output: 128000
    },
    options: {
      store: false
    },
    variants: {
      low: {},
      medium: {},
      high: {},
      xhigh: {},
      max: {}
    }
  },
  'gpt-5.2': {
    name: 'GPT-5.2',
    limit: {
      context: 400000,
      output: 128000
    },
    options: {
      store: false
    },
    variants: {
      low: {},
      medium: {},
      high: {},
      xhigh: {}
    }
  },
  'gpt-5.6': {
    name: 'GPT-5.6 (Sol)',
    limit: {
      context: 1050000,
      output: 128000
    },
    options: {
      store: false
    },
    variants: {
      low: {},
      medium: {},
      high: {},
      xhigh: {},
      max: {}
    }
  },
  'gpt-6.1-terra': {
    name: 'GPT-6.1 Terra',
    limit: { context: 1050000, output: 128000 },
    options: { store: false },
    variants: { none: {}, low: {}, medium: {}, high: {}, xhigh: {}, max: {} }
  },
  'gpt-6.3-astra': { name: 'GPT-6.3 Astra', ...solAstraOptions },
  'gpt-6.2-sol': { name: 'GPT-6.2 Sol', ...solAstraOptions },
  'gpt-6.2-astra': { name: 'GPT-6.2 Astra', ...solAstraOptions },
  'gpt-6.1-sol': { name: 'GPT-6.1 Sol', ...solAstraOptions },
  'gpt-6-sol': {
    name: 'GPT-6 Sol',
    limit: {
      context: 1050000,
      output: 128000
    },
    options: {
      store: false
    },
    variants: {
      none: {},
      low: {},
      medium: {},
      high: {},
      xhigh: {},
      max: {}
    }
  },
  'gpt-5.6-sol': {
    name: 'GPT-5.6 Sol',
    limit: {
      context: 1050000,
      output: 128000
    },
    options: {
      store: false
    },
    variants: {
      low: {},
      medium: {},
      high: {},
      xhigh: {},
      max: {}
    }
  },
  'gpt-5.6-terra': {
    name: 'GPT-5.6 Terra',
    limit: {
      context: 1050000,
      output: 128000
    },
    options: {
      store: false
    },
    variants: {
      low: {},
      medium: {},
      high: {},
      xhigh: {},
      max: {}
    }
  },
  'gpt-6-luna': {
    name: 'GPT-6 Luna',
    limit: {
      context: 1050000,
      output: 128000
    },
    options: {
      store: false
    },
    variants: {
      none: {},
      low: {},
      medium: {},
      high: {},
      xhigh: {},
      max: {}
    }
  },
  'gpt-5.6-luna': {
    name: 'GPT-5.6 Luna',
    limit: {
      context: 1050000,
      output: 128000
    },
    options: {
      store: false
    },
    variants: {
      low: {},
      medium: {},
      high: {},
      xhigh: {},
      max: {}
    }
  },
  'gpt-5.5': {
    name: 'GPT-5.5',
    limit: {
      context: 1050000,
      output: 128000
    },
    options: {
      store: false
    },
    variants: {
      low: {},
      medium: {},
      high: {},
      xhigh: {}
    }
  },
  'gpt-5.4': {
    name: 'GPT-5.4',
    limit: {
      context: 1050000,
      output: 128000
    },
    options: {
      store: false
    },
    variants: {
      low: {},
      medium: {},
      high: {},
      xhigh: {}
    }
  },
  'gpt-5.4-mini': {
    name: 'GPT-5.4 Mini',
    limit: {
      context: 400000,
      output: 128000
    },
    options: {
      store: false
    },
    variants: {
      low: {},
      medium: {},
      high: {},
      xhigh: {}
    }
  },
  'gpt-5.3-codex-spark': {
    name: 'GPT-5.3 Codex Spark',
    limit: {
      context: 128000,
      output: 32000
    },
    options: {
      store: false
    },
    variants: {
      low: {},
      medium: {},
      high: {},
      xhigh: {}
    }
  },
  'codex-mini-latest': {
    name: 'Codex Mini',
    limit: {
      context: 200000,
      output: 100000
    },
    options: {
      store: false
    },
    variants: {
      low: {},
      medium: {},
      high: {}
    }
  }
}

export const geminiModels = {
  'gemini-2.0-flash': {
    name: 'Gemini 2.0 Flash',
    limit: {
      context: 1048576,
      output: 65536
    },
    modalities: {
      input: ['text', 'image', 'pdf'],
      output: ['text']
    }
  },
  'gemini-2.5-flash': {
    name: 'Gemini 2.5 Flash',
    limit: {
      context: 1048576,
      output: 65536
    },
    modalities: {
      input: ['text', 'image', 'pdf'],
      output: ['text']
    }
  },
  'gemini-2.5-pro': {
    name: 'Gemini 2.5 Pro',
    limit: {
      context: 2097152,
      output: 65536
    },
    modalities: {
      input: ['text', 'image', 'pdf'],
      output: ['text']
    },
    options: {
      thinking: {
        budgetTokens: 24576,
        type: 'enabled'
      }
    }
  },
  'gemini-3.5-flash': {
    name: 'Gemini 3.5 Flash',
    limit: {
      context: 1048576,
      output: 65536
    },
    modalities: {
      input: ['text', 'image', 'pdf'],
      output: ['text']
    }
  },
  'gemini-3-flash-preview': {
    name: 'Gemini 3 Flash Preview',
    limit: {
      context: 1048576,
      output: 65536
    },
    modalities: {
      input: ['text', 'image', 'pdf'],
      output: ['text']
    }
  },
  'gemini-3-pro-preview': {
    name: 'Gemini 3 Pro Preview',
    limit: {
      context: 1048576,
      output: 65536
    },
    modalities: {
      input: ['text', 'image', 'pdf'],
      output: ['text']
    },
    options: {
      thinking: {
        budgetTokens: 24576,
        type: 'enabled'
      }
    }
  },
  'gemini-3.1-pro-preview': {
    name: 'Gemini 3.1 Pro Preview',
    limit: {
      context: 1048576,
      output: 65536
    },
    modalities: {
      input: ['text', 'image', 'pdf'],
      output: ['text']
    },
    options: {
      thinking: {
        budgetTokens: 24576,
        type: 'enabled'
      }
    }
  }
}

export const antigravityGeminiModels = {
  'gemini-2.5-flash': {
    name: 'Gemini 2.5 Flash',
    limit: {
      context: 1048576,
      output: 65536
    },
    modalities: {
      input: ['text', 'image', 'pdf'],
      output: ['text']
    },
    options: {
      thinking: {
        budgetTokens: 24576,
        type: 'disable'
      }
    }
  },
  'gemini-2.5-flash-lite': {
    name: 'Gemini 2.5 Flash Lite',
    limit: {
      context: 1048576,
      output: 65536
    },
    modalities: {
      input: ['text', 'image', 'pdf'],
      output: ['text']
    },
    options: {
      thinking: {
        budgetTokens: 24576,
        type: 'enabled'
      }
    }
  },
  'gemini-2.5-flash-thinking': {
    name: 'Gemini 2.5 Flash (Thinking)',
    limit: {
      context: 1048576,
      output: 65536
    },
    modalities: {
      input: ['text', 'image', 'pdf'],
      output: ['text']
    },
    options: {
      thinking: {
        budgetTokens: 24576,
        type: 'enabled'
      }
    }
  },
  'gemini-3-flash': {
    name: 'Gemini 3 Flash',
    limit: {
      context: 1048576,
      output: 65536
    },
    modalities: {
      input: ['text', 'image', 'pdf'],
      output: ['text']
    },
    options: {
      thinking: {
        budgetTokens: 24576,
        type: 'enabled'
      }
    }
  },
  'gemini-3.1-pro-low': {
    name: 'Gemini 3.1 Pro Low',
    limit: {
      context: 1048576,
      output: 65536
    },
    modalities: {
      input: ['text', 'image', 'pdf'],
      output: ['text']
    },
    options: {
      thinking: {
        budgetTokens: 24576,
        type: 'enabled'
      }
    }
  },
  'gemini-3.1-pro-high': {
    name: 'Gemini 3.1 Pro High',
    limit: {
      context: 1048576,
      output: 65536
    },
    modalities: {
      input: ['text', 'image', 'pdf'],
      output: ['text']
    },
    options: {
      thinking: {
        budgetTokens: 24576,
        type: 'enabled'
      }
    }
  },
  'gemini-2.5-flash-image': {
    name: 'Gemini 2.5 Flash Image',
    limit: {
      context: 1048576,
      output: 65536
    },
    modalities: {
      input: ['text', 'image'],
      output: ['image']
    },
    options: {
      thinking: {
        budgetTokens: 24576,
        type: 'enabled'
      }
    }
  },
  'gemini-3.1-flash-image': {
    name: 'Gemini 3.1 Flash Image',
    limit: {
      context: 1048576,
      output: 65536
    },
    modalities: {
      input: ['text', 'image'],
      output: ['image']
    },
    options: {
      thinking: {
        budgetTokens: 24576,
        type: 'enabled'
      }
    }
  }
}

export const antigravityClaudeModels = {
  'claude-fable-5-1': {
    name: 'Claude Fable 5.1',
    limit: {
      context: 1048576,
      output: 128000
    },
    modalities: {
      input: ['text', 'image', 'pdf'],
      output: ['text']
    },
    options: {
      thinking: {
        type: 'adaptive'
      }
    }
  },
  'claude-fable-5': {
    name: 'Claude Fable 5',
    limit: {
      context: 1048576,
      output: 128000
    },
    modalities: {
      input: ['text', 'image', 'pdf'],
      output: ['text']
    },
    options: {
      thinking: {
        type: 'adaptive'
      }
    }
  },
  'claude-opus-4-6-thinking': {
    name: 'Claude 4.6 Opus (Thinking)',
    limit: {
      context: 200000,
      output: 128000
    },
    modalities: {
      input: ['text', 'image', 'pdf'],
      output: ['text']
    },
    options: {
      thinking: {
        budgetTokens: 24576,
        type: 'enabled'
      }
    }
  },
  'claude-sonnet-4-6': {
    name: 'Claude 4.6 Sonnet',
    limit: {
      context: 200000,
      output: 64000
    },
    modalities: {
      input: ['text', 'image', 'pdf'],
      output: ['text']
    },
    options: {
      thinking: {
        budgetTokens: 24576,
        type: 'enabled'
      }
    }
  }
}

// Context windows follow the Grok Build sample (docs.x.ai/build/settings) where known.
// Image and video models are served on the media endpoints and are not part of this list.
export const grokModels = {
  'grok-4.5': {
    name: 'Grok 4.5',
    limit: { context: 500000, output: 64000 }
  },
  'grok-build-0.1': {
    name: 'Grok Build 0.1',
    limit: { context: 256000, output: 64000 }
  },
  'grok-4.20-multi-agent-0309': {
    name: 'Grok 4.20 Multi Agent (text / web_search)',
    limit: { context: 1000000, output: 64000 }
  },
  'grok-4.3': {
    name: 'Grok 4.3',
    limit: { context: 1000000, output: 64000 }
  },
  'grok-composer-2.5-fast': {
    name: 'Grok Composer 2.5 Fast',
    limit: { context: 500000, output: 64000 }
  }
}

// Mythos requires an eligible Anthropic account; configuration does not grant access.
export const anthropicModels = {
  'claude-fable-5-2': {
    name: 'Claude Fable 5.2',
    limit: { context: 1000000, output: 128000 },
    modalities: { input: ['text', 'image', 'pdf'], output: ['text'] },
    options: { thinking: { type: 'adaptive' }, effort: 'high' },
    variants: {
      low: { effort: 'low' },
      medium: { effort: 'medium' },
      high: { effort: 'high' },
      xhigh: { effort: 'xhigh' },
      max: { effort: 'max' }
    }
  },
  'claude-mythos-5-2': {
    name: 'Claude Mythos 5.2',
    limit: { context: 1000000, output: 128000 },
    modalities: { input: ['text', 'image', 'pdf'], output: ['text'] },
    options: { thinking: { type: 'adaptive' }, effort: 'high' },
    variants: {
      low: { effort: 'low' },
      medium: { effort: 'medium' },
      high: { effort: 'high' },
      xhigh: { effort: 'xhigh' },
      max: { effort: 'max' }
    }
  },
  'claude-opus-5-5': {
    name: 'Claude Opus 5.5',
    limit: { context: 1000000, output: 128000 },
    modalities: { input: ['text', 'image', 'pdf'], output: ['text'] },
    options: { thinking: { type: 'adaptive' }, effort: 'medium' },
    variants: {
      low: { effort: 'low' },
      medium: { effort: 'medium' },
      high: { effort: 'high' },
      xhigh: { effort: 'xhigh' },
      max: { effort: 'max' }
    }
  },
  'claude-sonnet-5-5': {
    name: 'Claude Sonnet 5.5',
    limit: { context: 1000000, output: 128000 },
    modalities: { input: ['text', 'image', 'pdf'], output: ['text'] },
    options: { thinking: { type: 'adaptive' }, effort: 'high' },
    variants: {
      low: { effort: 'low' },
      medium: { effort: 'medium' },
      high: { effort: 'high' },
      xhigh: { effort: 'xhigh' },
      max: { effort: 'max' }
    }
  }
}
