(function () {
  "use strict";
  var stage = document.getElementById("stage");
  if (!stage || !window.AudioContext && !window.webkitAudioContext) return;
  var AudioEngine = window.AudioContext || window.webkitAudioContext;
  var ctx, buffer, load, bus, source, stopTimer, suspending;
  var startedAt = 0, position = 0, pageAway = false, want = false;
  var files = ["glass-atrium.flac", "glass-atrium.mp3"];
  // Grid (and its page turns) is still part of the same ON session.
  function shouldPlay() {
    return !pageAway && !document.hidden && stage.classList.contains("is-on");
  }
  function ramp(level, duration) {
    var t = ctx.currentTime;
    var gain = bus.gain;
    if (gain.cancelAndHoldAtTime) gain.cancelAndHoldAtTime(t);
    else { var current = gain.value; gain.cancelScheduledValues(t); gain.setValueAtTime(current, t); }
    gain.linearRampToValueAtTime(level, t + duration);
  }
  function start() {
    if (!want || !shouldPlay() || !buffer || !ctx || ctx.state !== "running" || suspending === ctx) return;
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
    try { source.stop(); } catch (_) {}
    try { source.disconnect(); } catch (_) {}
    source = null;
    try {
      bus.gain.cancelScheduledValues(ctx.currentTime);
      bus.gain.setValueAtTime(0, ctx.currentTime);
    } catch (_) {}
  }
  async function fetchTrack(decoder) {
    for (var i = 0; i < files.length; i++) {
      try {
        var response = await fetch(files[i]);
        if (!response.ok) continue;
        var b = await decoder.decodeAudioData(await response.arrayBuffer());
        if (Math.abs(b.duration - 48) <= .05) return b;
      } catch (_) {}
    }
    return null;
  }
  function awaken(fromGesture) {
    try {
      if (ctx && (ctx.state === "closed" || (fromGesture === true && ctx.state === "interrupted"))) {
        stop();
        var old = ctx;
        ctx = bus = load = suspending = null;
        try { old.close().catch(function () {}); } catch (_) {}
      }
      if (!ctx) {
        ctx = new AudioEngine();
        bus = ctx.createGain();
        bus.gain.value = 0;
        bus.connect(ctx.destination);
        var created = ctx;
        created.addEventListener("statechange", function () {
          if (ctx === created && created.state === "running" && !source) start();
        });
      }
      var current = ctx;
      if (current.state !== "running" || suspending === current) current.resume().then(function () {
        if (ctx === current && !source) start();
      }, function () {});
      if (!buffer && !load) {
        load = fetchTrack(current).then(function (b) {
          if (ctx !== current) return;
          buffer = b; load = null; start();
        });
      }
      start();
    } catch (_) {}
  }
  function releaseOutput() {
    if (!ctx || ctx.state !== "running" || suspending === ctx) return;
    var current = ctx;
    suspending = current;
    var clear = function () {
      if (suspending === current) { suspending = null; start(); }
    };
    try { current.suspend().then(clear, clear); } catch (_) { clear(); }
  }
  function sync(immediate) {
    var next = shouldPlay();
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
    if (e.target && e.target.closest && e.target.closest("#sunToggle") || shouldPlay()) {
      if (!ctx || ctx.state !== "running" || suspending === ctx || !buffer) awaken(e.isTrusted === true);
    }
  }
  document.addEventListener("click", gesture, true);
  document.addEventListener("pointerup", gesture, true);
  var observer = new MutationObserver(function () { sync(false); });
  observer.observe(stage, {attributes: true, attributeFilter: ["class"]});
  document.addEventListener("visibilitychange", function () {
    sync(document.hidden);
    if (document.hidden) releaseOutput();
  });
  window.addEventListener("pagehide", function () { pageAway = true; sync(true); releaseOutput(); });
  window.addEventListener("pageshow", function () { pageAway = false; sync(false); });
  sync(false);
})();
