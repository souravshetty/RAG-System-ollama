const { RecursiveCharacterTextSplitter } = require("langchain/text_splitter");

/**
 * Document Chunking Service
 * Handles intelligent text splitting with configurable parameters
 */
class DocumentChunkerService {
  constructor(options = {}) {
    this.chunkSize = options.chunkSize || 1000;
    this.chunkOverlap = options.chunkOverlap || 200;
    this.separators = options.separators || [
      "\n\n", // Paragraph breaks
      "\n",   // Line breaks
      ". ",   // Sentence endings
      "! ",   // Exclamation endings
      "? ",   // Question endings
      "; ",   // Semicolon breaks
      ", ",   // Comma breaks
      " ",    // Word breaks
      ""      // Character breaks
    ];
  }

  /**
   * Creates a text splitter with configured parameters
   * @returns {RecursiveCharacterTextSplitter} - Configured text splitter
   */
  createTextSplitter() {
    return new RecursiveCharacterTextSplitter({
      chunkSize: this.chunkSize,
      chunkOverlap: this.chunkOverlap,
      separators: this.separators,
      keepSeparator: true
    });
  }

  /**
   * Splits documents into chunks with enhanced metadata
   * @param {Array} documents - Array of document objects
   * @returns {Promise<Array>} - Array of chunked documents
   */
  async splitDocuments(documents) {
    try {
      console.log(`🔪 Splitting ${documents.length} pages into chunks...`);
      
      const splitter = this.createTextSplitter();
      const chunks = await splitter.splitDocuments(documents);

      // Enhance chunks with additional metadata
      const enhancedChunks = chunks.map((chunk, index) => ({
        ...chunk,
        metadata: {
          ...chunk.metadata,
          chunkIndex: index,
          chunkLength: chunk.pageContent.length,
          chunkWordCount: chunk.pageContent.split(/\s+/).length,
          processingTimestamp: new Date().toISOString()
        }
      }));

      console.log(`✅ Created ${enhancedChunks.length} chunks with average size: ${Math.round(enhancedChunks.reduce((sum, chunk) => sum + chunk.pageContent.length, 0) / enhancedChunks.length)} characters`);
      
      return enhancedChunks;
    } catch (error) {
      throw new Error(`Document chunking failed: ${error.message}`);
    }
  }

  /**
   * Analyzes chunk distribution for optimization
   * @param {Array} chunks - Array of chunked documents
   * @returns {Object} - Chunk analysis statistics
   */
  analyzeChunks(chunks) {
    const lengths = chunks.map(chunk => chunk.pageContent.length);
    const wordCounts = chunks.map(chunk => chunk.pageContent.split(/\s+/).length);

    return {
      totalChunks: chunks.length,
      averageLength: Math.round(lengths.reduce((sum, len) => sum + len, 0) / lengths.length),
      minLength: Math.min(...lengths),
      maxLength: Math.max(...lengths),
      averageWordCount: Math.round(wordCounts.reduce((sum, count) => sum + count, 0) / wordCounts.length),
      chunksUnderSize: lengths.filter(len => len < this.chunkSize * 0.5).length,
      chunksOverSize: lengths.filter(len => len > this.chunkSize * 1.5).length
    };
  }

  /**
   * Updates chunking parameters
   * @param {Object} newOptions - New chunking options
   */
  updateOptions(newOptions) {
    if (newOptions.chunkSize) this.chunkSize = newOptions.chunkSize;
    if (newOptions.chunkOverlap) this.chunkOverlap = newOptions.chunkOverlap;
    if (newOptions.separators) this.separators = newOptions.separators;
  }
}

module.exports = DocumentChunkerService;
