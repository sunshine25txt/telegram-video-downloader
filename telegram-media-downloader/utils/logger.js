/**
 * Logger utility for Telegram Media Downloader
 * Provides consistent logging across the extension
 */

const TelegramMediaLogger = {
  info: (message, fileName = null) => {
    console.log(
      `[Telegram Media Downloader] ${fileName ? `${fileName}: ` : ''}${message}`,
    );
  },

  error: (message, fileName = null) => {
    console.error(
      `[Telegram Media Downloader] ${fileName ? `${fileName}: ` : ''}${message}`,
    );
  },

  warn: (message, fileName = null) => {
    console.warn(
      `[Telegram Media Downloader] ${fileName ? `${fileName}: ` : ''}${message}`,
    );
  },

  debug: (message, fileName = null) => {
    if (process.env.DEBUG) {
      console.debug(
        `[Telegram Media Downloader] ${fileName ? `${fileName}: ` : ''}${message}`,
      );
    }
  },
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = TelegramMediaLogger;
}
