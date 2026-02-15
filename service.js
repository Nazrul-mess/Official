function viewImage(src) {
    const viewer = document.getElementById("fullscreenViewer");
    const img = document.getElementById("fullscreenImage");
    const video = document.getElementById("fullscreenVideo");

    video.style.display = "none";
    img.src = src;
    img.style.display = "block";
    viewer.style.display = "flex";
  }

  function viewVideo(src) {
    const viewer = document.getElementById("fullscreenViewer");
    const img = document.getElementById("fullscreenImage");
    const video = document.getElementById("fullscreenVideo");

    img.style.display = "none";
    video.src = src;
    video.style.display = "block";
    video.play();
    viewer.style.display = "flex";
  }

  function closeViewer() {
    const viewer = document.getElementById("fullscreenViewer");
    const video = document.getElementById("fullscreenVideo");

    viewer.style.display = "none";
    video.pause();
    video.src = "";
    document.getElementById("fullscreenImage").src = "";
  }