/**
 * Advanced Bandwidth Detection & Optimization System
 * Automatically detects available bandwidth and optimizes download parameters
 * Prevents browser throttling and maximizes pipeline saturation
 */

const TelegramBandwidthOptimizer = {
  // Configuration
  CONFIG: {
    MIN_CHUNK_SIZE: 1024 * 1024, // 1 MB minimum
    MAX_CHUNK_SIZE: 1024 * 1024 * 10, // 10 MB maximum
    MIN_PARALLEL_REQUESTS: 4, // Minimum 4 threads
    MAX_PARALLEL_REQUESTS: 32, // Maximum 32 threads
    BANDWIDTH_TEST_SIZE: 1024 * 1024 * 5, // 5 MB for bandwidth test
    DETECTION_TIMEOUT: 5000, // 5 seconds to detect
    THROTTLE_CHECK_INTERVAL: 500, // Check every 500ms
    MEMORY_THRESHOLD: 100 * 1024 * 1024, // 100 MB max memory
  },

  // State
  state: {
    detectedBandwidth: null, // Mbps
    currentChunkSize: null,
    currentParallelRequests: null,
    isThrottled: false,
    memoryUsage: 0,
    downloadStats: {
      startTime: null,
      totalBytes: 0,
      avgBandwidth: 0,
      peakBandwidth: 0,
      currentBandwidth: 0,
    },
  },

  /**
   * Auto-detect available bandwidth before starting download
   * Tests with small chunks to avoid wasting data
   */
  async detectBandwidth() {
    console.log('🔍 [Optimizer] Detecting available bandwidth...');
    const startTime = Date.now();
    const testSize = this.CONFIG.BANDWIDTH_TEST_SIZE;
    let totalTime = 0;
    let successfulTests = 0;

    // Run multiple quick tests
    for (let i = 0; i < 3; i += 1) {
      try {
        // Test with small 5MB download
        const testStart = Date.now();
        await fetch(
          'https://www.google.com/images/branding/googlelogo/2x/googlelogo_color_272x92dp.png',
          {
            headers: {
              Range: `bytes=0-${testSize}`,
              Connection: 'keep-alive',
            },
          },
        );
        const testDuration = Date.now() - testStart;
        totalTime += testDuration;
        successfulTests += 1;
      } catch (e) {
        // Fallback to conservative estimate
      }
    }

    // Calculate detected bandwidth
    if (successfulTests > 0) {
      const avgTestTime = totalTime / successfulTests;
      const bandwidth = (testSize * 8) / (avgTestTime / 1000) / 1024 / 1024; // Mbps
      this.state.detectedBandwidth = bandwidth;
      console.log(`✓ Detected bandwidth: ${bandwidth.toFixed(1)} Mbps`);
    } else {
      // Conservative fallback
      this.state.detectedBandwidth = 50; // Assume 50 Mbps
      console.log('⚠ Using conservative bandwidth estimate: 50 Mbps');
    }

    return this.state.detectedBandwidth;
  },

  /**
   * Calculate optimal configuration based on detected bandwidth
   */
  calculateOptimalConfig() {
    const bw = this.state.detectedBandwidth || 100;

    // Dynamic thread calculation
    let threads;
    if (bw < 10) {
      threads = 4;
    } else if (bw < 50) {
      threads = 8;
    } else if (bw < 100) {
      threads = 12;
    } else if (bw < 300) {
      threads = 16;
    } else {
      threads = 32; // Maximum parallelization for high-speed networks
    }

    // Dynamic chunk size calculation
    let chunkSize;
    if (bw < 10) {
      chunkSize = 1024 * 1024; // 1 MB
    } else if (bw < 50) {
      chunkSize = 2 * 1024 * 1024; // 2 MB
    } else if (bw < 100) {
      chunkSize = 5 * 1024 * 1024; // 5 MB
    } else if (bw < 300) {
      chunkSize = 8 * 1024 * 1024; // 8 MB
    } else {
      chunkSize = 10 * 1024 * 1024; // 10 MB (max)
    }

    this.state.currentChunkSize = chunkSize;
    this.state.currentParallelRequests = threads;

    console.log('⚡ [Optimizer] Calculated config:');
    console.log(`   Detected bandwidth: ${bw.toFixed(1)} Mbps`);
    console.log(`   Optimal threads: ${threads}`);
    console.log(
      `   Optimal chunk size: ${(chunkSize / 1024 / 1024).toFixed(1)} MB`,
    );

    return {
      threads,
      chunkSize,
      bandwidth: bw,
    };
  },

  /**
   * Detect if browser is throttling the connection
   * Monitors if real speed is significantly below detected bandwidth
   */
  detectBrowserThrottling(currentBandwidth) {
    if (!this.state.detectedBandwidth) return false;

    // If actual speed is >50% below detected, likely throttled
    const throttleThreshold = this.state.detectedBandwidth * 0.5;
    this.state.isThrottled = currentBandwidth < throttleThreshold;

    if (this.state.isThrottled) {
      console.warn(
        `⚠ Browser throttling detected: ${currentBandwidth.toFixed(1)} Mbps (Expected: ${this.state.detectedBandwidth.toFixed(1)} Mbps)`,
      );
    }

    return this.state.isThrottled;
  },

  /**
   * Monitor memory usage and adjust parallelization
   */
  monitorMemoryUsage(currentMemory) {
    this.state.memoryUsage = currentMemory;

    // If memory usage >80% of threshold, reduce threads
    if (currentMemory > this.CONFIG.MEMORY_THRESHOLD * 0.8) {
      console.warn(
        `⚠ Memory usage high: ${(currentMemory / 1024 / 1024).toFixed(1)} MB`,
      );
      return 'reduce-threads';
    }

    // If memory usage <20% of threshold, we can increase threads
    if (currentMemory < this.CONFIG.MEMORY_THRESHOLD * 0.2) {
      return 'increase-threads';
    }

    return 'maintain';
  },

  /**
   * Calculate real-time bandwidth from chunk transfer
   */
  calculateBandwidth(bytesTransferred, durationMs) {
    if (durationMs === 0) return 0;
    return (bytesTransferred * 8) / (durationMs / 1000) / 1024 / 1024; // Mbps
  },

  /**
   * Update download statistics
   */
  updateStats(bytesTransferred, bandwidth) {
    this.state.downloadStats.totalBytes += bytesTransferred;
    this.state.downloadStats.currentBandwidth = bandwidth;

    if (bandwidth > this.state.downloadStats.peakBandwidth) {
      this.state.downloadStats.peakBandwidth = bandwidth;
    }

    if (this.state.downloadStats.totalBytes > 0) {
      const elapsed = (Date.now() - this.state.downloadStats.startTime) / 1000;
      this.state.downloadStats.avgBandwidth = (this.state.downloadStats.totalBytes * 8) / elapsed / 1024 / 1024;
    }
  },

  /**
   * Get optimization metrics for UI display
   */
  getMetrics() {
    return {
      currentBandwidth: this.state.downloadStats.currentBandwidth.toFixed(2),
      avgBandwidth: this.state.downloadStats.avgBandwidth.toFixed(2),
      peakBandwidth: this.state.downloadStats.peakBandwidth.toFixed(2),
      threads: this.state.currentParallelRequests,
      chunkSize: (this.state.currentChunkSize / 1024 / 1024).toFixed(1),
      memoryUsage: (this.state.memoryUsage / 1024 / 1024).toFixed(1),
      isThrottled: this.state.isThrottled,
    };
  },

  /**
   * Reset statistics for new download
   */
  resetStats() {
    this.state.downloadStats = {
      startTime: Date.now(),
      totalBytes: 0,
      avgBandwidth: 0,
      peakBandwidth: 0,
      currentBandwidth: 0,
    };
  },
};

// Export for use in download.js
if (typeof module !== 'undefined' && module.exports) {
  module.exports = TelegramBandwidthOptimizer;
}
