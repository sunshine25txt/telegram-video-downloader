/**
 * UI component factory for Telegram Media Downloader
 * Creates and manages progress bars and download buttons
 */

const TelegramMediaUI = {
  /**
   * Create a progress bar for tracking download progress
   * @param {string} videoId - Unique identifier for the download
   * @param {string} fileName - Name of the file being downloaded
   */
  createProgressBar: (videoId, fileName) => {
    const isDarkMode = document.querySelector('html').classList.contains('night')
      || document.querySelector('html').classList.contains('theme-dark');
    const container = document.getElementById(
      'tel-downloader-progress-bar-container',
    );

    if (!container) {
      throw new Error('Progress bar container not found');
    }

    const innerContainer = document.createElement('div');
    innerContainer.id = `tel-downloader-progress-${videoId}`;
    innerContainer.style.width = '20rem';
    innerContainer.style.marginTop = '0.4rem';
    innerContainer.style.padding = '0.6rem';
    innerContainer.style.backgroundColor = isDarkMode
      ? 'rgba(0,0,0,0.3)'
      : 'rgba(0,0,0,0.6)';

    const flexContainer = document.createElement('div');
    flexContainer.style.display = 'flex';
    flexContainer.style.justifyContent = 'space-between';

    const title = document.createElement('p');
    title.className = 'filename';
    title.style.margin = 0;
    title.style.color = 'white';
    title.innerText = fileName;

    const closeButton = document.createElement('div');
    closeButton.style.cursor = 'pointer';
    closeButton.style.fontSize = '1.2rem';
    closeButton.style.color = isDarkMode ? '#8a8a8a' : 'white';
    closeButton.innerHTML = '&times;';
    closeButton.onclick = function handleClose() {
      container.removeChild(innerContainer);
    };

    const progressBar = document.createElement('div');
    progressBar.className = 'progress';
    progressBar.style.backgroundColor = '#e2e2e2';
    progressBar.style.position = 'relative';
    progressBar.style.width = '100%';
    progressBar.style.height = '1.6rem';
    progressBar.style.borderRadius = '2rem';
    progressBar.style.overflow = 'hidden';

    const counter = document.createElement('p');
    counter.style.position = 'absolute';
    counter.style.zIndex = 5;
    counter.style.left = '50%';
    counter.style.top = '50%';
    counter.style.transform = 'translate(-50%, -50%)';
    counter.style.margin = 0;
    counter.style.color = 'black';

    const progress = document.createElement('div');
    progress.style.position = 'absolute';
    progress.style.height = '100%';
    progress.style.width = '0%';
    progress.style.backgroundColor = '#6093B5';

    progressBar.appendChild(counter);
    progressBar.appendChild(progress);
    flexContainer.appendChild(title);
    flexContainer.appendChild(closeButton);
    innerContainer.appendChild(flexContainer);
    innerContainer.appendChild(progressBar);
    container.appendChild(innerContainer);
  },

  /**
   * Update progress bar with new progress value
   * @param {string} videoId - Unique identifier for the download
   * @param {string} fileName - Name of the file
   * @param {number} progressValue - Progress percentage (0-100)
   */
  updateProgress: (videoId, fileName, progressValue) => {
    const innerContainer = document.getElementById(
      `tel-downloader-progress-${videoId}`,
    );
    if (!innerContainer) return;

    const fileNameEl = innerContainer.querySelector('p.filename');
    if (fileNameEl) {
      fileNameEl.innerText = fileName;
    }

    const progressBar = innerContainer.querySelector('div.progress');
    if (progressBar) {
      const counter = progressBar.querySelector('p');
      const progress = progressBar.querySelector('div');
      if (counter) counter.innerText = `${progressValue}%`;
      if (progress) progress.style.width = `${progressValue}%`;
    }
  },

  /**
   * Mark progress as completed
   * @param {string} videoId - Unique identifier for the download
   */
  completeProgress: (videoId) => {
    const progressBar = document
      .getElementById(`tel-downloader-progress-${videoId}`)
      ?.querySelector('div.progress');
    if (!progressBar) return;

    const counter = progressBar.querySelector('p');
    const progress = progressBar.querySelector('div');
    if (counter) counter.innerText = 'Completed';
    if (progress) {
      progress.style.backgroundColor = '#B6C649';
      progress.style.width = '100%';
    }
  },

  /**
   * Mark progress as aborted
   * @param {string} videoId - Unique identifier for the download
   */
  abortProgress: (videoId) => {
    const progressBar = document
      .getElementById(`tel-downloader-progress-${videoId}`)
      ?.querySelector('div.progress');
    if (!progressBar) return;

    const counter = progressBar.querySelector('p');
    const progress = progressBar.querySelector('div');
    if (counter) counter.innerText = 'Aborted';
    if (progress) {
      progress.style.backgroundColor = '#D16666';
      progress.style.width = '100%';
    }
  },

  /**
   * Initialize progress bar container
   */
  setupProgressBarContainer: () => {
    const body = document.querySelector('body');
    if (!body) return;

    const existingContainer = document.getElementById(
      'tel-downloader-progress-bar-container',
    );
    if (existingContainer) return; // Already initialized

    const container = document.createElement('div');
    container.id = 'tel-downloader-progress-bar-container';
    container.style.position = 'fixed';
    container.style.bottom = 0;
    container.style.right = 0;
    container.style.zIndex = window.location.pathname.startsWith('/k/')
      ? 4
      : 1600;
    body.appendChild(container);
  },
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = TelegramMediaUI;
}
