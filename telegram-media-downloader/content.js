/**
 * Content script for Telegram Media Downloader
 * Injects download buttons and manages download functionality
 */

const REFRESH_DELAY = 500;

// Initialize progress bar container on script load
TelegramMediaUI.setupProgressBarContainer();
TelegramMediaLogger.info("Initialized");

/**
 * Create a generic download button
 * @param {Function} onClick - Click handler for the button
 * @param {string} context - Context identifier (e.g., 'webz' or 'webk')
 * @returns {HTMLElement} - The created button element
 */
function createDownloadButton(onClick, context) {
  const downloadButton = document.createElement("button");

  if (context === "webz") {
    // For /a/ web app
    const downloadIcon = document.createElement("i");
    downloadIcon.className = "icon icon-download";
    downloadButton.className =
      "Button TkphaPyQ tiny translucent-white round tel-download";
    downloadButton.appendChild(downloadIcon);
  } else if (context === "webk") {
    // For /k/ web app
    downloadButton.className = "btn-icon tgico-download tel-download";
    downloadButton.innerHTML = `<span class="tgico button-icon">${TelegramMediaDownload.DOWNLOAD_ICON}</span>`;
  } else {
    // Generic button
    downloadButton.className = "tel-download";
  }

  downloadButton.setAttribute("type", "button");
  downloadButton.setAttribute("title", "Download");
  downloadButton.setAttribute("aria-label", "Download");
  downloadButton.onclick = onClick;

  return downloadButton;
}

/**
 * Handle webz (/a/) app UI
 */
function handleWebzApp() {
  // Stories
  const storiesContainer = document.getElementById("StoryViewer");
  if (storiesContainer) {
    const createStoryDownloadButton = () => {
      return createDownloadButton(() => {
        const video = storiesContainer.querySelector("video");
        const videoSrc =
          video?.src ||
          video?.currentSrc ||
          video?.querySelector("source")?.src;
        if (videoSrc) {
          TelegramMediaDownload.downloadVideo(videoSrc);
        } else {
          const images = storiesContainer.querySelectorAll("img.PVZ8TOWS");
          if (images.length > 0) {
            const imageSrc = images[images.length - 1]?.src;
            if (imageSrc) TelegramMediaDownload.downloadImage(imageSrc);
          }
        }
      }, "webz");
    };

    const storyHeader =
      storiesContainer.querySelector(".GrsJNw3y") ||
      storiesContainer.querySelector(".DropdownMenu")?.parentNode;
    if (storyHeader && !storyHeader.querySelector(".tel-download")) {
      storyHeader.insertBefore(
        createStoryDownloadButton(),
        storyHeader.querySelector("button"),
      );
    }
  }

  // Media viewer
  const mediaContainer = document.querySelector(
    "#MediaViewer .MediaViewerSlide--active",
  );
  const mediaViewerActions = document.querySelector(
    "#MediaViewer .MediaViewerActions",
  );
  if (!mediaContainer || !mediaViewerActions) return;

  const videoPlayer = mediaContainer.querySelector(
    ".MediaViewerContent > .VideoPlayer",
  );
  const img = mediaContainer.querySelector(".MediaViewerContent > div > img");

  if (videoPlayer) {
    const videoUrl = videoPlayer.querySelector("video").currentSrc;
    const downloadButton = createDownloadButton(() => {
      TelegramMediaDownload.downloadVideo(
        videoPlayer.querySelector("video").currentSrc,
      );
    }, "webz");
    downloadButton.setAttribute("data-tel-download-url", videoUrl);

    // Add to controls
    const controls = videoPlayer.querySelector(".VideoPlayerControls");
    if (controls) {
      const buttons = controls.querySelector(".buttons");
      if (!buttons.querySelector("button.tel-download")) {
        const spacer = buttons.querySelector(".spacer");
        spacer.after(downloadButton.cloneNode(true));
      }
    }

    // Add/Update/Remove from topbar
    if (mediaViewerActions.querySelector("button.tel-download")) {
      const telDownloadButton = mediaViewerActions.querySelector(
        "button.tel-download",
      );
      if (
        mediaViewerActions.querySelectorAll('button[title="Download"]').length >
        1
      ) {
        mediaViewerActions.querySelector("button.tel-download").remove();
      } else if (
        telDownloadButton.getAttribute("data-tel-download-url") !== videoUrl
      ) {
        telDownloadButton.onclick = () => {
          TelegramMediaDownload.downloadVideo(
            videoPlayer.querySelector("video").currentSrc,
          );
        };
        telDownloadButton.setAttribute("data-tel-download-url", videoUrl);
      }
    } else if (!mediaViewerActions.querySelector('button[title="Download"]')) {
      mediaViewerActions.prepend(downloadButton);
    }
  } else if (img && img.src) {
    const downloadButton = createDownloadButton(() => {
      TelegramMediaDownload.downloadImage(img.src);
    }, "webz");
    downloadButton.setAttribute("data-tel-download-url", img.src);

    // Add/Update/Remove from topbar
    if (mediaViewerActions.querySelector("button.tel-download")) {
      const telDownloadButton = mediaViewerActions.querySelector(
        "button.tel-download",
      );
      if (
        mediaViewerActions.querySelectorAll('button[title="Download"]').length >
        1
      ) {
        mediaViewerActions.querySelector("button.tel-download").remove();
      } else if (
        telDownloadButton.getAttribute("data-tel-download-url") !== img.src
      ) {
        telDownloadButton.onclick = () => {
          TelegramMediaDownload.downloadImage(img.src);
        };
        telDownloadButton.setAttribute("data-tel-download-url", img.src);
      }
    } else if (!mediaViewerActions.querySelector('button[title="Download"]')) {
      mediaViewerActions.prepend(downloadButton);
    }
  }
}

