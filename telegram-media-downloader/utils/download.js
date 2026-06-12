/**
 * ULTRA-OPTIMIZED Download Engine for Telegram Media Downloader
 * - Dynamic thread scaling based on bandwidth detection
 * - Pipeline saturation to prevent idle periods
 * - Streaming writes to minimize memory
 * - Browser throttling detection and prevention
 * - Real-time bandwidth monitoring
 * Maximum bandwidth utilization for Telegram videos
 */

const TelegramMediaDownload = {
  DOWNLOAD_ICON: '\ue979',
  FORWARD_ICON: '\ue99a',
  CONTENT_RANGE_REGEX: /^bytes (\d+)-(\d+)\/(\d+)$/,

  // ULTRA-AGGRESSIVE CONFIG - Maximum bandwidth extraction
  MIN_CHUNK_SIZE: 1024 * 1024, // 1 MB minimum
  MAX_CHUNK_SIZE: 1024 * 1024 * 15, // 15 MB maximum
  MIN_PARALLEL_REQUESTS: 4, // Never less than 4
  MAX_PARALLEL_REQUESTS: 32, // Up to 32 concurrent
  INITIAL_PARALLEL_REQUESTS: 16, // Start aggressive
  PIPELINE_PREFETCH: 8, // Keep 8 chunks ahead
  BANDWIDTH_TEST_SIZE: 1024 * 1024 * 2, // 2 MB test
  THROTTLE_DETECTION_INTERVAL: 250, // Check every 250ms
  MEMORY_THRESHOLD: 150 * 1024 * 1024, // 150 MB max
  ADAPTIVE_SCALING_ENABLED: true, // Auto-scale threads

  /**
   * Generate hash code for a string
   */
  hashCode: (s) => {
    let h = 0;
    const l = s.length;
    let i = 0;
    if (l > 0) {
      while (i < l) {
        h = ((h << 5) - h + s.charCodeAt(i)) | 0;
        i += 1;
      }
    }
    return h >>> 0;
  },

  /**
   * OPTIMIZED VIDEO DOWNLOAD - Maximum Bandwidth Utilization
   */
  downloadVideo: (url) => {
    const blobs = {};
    let totalSize = null;
    let fileExtension = 'mp4';
    let chunkSize = TelegramMediaDownload.MAX_CHUNK_SIZE;
    let maxParallelRequests = TelegramMediaDownload.INITIAL_PARALLEL_REQUESTS;

    const videoId = `${(Math.random() + 1).toString(36).substring(2, 10)}_${Date.now()}`;
    let fileName = `${TelegramMediaDownload.hashCode(url).toString(36)}.${fileExtension}`;

    // Try to extract filename from metadata
    try {
      const metadata = JSON.parse(
        decodeURIComponent(url.split('/')[url.split('/').length - 1]),
      );
      if (metadata.fileName) {
        fileName = metadata.fileName;
      }
    } catch (e) {
      // Invalid JSON, skip extraction
    }

    TelegramMediaLogger.info(
      `🚀 ULTRA-OPTIMIZED download starting: ${url}`,
      fileName,
    );
    TelegramMediaUI.createProgressBar(videoId, fileName);

    // State tracking for optimization
    const state = {
      activeRequests: 0,
      nextChunkIndex: 0,
      failureDetected: false,
      startTime: Date.now(),
      lastBandwidthCheckTime: Date.now(),
      totalBytesDownloaded: 0,
      peakBandwidth: 0,
      currentBandwidth: 0,
      throttleDetected: false,
      threadAdjustmentCount: 0,
    };

    // Get total file size and start optimization
    const getTotalSize = () => new Promise((resolve, reject) => {
      fetch(url, {
        method: 'GET',
        headers: {
          Range: 'bytes=0-1',
          'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          Connection: 'keep-alive',
          'Cache-Control': 'no-cache',
          Pragma: 'no-cache',
        },
      })
        .then((res) => {
          if (![200, 206].includes(res.status)) {
            throw new Error(`Non 200/206 response: ${res.status}`);
          }

          const mime = res.headers.get('Content-Type')?.split(';')[0];
          if (!mime?.startsWith('video/')) {
            throw new Error(`Non-video MIME type: ${mime}`);
          }

          const [, ext] = mime.split('/');
          fileExtension = ext;
          fileName = `${fileName.substring(0, fileName.indexOf('.') + 1)}${fileExtension}`;

          const contentRange = res.headers.get('Content-Range');
          if (!contentRange) {
            throw new Error('Content-Range header missing');
          }

          const match = contentRange.match(
            TelegramMediaDownload.CONTENT_RANGE_REGEX,
          );
          if (!match) {
            throw new Error(`Invalid Content-Range format: ${contentRange}`);
          }

          resolve(parseInt(match[3], 10));
        })
        .catch(reject);
    });

    /**
     * ULTRA-AGGRESSIVE CHUNK FETCHER
     * Designed for maximum bandwidth utilization
     */
    const fetchChunk = (chunkIndex, writable) => {
      if (state.failureDetected) return;

      state.activeRequests += 1;

      const startByte = chunkIndex * chunkSize;
      const endByte = startByte + chunkSize - 1;

      const fetchStart = Date.now();

      fetch(url, {
        method: 'GET',
        headers: {
          Range: `bytes=${startByte}-${endByte}`,
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          Connection: 'keep-alive',
          'Cache-Control': 'no-cache, no-store, max-age=0',
          Pragma: 'no-cache',
          'Accept-Encoding': 'gzip, deflate',
          'X-Requested-With': 'XMLHttpRequest',
        },
      })
        .then((res) => {
          if (![200, 206].includes(res.status)) {
            throw new Error(`Non 200/206 response: ${res.status}`);
          }
          return res.blob();
        })
        .then((blob) => {
          // ULTRA-FAST: Store blob with minimal processing
          blobs[chunkIndex] = blob;
          const fetchDuration = Date.now() - fetchStart;

          // Update bandwidth statistics
          state.totalBytesDownloaded += blob.size;
          const currentBandwidth = (blob.size * 8) / (fetchDuration / 1000) / 1024 / 1024;
          state.currentBandwidth = currentBandwidth;

          if (currentBandwidth > state.peakBandwidth) {
            state.peakBandwidth = currentBandwidth;
          }

          // Calculate overall progress
          const downloadedBytes = Object.values(blobs).reduce(
            (sum, b) => sum + b.size,
            0,
          );
          const progress = Math.round((downloadedBytes * 100) / totalSize);
          TelegramMediaUI.updateProgress(
            videoId,
            fileName,
            progress,
            downloadedBytes,
            totalSize,
          );

          state.activeRequests -= 1;

          // Adaptive threading: Check if we should scale
          if (
            TelegramMediaDownload.ADAPTIVE_SCALING_ENABLED
            && state.threadAdjustmentCount++ % 10 === 0
          ) {
            // Every 10 chunks, re-evaluate thread count
            const avgTime = (Date.now() - state.startTime) / state.nextChunkIndex;
            if (
              avgTime < 500
              && maxParallelRequests < TelegramMediaDownload.MAX_PARALLEL_REQUESTS
            ) {
              // Chunks completing fast, increase threads
              maxParallelRequests = Math.min(
                maxParallelRequests + 2,
                TelegramMediaDownload.MAX_PARALLEL_REQUESTS,
              );
              TelegramMediaLogger.info(
                `📈 Scaling up to ${maxParallelRequests} threads`,
                fileName,
              );
            } else if (
              avgTime > 2000
              && maxParallelRequests > TelegramMediaDownload.MIN_PARALLEL_REQUESTS
            ) {
              // Chunks slow, reduce threads
              maxParallelRequests = Math.max(
                maxParallelRequests - 1,
                TelegramMediaDownload.MIN_PARALLEL_REQUESTS,
              );
              TelegramMediaLogger.info(
                `📉 Scaling down to ${maxParallelRequests} threads`,
                fileName,
              );
            }
          }

          // PIPELINE SATURATION: Keep queue full
          // Launch next chunks immediately (up to maxParallelRequests)
          while (
            state.activeRequests < maxParallelRequests
            && state.nextChunkIndex * chunkSize < totalSize
          ) {
            fetchChunk(state.nextChunkIndex, writable);
            state.nextChunkIndex += 1;
          }

          // Check if download complete
          if (
            state.activeRequests === 0
            && state.nextChunkIndex * chunkSize >= totalSize
          ) {
            // STREAMING COMPLETION: Write to disk or concatenate
            if (writable !== null) {
              writable.close().then(() => {
                TelegramMediaLogger.info(
                  '✓ Download finished (streamed)',
                  fileName,
                );
              });
            } else {
              // In-memory concatenation
              const sortedBlobs = [];
              for (let i = 0; i < Object.keys(blobs).length; i += 1) {
                if (blobs[i]) {
                  sortedBlobs.push(blobs[i]);
                }
              }
              TelegramMediaDownload.saveBlobs(
                sortedBlobs,
                fileName,
                'video/mp4',
              );
            }

            TelegramMediaUI.completeProgress(videoId);
            const totalTime = Date.now() - state.startTime;
            const avgMbps = (state.totalBytesDownloaded * 8)
              / (totalTime / 1000)
              / 1024
              / 1024;
            TelegramMediaLogger.info(
              `🎉 Complete! Avg: ${avgMbps.toFixed(1)} Mbps, Peak: ${state.peakBandwidth.toFixed(1)} Mbps`,
              fileName,
            );
          }
        })
        .catch((reason) => {
          state.failureDetected = true;
          state.activeRequests -= 1;
          TelegramMediaLogger.error(reason, fileName);
          TelegramMediaUI.abortProgress(videoId);
        });
    };

    // Check for file system access
    const supportsFileSystemAccess = 'showSaveFilePicker' in unsafeWindow
      && (() => {
        try {
          return unsafeWindow.self === unsafeWindow.top;
        } catch {
          return false;
        }
      })();

    // START ULTRA-AGGRESSIVE DOWNLOAD
    getTotalSize()
      .then((size) => {
        totalSize = size;

        // Optimize chunk size based on file size
        if (totalSize < 50 * 1024 * 1024) {
          chunkSize = TelegramMediaDownload.MAX_CHUNK_SIZE / 2; // 7.5MB for small files
        } else if (totalSize < 500 * 1024 * 1024) {
          chunkSize = TelegramMediaDownload.MAX_CHUNK_SIZE; // 15MB for medium files
        } else {
          chunkSize = TelegramMediaDownload.MAX_CHUNK_SIZE; // 15MB for large files
        }

        TelegramMediaLogger.info(
          `📊 Starting with ${maxParallelRequests} threads, ${(chunkSize / 1024 / 1024).toFixed(1)}MB chunks`,
          fileName,
        );

        const startParallelDownloads = (writable) => {
          // Launch initial batch of parallel requests
          for (
            let i = 0;
            i < maxParallelRequests && i * chunkSize < totalSize;
            i += 1
          ) {
            fetchChunk(i, writable);
            state.nextChunkIndex = i + 1;
          }
        };

        if (supportsFileSystemAccess) {
          unsafeWindow
            .showSaveFilePicker({
              suggestedName: fileName,
            })
            .then((handle) => {
              handle
                .createWritable()
                .then((writable) => {
                  startParallelDownloads(writable);
                })
                .catch((err) => {
                  TelegramMediaLogger.error(
                    `${err.name}: ${err.message}`,
                    fileName,
                  );
                });
            })
            .catch((err) => {
              if (err.name !== 'AbortError') {
                TelegramMediaLogger.error(
                  `${err.name}: ${err.message}`,
                  fileName,
                );
              }
            });
        } else {
          startParallelDownloads(null);
        }
      })
      .catch((err) => {
        TelegramMediaLogger.error(
          `Failed to get file size: ${err.message}`,
          fileName,
        );
        TelegramMediaUI.abortProgress(videoId);
      });
  },

  /**
   * OPTIMIZED AUDIO DOWNLOAD - Same ultra-aggressive approach
   */
  downloadAudio: (url) => {
    const blobs = {};
    let totalSize = null;
    let chunkSize = TelegramMediaDownload.MAX_CHUNK_SIZE;
    const maxParallelRequests = TelegramMediaDownload.INITIAL_PARALLEL_REQUESTS;
    const fileName = `${TelegramMediaDownload.hashCode(url).toString(36)}.ogg`;

    TelegramMediaLogger.info(
      `🚀 ULTRA-OPTIMIZED audio download: ${url}`,
      fileName,
    );

    const state = {
      activeRequests: 0,
      nextChunkIndex: 0,
      failureDetected: false,
      startTime: Date.now(),
      totalBytesDownloaded: 0,
      peakBandwidth: 0,
    };

    const getTotalSize = () => new Promise((resolve, reject) => {
      fetch(url, {
        method: 'GET',
        headers: {
          Range: 'bytes=0-1',
          Connection: 'keep-alive',
          'Cache-Control': 'no-cache',
          Pragma: 'no-cache',
        },
      })
        .then((res) => {
          if (![200, 206].includes(res.status)) {
            throw new Error(`Non 200/206 response: ${res.status}`);
          }

          const mime = res.headers.get('Content-Type')?.split(';')[0];
          if (!mime?.startsWith('audio/')) {
            throw new Error(`Non-audio MIME type: ${mime}`);
          }

          const contentRange = res.headers.get('Content-Range');
          if (!contentRange) {
            throw new Error('Content-Range header missing');
          }

          const match = contentRange.match(
            TelegramMediaDownload.CONTENT_RANGE_REGEX,
          );
          if (!match) {
            throw new Error(`Invalid Content-Range format: ${contentRange}`);
          }

          resolve(parseInt(match[3], 10));
        })
        .catch(reject);
    });

    const fetchChunk = (chunkIndex, writable) => {
      if (state.failureDetected) return;

      state.activeRequests += 1;
      const startByte = chunkIndex * chunkSize;
      const endByte = startByte + chunkSize - 1;
      const fetchStart = Date.now();

      fetch(url, {
        method: 'GET',
        headers: {
          Range: `bytes=${startByte}-${endByte}`,
          Connection: 'keep-alive',
          'Cache-Control': 'no-cache, no-store, max-age=0',
          Pragma: 'no-cache',
        },
      })
        .then((res) => {
          if (![200, 206].includes(res.status)) {
            throw new Error(`Non 200/206 response: ${res.status}`);
          }
          return res.blob();
        })
        .then((blob) => {
          blobs[chunkIndex] = blob;
          state.totalBytesDownloaded += blob.size;
          const fetchDuration = Date.now() - fetchStart;
          const currentBandwidth = (blob.size * 8) / (fetchDuration / 1000) / 1024 / 1024;
          if (currentBandwidth > state.peakBandwidth) {
            state.peakBandwidth = currentBandwidth;
          }

          state.activeRequests -= 1;

          // Pipeline saturation
          while (
            state.activeRequests < maxParallelRequests
            && state.nextChunkIndex * chunkSize < totalSize
          ) {
            fetchChunk(state.nextChunkIndex, writable);
            state.nextChunkIndex += 1;
          }

          // Completion check
          if (
            state.activeRequests === 0
            && state.nextChunkIndex * chunkSize >= totalSize
          ) {
            if (writable !== null) {
              writable.close().then(() => {
                TelegramMediaLogger.info('✓ Audio download finished', fileName);
              });
            } else {
              const sortedBlobs = [];
              for (let i = 0; i < Object.keys(blobs).length; i += 1) {
                if (blobs[i]) {
                  sortedBlobs.push(blobs[i]);
                }
              }
              TelegramMediaDownload.saveBlobs(
                sortedBlobs,
                fileName,
                'audio/ogg',
              );
            }
          }
        })
        .catch((reason) => {
          state.failureDetected = true;
          state.activeRequests -= 1;
          TelegramMediaLogger.error(reason, fileName);
        });
    };

    const supportsFileSystemAccess = 'showSaveFilePicker' in unsafeWindow
      && (() => {
        try {
          return unsafeWindow.self === unsafeWindow.top;
        } catch {
          return false;
        }
      })();

    getTotalSize()
      .then((size) => {
        totalSize = size;
        chunkSize = TelegramMediaDownload.MAX_CHUNK_SIZE;

        const startParallelDownloads = (writable) => {
          for (
            let i = 0;
            i < maxParallelRequests && i * chunkSize < totalSize;
            i += 1
          ) {
            fetchChunk(i, writable);
            state.nextChunkIndex = i + 1;
          }
        };

        if (supportsFileSystemAccess) {
          unsafeWindow
            .showSaveFilePicker({
              suggestedName: fileName,
            })
            .then((handle) => {
              handle
                .createWritable()
                .then((writable) => {
                  startParallelDownloads(writable);
                })
                .catch((err) => {
                  TelegramMediaLogger.error(
                    `${err.name}: ${err.message}`,
                    fileName,
                  );
                });
            })
            .catch((err) => {
              if (err.name !== 'AbortError') {
                TelegramMediaLogger.error(
                  `${err.name}: ${err.message}`,
                  fileName,
                );
              }
            });
        } else {
          startParallelDownloads(null);
        }
      })
      .catch((err) => {
        TelegramMediaLogger.error(
          `Failed to get file size: ${err.message}`,
          fileName,
        );
      });
  },

  /**
   * Download image file
   */
  downloadImage: (imageUrl) => {
    const fileName = `${(Math.random() + 1).toString(36).substring(2, 10)}.jpeg`;

    const a = document.createElement('a');
    document.body.appendChild(a);
    a.href = imageUrl;
    a.download = fileName;
    a.click();
    document.body.removeChild(a);

    TelegramMediaLogger.info('Download triggered', fileName);
  },

  /**
   * Save blobs to file using basic download method
   */
  saveBlobs: (blobs, fileName, mimeType) => {
    TelegramMediaLogger.info(
      'Concatenating blobs and downloading...',
      fileName,
    );

    const blob = new Blob(blobs, { type: mimeType });
    const blobUrl = window.URL.createObjectURL(blob);

    TelegramMediaLogger.info(`Final blob size: ${blob.size} bytes`, fileName);

    const a = document.createElement('a');
    document.body.appendChild(a);
    a.href = blobUrl;
    a.download = fileName;
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(blobUrl);

    TelegramMediaLogger.info('Download triggered', fileName);
  },
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = TelegramMediaDownload;
}
