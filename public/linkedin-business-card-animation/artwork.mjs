export function makeSample(back) {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 600;
  const context = canvas.getContext('2d');
  const accent = back ? '#90dfbc' : '#c6addd';
  context.fillStyle = back ? '#183838' : '#28253f';
  context.fillRect(0, 0, 960, 600);
  context.strokeStyle = accent;
  context.lineWidth = 2;
  context.beginPath();
  context.roundRect(28, 28, 904, 544, 28);
  context.stroke();
  context.beginPath();
  context.moveTo(70, 139);
  context.lineTo(890, 139);
  context.stroke();
  context.fillStyle = accent;
  context.font = 'bold 24px system-ui';
  context.fillText(back ? '02  /  REVERSE' : '01  /  FRONT', 70, 108);
  context.fillStyle = '#fff5e1';
  context.font = 'bold 83px system-ui';
  context.fillText(back ? 'Studio Notes' : 'Avery Park', 67, 332);
  context.font = '34px system-ui';
  context.fillText(back ? 'Tools, sketches and small experiments.' : 'Design engineer  /  Sample card', 72, 407);
  return canvas;
}

export function guessCrop(image) {
  const originalWidth = image.width;
  const originalHeight = image.height;
  const scale = Math.min(1, 720 / Math.max(originalWidth, originalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(originalWidth * scale);
  canvas.height = Math.round(originalHeight * scale);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const { width, height } = canvas;
  if (width < 30 || height < 30) return null;
  ctx.drawImage(image, 0, 0, width, height);
  const { data } = ctx.getImageData(0, 0, width, height);
  const color = (x, y) => (x + y * width) * 4;
  const distance = (a, b) => Math.max(
    Math.abs(data[a] - data[b]), Math.abs(data[a + 1] - data[b + 1]),
    Math.abs(data[a + 2] - data[b + 2]), Math.abs(data[a + 3] - data[b + 3])
  );
  const bands = [];
  let firstRow = -1;
  let lastRow = -1;
  let lefts = [];
  let rights = [];
  const minSpan = width * .52;
  const finish = () => {
    if (lefts.length >= Math.max(15, height * .12)) bands.push({ firstRow, lastRow, lefts, rights });
    firstRow = -1;
    lastRow = -1;
    lefts = [];
    rights = [];
  };
  for (let y = 1; y < height - 1; y++) {
    const a = color(0, y);
    const b = color(width - 1, y);
    let left = width;
    let right = -1;
    let count = 0;
    if (distance(a, b) < 15) {
      for (let x = 2; x < width - 2; x++) {
        const point = color(x, y);
        if (distance(point, a) <= 6 || distance(point, b) <= 6) continue;
        left = Math.min(left, x);
        right = x;
        count++;
      }
    }
    if (count < minSpan || right - left < minSpan) {
      if (lastRow !== -1 && y - lastRow > 3) finish();
      continue;
    }
    if (firstRow < 0) firstRow = y;
    lastRow = y;
    lefts.push(left);
    rights.push(right);
  }
  finish();
  bands.sort((a, b) => b.lefts.length - a.lefts.length);
  const band = bands[0];
  if (!band || (bands[1] && bands[1].lefts.length > band.lefts.length * .65)) return null;
  const percentile = (values, fraction) => values.sort((a, b) => a - b)[Math.floor((values.length - 1) * fraction)];
  const left = percentile(band.lefts, .1);
  const right = percentile(band.rights, .9);
  const bodyWidth = right - left + 1;
  const bodyHeight = band.lastRow - band.firstRow + 1;
  const aspect = bodyWidth / bodyHeight;
  const drift = Math.max(percentile(band.lefts, .9) - left, right - percentile(band.rights, .1));
  if (drift > width * .06 || aspect < .85 || aspect > 3.2 || left < 3 || right >= width - 3) return null;
  if (band.firstRow <= 2 || band.lastRow >= height - 3 || bodyHeight > height * .94) return null;
  return [Math.max(0, left + 1) / width, Math.max(0, band.firstRow + 1) / height,
    Math.max(0, width - right) / width, Math.max(0, height - band.lastRow) / height];
}

export function cropRect(image, [left, top, right, bottom]) {
  const { width, height } = image;
  return [left * width, top * height, (1 - left - right) * width, (1 - top - bottom) * height];
}

export function prepareFaces(sides, radius) {
  const rectangles = sides.map(({ image, crop }) => cropRect(image, crop));
  const [, , firstWidth, firstHeight] = rectangles[0];
  const ratio = firstWidth / firstHeight;
  const width = Math.round(Math.min(1080, 1080 * ratio));
  const height = Math.round(Math.min(1080, 1080 / ratio));
  return sides.map(({ image }, index) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.beginPath();
    ctx.roundRect(0, 0, width, height, Math.min(width, height) * radius / 100);
    ctx.clip();
    const rect = rectangles[index];
    const nearMatch = Math.abs(Math.log((rect[2] / rect[3]) / ratio)) < .035;
    const scale = (nearMatch ? Math.max : Math.min)(width / rect[2], height / rect[3]);
    const drawnWidth = rect[2] * scale;
    const drawnHeight = rect[3] * scale;
    ctx.fillStyle = '#181b23';
    ctx.fillRect(0, 0, width, height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, ...rect, (width - drawnWidth) / 2, (height - drawnHeight) / 2, drawnWidth, drawnHeight);
    return canvas;
  });
}

export function angleAt(time, settings) {
  const half = settings.duration / 2;
  const t = time % settings.duration;
  const local = t % half;
  const hold = Math.min(settings.hold, half - .35);
  const fraction = Math.max(0, (local - hold) / (half - hold));
  const eased = fraction * fraction * (3 - 2 * fraction);
  return (settings.motion === 'spin' ? t / settings.duration * Math.PI * 2
    : Math.PI * (Math.floor(t / half) + eased)) + (settings.startingSide ? Math.PI : 0);
}

// A planar texture in homogeneous clip coordinates. The rasterizer performs
// perspective-correct interpolation; there are no independently drawn strip seams.
const pipelines = new WeakMap();
function pipeline(ctx) {
  if (pipelines.has(ctx)) return pipelines.get(ctx);
  let result = null;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl', { alpha:true, premultipliedAlpha:true, antialias:true, preserveDrawingBuffer:true });
    if (!gl) throw Error('WebGL unavailable');
    const compile = (type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader,source); gl.compileShader(shader);
      if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      return shader;
    };
    const program=gl.createProgram();
    gl.attachShader(program,compile(gl.VERTEX_SHADER,
      'attribute vec2 p; uniform vec3 geometry; uniform float depth; varying vec2 uv; void main(){uv=vec2((p.x+1.0)*0.5,(1.0-p.y)*0.5);gl_Position=vec4(p.x*geometry.x*geometry.z,p.y*geometry.y,0.0,1.0-p.x*depth); }'));
    gl.attachShader(program,compile(gl.FRAGMENT_SHADER,
      'precision mediump float; varying vec2 uv; uniform sampler2D card; void main(){gl_FragColor=texture2D(card,uv);}'));
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const buffer=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
    const position=gl.getAttribLocation(program,'p');
    gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
    gl.uniform1i(gl.getUniformLocation(program,'card'),0);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
    const textures=[gl.createTexture(),gl.createTexture()];
    const loaded=[null,null];
    result={canvas,gl,program,geometry:gl.getUniformLocation(program,'geometry'),depth:gl.getUniformLocation(program,'depth'),textures,loaded};
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();pipelines.set(ctx,null)});
  } catch { /* Preserve a CPU fallback on unsupported or restricted GPUs. */ }
  pipelines.set(ctx,result);return result;
}
function gpuFace(ctx,width,height,face,side,c,depth,cardWidth,cardHeight) {
  const p=pipeline(ctx); if(!p||p.gl.isContextLost())return false;
  const {gl,canvas}=p;
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
  gl.viewport(0,0,width,height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(p.program);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,p.textures[side]);
  if(p.loaded[side]!==face){
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,face);
    for(const [name,value] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,name,value);
    p.loaded[side]=face;
  }
  gl.uniform3f(p.geometry,cardWidth/width,cardHeight/height,c);
  gl.uniform1f(p.depth,depth);gl.drawArrays(gl.TRIANGLES,0,6);
  ctx.drawImage(canvas,0,0);return true;
}
export function paint(ctx, width, height, time, frames, settings) {
  ctx.clearRect(0,0,width,height);
  if(settings.background!=='transparent'){ctx.fillStyle=settings.background;ctx.fillRect(0,0,width,height);}
  const angle=angleAt(time,settings)*settings.direction;
  const cosine=Math.cos(angle), sine=Math.sin(angle), side=cosine<0?1:0, face=frames[side];
  const ratio=face.width/face.height;
  const tight=settings.layout==='card';
  const cardWidth=Math.min(width*settings.size/100,height*(tight?.92:.86)*ratio);
  const cardHeight=cardWidth/ratio;
  const c=Math.abs(cosine);
  const depth=sine*(side?-1:1)*settings.perspective/100*.12;
  if(settings.shadow){
    ctx.fillStyle='#0002';ctx.beginPath();ctx.ellipse(width/2,height/2+cardHeight/2+height*.012,cardWidth*(.14+.25*c),Math.max(1,height*.006),0,0,Math.PI*2);ctx.fill();
  }
  // Flat holds bypass the GPU texture pass and repeated filtering for crisp lettering.
  if(c>0.99999){ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(face,(width-cardWidth)/2,(height-cardHeight)/2,cardWidth,cardHeight);return side;}
  if(c<.009){ctx.fillStyle='#393a39';ctx.fillRect(width/2-Math.max(1,width*.0015),(height-cardHeight)/2,Math.max(2,width*.003),cardHeight);return side;}
  if(gpuFace(ctx,width,height,face,side,c,depth,cardWidth,cardHeight))return side;
  // Software fallback: columns at native output resolution, no repeated overlapping seams.
  const strips=Math.max(32,Math.min(face.width,Math.ceil(cardWidth*c)));
  for(let i=0;i<strips;i++){
    const a=i/strips-.5,b=(i+1)/strips-.5;
    const l=1/(1-2*a*depth),r=1/(1-2*b*depth),k=(l+r)/2;
    const x1=Math.round(width/2+a*cardWidth*c*l),x2=Math.round(width/2+b*cardWidth*c*r);
    if(x2<=x1)continue;
    ctx.drawImage(face,i*face.width/strips,0,face.width/strips,face.height,x1,(height-cardHeight*k)/2,x2-x1,cardHeight*k);
  }
  return side;
}
