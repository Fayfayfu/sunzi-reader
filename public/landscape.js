'use strict';

// The original painting remains the still frame. All coordinates are in its 1942 × 809 space.
(() => {
  const preference = 'sunzi.landscape.paused';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const flags = [
    { x:1574, y:232, size:0.61, phase:1.9, water:'#f1e1cd', ink:'#b64c35' },
    { x:1664, y:202, size:1, phase:0, water:'#efdeca', ink:'#a53f2f' }
  ];

  function makeFlag(canvas, {x,y,size,phase,water,ink}) {
    const ctx = canvas.getContext('2d');
    const width = 54, height = 36;
    canvas.style.left = (x / 1942 * 100) + '%';
    canvas.style.top = ((y - 7 * size) / 809 * 100) + '%';
    canvas.style.width = (width * size / 1942 * 100) + '%';
    canvas.style.height = (height * size / 809 * 100) + '%';
    ctx.scale(canvas.width / width, canvas.height / height);
    ctx.translate(0,7);

    // Cover just the stationary cloth against the pale river. Leave the pole and ridge intact.
    const paper = ctx.createLinearGradient(0,-3,0,27);
    paper.addColorStop(0,water+'00');
    paper.addColorStop(.08,water);
    paper.addColorStop(.94,water);
    paper.addColorStop(1,water+'00');
    const dye = ctx.createLinearGradient(0,0,50,0);
    dye.addColorStop(0,'#80372c');
    dye.addColorStop(.12,ink);
    dye.addColorStop(.52,'#b3503b');
    dye.addColorStop(.85,'#b65038cf');
    dye.addColorStop(1,'#ac482d54');

    // Each band has a broad root, a notched edge and a fine brush tip.
    const edges = [
      [[0,0,7],[12,-.6,7.4],[19,.1,6.7],[26,1,5.5],[37,2.4,4.9],[51,3,3.4]],
      [[0,6,14],[12,6.4,15],[19,6.6,14.3],[24,8,13],[35,9.6,12.3],[48,11,11.4]],
      [[0,13,21],[12,13.6,20.2],[19,13.7,20],[25,15.2,20.9],[35,17,20.5],[51,19.4,19.8]]
    ];
    const lengths = edges.map(band=>band.at(-1)[0]);
    const shade = ctx.createLinearGradient(0,0,0,21);
    shade.addColorStop(0,'#59231440');
    shade.addColorStop(.26,'#ffb18118');
    shade.addColorStop(.58,'#692b1c1a');
    shade.addColorStop(1,'#74291635');

    return time => {
      ctx.clearRect(0,-7,width,height);
      ctx.fillStyle = paper;
      ctx.fillRect(.4,-3,52,30);
      const gust = .85 + .16 * Math.sin(time * 1.43 + phase);
      const wind = 4.8 * time + .45 * Math.sin(time * 1.13) + phase;
      for (let i = 0; i < edges.length; i++) {
        const band = edges[i];
        const bottom = [];
        let x = 0, lastY = 0, lastZ = 0, k = 1;
        ctx.beginPath();
        for (let s = 0; s <= lengths[i]; s++) {
          if (s > band[k][0]) k++;
          const a = band[k-1], b = band[k];
          const p = (s-a[0]) / (b[0]-a[0]);
          const u = s / 51;
          const free = Math.max(0,(s-19)/32);
          const wave = .206*s - wind + free*(i-1)*.64;
          const ripple = Math.sin(.39*s - 1.64*wind + i*free);
          // Integrate a fixed length along the fabric as it folds in depth.
          const y = gust * u * (3.6*Math.sin(wave) + .86*ripple) + .9*u*Math.sin(time*2.2+phase);
          const z = 2.3*u*Math.cos(wave);
          if (s) x += Math.sqrt(Math.max(.21,1 - (y-lastY)**2 - (z-lastZ)**2));
          lastY = y; lastZ = z;
          const top = a[1] + (b[1]-a[1])*p + y;
          const base = a[2] + (b[2]-a[2])*p + y;
          ctx.lineTo(x,top);
          bottom.push(base,x);
        }
        for (let j = bottom.length - 1; j > 0; j -= 2) ctx.lineTo(bottom[j],bottom[j-1]);
        ctx.closePath();
        ctx.fillStyle = dye;
        ctx.fill();
        ctx.fillStyle = shade;
        ctx.fill();
      }
      ctx.fillStyle = '#6b3026ad';
      ctx.fillRect(0,0,1.1,21);
    };
  }

  // Cubic channels in painting coordinates. Each point gives x, y and the
  // vertical spread of the current. Break at the islands and both rows of rocks.
  const reaches = [
    // seconds, brush count, length, weight, contrast, four control points
    [23, 34, 32, 1.2, .55, [1812,148,4], [1782,188,6], [1599,185,9], [1508,222,12]],
    [16, 44, 23, 1.7, .65, [1560,215,8], [1462,232,16], [1563,277,9], [1285,308,13]],
    [14, 66, 32, 2.1, .72, [1434,292,8], [1372,315,36], [1282,345,29], [1154,393,19]],
    [11, 38, 33, 1.9, .72, [1282,329,6], [1190,349,12], [1204,378,13], [1054,395,6]],
    [6, 38, 26, 2.2, .88, [1250,374,12], [1172,390,15], [1169,406,6], [1110,417,2]],
    [2, 17, 13, 2.8, 1, [1148,418,2], [1144,425,3], [1132,430,2], [1125,439,1]],
    [3, 25, 14, 2.3, .97, [1184,435,1], [1142,433,3], [1106,437,2], [1058,442,1]],
    [2, 14, 10, 2.9, 1, [1113,439,2], [1090,444,1], [1090,453,2], [1071,463,2]],
    [6, 58, 24, 2.8, 1, [1156,460,2], [1098,466,6], [1084,493,16], [951,518,10]],
    [8, 24, 23, 2.2, .8, [1350,453,8], [1270,449,6], [1193,432,1], [1160,438,2]],
    [14, 70, 55, 2.5, .85, [1124,494,7], [1047,523,19], [894,563,20], [733,585,16]],
    [15, 61, 62, 3, .92, [920,553,7], [785,595,16], [561,585,24], [361,631,16]],
    [24, 44, 70, 2.4, .56, [1163,518,14], [1006,581,19], [764,599,16], [540,637,10]]
  ];

  function makeRiver(canvas) {
    const ctx = canvas.getContext('2d');
    ctx.translate(-320,-136);
    const strokes = [];
    for (const [duration,count,length,weight,contrast,...points] of reaches) {
      for (let i=0; i<count; i++) {
        const lane = (Math.random()+Math.random()-1);
        const [a,b,c,d] = points.map(([x,y,spread]) => [x,y+lane*spread]);
        strokes.push({
          a,b,c,d, start:(i+Math.random())/count, speed:(.86+Math.random()*.3)/duration,
          length:length*(.25+.85*Math.random()), width:weight*(.38+.74*Math.random()),
          light:contrast*(.46+.48*Math.random()), phase:Math.random()*6.28
        });
      }
    }
    function cubic(a,b,c,d,t,s) {
      return s*s*s*a + 3*s*t*(s*b+t*c) + t*t*t*d;
    }
    return time => {
      ctx.clearRect(320,136,canvas.width,canvas.height);
      for (const {a,b,c,d,start,speed,length,width,light,phase} of strokes) {
        const t = (start+time*speed)%1, s = 1-t;
        const x = cubic(a[0],b[0],c[0],d[0],t,s);
        const y = cubic(a[1],b[1],c[1],d[1],t,s);
        // A slightly broken reflected edge follows the tangent and tapers at both ends.
        const dx = s*s*(b[0]-a[0]) + 2*s*t*(c[0]-b[0]) + t*t*(d[0]-c[0]);
        const dy = s*s*(b[1]-a[1]) + 2*s*t*(c[1]-b[1]) + t*t*(d[1]-c[1]);
        const wave = Math.sin(phase+time*2.4+t*7);
        const len = Math.min(length*(.46+.09*wave),Math.abs(dx)*Math.min(t,s)*2);
        const rise = len*dy/Math.max(1,-dx)*.65;
        const curl = width*wave*.6;
        const alpha = light*Math.min(1,t*6,s*6)*(.77+.23*wave);
        ctx.globalAlpha = alpha*.32;
        ctx.fillStyle = '#78664e';
        ctx.beginPath();
        ctx.moveTo(x-len,y+rise);
        ctx.quadraticCurveTo(x,y+curl+2.4*width,x+len,y-rise);
        ctx.quadraticCurveTo(x,y+curl,x-len,y+rise);
        ctx.fill();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#fffdf3';
        ctx.beginPath();
        ctx.moveTo(x-len,y+rise);
        ctx.quadraticCurveTo(x,y+curl-1.8*width,x+len,y-rise);
        ctx.quadraticCurveTo(x,y+curl+.35*width,x-len,y+rise);
        ctx.fill();
      }
    };
  }

  customElements.define('sunzi-landscape', class extends HTMLElement {
    connectedCallback() {
      if (!CSS.supports('width: 1cqh') || !window.IntersectionObserver) return;
      this.button = this.querySelector('button');
      this.visible = false;
      this.paused = false;
      try { this.paused = localStorage.getItem(preference) === '1'; } catch {}
      this.elapsed = 0;
      this.frame = 0;
      this.update = this.update.bind(this);
      this.tick = this.tick.bind(this);
      this.button.onclick = () => {
        this.paused = !this.paused;
        try { localStorage.setItem(preference, this.paused ? '1' : '0'); } catch {}
        this.update();
      };
      this.observer = new IntersectionObserver(([entry]) => {
        this.visible = entry.isIntersecting;
        this.update();
      });
      this.observer.observe(this);
      reduced.addEventListener('change',this.update);
      document.addEventListener('visibilitychange',this.update);
      this.update();
    }

    update() {
      this.button.hidden = reduced.matches;
      const running = !this.paused && !reduced.matches && this.visible && !document.hidden && this.isConnected;
      this.toggleAttribute('running',running);
      this.toggleAttribute('paused',this.paused);
      const action = this.paused ? '播放山水动效' : '暂停山水动效';
      this.button.title = action;
      this.button.setAttribute('aria-label',action);
      if (!running) {
        cancelAnimationFrame(this.frame);
        this.frame = 0;
      } else if (!this.frame) {
        this.draw ??= [
          makeRiver(this.querySelector('.river')),
          ...Array.from(this.querySelectorAll('.banner-flag'),(c,i) => makeFlag(c,flags[i]))
        ];
        this.last = performance.now();
        this.frame = requestAnimationFrame(this.tick);
      }
    }

    tick(now) {
      if (now - this.last >= 1000/30 - 1) {
        this.elapsed += Math.min(90,now - this.last) / 1000;
        this.last = now;
        this.draw.forEach(paint => paint(this.elapsed));
      }
      this.frame = requestAnimationFrame(this.tick);
    }

    disconnectedCallback() {
      if (!this.observer) return;
      cancelAnimationFrame(this.frame);
      this.frame = 0;
      this.observer?.disconnect();
      reduced.removeEventListener('change',this.update);
      document.removeEventListener('visibilitychange',this.update);
    }
  });
})();
