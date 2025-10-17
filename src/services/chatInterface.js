const { Ollama } = require("@langchain/ollama");
const readlineSync = require("readline-sync");

/**
 * Chat Interface Service
 * Handles user interaction and conversation management
 */
class ChatInterfaceService {
  constructor(options = {}) {
    this.chatModel = options.chatModel || "mistral";
    this.temperature = options.temperature || 0.1;
    this.maxTokens = options.maxTokens || 512;
    this.llm = null;
    this.conversationHistory = [];
    this.isInitialized = false;
  }

  /**
   * Initializes the chat model
   * @returns {Promise<void>}
   */
  async initialize() {
    try {
      console.log(`🤖 Initializing chat model: ${this.chatModel}`);
      
      this.llm = new Ollama({
        model: this.chatModel,
        temperature: this.temperature,
        options: {
          num_predict: this.maxTokens,
          top_p: 0.9,
          repeat_penalty: 1.1
        }
      });

      this.isInitialized = true;
      console.log("✅ Chat model initialized successfully");
    } catch (error) {
      throw new Error(`Chat model initialization failed: ${error.message}`);
    }
  }

  /**
   * Generates a response using retrieved context
   * @param {string} question - User's question
   * @param {Array} relevantChunks - Retrieved document chunks
   * @returns {Promise<string>} - Generated response
   */
  async generateResponse(question, relevantChunks) {
    try {
      if (!this.isInitialized) {
        await this.initialize();
      }

      // Combine context from relevant chunks
      const context = relevantChunks
        .map((chunk, index) => `[Context ${index + 1}]: ${chunk.pageContent}`)
        .join('\n\n');

      // Create enhanced prompt with conversation history
      const prompt = this.createEnhancedPrompt(question, context);
      
      const response = await this.llm.invoke(prompt);
      
      // Store conversation turn
      this.conversationHistory.push({
        question,
        context: relevantChunks.map(chunk => chunk.pageContent),
        response: response,
        timestamp: new Date().toISOString()
      });

      return response;
    } catch (error) {
      throw new Error(`Response generation failed: ${error.message}`);
    }
  }

  /**
   * Creates an enhanced prompt with context and conversation history
   * @param {string} question - User's question
   * @param {string} context - Retrieved context
   * @returns {string} - Formatted prompt
   */
  createEnhancedPrompt(question, context) {
    const systemInstructions = `You are a helpful AI assistant that answers questions based on the provided context from a PDF document. 
Follow these guidelines:
1. Answer ONLY using the information provided in the context
2. If the context doesn't contain enough information, say so clearly
3. Be concise but comprehensive
4. Cite relevant parts of the context when possible
5. If asked about something not in the context, politely explain that you can only answer based on the provided document`;

    const recentHistory = this.getRecentConversationHistory(3);
    const historyContext = recentHistory.length > 0 
      ? `\n\nRecent conversation context:\n${recentHistory.map(turn => `Q: ${turn.question}\nA: ${turn.response}`).join('\n\n')}`
      : '';

    return `${systemInstructions}

${historyContext}

Document Context:
${context}

Question: ${question}

Answer:`;
  }

  /**
   * Gets recent conversation history for context
   * @param {number} limit - Number of recent turns to include
   * @returns {Array} - Recent conversation turns
   */
  getRecentConversationHistory(limit = 3) {
    return this.conversationHistory.slice(-limit);
  }

  /**
   * Prompts user for input with enhanced UX
   * @param {string} prompt - Input prompt
   * @returns {string} - User input
   */
  promptUser(prompt = "Ask your question") {
    return readlineSync.question(`\n💬 ${prompt}: `).trim();
  }

  /**
   * Displays a formatted response
   * @param {string} response - Response to display
   * @param {Object} metadata - Optional response metadata
   */
  displayResponse(response, metadata = {}) {
    console.log("\n" + "=".repeat(60));
    console.log("🤖 AI Response:");
    console.log("=".repeat(60));
    console.log(response);
    
    if (metadata.contextCount) {
      console.log(`\n📚 Based on ${metadata.contextCount} relevant document sections`);
    }
    
    if (metadata.processingTime) {
      console.log(`⏱️ Response time: ${metadata.processingTime}ms`);
    }
    
    console.log("=".repeat(60) + "\n");
  }

  /**
   * Displays welcome message and instructions
   */
  displayWelcomeMessage() {
    console.log("\n" + "🎉".repeat(20));
    console.log("📖 PDF RAG Chat System - Ready for Questions!");
    console.log("🎉".repeat(20));
    console.log("\n📋 Instructions:");
    console.log("• Ask questions about the PDF content");
    console.log("• Type '/bye' to exit the program");
    console.log("• Type '/help' for more options");
    console.log("• Type '/stats' to see conversation statistics");
    console.log("\n" + "=".repeat(60) + "\n");
  }

  /**
   * Displays help information
   */
  displayHelp() {
    console.log("\n📖 Available Commands:");
    console.log("• /bye - Exit the program");
    console.log("• /help - Show this help message");
    console.log("• /stats - Show conversation statistics");
    console.log("• /clear - Clear conversation history");
    console.log("• /history - Show recent conversation history");
    console.log("\n💡 Tips:");
    console.log("• Ask specific questions for better answers");
    console.log("• Reference page numbers if mentioned in the document");
    console.log("• Try rephrasing questions if you don't get good results");
  }

  /**
   * Displays conversation statistics
   */
  displayStats() {
    const totalQuestions = this.conversationHistory.length;
    const avgResponseLength = totalQuestions > 0 
      ? Math.round(this.conversationHistory.reduce((sum, turn) => sum + turn.response.length, 0) / totalQuestions)
      : 0;

    console.log("\n📊 Conversation Statistics:");
    console.log(`• Total questions asked: ${totalQuestions}`);
    console.log(`• Average response length: ${avgResponseLength} characters`);
    console.log(`• Chat model: ${this.chatModel}`);
    console.log(`• Temperature: ${this.temperature}`);
  }

  /**
   * Displays recent conversation history
   */
  displayHistory() {
    if (this.conversationHistory.length === 0) {
      console.log("\n📝 No conversation history yet.");
      return;
    }

    console.log("\n📝 Recent Conversation History:");
    console.log("-".repeat(50));
    
    this.conversationHistory.slice(-5).forEach((turn, index) => {
      console.log(`\n${index + 1}. Q: ${turn.question}`);
      console.log(`   A: ${turn.response.substring(0, 100)}${turn.response.length > 100 ? '...' : ''}`);
    });
  }

  /**
   * Clears conversation history
   */
  clearHistory() {
    this.conversationHistory = [];
    console.log("\n🗑️ Conversation history cleared.");
  }

  /**
   * Gets conversation statistics
   * @returns {Object} - Statistics object
   */
  getStats() {
    return {
      totalQuestions: this.conversationHistory.length,
      isInitialized: this.isInitialized,
      chatModel: this.chatModel,
      temperature: this.temperature
    };
  }
}

module.exports = ChatInterfaceService;
