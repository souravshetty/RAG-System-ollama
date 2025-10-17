const { MemoryVectorStore } = require("langchain/vectorstores/memory");
const { OllamaEmbeddings } = require("@langchain/ollama");

/**
 * Vector Store Service
 * Manages document embeddings and similarity search with enhanced functionality
 */
class VectorStoreService {
  constructor(options = {}) {
    this.embeddingModel = options.embeddingModel || "mxbai-embed-large";
    this.vectorStore = null;
    this.embeddings = null;
    this.documentCount = 0;
    this.isInitialized = false;
  }

  /**
   * Initializes the vector store with embedding model
   * @returns {Promise<void>}
   */
  async initialize() {
    try {
      console.log(`🧠 Initializing embeddings with model: ${this.embeddingModel}`);
      
      this.embeddings = new OllamaEmbeddings({ 
        model: this.embeddingModel,
        requestOptions: {
          useMMap: true,
          numThread: 4
        }
      });

      this.isInitialized = true;
      console.log("✅ Embeddings initialized successfully");
    } catch (error) {
      throw new Error(`Vector store initialization failed: ${error.message}`);
    }
  }

  /**
   * Creates vector store from documents
   * @param {Array} chunks - Array of document chunks
   * @returns {Promise<void>}
   */
  async createVectorStore(chunks) {
    try {
      if (!this.isInitialized) {
        await this.initialize();
      }

      console.log(`🔍 Generating embeddings for ${chunks.length} chunks...`);
      
      this.vectorStore = await MemoryVectorStore.fromDocuments(
        chunks, 
        this.embeddings
      );

      this.documentCount = chunks.length;
      console.log(`✅ Vector store created with ${this.documentCount} embedded documents`);
    } catch (error) {
      throw new Error(`Vector store creation failed: ${error.message}`);
    }
  }

  /**
   * Performs similarity search with enhanced filtering
   * @param {string} query - Search query
   * @param {number} k - Number of results to return
   * @param {Object} filter - Optional metadata filter
   * @returns {Promise<Array>} - Array of similar documents
   */
  async similaritySearch(query, k = 3, filter = null) {
    try {
      if (!this.vectorStore) {
        throw new Error("Vector store not initialized. Please load documents first.");
      }

      const searchOptions = {
        k: Math.min(k, this.documentCount),
        filter: filter
      };

      const results = await this.vectorStore.similaritySearch(query, searchOptions.k, searchOptions.filter);
      
      return results.map((doc, index) => ({
        ...doc,
        relevanceScore: this.calculateRelevanceScore(doc, query),
        resultIndex: index
      }));
    } catch (error) {
      throw new Error(`Similarity search failed: ${error.message}`);
    }
  }

  /**
   * Performs similarity search with scores
   * @param {string} query - Search query
   * @param {number} k - Number of results to return
   * @returns {Promise<Array>} - Array of documents with similarity scores
   */
  async similaritySearchWithScore(query, k = 3) {
    try {
      if (!this.vectorStore) {
        throw new Error("Vector store not initialized. Please load documents first.");
      }

      const results = await this.vectorStore.similaritySearchWithScore(query, Math.min(k, this.documentCount));
      
      return results.map(([doc, score], index) => ({
        ...doc,
        similarityScore: score,
        resultIndex: index
      }));
    } catch (error) {
      throw new Error(`Similarity search with scores failed: ${error.message}`);
    }
  }

  /**
   * Calculates a simple relevance score based on content overlap
   * @param {Object} document - Document object
   * @param {string} query - Search query
   * @returns {number} - Relevance score (0-1)
   */
  calculateRelevanceScore(document, query) {
    const queryWords = query.toLowerCase().split(/\s+/);
    const contentWords = document.pageContent.toLowerCase().split(/\s+/);
    
    const matchingWords = queryWords.filter(word => 
      contentWords.some(contentWord => contentWord.includes(word))
    );
    
    return matchingWords.length / queryWords.length;
  }

  /**
   * Gets vector store statistics
   * @returns {Object} - Store statistics
   */
  getStoreStats() {
    return {
      isInitialized: this.isInitialized,
      documentCount: this.documentCount,
      embeddingModel: this.embeddingModel,
      hasVectorStore: !!this.vectorStore
    };
  }

  /**
   * Clears the vector store
   */
  clearStore() {
    this.vectorStore = null;
    this.documentCount = 0;
    console.log("🗑️ Vector store cleared");
  }
}

module.exports = VectorStoreService;
