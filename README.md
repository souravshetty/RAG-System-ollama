# PDF RAG Chat System

An enhanced Retrieval-Augmented Generation (RAG) system for processing PDF documents and providing interactive Q&A capabilities.

## Features

- 📄 **PDF Processing**: Load and validate PDF documents with comprehensive error handling
- 🔪 **Intelligent Chunking**: Split documents into optimized chunks with configurable parameters
- 🧠 **Vector Storage**: Create embeddings using Ollama models for semantic search
- 💬 **Interactive Chat**: Natural language Q&A interface with conversation history
- ⚙️ **Configurable**: Flexible configuration system for all components
- 📊 **Analytics**: Detailed processing statistics and performance metrics
- 🎨 **Enhanced UX**: Rich console interface with progress indicators and emojis

## Prerequisites

- Node.js (v16 or higher)
- Ollama installed and running locally
- Required Ollama models:
  - `mxbai-embed-large` (for embeddings)
  - `mistral` (for chat responses)

## Installation

1. Clone or download the project
2. Install dependencies:
   ```bash
   npm install
   ```

3. Install and start Ollama:
   ```bash
   # Install Ollama (visit https://ollama.ai for installation instructions)
   # Pull required models
   ollama pull mxbai-embed-large
   ollama pull mistral
   ```

## Usage

1. Start the application:
   ```bash
   npm start
   ```

2. Enter the path to your PDF file when prompted

3. Wait for the system to process the document (loading, chunking, and embedding)

4. Start asking questions about the PDF content

5. Type `/bye` to exit

## Available Commands

- `/bye` - Exit the program
- `/help` - Show help information
- `/stats` - Display system statistics
- `/history` - Show recent conversation history
- `/clear` - Clear conversation history

## Configuration

The system uses a centralized configuration system located in `src/config/settings.js`. You can modify:

- **Chunking parameters**: Size, overlap, separators
- **Vector store settings**: Embedding model, search results
- **Chat interface**: Model, temperature, token limits
- **System behavior**: Debug mode, logging levels

## Architecture

The system follows a modular architecture with separate services:

- **PDFProcessorService**: Handles PDF loading and validation
- **DocumentChunkerService**: Manages text splitting and chunking
- **VectorStoreService**: Creates and manages vector embeddings
- **ChatInterfaceService**: Handles user interaction and response generation

## Error Handling

The system includes comprehensive error handling for:
- Invalid file paths and formats
- PDF processing errors
- Model loading failures
- Network connectivity issues
- Memory management

## Performance Features

- Progress indicators for long-running operations
- Processing time measurements
- Memory-efficient chunking
- Optimized vector search
- Conversation history management

## Testing

To test the system, you can use any PDF file. For example, try with "The Three Musketeers" PDF as suggested in the assignment.

## Troubleshooting

1. **Ollama not running**: Ensure Ollama is installed and running
2. **Model not found**: Pull the required models using `ollama pull <model-name>`
3. **Memory issues**: Reduce chunk size in configuration for large documents
4. **Slow performance**: Consider using a more powerful machine or reducing document size

## License

MIT License - Educational Use
