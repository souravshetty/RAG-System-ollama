const path = require("path");
const readlineSync = require("readline-sync");

// Import services
const PDFProcessorService = require("./services/pdfProcessor");
const DocumentChunkerService = require("./services/documentChunker");
const VectorStoreService = require("./services/vectorStore");
const ChatInterfaceService = require("./services/chatInterface");

// Import utilities
const { logger } = require("./utils/logger");
const { config } = require("./config/settings");

/**
 * Enhanced PDF RAG Chat Application
 * Main orchestrator for the RAG system with improved architecture
 */
class PDFRAGApplication {
  constructor() {
    this.pdfProcessor = new PDFProcessorService();
    this.documentChunker = new DocumentChunkerService(config.chunking);
    this.vectorStore = new VectorStoreService(config.vectorStore);
    this.chatInterface = new ChatInterfaceService(config.chat);
    
    this.isInitialized = false;
    this.currentDocument = null;
    this.processingStartTime = null;
  }

  /**
   * Initializes the application and all services
   * @returns {Promise<void>}
   */
  async initialize() {
    try {
      logger.info("🚀 Initializing PDF RAG Chat System...");
      this.processingStartTime = Date.now();

      // Initialize chat interface
      await this.chatInterface.initialize();
      
      this.isInitialized = true;
      logger.info("✅ Application initialized successfully");
    } catch (error) {
      logger.error("❌ Application initialization failed", { error: error.message });
      throw error;
    }
  }

  /**
   * Main application entry point
   * @returns {Promise<void>}
   */
  async run() {
    try {
      await this.initialize();
      
      // Get PDF file path from user
      const pdfPath = this.getPDFPathFromUser();
      
      // Process PDF document
      await this.processPDFDocument(pdfPath);
      
      // Start interactive chat session
      await this.startChatSession();
      
    } catch (error) {
      logger.error("💥 Application error", { error: error.message });
      console.error("\n❌ An error occurred:", error.message);
      process.exit(1);
    }
  }

  /**
   * Gets PDF file path from user with validation
   * @returns {string} - Valid PDF file path
   */
  getPDFPathFromUser() {
    console.log("\n" + "📖".repeat(20));
    console.log("🔍 PDF RAG Chat System - Document Processor");
    console.log("📖".repeat(20));
    
    let pdfPath;
    let isValidPath = false;
    let attempts = 0;
    const maxAttempts = 3;

    while (!isValidPath && attempts < maxAttempts) {
      pdfPath = readlineSync.question("\n📄 Please enter the path to your PDF file: ").trim();
      
      if (!pdfPath) {
        console.log("❌ Please provide a file path.");
        attempts++;
        continue;
      }

      try {
        // Basic path validation
        const resolvedPath = path.resolve(pdfPath);
        if (!resolvedPath.toLowerCase().endsWith('.pdf')) {
          throw new Error("File must have a .pdf extension");
        }
        
        isValidPath = true;
        console.log(`✅ PDF file path accepted: ${resolvedPath}`);
      } catch (error) {
        console.log(`❌ Invalid path: ${error.message}`);
        attempts++;
        
        if (attempts < maxAttempts) {
          console.log(`🔄 Please try again. (${maxAttempts - attempts} attempts remaining)`);
        }
      }
    }

    if (!isValidPath) {
      throw new Error("Failed to get valid PDF path after multiple attempts");
    }

    return pdfPath;
  }

  /**
   * Processes the PDF document through the complete pipeline
   * @param {string} pdfPath - Path to the PDF file
   * @returns {Promise<void>}
   */
  async processPDFDocument(pdfPath) {
    try {
      logger.info("📚 Starting PDF processing pipeline...");
      
      // Step 1: Load PDF document
      const documents = await this.pdfProcessor.loadPDFDocument(pdfPath);
      this.currentDocument = documents;
      
      // Display PDF metadata
      const metadata = this.pdfProcessor.getPDFMetadata(documents);
      this.displayPDFMetadata(metadata);
      
      // Step 2: Split documents into chunks
      const chunks = await this.documentChunker.splitDocuments(documents);
      
      // Display chunking analysis
      const chunkAnalysis = this.documentChunker.analyzeChunks(chunks);
      this.displayChunkAnalysis(chunkAnalysis);
      
      // Step 3: Create vector store
      await this.vectorStore.createVectorStore(chunks);
      
      // Display processing completion
      const processingTime = Date.now() - this.processingStartTime;
      logger.logProcessingTime("PDF processing pipeline", this.processingStartTime);
      
      console.log("\n🎉 PDF processing completed successfully!");
      console.log(`⏱️ Total processing time: ${processingTime}ms`);
      
    } catch (error) {
      logger.error("PDF processing failed", { error: error.message });
      throw new Error(`PDF processing failed: ${error.message}`);
    }
  }

  /**
   * Displays PDF metadata information
   * @param {Object} metadata - PDF metadata
   */
  displayPDFMetadata(metadata) {
    console.log("\n📊 Document Information:");
    console.log("-".repeat(40));
    console.log(`📄 Total Pages: ${metadata.totalPages}`);
    console.log(`📝 Total Characters: ${metadata.totalCharacters.toLocaleString()}`);
    console.log(`📏 Average Page Length: ${metadata.averagePageLength} characters`);
    console.log(`⏰ Estimated Reading Time: ${metadata.estimatedReadingTime} minutes`);
  }

