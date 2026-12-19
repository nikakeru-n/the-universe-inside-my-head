(function () {
  "use strict";
  var stage = document.getElementById("stage");
  if (!stage || !window.AudioContext && !window.webkitAudioContext) return;
  var AudioEngine = window.AudioContext || window.webkitAudioContext;
  var ctx, buffer, load, bus, source, stopTimer;
  var startedAt = 0, position = 0, pageAway = false, want = false;
  var files = ["glass-atrium.flac", "glass-atrium.mp3"];
  function dome() {
    return !pageAway && !document.hidden && stage.classList.contains("is-on")
      && !document.body.classList.contains("is-grid");
  }
  function ramp(level, duration) {
    var t = ctx.currentTime;
    var gain = bus.gain;
    if (gain.cancelAndHoldAtTime) gain.cancelAndHoldAtTime(t);
    else { var current = gain.value; gain.cancelScheduledValues(t); gain.setValueAtTime(current, t); }
    gain.linearRampToValueAtTime(level, t + duration);
  }
  function start() {
    if (!want || !dome() || !buffer || !ctx || ctx.state !== "running") return;
    clearTimeout(stopTimer);
    if (!source) {
      source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.loopStart = 0;
      source.loopEnd = Math.min(48, buffer.duration);
      position %= source.loopEnd;
      bus.gain.setValueAtTime(0, ctx.currentTime);
      source.connect(bus);
      startedAt = ctx.currentTime;
      source.start(startedAt, position);
    }
    ramp(7.943282347, .48); // +18 dB: keep the quiet master and match the softer cues.
  }
  function stop() {
    clearTimeout(stopTimer);
    if (!source) return;
    position = (position + Math.max(0, ctx.currentTime - startedAt)) % source.loopEnd;
    source.stop();
    source.disconnect();
    source = null;
    bus.gain.cancelScheduledValues(ctx.currentTime);
    bus.gain.setValueAtTime(0, ctx.currentTime);
  }
  async function fetchTrack() {
    for (var i = 0; i < files.length; i++) {
      try {
        var response = await fetch(files[i]);
        if (!response.ok) continue;
        var b = await ctx.decodeAudioData(await response.arrayBuffer());
        if (Math.abs(b.duration - 48) <= .05) return b;
      } catch (_) {}
    }
    return null;
  }
  function awaken() {
    try {
      if (!ctx) {
        ctx = new AudioEngine();
        bus = ctx.createGain();
        bus.gain.value = 0;
        bus.connect(ctx.destination);
        ctx.addEventListener("statechange", function () {
          if (ctx.state === "running" && !source) start();
        });
      }
      if (ctx.state !== "running") ctx.resume().then(function () {
        if (!source) start();
      }, function () {});
      if (!buffer && !load) {
        load = fetchTrack().then(function (b) { buffer = b; load = null; start(); });
      }
    } catch (_) {}
  }
  function sync(immediate) {
    var next = dome();
    if (!immediate && want === next) return;
    want = next;
    if (want) {
      clearTimeout(stopTimer);
      awaken();
      start();
    } else if (immediate || !source || ctx.state !== "running") {
      stop();
    } else {
      ramp(0, .21);
      clearTimeout(stopTimer);
      stopTimer = setTimeout(function () { if (!want) stop(); }, 230);
    }
  }
  // Unlock inside the same gesture that opens the dome, before its class changes.
  function gesture(e) {
    if (e.target && e.target.closest && e.target.closest("#sunToggle") || dome()) {
      if (!ctx || ctx.state !== "running" || !buffer) awaken();
    }
  }
  document.addEventListener("click", gesture, true);
  document.addEventListener("pointerup", gesture, true);
  var observer = new MutationObserver(function () { sync(false); });
  observer.observe(stage, {attributes: true, attributeFilter: ["class"]});
  observer.observe(document.body, {attributes: true, attributeFilter: ["class"]});
  document.addEventListener("visibilitychange", function () { sync(document.hidden); });
  window.addEventListener("pagehide", function () { pageAway = true; sync(true); });
  window.addEventListener("pageshow", function () { pageAway = false; sync(false); });
  sync(false);
})();
