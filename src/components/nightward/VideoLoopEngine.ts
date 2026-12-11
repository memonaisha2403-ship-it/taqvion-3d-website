export const HERO_VIDEO_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261205_061330_6f7ef758-7bc7-48b9-a65e-31c47deb6927.mp4';

export const HERO_POSTER_URL =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261205_061154_818fb339-eea3-4c90-abc3-5274eb8ef6c2.png&w=1080&q=85';

export const ICON_SHEET_VIDEO_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261205_061337_fd48b3f8-6b0c-40d8-91f0-27bb47dada0f.mp4';

export const ICON_SHEET_STILL_URL =
  'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261205_061158_b9af0310-4271-49f3-9dbf-bd3b6c4adfad.png&w=1600&q=85';

const LOOP_E = 4.0;
const LOOP_X = 0.2;
const PLAYBACK_RATE = 1.04;

export class LoopPair {
  active: HTMLVideoElement;
  idle: HTMLVideoElement;
  fading = false;
  w = 0;
  paused = false;
  private onMetaA: () => void;
  private onMetaB: () => void;

  constructor(videoA: HTMLVideoElement, videoB: HTMLVideoElement) {
    this.active = videoA;
    this.idle = videoB;

    this.onMetaA = () => {
      videoA.playbackRate = PLAYBACK_RATE;
    };
    this.onMetaB = () => {
      videoB.playbackRate = PLAYBACK_RATE;
    };

    videoA.addEventListener('loadedmetadata', this.onMetaA);
    videoB.addEventListener('loadedmetadata', this.onMetaB);
    videoA.playbackRate = PLAYBACK_RATE;
    videoB.playbackRate = PLAYBACK_RATE;
  }

  start(paused = false) {
    this.paused = paused;
    try {
      this.active.currentTime = 0;
      this.idle.currentTime = 0;
    } catch {
      // Ignore seek before metadata ready
    }
    this.fading = false;
    this.w = 0;
    if (!paused) {
      this.active.play().catch(() => {});
    } else {
      this.active.pause();
      this.idle.pause();
    }
  }

  setPaused(paused: boolean) {
    this.paused = paused;
    if (paused) {
      this.active.pause();
      this.idle.pause();
    } else {
      this.active.play().catch(() => {});
      if (this.fading) {
        this.idle.play().catch(() => {});
      }
    }
  }

  tick() {
    if (this.paused) return;
    const A = this.active;
    const B = this.idle;

    if (!this.fading) {
      if (A.paused && !A.ended && A.readyState >= 2) {
        A.play().catch(() => {});
      }
      if (A.currentTime >= LOOP_E || A.ended) {
        try {
          B.currentTime = 0;
        } catch {
          // Ignore seek errors
        }
        B.playbackRate = PLAYBACK_RATE;
        B.play().catch(() => {});
        this.fading = true;
        this.w = 0;
      }
    } else {
      this.w = Math.min(1, Math.max(0, B.currentTime / LOOP_X));
      if (B.currentTime >= LOOP_X || A.ended) {
        A.pause();
        try {
          A.currentTime = 0;
        } catch {
          // Ignore
        }
        this.active = B;
        this.idle = A;
        this.fading = false;
        this.w = 0;
      }
    }
  }

  applyHeroStyles() {
    this.active.style.opacity = '1';
    this.active.style.zIndex = '1';
    this.idle.style.zIndex = '2';
    this.idle.style.opacity = this.fading ? String(this.w) : '0';
  }

  seekPhase(p: number) {
    const pass = Math.floor(p / LOOP_E);
    const ph = ((p % LOOP_E) + LOOP_E) % LOOP_E;
    if (pass > 0 && ph < LOOP_X) {
      try {
        this.active.currentTime = LOOP_E + ph;
        this.idle.currentTime = ph;
      } catch {
        // Ignore
      }
      this.fading = true;
      this.w = ph / LOOP_X;
    } else {
      try {
        this.active.currentTime = ph;
      } catch {
        // Ignore
      }
      this.fading = false;
      this.w = 0;
    }
  }

  destroy() {
    this.active.removeEventListener('loadedmetadata', this.onMetaA);
    this.idle.removeEventListener('loadedmetadata', this.onMetaB);
    this.active.pause();
    this.idle.pause();
  }
}

const VERT_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  v_uv.y = 1.0 - v_uv.y;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision mediump float;
uniform sampler2D u_texA;
uniform sampler2D u_texB;
uniform float u_w;
uniform vec4 u_crop;
varying vec2 v_uv;
void main() {
  vec2 t = u_crop.xy + v_uv * u_crop.zw;
  vec3 cA = texture2D(u_texA, t).rgb;
  vec3 cB = texture2D(u_texB, t).rgb;
  vec3 c = mix(cA, cB, u_w);
  vec3 bg = vec3(0.059, 0.045, 0.118);
  float a = smoothstep(0.03, 0.15, distance(c, bg));
  vec3 f = clamp((c - bg * (1.0 - a)) / max(a, 0.0001), 0.0, 1.0);
  gl_FragColor = vec4(f * a, a);
}
`;

export class IconSheetRenderer {
  private canvas: HTMLCanvasElement;
  private gl: WebGLRenderingContext | null = null;
  private texA: WebGLTexture | null = null;
  private texB: WebGLTexture | null = null;
  private uW: WebGLUniformLocation | null = null;
  private uCrop: WebGLUniformLocation | null = null;
  private cropX: number;
  private liveAdded = false;

  constructor(canvas: HTMLCanvasElement, cropX: number) {
    this.canvas = canvas;
    this.cropX = cropX;
    this.initGl();
  }

  private initGl() {
    const gl = this.canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
    });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const aPos = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const makeTex = (unit: number) => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return t;
    };

    this.texA = makeTex(0);
    this.texB = makeTex(1);
    gl.uniform1i(gl.getUniformLocation(prog, 'u_texA'), 0);
    gl.uniform1i(gl.getUniformLocation(prog, 'u_texB'), 1);
    this.uW = gl.getUniformLocation(prog, 'u_w');
    this.uCrop = gl.getUniformLocation(prog, 'u_crop');

    this.gl = gl;
  }

  isInViewport(marginPx = 50): boolean {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return false;
    return (
      rect.bottom >= -marginPx &&
      rect.top <= (window.innerHeight || document.documentElement.clientHeight) + marginPx
    );
  }

  draw(pair: LoopPair, force = false) {
    const gl = this.gl;
    if (!gl || !this.texA || !this.texB) return;
    if (!force && !this.isInViewport(50)) return;

    const A = pair.active;
    const B = pair.w > 0 ? pair.idle : pair.active;
    if (A.readyState < 2 || B.readyState < 2) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.max(1, Math.round(this.canvas.clientWidth * dpr));
    const targetH = Math.max(1, Math.round(this.canvas.clientHeight * dpr));
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }

    gl.viewport(0, 0, targetW, targetH);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    try {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.texA);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, A);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.texB);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, B);
    } catch {
      return;
    }

    gl.uniform1f(this.uW, pair.w);
    gl.uniform4f(this.uCrop, this.cropX / 1920, 282 / 1080, 520 / 1920, 520 / 1080);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    if (!this.liveAdded) {
      this.liveAdded = true;
      this.canvas.classList.add('live');
    }
  }

  destroy() {
    if (!this.gl) return;
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
    this.gl = null;
  }
}
