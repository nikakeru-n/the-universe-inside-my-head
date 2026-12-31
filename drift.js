/* Billboard artwork is rendered directly in the same 360° space as the page.
   Angles are continuous, so crossing ±180° never clips a sprite. */
(() => {
  const DEG = Math.PI / 180;
  const SCALE = 0.29; // 3 × the previous 0.58 / 6 angular size.
  const SPEED = 1.25; // deg/s; the site's nominal idle yaw is 1 deg/s.
  const PERIOD = 360 / SPEED;
  const motion = [
  ["cube-head-rounded.webp",-177,5,22,4.0,0.25,-1,1,1.0],
  ["headphones-duo.webp",-112,20,25,3.0,1.0,-1,19,0.7468247248094835],
  ["headphones-girl.webp",-57,-14,21,4.7,2.35,-1,1,0.49316170555108607],
  ["review_02.webp",-15,10,12,7.8,0.55,1,31,0.8148148148148148],
  ["zenigeba.webp",24,17,24,3.7,3.65,1,19,0.6138528138528139],
  ["headphones-boy.webp",91,-10,18,5.0,4.85,-1,31,0.3175542406311637],
  ["active_05.webp",139,22,16,6.1,5.3,1,31,0.8685714285714285],
  ["blonde-pixel.png",7,73.62,20,5.8,2.34,-1,26,0.742690058],
  ["owl-ink.webp",-147,-66.17,21,5.5,1.51,1,15,0.603651987],
  ["elephant-ink.webp",56,65.15,13,6.2,4.22,-1,23,1.804075235],
  ["neko-ink.webp",-87,-67.97,12,6.0,5.42,1,18,2.060070671],
  ["chameleon-ink.webp",115,-65.22,7.2,5.6,0.58,1,10,3.813186813],
  ["red-hat-character.webp",-34,76.08,20,5.8,1.3,-1,17,0.6666666666666666],
  ["ennoki-aircraft-walnut-thick.webp",180,-12,20.5,6.2,4.08,1,8,1.3333333333333333]
  ];

  // Two independent loops on separate routes, with opposite directions.
  const videoMotion = [
    { file: "capricorn-pedal.mp4", integralFrame: true,
      config: ["capricorn-pedal.webp", 0.5, -8, 20.5, 6.6, 1.85, -1, 4, 640 / 332] },
    { file: "headphones-duo-waking.mp4",
      config: ["headphones-duo-actions.webp", 19, -27, 19, 6.3, 3.05, 1, 12, 1] },
    { file: "headphones-duo-making.mp4",
      config: ["headphones-duo-making.webp", 151, -55, 19, 6.3, 5.3, -1, 10, 1] }
  ];

  const state = ([, bearing, latitude, height, depth, phase, direction, inclination, aspect], seconds) => {
    const t = (seconds % PERIOD) * SPEED * DEG;
    const lo = bearing * DEG + direction * t + 0.45 * DEG * (
      9 * (Math.sin(t + phase) - Math.sin(phase)) +
      2.5 * (Math.sin(2 * t + 1.7 * phase) - Math.sin(1.7 * phase))
    );
    const la = 0.46 * latitude * DEG + Math.atan(Math.tan(inclination * DEG) * Math.sin(lo - phase * 0.77));
    const distance = depth * (1 + 0.11 * Math.sin(t + phase + 0.5) + 0.025 * Math.sin(2 * t + 2.1 * phase));
    const halfHeight = SCALE * depth * Math.tan(0.5 * height * DEG);
    const tilt = DEG * (5.5 * Math.sin(t + 1.6 * phase) + 2.4 * Math.sin(2 * t + phase));
    return { lo, la, distance, halfHeight, tilt, aspect };
  };

  // The sheets have independent courses and turn clocks.
  const papers = [
    { file: "sketch-2636.webp", bearing: -7, latitude: 31, direction: 1, phase: 0.05,
      depth: 6.9, height: 7.4, aspect: 1.40625, bendTime: 3.45,
      corner: 1, back: [225 / 255, 218 / 255, 201 / 255] },
    { file: "sketch-2635.webp", bearing: 166, latitude: -12, direction: -1, phase: 2.91,
      depth: 6.7, height: 7.0, aspect: 1.323529412, bendTime: 3.95,
      corner: -1, back: [241 / 255, 231 / 255, 210 / 255] },
    { file: "sketch-2729.webp", bearing: 3.5, latitude: -13, depth: 6.8,
      height: 7.1, aspect: 1.3567318757192175, yawTurn: true, back: [0.969, 0.969, 0.965] }
  ];

  // Superimpose the first floating-sketches GIF's two distinct flight
  // gestures on the spherical routes. Their float and fold clocks do not lock.
  function paperFloat(paper, seconds) {
    const first = paper.corner > 0;
    const t = seconds * 2 * Math.PI / (first ? 9.7 : 12.3);
    const s = Math.sin, c = Math.cos;
    return first ? {
      x: 0.137 * s(t + 0.03) + 0.045 * s(2 * t + 0.7),
      y: 0.120 * c(t + 0.11) + 0.061 * s(2 * t - 0.9),
      size: 0.370 + 0.087 * s(t + 0.63),
      pitch: 0.22 * s(2 * t + 0.28) + 0.17 * s(t - 0.44),
      yaw: 0.34 * s(t - 0.25) + 0.11 * c(2 * t),
      roll: 0.28 * s(t - 0.78) + 0.11 * c(2 * t + 0.2)
    } : {
      x: 0.116 * s(-t + 0.33) + 0.046 * c(2 * t + 0.31),
      y: 0.145 * c(t + 1.4) + 0.037 * s(2 * t + 0.32),
      size: 0.386 + 0.081 * c(t + 0.08),
      pitch: 0.26 * c(2 * t + 0.38) + 0.13 * c(t - 0.7),
      yaw: 0.38 * c(t + 0.68) + 0.12 * s(2 * t),
      roll: -0.27 * c(t + 0.88) + 0.09 * s(2 * t - 0.6)
    };
  }

  // The hold timers count only drifting time, not either paper's turn.
  const FIRST_DRIFT = 5, SECOND_DRIFT = 8;
  const SECOND_TURN = FIRST_DRIFT + papers[0].bendTime + SECOND_DRIFT;
  const PAPER_TURN_WINDOW = SECOND_TURN + papers[1].bendTime;
  function paperTurnProgress(paper, seconds) {
    const slot = paper.corner > 0 ? FIRST_DRIFT : SECOND_TURN;
    const elapsed = seconds % PAPER_TURN_WINDOW - slot;
    if (elapsed < 0) return 0;
    if (elapsed >= paper.bendTime) return 1;
    return 0.018 + 0.973 * (elapsed / paper.bendTime);
  }

  function cornerPivotState(paper, seconds, openingLat) {
    // Match the preview's eight-second drift and sixteen-second turn clock.
    const t = seconds * Math.PI / 4;
    const dx = 88 * Math.sin(t - .45) + 12 * Math.sin(2 * t + .3);
    const dy = -54 * Math.sin(t + .37) + 14 * Math.cos(2 * t - .3);
    const scale = 111 + 17 * Math.sin(t - .15) + 5 * Math.cos(2 * t - 1.1);
    // Start above and to the right of the first card, clear of the aircraft.
    // After the first turn, ease into the wide, free-floating route.
    const release = ease(13, 22, seconds);
    const departure = .85 * Math.max(0, seconds - 13) * release;
    const latitude = openingLat + release * (paper.latitude - openingLat);
    const bearing = 2.5 + release * (paper.bearing - 2.5);
    return { paper, lo: (bearing + departure + (.023 + .062 * release) * dx) * DEG,
      la: (latitude - (.034 + .066 * release) * dy) * DEG, distance: paper.depth * 111 / scale,
      aspect: paper.aspect, halfHeight: Math.tan(.5 * paper.height * DEG) * paper.depth,
      tilt: -.17 + .26 * Math.sin(t + .25) + .09 * Math.sin(2*t - .3),
      bendPitch: .10 + .51 * Math.sin(t - .7) - .12 * Math.cos(2*t),
      bendYaw: .19 + .63 * Math.sin(t + .50) + .11 * Math.cos(2*t + .8),
      swivel: -2 * Math.PI * ease(9.15, 12.20, seconds % 16), driftTime: t, progress: 0 };
  }
  const paperState = (paper, seconds, openingLat) => {
    if (paper.yawTurn) return cornerPivotState(paper, seconds, openingLat);
    const p = paper.phase;
    const first = paper.corner > 0;
    const t = seconds * (first ? 1.17 : 1.31) * DEG;
    const launch = paperFloat(paper, 0), float = paperFloat(paper, seconds);
    const lo = paper.bearing * DEG + paper.direction * t + DEG *
      (6 * (Math.sin(t + p) - Math.sin(p)) + 2 * (Math.sin(2 * t + p) - Math.sin(p)) +
      36 * (float.x - launch.x));
    const la = (paper.latitude + 12 * (Math.sin(t + p) - Math.sin(p)) +
      53 * (launch.y - float.y)) * DEG;
    const distance = paper.depth * (1 + 0.10 * Math.sin(t + p + 1.5)) *
      ((first ? 0.370 : 0.386) / float.size);
    return { paper, lo, la, distance, aspect: paper.aspect,
      halfHeight: Math.tan(0.5 * paper.height * DEG) * paper.depth,
      tilt: float.roll + 5 * DEG * Math.cos(t + p),
      bendPitch: float.pitch,
      bendYaw: float.yaw,
      progress: paperTurnProgress(paper, seconds) };
  };

  function ease(lo, hi, v) {
    const q = Math.max(0, Math.min(1, (v - lo) / (hi - lo)));
    return q * q * (3 - 2 * q);
  }

  const PAPER_COLS = 25, PAPER_ROWS = 19;
  const paperIndices = new Uint16Array((PAPER_COLS - 1) * (PAPER_ROWS - 1) * 6);
  for (let row = 0, out = 0; row < PAPER_ROWS - 1; row++) {
    for (let col = 0; col < PAPER_COLS - 1; col++) {
      const a = row * PAPER_COLS + col, b = a + 1, c = a + PAPER_COLS, d = c + 1;
      paperIndices[out++] = a; paperIndices[out++] = c; paperIndices[out++] = b;
      paperIndices[out++] = b; paperIndices[out++] = c; paperIndices[out++] = d;
    }
  }

  // The bend follows the last GIF: move the fold inward, then continue to a
  // full turn with the diagonal corner last. Integrate the tangent to preserve
  // paper length, including when the reverse side passes in front.
  function paperProfile(progress, extent, curve, along, depth) {
    const first = Math.min(progress, 0.55);
    const travel = ease(0.025, 0.52, first) * (1 - ease(0.65, 0.995, first));
    const flex = ease(0.018, 0.40, first) * (1 - ease(0.56, 0.985, first));
    const start = 1 - (0.075 + 0.855 * travel);
    const width = 0.25 + 0.21 * travel;
    let oldX = 0, oldZ = 0;
    const n = curve.length - 1, halfStep = extent / (2 * n);
    for (let i = 0; i <= n; i++) {
      const q = i / n;
      const initial = 3.01 * flex * ease(start, start + width, q);
      const finish = ease(0.53 + 0.125 * (1 - q), 0.86 + 0.131 * (1 - q), progress);
      const phi = initial + (2 * Math.PI - initial) * finish;
      const dx = Math.cos(phi) - 1, dz = -Math.sin(phi);
      curve[i] = phi;
      along[i] = i ? along[i - 1] + (dx + oldX) * halfStep : 0;
      depth[i] = i ? depth[i - 1] + (dz + oldZ) * halfStep : 0;
      oldX = dx; oldZ = dz;
    }
  }

  window.createSolarPanorama = function (canvas, perspective) {
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: true });
    const inactive = { setView() {}, setActive() {}, hitGuide() { return false; } };
    if (!gl) return inactive;

    let paperFace, backColor, packedVideo, videoFrame;

    function setup() {
      const shader = (type, source) => {
        const sh = gl.createShader(type);
        gl.shaderSource(sh, source);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh));
        return sh;
      };
      const program = gl.createProgram();
      gl.attachShader(program, shader(gl.VERTEX_SHADER, `
        attribute vec4 aClip;
        attribute vec2 aUV;
        attribute float aShade;
        varying vec2 vUV;
        varying float vShade;
        void main() {
          vUV = aUV;
          vShade = aShade;
          gl_Position = aClip;
        }`));
      gl.attachShader(program, shader(gl.FRAGMENT_SHADER, `
        precision mediump float;
        varying vec2 vUV;
        varying float vShade;
        uniform sampler2D uSprite;
        uniform bool uPaper;
        uniform bool uPackedVideo;
        uniform bool uVideoFrame;
        uniform vec3 uBack;
        void main() {
          vec2 uv = vUV;
          if (uVideoFrame) {
            vec2 nearest = min(vUV, 1.0 - vUV);
            float edge = min(nearest.x, nearest.y);
            if (edge < 0.083) {
              // Follow each walnut rail lengthwise, with miter joints in the corners.
              if (edge >= 0.068) {
                gl_FragColor = vec4(1.0);
                return;
              }
              bool horizontal = nearest.y <= nearest.x;
              float along = horizontal ? vUV.x : vUV.y + 0.31;
              float rail = edge / 0.068;
              float grain = sin(rail * 39.0 + 1.1 * sin(along * 15.0))
                + 0.55 * sin(rail * 76.0 + along * 24.0)
                + 0.32 * sin(rail * 19.0 - along * 10.0);
              vec3 wood = vec3(0.29, 0.155, 0.088);
              wood += grain * vec3(0.041, 0.026, 0.015);
              float ridge = smoothstep(0.06, 0.17, rail) * (1.0 - smoothstep(0.22, 0.4, rail));
              wood += ridge * vec3(0.18, 0.12, 0.075);
              float rabbet = smoothstep(0.70, 0.79, rail) * (1.0 - smoothstep(0.83, 0.94, rail));
              wood += rabbet * vec3(0.12, 0.08, 0.045);
              wood *= mix(0.67, 1.0, smoothstep(0.035, 0.15, rail));
              wood *= 1.0 - 0.43 * smoothstep(0.87, 1.0, rail);
              wood *= mix(0.68, 1.0, smoothstep(0.001, 0.006, abs(nearest.x - nearest.y)));
              float coverage = smoothstep(0.001, 0.004, edge);
              gl_FragColor = vec4(wood * coverage, coverage);
              return;
            }
            uv = (vUV - 0.083) / 0.834;
          }
          vec4 color;
          if (uPackedVideo) {
            // H.264 color on the left, grayscale alpha on the right.
            float x = clamp(uv.x, 0.00131, 0.99869) * 0.5;
            vec3 rgb = texture2D(uSprite, vec2(x, uv.y)).rgb;
            float alpha = smoothstep(0.015, 0.985, texture2D(uSprite, vec2(x + 0.5, uv.y)).r);
            color = vec4(rgb * alpha, alpha);
          } else {
            color = texture2D(uSprite, uv);
          }
          if (uVideoFrame) {
            color = vec4(color.rgb + (1.0 - color.a), 1.0);
          }
          if (uPaper) {
            if (color.a < 0.12) discard;
            color.rgb = (gl_FrontFacing ? color.rgb : uBack * color.a) * vShade;
          }
          gl_FragColor = color;
        }`));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);
      const clip = gl.getAttribLocation(program, "aClip");
      const uv = gl.getAttribLocation(program, "aUV");
      const shade = gl.getAttribLocation(program, "aShade");
      paperFace = gl.getUniformLocation(program, "uPaper");
      backColor = gl.getUniformLocation(program, "uBack");
      packedVideo = gl.getUniformLocation(program, "uPackedVideo");
      videoFrame = gl.getUniformLocation(program, "uVideoFrame");
      gl.uniform1i(paperFace, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, paperVertices.byteLength, gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, paperIndices, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(clip);
      gl.enableVertexAttribArray(uv);
      gl.vertexAttribPointer(clip, 4, gl.FLOAT, false, 28, 0);
      gl.vertexAttribPointer(uv, 2, gl.FLOAT, false, 28, 16);
      gl.enableVertexAttribArray(shade);
      gl.vertexAttribPointer(shade, 1, gl.FLOAT, false, 28, 24);
      gl.uniform1i(gl.getUniformLocation(program, "uSprite"), 0);
      gl.clearColor(1, 1, 1, 1);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    }

    const sprites = motion.map(config => ({ config, image: new Image(), texture: null }));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sheets = papers.map(paper => ({ paper, image: new Image(), texture: null }));
    const animated = videoMotion.map(({file, config, integralFrame}) => {
      const video = document.createElement("video");
      video.className = "panorama-source";
      video.setAttribute("aria-hidden", "true");
      video.setAttribute("playsinline", "");
      video.setAttribute("muted", "");
      video.tabIndex = -1;
      video.playsInline = video.muted = video.defaultMuted = video.loop = true;
      video.preload = "none";
      return { config, image: new Image(), texture: null, file, video, integralFrame, videoTexture: null, videoTime: -1,
        videoWanted: false, playPending: false, retryAt: 0 };
    });
    const objects = [...sprites, ...sheets, ...animated];
    const quad = new Float32Array(28);
    const paperVertices = new Float32Array(PAPER_ROWS * PAPER_COLS * 7);
    const curve = new Float64Array(193), along = new Float64Array(193), depth = new Float64Array(193);
    const corners = [[-1, 1], [-1, -1], [1, 1], [1, -1]];
    let active = false, frame = 0, since = null, elapsed = 0;
    let pageAway = false;
    let guidePolygon = null;
    let pitch = 0, yaw = 0, gyroBasis = null, dirty = true, lastDraw = -Infinity;

    function schedule() {
      if (!frame && active && !pageAway && !document.hidden && !gl.isContextLost()) {
        frame = requestAnimationFrame(draw);
      }
    }
    // Keep the same walnut frame, orbital coordinates and overall texture aspect.
    // Fit the complete new photograph inside the frame without cropping or
    // stretching the drawing. Only the old frame's horizontal rails are adjusted.
    function composeEnnokiArtwork(sprite) {
      if (!sprite.image.naturalWidth || !sprite.artwork.naturalWidth) return;
      const surface = document.createElement("canvas");
      surface.width = 1448;
      surface.height = 1086;
      const ctx = surface.getContext("2d", {alpha: true});
      if (!ctx) return;
      const frameImage = sprite.image;
      ctx.drawImage(frameImage, 0, 0, 129, 1086, 0, 0, 152, 1086);
      ctx.drawImage(frameImage, 129, 0, 1190, 1086, 152, 0, 1144, 1086);
      ctx.drawImage(frameImage, 1319, 0, 129, 1086, 1296, 0, 152, 1086);
      // The artwork remains 4:3: 1144 by 858; no trimming of the original margins.
      ctx.drawImage(sprite.artwork, 152, 113, 1144, 858);
      sprite.framedArtwork = surface;
      upload(sprite);
    }
    function upload(sprite) {
      const source = sprite.framedArtwork || sprite.image;
      const w = source.naturalWidth || source.width, h = source.naturalHeight || source.height;
      if (!w || !h || gl.isContextLost() || (sprite.artwork && !sprite.framedArtwork && !sprite.artworkFailed)) return;
      if (sprite.texture) gl.deleteTexture(sprite.texture);
      sprite.texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, sprite.texture);
      const mipmapped = (w & (w - 1)) === 0 && (h & (h - 1)) === 0;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mipmapped ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      if (mipmapped) gl.generateMipmap(gl.TEXTURE_2D);
      dirty = true;
      schedule();
    }

    // Playback is separate from the frame's orbital position. Warm it outside the
    // projected viewport; a wider stop margin keeps panning from toggling it repeatedly.
    function pauseClip(sprite) {
      sprite.videoWanted = false;
      sprite.retryAt = 0;
      if (!sprite.video.paused || sprite.playPending) sprite.video.pause();
    }

    function updateClip(sprite, pose, m, warmX, warmY, keepX, keepY, t) {
      const cosLat = Math.cos(pose.la);
      const x = cosLat * Math.sin(pose.lo), y = -Math.sin(pose.la), z = -cosLat * Math.cos(pose.lo);
      const forward = -(m[6] * x + m[7] * y + m[8] * z);
      const side = m[0] * x + m[1] * y + m[2] * z;
      const up = m[3] * x + m[4] * y + m[5] * z;
      const wide = sprite.videoWanted;
      if (forward <= 0 || Math.abs(side) > forward * (wide ? keepX : warmX) ||
          Math.abs(up) > forward * (wide ? keepY : warmY)) {
        if (wide) pauseClip(sprite);
        return;
      }
      sprite.videoWanted = true;
      const {video, file} = sprite;
      if (!video.hasAttribute("src")) video.src = "media/drift/" + file;
      if (video.paused && !sprite.playPending && t >= sprite.retryAt) {
        sprite.playPending = true;
        sprite.retryAt = t + 1000;
        video.play().catch(() => {}).finally(() => {
          sprite.playPending = false;
          if (!sprite.videoWanted && !video.paused) video.pause();
        });
      }
      uploadVideo(sprite);
    }

    function uploadVideo(sprite) {
      const {video} = sprite;
      if (video.paused || video.readyState < 2 || gl.isContextLost()) return;
      if (sprite.videoTexture && Math.abs(video.currentTime - sprite.videoTime) < 0.046) return;
      if (!sprite.videoTexture) {
        sprite.videoTexture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, sprite.videoTexture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
      } else {
        gl.bindTexture(gl.TEXTURE_2D, sprite.videoTexture);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, video);
      }
      sprite.videoTime = video.currentTime;
    }

    function drawPaper(a, ca, sa, cl, sl, cr, sr, m, sx, syScreen) {
      const h = a.halfHeight, hw = h * a.aspect, d = Math.SQRT1_2 * (a.paper.corner || 0);
      const extent = 2 * Math.SQRT1_2 * (hw + h);
      paperProfile(a.progress, extent, curve, along, depth);
      const interp = (arr, q) => {
        const pos = Math.max(0, Math.min(arr.length - 1, q * (arr.length - 1)));
        const i = Math.min(arr.length - 2, Math.floor(pos));
        return arr[i] + (arr[i + 1] - arr[i]) * (pos - i);
      };
      const anchor = 0.48 * ease(0.54, 0.77, a.progress);
      const anchorX = interp(along, anchor), anchorZ = interp(depth, anchor);
      const pitchC = Math.cos(a.bendPitch), pitchS = Math.sin(a.bendPitch);
      const yawC = Math.cos(a.bendYaw), yawS = Math.sin(a.bendYaw);
      const pivoted = a.paper.yawTurn;
      const spinC = Math.cos(a.swivel || 0), spinS = Math.sin(a.swivel || 0);
      let pivotH = 0, pivotD = 0;
      for (let j = 0, k = 0; j < PAPER_ROWS; j++) {
        const v = j / (PAPER_ROWS - 1), y0 = (2 * v - 1) * h;
        for (let i = 0; i < PAPER_COLS; i++, k += 7) {
          const u = i / (PAPER_COLS - 1), x0 = (2 * u - 1) * hw;
          const q = 0.5 + d * (x0 - y0) / extent;
          const phi = interp(curve, q);
          const shift = interp(along, q) - anchorX;
          let x = x0 + d * shift, y = y0 - d * shift, z = interp(depth, q) - anchorZ;
          if (pivoted) {
            const t = a.driftTime, dx = 2*u - 1, dy = 2*v - 1, diag = .58*dx - .81*dy;
            const flex = 1 - .024 * Math.cos(t) * diag**2;
            x = x0 * flex; y = y0 * flex;
            z = hw * (.20 * Math.sin(t-1.05) * diag**2 + .077 * Math.sin(2.4*diag - t) + .032*dx*dy*Math.cos(t+.65));
          }
          const localY = y * pitchC - z * pitchS, zPitch = y * pitchS + z * pitchC;
          const localX = x * yawC + zPitch * yawS;
          let distance = a.distance - x * yawS + zPitch * yawC;
          let horizontal = localX * cr + localY * sr;
          if (pivoted) {
            // Top-left UV is the origin of the turn. Its position and each
            // vertex's vertical coordinate stay fixed through the yaw.
            if (i === 0 && j === 0) { pivotH = horizontal; pivotD = distance; }
            const dx = horizontal - pivotH, dz = distance - pivotD;
            horizontal = pivotH + spinC * dx + spinS * dz;
            distance = pivotD - spinS * dx + spinC * dz;
          }
          const vertical = localX * sr - localY * cr;
          const xW = distance * cl * sa + horizontal * ca - vertical * sl * sa;
          const yW = -distance * sl - vertical * cl;
          const zW = -distance * cl * ca + horizontal * sa + vertical * sl * ca;
          const w = -(m[6]*xW + m[7]*yW + m[8]*zW);
          paperVertices[k] = sx * (m[0]*xW + m[1]*yW + m[2]*zW);
          paperVertices[k + 1] = syScreen * (m[3]*xW + m[4]*yW + m[5]*zW);
          paperVertices[k + 2] = w - 0.02;
          paperVertices[k + 3] = w;
          paperVertices[k + 4] = u;
          paperVertices[k + 5] = v;
          paperVertices[k + 6] = 1 - 0.12 * (1 - Math.cos(phi)) - 0.15 * Math.sin(phi) ** 2;
        }
      }
      gl.bindTexture(gl.TEXTURE_2D, a.texture);
      gl.uniform1i(paperFace, 1);
      gl.uniform3fv(backColor, a.paper.back);
      gl.enable(gl.DEPTH_TEST);
      // Self-occlude folds, while the scene's existing far-to-near ordering
      // still determines how a paper overlaps other background objects.
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, paperVertices);
      gl.drawElements(gl.TRIANGLES, paperIndices.length, gl.UNSIGNED_SHORT, 0);
      gl.disable(gl.DEPTH_TEST);
      gl.uniform1i(paperFace, 0);
    }

    function draw(t) {
      frame = 0;
      if (!active || pageAway || document.hidden || gl.isContextLost()) return;
      // Also cap drawing while the view moves; CSS cards still respond immediately.
      if (t - lastDraw < 1000 / 30 - 2) {
        schedule();
        return;
      }
      const width = canvas.clientWidth, height = canvas.clientHeight;
      if (!width || !height || !objects.some(sprite => sprite.texture || sprite.videoTexture)) return;
      const scale = Math.min(window.devicePixelRatio || 1, 2240 / Math.max(width, height));
      const bw = Math.max(1, Math.round(width * scale)), bh = Math.max(1, Math.round(height * scale));
      if (canvas.width !== bw) canvas.width = bw;
      if (canvas.height !== bh) canvas.height = bh;
      gl.viewport(0, 0, bw, bh);
      gl.clear(gl.COLOR_BUFFER_BIT);
      guidePolygon = null;

      const seconds = reduced.matches ? 0 : (elapsed + (since === null ? 0 : t - since)) / 1000;
      const cp = Math.cos(pitch), sp = Math.sin(pitch), cy = Math.cos(yaw), sy = Math.sin(yaw);
      const m = gyroBasis || [cy,0,sy,sp*sy,cp,-sp*cy,-cp*sy,sp,cp*cy];
      const sx = 2 * perspective / width, syScreen = -2 * perspective / height;
      const halfX = Math.atan(1 / sx), halfY = Math.atan(-1 / syScreen);
      const clipLimit = (half, margin) => Math.tan(Math.min(89.5 * DEG, half + margin * DEG));
      const warmX = clipLimit(halfX, 15), warmY = clipLimit(halfY, 15);
      const keepX = clipLimit(halfX, 25), keepY = clipLimit(halfY, 25);

      const openingLat = 9 + Math.atan(.25 * height / perspective) / DEG;
      const sorted = objects.filter(sprite => sprite.texture || sprite.video)
        .map(sprite => {
          const pose = sprite.paper ? paperState(sprite.paper, seconds, openingLat) : state(sprite.config, seconds);
          if (sprite.video && !reduced.matches) {
            updateClip(sprite, pose, m, warmX, warmY, keepX, keepY, t);
          }
          const packed = !reduced.matches && Boolean(sprite.videoTexture);
          return { texture: packed ? sprite.videoTexture : sprite.texture, packed, framed: Boolean(sprite.video && !sprite.integralFrame), guide: sprite.file === "capricorn-pedal.mp4", ...pose };
        }).filter(sprite => sprite && sprite.texture)
        .sort((a, b) => b.distance - a.distance);

      // Use the same camera basis as the CSS world and the constellation.
      for (const a of sorted) {
        const ca = Math.cos(a.lo), sa = Math.sin(a.lo), cl = Math.cos(a.la), sl = Math.sin(a.la);
        const cr = Math.cos(a.tilt), sr = Math.sin(a.tilt);
        gl.uniform1i(packedVideo, a.packed ? 1 : 0);
        gl.uniform1i(videoFrame, a.framed ? 1 : 0);
        if (a.paper) {
          drawPaper(a, ca, sa, cl, sl, cr, sr, m, sx, syScreen);
          continue;
        }
        // Expand the quad by the margin so the footage itself stays the same size.
        const hh = a.framed ? a.halfHeight / 0.834 : a.halfHeight;
        for (let i = 0; i < 4; i++) {
          const [u, v] = corners[i];
          const horizontal = hh * (u * a.aspect * cr - v * sr);
          const vertical = hh * (u * a.aspect * sr + v * cr);
          const x = a.distance * cl * sa + horizontal * ca - vertical * sl * sa;
          const y = -a.distance * sl - vertical * cl;
          const z = -a.distance * cl * ca + horizontal * sa + vertical * sl * ca;
          const w = -(m[6]*x + m[7]*y + m[8]*z);
          const k = i * 7;
          quad[k] = sx * (m[0]*x + m[1]*y + m[2]*z);
          quad[k + 1] = syScreen * (m[3]*x + m[4]*y + m[5]*z);
          quad[k + 2] = w - 0.02;
          quad[k + 3] = w;
          quad[k + 4] = (u + 1) / 2;
          quad[k + 5] = (1 - v) / 2;
          quad[k + 6] = 1;
        }
        if (a.guide && [0,1,2,3].every(i => quad[i*7+3] > 0.02)) {
          guidePolygon = [0,1,3,2].map(i => {
            const k=i*7, w=quad[k+3];
            return [(quad[k]/w+1)*.5, (1-quad[k+1]/w)*.5];
          });
        }
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, quad);
        gl.bindTexture(gl.TEXTURE_2D, a.texture);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      canvas.classList.add("is-ready");
      lastDraw = t;
      dirty = false;
      if (!reduced.matches) schedule();
    }

    function sync() {
      const now = performance.now();
      if (active && !pageAway && !document.hidden && !reduced.matches) {
        if (since === null) since = now;
      } else {
        for (const sprite of animated) pauseClip(sprite);
        if (since !== null) elapsed += now - since;
        since = null;
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
      }
      dirty = true;
      schedule();
    }

    try { setup(); } catch { return inactive; }
    canvas.after(...animated.map(sprite => sprite.video));
    for (const sprite of objects) {
      if (!sprite.paper && sprite.config[0] === "ennoki-aircraft-walnut-thick.webp") {
        sprite.artwork = new Image();
        sprite.image.onload = () => sprite.artworkFailed ? upload(sprite) : composeEnnokiArtwork(sprite);
        sprite.artwork.onload = () => composeEnnokiArtwork(sprite);
        sprite.artwork.onerror = () => { sprite.artworkFailed = true; upload(sprite); };
        sprite.artwork.src = "media/drift/ennoki-aircraft-original-20261231.svg";
      } else {
        sprite.image.onload = () => upload(sprite);
      }
      sprite.image.src = "media/drift/" + (sprite.paper ? sprite.paper.file : sprite.config[0]);
    }
    window.addEventListener("resize", () => { dirty = true; schedule(); });
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("pagehide", () => {
      pageAway = true;
      sync();
    });
    window.addEventListener("pageshow", () => {
      pageAway = false;
      lastDraw = -Infinity;
      sync();
    });
    reduced.addEventListener("change", sync);
    canvas.addEventListener("webglcontextlost", event => {
      event.preventDefault();
      canvas.classList.remove("is-ready");
      for (const sprite of animated) pauseClip(sprite);
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    });
    canvas.addEventListener("webglcontextrestored", () => {
      try { setup(); } catch { return; }
      for (const sprite of animated) {
        sprite.videoTexture = null;
        sprite.videoTime = -1;
      }
      for (const sprite of objects) {
        sprite.texture = null;
        upload(sprite);
      }
      sync();
    });

    return {
      setView(p, y, basis) {
        gyroBasis = basis;
        pitch = p * DEG;
        yaw = (y % 360) * DEG;
        dirty = true;
        schedule();
      },
      setActive(value) {
        active = value;
        if (!active) guidePolygon = null;
        sync();
      },
      hitGuide(clientX, clientY) {
        if (!active || pageAway || document.hidden || gl.isContextLost() || !guidePolygon) return false;
        const rect=canvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return false;
        const x=(clientX-rect.left)/rect.width, y=(clientY-rect.top)/rect.height;
        if (x<0||x>1||y<0||y>1) return false;
        let inside=false;
        for (let i=0,j=guidePolygon.length-1;i<guidePolygon.length;j=i++) {
          const [xi,yi]=guidePolygon[i], [xj,yj]=guidePolygon[j];
          if ((yi>y)!==(yj>y) && x<(xj-xi)*(y-yi)/(yj-yi)+xi) inside=!inside;
        }
        return inside;
      }
    };
  };
})();
