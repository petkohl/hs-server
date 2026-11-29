import path from 'path';
import { fileURLToPath } from 'url';

class Logger {
  static #instance = null;
  #originalConsole = null;

  constructor() {
    if (Logger.#instance) {
      return Logger.#instance;
    }

    this.#originalConsole = {
      log: console.log,
      error: console.error,
      warn: console.warn,
      info: console.info,
    };

    // Überschreibe die globalen Console-Methoden
    this.#initializeGlobalLogger();

    Logger.#instance = this;
  }

  #initializeGlobalLogger() {
    console.log = this.#createLogger('log');
    console.error = this.#createLogger('error');
    console.warn = this.#createLogger('warn');
    console.info = this.#createLogger('info');
  }

  #getCallerInfo() {
    const err = new Error();
    const stack = err.stack.split('\n');
    const callerFrame = stack[3];

    if (!callerFrame) return { filename: 'unknown', line: '?' };

    const match = callerFrame.match(/\s+at\s+(?:.*\s+\()?([^)]+):(\d+):\d+/);
    if (!match) return { filename: 'unknown', line: '?' };

    const [, filePath, line] = match;

    // Konvertiere file:// URLs zu Pfaden für ES Modules
    const normalizedPath = filePath.startsWith('file://')
      ? fileURLToPath(filePath)
      : filePath;

    const filename = normalizedPath;
    return { filename, line };
  }

  #createLogger(type) {
    return (...args) => {
      const { filename, line } = this.#getCallerInfo();
      const timestamp = new Date().toISOString();
      const prefix = `[${timestamp}] [${filename}:${line}]`;

      this.#originalConsole[type](prefix, ...args);
    };
  }

  // Methode zum Zurücksetzen der original Console (für Tests)
  reset() {
    Object.assign(console, this.#originalConsole);
  }
}

// Exportiere eine Funktion, die den Logger initialisiert
export const initializeLogger = () => new Logger();

// Exportiere die Logger-Klasse für Tests oder spezielle Anwendungsfälle
export default Logger;
