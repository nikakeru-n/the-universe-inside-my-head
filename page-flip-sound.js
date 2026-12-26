/* Play the unchanged page-flip sample through a short-lived source per turn.
   Unlock the shared output on a gesture, including the tap that starts TOC turns. */
window.createPageFlipSound = function (url) {
  "use strict";
  var Context = window.AudioContext || window.webkitAudioContext;
  var Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  var ctx = null, source = null, buffer = null, bytes = null;
  var loading = false, decoding = false, suspending = null;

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
    suspending = null;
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
      if (ctx.state !== "running" || suspending === ctx) {
        // A suspended resume request may be waiting for actual touch activation.
        // Retry on each real gesture rather than relying on that pending request.
        ctx.resume().catch(function () {});
      }
    } catch (e) {}
  }

  function play() {
    if (!buffer || !ctx || ctx.state !== "running" || suspending === ctx || document.hidden) return false;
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
  // Stop audio and relinquish the output while away, but keep gesture
  // authorization across BFCache. warm() resumes only on a real gesture.
  function releaseOutput() {
    stop();
    if (!ctx || ctx.state !== "running" || suspending === ctx) return;
    var current = ctx;
    suspending = current;
    var clear = function () { if (suspending === current) suspending = null; };
    try { current.suspend().then(clear, clear); } catch (e) { clear(); }
  }
  document.addEventListener("visibilitychange", function () { if (document.hidden) releaseOutput(); });
  window.addEventListener("pagehide", function (event) {
    if (event.persisted) releaseOutput();
    else reset();
  });
  return { warm: warm, play: play, stop: stop };
};
