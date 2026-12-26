/* Play the unchanged page-flip sample through a short-lived source per turn.
   Unlock the shared output on a gesture, including the tap that starts TOC turns. */
window.createPageFlipSound = function (url) {
  "use strict";
  var Context = window.AudioContext || window.webkitAudioContext;
  var Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  var ctx = null, source = null, buffer = null, bytes = null;
  var loading = false, decoding = false, resuming = null;

  function decode(decoder) {
    if (buffer || !bytes || decoding || !decoder) return;
    decoding = true;
    function done(decoded) {
      if (decoded) buffer = decoded;
      decoding = false;
    }
    try {
      decoder.decodeAudioData(bytes.slice(0), done, function () { done(null); });
    } catch (e) { done(null); }
  }

  function preload() {
    if (!Context || loading || bytes) return;
    loading = true;
    fetch(url).then(function (response) {
      if (!response.ok) throw Error("Page flip sample unavailable");
      return response.arrayBuffer();
    }).then(function (data) {
      bytes = data;
      loading = false;
      var decoder = ctx;
      if (Offline) {
        try { decoder = new Offline(1, 1, 44100); } catch (e) {}
      }
      decode(decoder);
    }).catch(function () { loading = false; });
  }

  function stop() {
    if (!source) return;
    var old = source;
    source = null;
    old.onended = null;
    try { old.stop(); } catch (e) {}
    old.disconnect();
  }

  function reset() {
    stop();
    if (!ctx) return;
    var old = ctx;
    ctx = null;
    resuming = null;
    try { old.close().catch(function () {}); } catch (e) {}
  }

  function warm() {
    if (!Context || document.hidden) return;
    preload();
    try {
      if (!ctx || ctx.state === "closed" || ctx.state === "interrupted") {
        reset();
        ctx = new Context();
      }
      decode(ctx);
      if (ctx.state !== "running" && resuming !== ctx) {
        var pending = ctx;
        resuming = pending;
        var clear = function () { if (resuming === pending) resuming = null; };
        pending.resume().then(clear, clear);
      }
    } catch (e) {}
  }

  function play() {
    if (!buffer || !ctx || ctx.state !== "running" || document.hidden) return false;
    stop();
    try {
      var next = ctx.createBufferSource();
      next.buffer = buffer;
      next.connect(ctx.destination);
      next.onended = function () {
        if (source === next) source = null;
        next.disconnect();
      };
      next.start();
      source = next;
      return true;
    } catch (e) { return false; }
  }

  preload();
  // A history restoration can preserve the already gesture-authorized context.
  // Stop the cue while away, but do not close that context on BFCache entry.
  // warm() still replaces closed/interrupted contexts on the next real gesture.
  document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); });
  window.addEventListener("pagehide", function (event) {
    if (event.persisted) stop();
    else reset();
  });
  return { warm: warm, play: play, stop: stop };
};
