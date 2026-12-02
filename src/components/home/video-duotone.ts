const vertexSource = `#version 300 es
out vec2 uv;

void main() {
  uv = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(uv * 2.0 - 1.0, 0.0, 1.0);
}
`;

const fragmentSource = `#version 300 es
precision highp float;

in vec2 uv;
out vec4 color;
uniform sampler2D frameTexture;
uniform vec2 crop;
uniform vec3 highlight;
uniform vec3 shadow;
uniform float contrast;
uniform float midpoint;

const float blendMix = 100.0;

float srgbToLinear(float channel) {
  return channel <= 0.04045
    ? channel / 12.92
    : pow((channel + 0.055) / 1.055, 2.4);
}

float linearToSrgb(float channel) {
  return channel <= 0.0031308
    ? channel * 12.92
    : 1.055 * pow(channel, 1.0 / 2.4) - 0.055;
}

void main() {
  vec4 inputColor = texture(frameTexture, (uv - 0.5) * crop + 0.5);
  float safeAlpha = max(inputColor.a, 0.0001);
  float linR = srgbToLinear(inputColor.r / safeAlpha);
  float linG = srgbToLinear(inputColor.g / safeAlpha);
  float linB = srgbToLinear(inputColor.b / safeAlpha);
  float luminance = 0.2126 * linR + 0.7152 * linG + 0.0722 * linB;
  float mid = mix(0.1, 0.9, midpoint / 100.0);
  float exponent = mix(0.3, 3.0, contrast / 100.0);
  float shifted = clamp(luminance - mid + 0.5, 0.0, 1.0);
  float curved = pow(shifted, exponent);
  vec3 highlightLinear = vec3(
    srgbToLinear(highlight.r),
    srgbToLinear(highlight.g),
    srgbToLinear(highlight.b)
  );
  vec3 shadowLinear = vec3(
    srgbToLinear(shadow.r),
    srgbToLinear(shadow.g),
    srgbToLinear(shadow.b)
  );
  vec3 duotone = mix(shadowLinear, highlightLinear, curved);
  vec3 duotoneSrgb = vec3(
    linearToSrgb(duotone.r),
    linearToSrgb(duotone.g),
    linearToSrgb(duotone.b)
  );
  float mixAmount = blendMix / 100.0;
  vec3 unpremultiplied = inputColor.rgb / safeAlpha;
  vec3 blended = mix(unpremultiplied, duotoneSrgb, mixAmount);
  color = vec4(blended * inputColor.a, inputColor.a);
}
`;

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string,
) {
  const shader = gl.createShader(type);
  if (!shader) return null;

  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;

  gl.deleteShader(shader);
  return null;
}

type DuotonePalette = {
  contrast?: number
  highlight: readonly [number, number, number]
  midpoint?: number
  shadow: readonly [number, number, number]
}

const defaultPalette: DuotonePalette = {
  highlight: [1, 0.95, 0.85],
  shadow: [0.05, 0.05, 0.2],
}

export function createVideoDuotone(
  canvas: HTMLCanvasElement,
  palette: DuotonePalette = defaultPalette,
) {
  const gl = canvas.getContext("webgl2", { antialias: false });
  if (!gl) return null;

  const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  const texture = gl.createTexture();

  if (program && vertex && fragment) {
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
  }
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);

  if (
    !program ||
    !texture ||
    !gl.getProgramParameter(program, gl.LINK_STATUS)
  ) {
    gl.deleteProgram(program);
    gl.deleteTexture(texture);
    return null;
  }

  gl.useProgram(program);
  gl.uniform3fv(
    gl.getUniformLocation(program, "highlight"),
    new Float32Array(palette.highlight),
  );
  gl.uniform3fv(
    gl.getUniformLocation(program, "shadow"),
    new Float32Array(palette.shadow),
  );
  gl.uniform1f(gl.getUniformLocation(program, "contrast"), palette.contrast ?? 50);
  gl.uniform1f(gl.getUniformLocation(program, "midpoint"), palette.midpoint ?? 50);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  const crop = gl.getUniformLocation(program, "crop");
  let textureWidth = 0;
  let textureHeight = 0;

  return {
    draw(source: TexImageSource, width: number, height: number) {
      if (width !== textureWidth || height !== textureHeight) {
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          source,
        );
        textureWidth = width;
        textureHeight = height;
      } else {
        gl.texSubImage2D(
          gl.TEXTURE_2D,
          0,
          0,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          source,
        );
      }

      const ratio = (canvas.width * height) / (canvas.height * width);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(crop, Math.min(1, ratio), Math.min(1, 1 / ratio));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
    },
  };
}