/**
 * Handle webk (/k/) app UI
 */
function handleWebkApp() {
  // Pinned audio/circle video
  const pinnedAudio = document.body.querySelector(".pinned-audio");
  let dataMid;
  let downloadButtonPinnedAudio =
    document.body.querySelector("._tel_download_button_pinned_container") ||
    document.createElement("button");

  if (pinnedAudio) {
    dataMid = pinnedAudio.getAttribute("data-mid");
    downloadButtonPinnedAudio.className =
      "btn-icon tgico-download _tel_download_button_pinned_container";
    downloadButtonPinnedAudio.innerHTML = `<span class="tgico button-icon">${TelegramMediaDownload.DOWNLOAD_ICON}</span>`;
  }

  const audioElements = document.body.querySelectorAll("audio-element");
  audioElements.forEach((audioElement) => {
    const bubble = audioElement.closest(".bubble");
    if (
      !bubble ||
      bubble.querySelector("._tel_download_button_pinned_container")
    ) {
      return;
    }

    if (
      dataMid &&
      downloadButtonPinnedAudio.getAttribute("data-mid") !== dataMid &&
      audioElement.getAttribute("data-mid") === dataMid
    ) {
      const link = audioElement.audio && audioElement.audio.getAttribute("src");
      const isAudio =
        audioElement.audio && audioElement.audio instanceof HTMLAudioElement;

      downloadButtonPinnedAudio.onclick = (e) => {
        e.stopPropagation();
        if (isAudio && link) {
          TelegramMediaDownload.downloadAudio(link);
        } else if (link) {
          TelegramMediaDownload.downloadVideo(link);
        }
      };

      downloadButtonPinnedAudio.setAttribute("data-mid", dataMid);
      if (link) {
        pinnedAudio
          .querySelector(".pinned-container-wrapper-utils")
          ?.appendChild(downloadButtonPinnedAudio);
      }
    }
  });

  // Stories
  const storiesContainer = document.getElementById("stories-viewer");
  if (storiesContainer) {
    const createStoryDownloadButton = () => {
      return createDownloadButton(() => {
        const video = storiesContainer.querySelector("video.media-video");
        const videoSrc =
          video?.src ||
          video?.currentSrc ||
          video?.querySelector("source")?.src;
        if (videoSrc) {
          TelegramMediaDownload.downloadVideo(videoSrc);
        } else {
          const imageSrc =
            storiesContainer.querySelector("img.media-photo")?.src;
          if (imageSrc) TelegramMediaDownload.downloadImage(imageSrc);
        }
      }, "webk");
    };

    const storyHeader = storiesContainer.querySelector(
      '[class^="_ViewerStoryHeaderRight"]',
    );
    if (storyHeader && !storyHeader.querySelector(".tel-download")) {
      storyHeader.prepend(createStoryDownloadButton());
    }

    const storyFooter = storiesContainer.querySelector(
      '[class^="_ViewerStoryFooterRight"]',
    );
    if (storyFooter && !storyFooter.querySelector(".tel-download")) {
      storyFooter.prepend(createStoryDownloadButton());
    }
  }

  // Media viewer
  const mediaContainer = document.querySelector(".media-viewer-whole");
  if (!mediaContainer) return;

  const mediaAspecter = mediaContainer.querySelector(
    ".media-viewer-movers .media-viewer-aspecter",
  );
  const mediaButtons = mediaContainer.querySelector(
    ".media-viewer-topbar .media-viewer-buttons",
  );
  if (!mediaAspecter || !mediaButtons) return;

  // Unhide native buttons
  const hiddenButtons = mediaButtons.querySelectorAll("button.btn-icon.hide");
  let onDownload = null;
  hiddenButtons.forEach((btn) => {
    btn.classList.remove("hide");
    if (btn.textContent === TelegramMediaDownload.FORWARD_ICON) {
      btn.classList.add("tgico-forward");
    }
    if (btn.textContent === TelegramMediaDownload.DOWNLOAD_ICON) {
      btn.classList.add("tgico-download");
      onDownload = () => {
        btn.click();
      };
    }
  });

  // Video player
  if (mediaAspecter.querySelector(".ckin__player")) {
    const controls = mediaAspecter.querySelector(
      ".default__controls.ckin__controls",
    );
    if (controls && !controls.querySelector(".tel-download")) {
      const brControls = controls.querySelector(
        ".bottom-controls .right-controls",
      );
      const downloadButton = createDownloadButton(() => {
        if (onDownload) {
          onDownload();
        } else {
          TelegramMediaDownload.downloadVideo(
            mediaAspecter.querySelector("video").src,
          );
        }
      }, "webk");
      brControls.prepend(downloadButton);
    }
  } else if (
    mediaAspecter.querySelector("video") &&
    !mediaButtons.querySelector("button.btn-icon.tgico-download")
  ) {
    // Video element without player
    const downloadButton = createDownloadButton(() => {
      if (onDownload) {
        onDownload();
      } else {
        TelegramMediaDownload.downloadVideo(
          mediaAspecter.querySelector("video").src,
        );
      }
    }, "webk");
    mediaButtons.prepend(downloadButton);
  } else if (!mediaButtons.querySelector("button.btn-icon.tgico-download")) {
    // Image
    const imgThumbnail = mediaAspecter.querySelector("img.thumbnail");
    if (imgThumbnail && imgThumbnail.src) {
      const downloadButton = createDownloadButton(() => {
        if (onDownload) {
          onDownload();
        } else {
          TelegramMediaDownload.downloadImage(imgThumbnail.src);
        }
      }, "webk");
      mediaButtons.prepend(downloadButton);
    }
  }
}

/**
 * Main loop to monitor and inject buttons
 */
setInterval(() => {
  // Check which Telegram version we're using
  if (window.location.pathname.startsWith("/k/")) {
    handleWebkApp();
  } else {
    handleWebzApp();
  }
}, REFRESH_DELAY);

TelegramMediaLogger.info("Completed script setup.");
