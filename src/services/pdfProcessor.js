const { PDFLoader } = require("@langchain/community/document_loaders/fs/pdf");
const path = require("path");
const fs = require("fs");

/**
 * PDF Processing Service
 * Handles PDF loading and validation with enhanced error handling
 */
class PDFProcessorService {
  constructor() {
    this.supportedFormats = ['.pdf'];
  }

  /**
   * Validates if the provided path is a valid PDF file
   * @param {string} filePath - Path to the PDF file
   * @returns {Promise<boolean>} - True if valid PDF, false otherwise
   */
  async validatePDFFile(filePath) {
    try {
      const resolvedPath = path.resolve(filePath);
      
      // Check if file exists
      if (!fs.existsSync(resolvedPath)) {
        throw new Error(`File not found: ${resolvedPath}`);
      }

      // Check file extension
      const ext = path.extname(resolvedPath).toLowerCase();
      if (!this.supportedFormats.includes(ext)) {
        throw new Error(`Unsupported file format. Expected: ${this.supportedFormats.join(', ')}`);
      }

      // Check file size (optional - prevent extremely large files)
      const stats = fs.statSync(resolvedPath);
      const maxSize = 50 * 1024 * 1024; // 50MB limit
      if (stats.size > maxSize) {
        throw new Error(`File too large. Maximum size allowed: ${maxSize / (1024 * 1024)}MB`);
      }

      return true;
    } catch (error) {
      throw new Error(`PDF validation failed: ${error.message}`);
    }
  }

  /**
   * Loads and processes PDF document
   * @param {string} filePath - Path to the PDF file
   * @returns {Promise<Array>} - Array of document objects
   */
  async loadPDFDocument(filePath) {
    try {
      console.log(`📄 Loading PDF from: ${filePath}`);
      
      await this.validatePDFFile(filePath);
      
      const resolvedPath = path.resolve(filePath);
      const loader = new PDFLoader(resolvedPath, {
        splitPages: true,
        pdfjs: () => import('pdfjs-dist/legacy/build/pdf.js')
      });

      const documents = await loader.load();
      
      if (!documents || documents.length === 0) {
        throw new Error('No content found in PDF file');
      }

      console.log(`✅ Successfully loaded ${documents.length} pages from PDF`);
      return documents;
    } catch (error) {
      throw new Error(`PDF loading failed: ${error.message}`);
    }
  }

  /**
   * Gets basic information about the PDF
   * @param {Array} documents - Array of document objects
   * @returns {Object} - PDF metadata
   */
  getPDFMetadata(documents) {
    const totalPages = documents.length;
    const totalCharacters = documents.reduce((sum, doc) => sum + doc.pageContent.length, 0);
    const averagePageLength = Math.round(totalCharacters / totalPages);

    return {
      totalPages,
      totalCharacters,
      averagePageLength,
      estimatedReadingTime: Math.ceil(totalCharacters / 1000) // Rough estimate: 1000 chars per minute
    };
  }
}

module.exports = PDFProcessorService;
