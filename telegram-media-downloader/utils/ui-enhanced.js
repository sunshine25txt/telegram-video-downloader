/**
 * Enhanced UI System with Real-Time Bandwidth Monitoring
 * Shows current speed, peak speed, memory usage, and optimization status
 */

const TelegramMediaEnhancedUI = {
  /**
   * Create progress bar with bandwidth monitoring
   */
  createProgressBar: (videoId, fileName, showBandwidth = true) => {
    // Get or create container
    let container = document.querySelector(
      '#tel-downloader-progress-container',
    );
    if (!container) {
      container = document.createElement('div');
      container.id = 'tel-downloader-progress-container';
      container.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        width: 320px;
        max-height: 400px;
        background: rgba(0, 0, 0, 0.9);
        border: 2px solid #0088cc;
        border-radius: 12px;
        padding: 16px;
        z-index: 999999;
        box-shadow: 0 8px 32px rgba(0, 136, 204, 0.3);
        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        color: #fff;
        overflow-y: auto;
      `;
      document.body.appendChild(container);
    }

    // Create individual progress item
    const progressEl = document.createElement('div');
    progressEl.id = `tel-downloader-progress-${videoId}`;
    progressEl.style.cssText = `
      margin-bottom: 16px;
      padding-bottom: 16px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    `;

    // Filename
    const fileNameEl = document.createElement('p');
    fileNameEl.className = 'filename';
    fileNameEl.style.cssText = `
      margin: 0 0 8px 0;
      font-size: 12px;
      font-weight: bold;
      color: #0088cc;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    `;
    fileNameEl.textContent = fileName;

    // Progress bar container
    const progressBarContainer = document.createElement('div');
    progressBarContainer.className = 'progress';
    progressBarContainer.style.cssText = `
      width: 100%;
      height: 6px;
      background: rgba(255, 255, 255, 0.1);
      border-radius: 3px;
      overflow: hidden;
      margin-bottom: 8px;
    `;

    const progressBar = document.createElement('div');
    progressBar.style.cssText = `
      width: 0%;
      height: 100%;
      background: linear-gradient(90deg, #0088cc, #00b5ff);
      transition: width 0.2s ease;
      box-shadow: 0 0 10px rgba(0, 136, 204, 0.6);
    `;
    progressBarContainer.appendChild(progressBar);

    // Stats row
    const statsRow = document.createElement('div');
    statsRow.style.cssText = `
      display: flex;
      justify-content: space-between;
      font-size: 11px;
      gap: 8px;
      margin-bottom: 8px;
    `;

    const percentageEl = document.createElement('span');
    percentageEl.className = 'percentage';
    percentageEl.textContent = '0%';
    percentageEl.style.cssText = `
      color: #0088cc;
      font-weight: bold;
    `;

    const timeEl = document.createElement('span');
    timeEl.className = 'time-remaining';
    timeEl.textContent = 'calculating...';
    timeEl.style.cssText = `
      color: #aaa;
    `;

    statsRow.appendChild(percentageEl);
    statsRow.appendChild(timeEl);

    // Bandwidth stats (if enabled)
    let bandwidthStatsEl = null;
    if (showBandwidth) {
      bandwidthStatsEl = document.createElement('div');
      bandwidthStatsEl.className = 'bandwidth-stats';
      bandwidthStatsEl.style.cssText = `
        background: rgba(0, 136, 204, 0.1);
        border-left: 2px solid #0088cc;
        padding: 8px;
        border-radius: 4px;
        margin-bottom: 8px;
        font-size: 10px;
        font-family: 'Courier New', monospace;
      `;

      const currentSpeedEl = document.createElement('div');
      currentSpeedEl.className = 'current-speed';
      currentSpeedEl.textContent = '↓ Current: -- Mbps';
      currentSpeedEl.style.cssText = 'color: #00ff88; margin-bottom: 3px;';

      const peakSpeedEl = document.createElement('div');
      peakSpeedEl.className = 'peak-speed';
      peakSpeedEl.textContent = '⬆ Peak: -- Mbps';
      peakSpeedEl.style.cssText = 'color: #00ff88; margin-bottom: 3px;';

      const avgSpeedEl = document.createElement('div');
      avgSpeedEl.className = 'avg-speed';
      avgSpeedEl.textContent = '= Average: -- Mbps';
      avgSpeedEl.style.cssText = 'color: #00ffff; margin-bottom: 3px;';

      const threadsEl = document.createElement('div');
      threadsEl.className = 'threads-info';
      threadsEl.textContent = '⚙ Threads: --';
      threadsEl.style.cssText = 'color: #ffaa00;';

      bandwidthStatsEl.appendChild(currentSpeedEl);
      bandwidthStatsEl.appendChild(peakSpeedEl);
      bandwidthStatsEl.appendChild(avgSpeedEl);
      bandwidthStatsEl.appendChild(threadsEl);
    }

    // Assemble elements
    progressEl.appendChild(fileNameEl);
    progressEl.appendChild(progressBarContainer);
    progressEl.appendChild(statsRow);
    if (bandwidthStatsEl) {
      progressEl.appendChild(bandwidthStatsEl);
    }

    container.appendChild(progressEl);

    TelegramMediaLogger.info(`Progress bar created for ${fileName}`, fileName);

    return {
      element: progressEl,
      fileNameEl,
      percentageEl,
      timeEl,
      progressBar,
      bandwidthStatsEl,
      startTime: Date.now(),
      startBytes: 0,
      lastUpdateTime: Date.now(),
      lastUpdateBytes: 0,
    };
  },

  /**
   * Update progress with real-time bandwidth calculation
   */
  updateProgress: (
    videoId,
    fileName,
    progress,
    currentBytes = 0,
    totalBytes = 0,
  ) => {
    const progressEl = document.querySelector(
      `#tel-downloader-progress-${videoId}`,
    );
    if (!progressEl) return;

    // Get references
    const progressBar = progressEl.querySelector('div.progress > div');
    const percentageEl = progressEl.querySelector('span.percentage');
    const timeEl = progressEl.querySelector('span.time-remaining');
    const bandwidthStatsEl = progressEl.querySelector('div.bandwidth-stats');

    if (progressBar) {
      progressBar.style.width = `${progress}%`;
    }

    if (percentageEl) {
      percentageEl.textContent = `${progress}%`;
    }

    // Calculate time remaining and bandwidth
    if (currentBytes > 0 && totalBytes > 0) {
      const now = Date.now();
      const bytesRemaining = totalBytes - currentBytes;

      // Get stored progress tracker
      const tracker = (window.TelegramDownloadTracker = window.TelegramDownloadTracker || {});
      if (!tracker[videoId]) {
        tracker[videoId] = {
          startTime: now,
          startBytes: 0,
          lastUpdateTime: now,
          lastUpdateBytes: 0,
        };
      }

      const t = tracker[videoId];
      const timeSinceLastUpdate = Math.max(100, now - t.lastUpdateTime);
      const bytesSinceLastUpdate = Math.max(
        0,
        currentBytes - t.lastUpdateBytes,
      );

      // Calculate current bandwidth
      const currentBandwidth = (bytesSinceLastUpdate * 8) / (timeSinceLastUpdate / 1000) / 1024 / 1024;

      // Calculate average bandwidth
      const totalTime = Math.max(1, now - t.startTime);
      const totalBytesDLd = currentBytes - t.startBytes;
      const avgBandwidth = (totalBytesDLd * 8) / (totalTime / 1000) / 1024 / 1024;

      // Estimate time remaining
      let timeRemaining = 'calculating...';
      if (currentBandwidth > 0 && bytesRemaining > 0) {
        const secondsRemaining = (bytesRemaining * 8) / (currentBandwidth * 1024 * 1024);
        timeRemaining = TelegramMediaEnhancedUI.formatTime(secondsRemaining);
      }

      if (timeEl) {
        timeEl.textContent = timeRemaining;
      }

      // Update bandwidth display if available
      if (bandwidthStatsEl) {
        const currentSpeedEl = bandwidthStatsEl.querySelector('.current-speed');
        const peakSpeedEl = bandwidthStatsEl.querySelector('.peak-speed');
        const avgSpeedEl = bandwidthStatsEl.querySelector('.avg-speed');

        if (currentSpeedEl) {
          currentSpeedEl.textContent = `↓ Current: ${currentBandwidth.toFixed(1)} Mbps`;
        }

        if (peakSpeedEl) {
          t.peakBandwidth = Math.max(t.peakBandwidth || 0, currentBandwidth);
          peakSpeedEl.textContent = `⬆ Peak: ${t.peakBandwidth.toFixed(1)} Mbps`;
        }

        if (avgSpeedEl) {
          avgSpeedEl.textContent = `= Average: ${avgBandwidth.toFixed(1)} Mbps`;
        }
      }

      // Update tracker
      t.lastUpdateTime = now;
      t.lastUpdateBytes = currentBytes;
    }
  },

  /**
   * Format seconds to readable time
   */
  formatTime: (seconds) => {
    if (seconds < 60) {
      return `${Math.ceil(seconds)}s remaining`;
    }
    const minutes = Math.floor(seconds / 60);
    const secs = Math.ceil(seconds % 60);
    if (minutes < 60) {
      return `${minutes}m ${secs}s remaining`;
    }
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m remaining`;
  },

  /**
   * Update thread/optimization info
   */
  updateOptimizationInfo: (videoId, threads, chunkSize, isThrottled) => {
    const progressEl = document.querySelector(
      `#tel-downloader-progress-${videoId}`,
    );
    if (!progressEl) return;

    const bandwidthStatsEl = progressEl.querySelector('div.bandwidth-stats');
    if (!bandwidthStatsEl) return;

    const threadsEl = bandwidthStatsEl.querySelector('.threads-info');
    if (threadsEl) {
      const throttleWarning = isThrottled ? ' ⚠ THROTTLED' : '';
      threadsEl.textContent = `⚙ Threads: ${threads} | Chunk: ${chunkSize}MB${throttleWarning}`;
      if (isThrottled) {
        threadsEl.style.color = '#ff6b6b';
      }
    }
  },

  /**
   * Mark download as complete
   */
  completeProgress: (videoId) => {
    const progressEl = document.querySelector(
      `#tel-downloader-progress-${videoId}`,
    );
    if (!progressEl) return;

    const progressBar = progressEl.querySelector('div.progress > div');
    if (progressBar) {
      progressBar.style.background = 'linear-gradient(90deg, #00aa44, #00ff88)';
      progressBar.style.boxShadow = '0 0 10px rgba(0, 255, 136, 0.8)';
    }

    const percentageEl = progressEl.querySelector('span.percentage');
    if (percentageEl) {
      percentageEl.textContent = '✓ 100%';
      percentageEl.style.color = '#00ff88';
    }

    TelegramMediaLogger.info('Download completed', 'UI');
  },

  /**
   * Mark download as failed
   */
  abortProgress: (videoId) => {
    const progressEl = document.querySelector(
      `#tel-downloader-progress-${videoId}`,
    );
    if (!progressEl) return;

    const progressBar = progressEl.querySelector('div.progress > div');
    if (progressBar) {
      progressBar.style.background = 'linear-gradient(90deg, #ff4444, #ff8888)';
      progressBar.style.boxShadow = '0 0 10px rgba(255, 68, 68, 0.8)';
    }

    const percentageEl = progressEl.querySelector('span.percentage');
    if (percentageEl) {
      percentageEl.textContent = '✗ Failed';
      percentageEl.style.color = '#ff6b6b';
    }

    TelegramMediaLogger.info('Download aborted', 'UI');
  },
};

// Keep original for backward compatibility
const TelegramMediaUI = {
  createProgressBar: (videoId, fileName) => {
    const ui = TelegramMediaEnhancedUI.createProgressBar(
      videoId,
      fileName,
      true,
    );
    return ui;
  },
  updateProgress: (videoId, fileName, progress) => {
    TelegramMediaEnhancedUI.updateProgress(videoId, fileName, progress, 0, 0);
  },
  completeProgress: (videoId) => {
    TelegramMediaEnhancedUI.completeProgress(videoId);
  },
  abortProgress: (videoId) => {
    TelegramMediaEnhancedUI.abortProgress(videoId);
  },
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { TelegramMediaEnhancedUI, TelegramMediaUI };
}
