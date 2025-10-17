/**
 * Enhanced Logging Utility
 * Provides structured logging with different levels and formatting
 */
class Logger {
  constructor(options = {}) {
    this.level = options.level || 'info';
    this.showTimestamp = options.showTimestamp !== false;
    this.showLevel = options.showLevel !== false;
    this.useColors = options.useColors !== false;
    this.debugMode = options.debugMode || false;
    
    this.levels = {
      error: 0,
      warn: 1,
      info: 2,
      debug: 3
    };

    this.colors = {
      error: '\x1b[31m', // Red
      warn: '\x1b[33m',  // Yellow
      info: '\x1b[36m',  // Cyan
      debug: '\x1b[90m', // Gray
      reset: '\x1b[0m'   // Reset
    };
  }

  /**
   * Formats log message with timestamp and level
   * @param {string} level - Log level
   * @param {string} message - Log message
   * @returns {string} - Formatted message
   */
  formatMessage(level, message) {
    let formattedMessage = '';

    if (this.showTimestamp) {
      const timestamp = new Date().toISOString();
      formattedMessage += `[${timestamp}] `;
    }

    if (this.showLevel) {
      const levelStr = level.toUpperCase().padEnd(5);
      if (this.useColors) {
        formattedMessage += `${this.colors[level]}${levelStr}${this.colors.reset} `;
      } else {
        formattedMessage += `${levelStr} `;
      }
    }

    formattedMessage += message;
    return formattedMessage;
  }

  /**
   * Logs a message if the level is enabled
   * @param {string} level - Log level
   * @param {string} message - Log message
   * @param {Object} meta - Additional metadata
   */
  log(level, message, meta = {}) {
    if (this.levels[level] <= this.levels[this.level]) {
      const formattedMessage = this.formatMessage(level, message);
      console.log(formattedMessage);
      
      if (Object.keys(meta).length > 0 && this.debugMode) {
        console.log('  Metadata:', JSON.stringify(meta, null, 2));
      }
    }
  }

  /**
   * Logs an error message
   * @param {string} message - Error message
   * @param {Object} meta - Additional metadata
   */
  error(message, meta = {}) {
    this.log('error', message, meta);
  }

  /**
   * Logs a warning message
   * @param {string} message - Warning message
   * @param {Object} meta - Additional metadata
   */
  warn(message, meta = {}) {
    this.log('warn', message, meta);
  }

  /**
   * Logs an info message
   * @param {string} message - Info message
   * @param {Object} meta - Additional metadata
   */
  info(message, meta = {}) {
    this.log('info', message, meta);
  }

  /**
   * Logs a debug message
   * @param {string} message - Debug message
   * @param {Object} meta - Additional metadata
   */
  debug(message, meta = {}) {
    this.log('debug', message, meta);
  }

  /**
   * Logs processing time for operations
   * @param {string} operation - Operation name
   * @param {number} startTime - Start time in milliseconds
   * @param {Object} meta - Additional metadata
   */
  logProcessingTime(operation, startTime, meta = {}) {
    const endTime = Date.now();
    const duration = endTime - startTime;
    this.info(`${operation} completed in ${duration}ms`, { duration, ...meta });
  }

  /**
   * Sets the log level
   * @param {string} level - New log level
   */
  setLevel(level) {
    if (this.levels.hasOwnProperty(level)) {
      this.level = level;
    } else {
      this.warn(`Invalid log level: ${level}. Using 'info' instead.`);
      this.level = 'info';
    }
  }

  /**
   * Enables or disables debug mode
   * @param {boolean} enabled - Whether to enable debug mode
   */
  setDebugMode(enabled) {
    this.debugMode = enabled;
    if (enabled) {
      this.setLevel('debug');
    }
  }
}

// Create default logger instance
const logger = new Logger({
  level: process.env.LOG_LEVEL || 'info',
  debugMode: process.env.DEBUG === 'true'
});

module.exports = { Logger, logger };
