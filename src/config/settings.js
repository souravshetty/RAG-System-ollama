/**
 * Configuration Settings
 * Centralized configuration for the RAG system
 */
const config = {
  // PDF Processing Settings
  pdf: {
    maxFileSize: 50 * 1024 * 1024, // 50MB
    supportedFormats: ['.pdf'],
    validationEnabled: true
  },

  // Document Chunking Settings
  chunking: {
    chunkSize: 1000,
    chunkOverlap: 200,
    separators: [
      "\n\n", // Paragraph breaks
      "\n",   // Line breaks
      ". ",   // Sentence endings
      "! ",   // Exclamation endings
      "? ",   // Question endings
      "; ",   // Semicolon breaks
      ", ",   // Comma breaks
      " ",    // Word breaks
      ""      // Character breaks
    ]
  },

  // Vector Store Settings
  vectorStore: {
    embeddingModel: "mxbai-embed-large",
    defaultSearchResults: 3,
    maxSearchResults: 10,
    enableScoring: true
  },

  // Chat Interface Settings
  chat: {
    model: "mistral",
    temperature: 0.1,
    maxTokens: 512,
    conversationHistoryLimit: 10,
    enableHistory: true
  },

  // System Settings
  system: {
    debugMode: false,
    showProcessingTime: true,
    enableStatistics: true,
    autoSaveConversations: false
  },

  // UI/UX Settings
  ui: {
    showWelcomeMessage: true,
    showProgressIndicators: true,
    useEmojis: true,
    maxResponsePreview: 100
  }
};

/**
 * Validates configuration settings
 * @param {Object} customConfig - Custom configuration to validate
 * @returns {Object} - Validated configuration
 */
function validateConfig(customConfig = {}) {
  const validatedConfig = { ...config };

  // Validate chunking settings
  if (customConfig.chunking) {
    if (customConfig.chunking.chunkSize && customConfig.chunking.chunkSize > 0) {
      validatedConfig.chunking.chunkSize = customConfig.chunking.chunkSize;
    }
    if (customConfig.chunking.chunkOverlap && customConfig.chunking.chunkOverlap >= 0) {
      validatedConfig.chunking.chunkOverlap = customConfig.chunking.chunkOverlap;
    }
  }

  // Validate chat settings
  if (customConfig.chat) {
    if (customConfig.chat.temperature !== undefined && customConfig.chat.temperature >= 0 && customConfig.chat.temperature <= 2) {
      validatedConfig.chat.temperature = customConfig.chat.temperature;
    }
    if (customConfig.chat.maxTokens && customConfig.chat.maxTokens > 0) {
      validatedConfig.chat.maxTokens = customConfig.chat.maxTokens;
    }
  }

  return validatedConfig;
}

/**
 * Gets configuration for a specific module
 * @param {string} moduleName - Name of the module
 * @returns {Object} - Module configuration
 */
function getModuleConfig(moduleName) {
  return config[moduleName] || {};
}

/**
 * Updates configuration for a specific module
 * @param {string} moduleName - Name of the module
 * @param {Object} newConfig - New configuration values
 */
function updateModuleConfig(moduleName, newConfig) {
  if (config[moduleName]) {
    config[moduleName] = { ...config[moduleName], ...newConfig };
  }
}

/**
 * Resets configuration to defaults
 */
function resetConfig() {
  // Reset to original config
  Object.keys(config).forEach(key => {
    delete config[key];
  });
  Object.assign(config, require('./defaultConfig'));
}

module.exports = {
  config,
  validateConfig,
  getModuleConfig,
  updateModuleConfig,
  resetConfig
};