  /**
   * Displays chunking analysis information
   * @param {Object} analysis - Chunk analysis data
   */
  displayChunkAnalysis(analysis) {
    console.log("\n🔪 Chunking Analysis:");
    console.log("-".repeat(40));
    console.log(`📦 Total Chunks: ${analysis.totalChunks}`);
    console.log(`📏 Average Length: ${analysis.averageLength} characters`);
    console.log(`📊 Length Range: ${analysis.minLength} - ${analysis.maxLength} characters`);
    console.log(`📝 Average Words: ${analysis.averageWordCount} words`);
    console.log(`⚠️ Under-sized chunks: ${analysis.chunksUnderSize}`);
    console.log(`⚠️ Over-sized chunks: ${analysis.chunksOverSize}`);
  }

  /**
   * Starts the interactive chat session
   * @returns {Promise<void>}
   */
  async startChatSession() {
    try {
      // Display welcome message
      this.chatInterface.displayWelcomeMessage();
      
      // Main chat loop
      while (true) {
        const userInput = this.chatInterface.promptUser();
        
        // Handle special commands
        if (this.handleSpecialCommands(userInput)) {
          continue;
        }
        
        // Process regular question
        if (userInput) {
          await this.processUserQuestion(userInput);
        }
      }
      
    } catch (error) {
      logger.error("Chat session error", { error: error.message });
      throw error;
    }
  }

  /**
   * Handles special commands
   * @param {string} input - User input
   * @returns {boolean} - True if command was handled
   */
  handleSpecialCommands(input) {
    const command = input.toLowerCase().trim();
    
    switch (command) {
      case '/bye':
        this.handleExit();
        return true;
        
      case '/help':
        this.chatInterface.displayHelp();
        return true;
        
      case '/stats':
        this.displaySystemStats();
        return true;
        
      case '/history':
        this.chatInterface.displayHistory();
        return true;
        
      case '/clear':
        this.chatInterface.clearHistory();
        return true;
        
      default:
        return false;
    }
  }

  /**
   * Processes a user question and generates response
   * @param {string} question - User's question
   * @returns {Promise<void>}
   */
  async processUserQuestion(question) {
    try {
      const startTime = Date.now();
      
      // Perform similarity search
      const relevantChunks = await this.vectorStore.similaritySearch(question, config.vectorStore.defaultSearchResults);
      
      if (relevantChunks.length === 0) {
        console.log("\n🤔 No relevant information found in the document for your question.");
        return;
      }
      
      // Generate response
      const response = await this.chatInterface.generateResponse(question, relevantChunks);
      
      // Display response with metadata
      const processingTime = Date.now() - startTime;
      this.chatInterface.displayResponse(response, {
        contextCount: relevantChunks.length,
        processingTime: processingTime
      });
      
    } catch (error) {
      logger.error("Question processing failed", { error: error.message });
      console.log("\n❌ Sorry, I encountered an error processing your question. Please try again.");
    }
  }

  /**
   * Displays comprehensive system statistics
   */
  displaySystemStats() {
    console.log("\n📊 System Statistics:");
    console.log("=".repeat(50));
    
    // Document stats
    if (this.currentDocument) {
      const docMetadata = this.pdfProcessor.getPDFMetadata(this.currentDocument);
      console.log(`📄 Document: ${docMetadata.totalPages} pages, ${docMetadata.totalCharacters.toLocaleString()} characters`);
    }
    
    // Vector store stats
    const vectorStats = this.vectorStore.getStoreStats();
    console.log(`🧠 Vector Store: ${vectorStats.documentCount} embedded chunks`);
    console.log(`🤖 Embedding Model: ${vectorStats.embeddingModel}`);
    
    // Chat stats
    const chatStats = this.chatInterface.getStats();
    console.log(`💬 Chat Model: ${chatStats.chatModel}`);
    console.log(`📝 Questions Asked: ${chatStats.totalQuestions}`);
    
    // Configuration
    console.log(`⚙️ Chunk Size: ${config.chunking.chunkSize}`);
    console.log(`🔗 Chunk Overlap: ${config.chunking.chunkOverlap}`);
    console.log(`🌡️ Temperature: ${config.chat.temperature}`);
  }

  /**
   * Handles application exit
   */
  handleExit() {
    const totalTime = Date.now() - this.processingStartTime;
    const chatStats = this.chatInterface.getStats();
    
    console.log("\n" + "👋".repeat(20));
    console.log("🎉 Thank you for using PDF RAG Chat System!");
    console.log("👋".repeat(20));
    console.log(`📊 Session Summary:`);
    console.log(`• Questions asked: ${chatStats.totalQuestions}`);
    console.log(`• Total session time: ${Math.round(totalTime / 1000)}s`);
    console.log(`• Document processed: ${this.currentDocument ? this.currentDocument.length : 0} pages`);
    console.log("\n🌟 Have a great day! Goodbye! 🌟\n");
    
    process.exit(0);
  }
}

/**
 * Application entry point
 */
async function main() {
  const app = new PDFRAGApplication();
  await app.run();
}

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error("Uncaught Exception", { error: error.message, stack: error.stack });
  console.error("\n💥 Unexpected error occurred:", error.message);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error("Unhandled Rejection", { reason: reason, promise: promise });
  console.error("\n💥 Unhandled promise rejection:", reason);
  process.exit(1);
});

// Start the application
if (require.main === module) {
  main().catch((error) => {
    logger.error("Application startup failed", { error: error.message });
    console.error("\n💥 Failed to start application:", error.message);
    process.exit(1);
  });
}

module.exports = PDFRAGApplication;
