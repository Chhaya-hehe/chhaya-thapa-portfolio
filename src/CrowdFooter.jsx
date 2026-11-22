import { useCallback, useEffect, useRef, useState } from 'react';
import './crowd-footer.css';

const SPRITE_COLUMNS = 5;
const SPRITE_ROWS = 3;
const SPRITE_COUNT = SPRITE_COLUMNS * SPRITE_ROWS;

function makeRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function shuffledSpriteOrder(count, random) {
  const order = Array.from({ length: count }, (_, index) => index);
  for (let index = order.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [order[index], order[swap]] = [order[swap], order[index]];
  }
  for (let index = 1; index < order.length; index += 1) {
    if (order[index] === order[index - 1]) {
      const swap = (index + 1) % order.length;
      [order[index], order[swap]] = [order[swap], order[index]];
    }
  }
  return order;
}

function findSpriteBounds(image) {
  const scan = document.createElement('canvas');
  scan.width = image.naturalWidth;
  scan.height = image.naturalHeight;
  const context = scan.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, 0, 0);
  const { data } = context.getImageData(0, 0, scan.width, scan.height);
  const cellWidth = scan.width / SPRITE_COLUMNS;
  const cellHeight = scan.height / SPRITE_ROWS;
  const sprites = [];

  // Transparent gutters separate the figures. An opaque page background would
  // make these cells fail validation instead of being treated as one sprite.
  const cornerAlpha = [
    data[3],
    data[(scan.width - 1) * 4 + 3],
    data[((scan.height - 1) * scan.width) * 4 + 3],
    data[(scan.height * scan.width - 1) * 4 + 3],
  ];
  if (cornerAlpha.some((alpha) => alpha > 8)) {
    throw new Error('The crowd sheet background is opaque. Please provide a transparent PNG.');
  }

  for (let row = 0; row < SPRITE_ROWS; row += 1) {
    for (let column = 0; column < SPRITE_COLUMNS; column += 1) {
      const left = Math.floor(column * cellWidth);
      const top = Math.floor(row * cellHeight);
      const right = Math.ceil((column + 1) * cellWidth);
      const bottom = Math.ceil((row + 1) * cellHeight);
      let minX = right;
      let minY = bottom;
      let maxX = left - 1;
      let maxY = top - 1;

      for (let y = top; y < bottom; y += 1) {
        for (let x = left; x < right; x += 1) {
          if (data[(y * scan.width + x) * 4 + 3] > 8) {
            minX = Math.min(minX, x);
            minY = Math.min(minY, y);
            maxX = Math.max(maxX, x);
            maxY = Math.max(maxY, y);
          }
        }
      }

      if (maxX < minX || maxY < minY) {
        throw new Error(`The crowd sheet is missing the figure in row ${row + 1}, column ${column + 1}. Please provide a complete 5 × 3 sprite sheet.`);
      }

      sprites.push({
        x: minX,
        y: minY,
        width: maxX - minX + 1,
        height: maxY - minY + 1,
      });
    }
  }

  return { sprites, cellWidth, cellHeight };
}

function createWalkers(count, row, width, sprites, random, usedSprites = []) {
  const order = shuffledSpriteOrder(SPRITE_COUNT, random);
  const walkers = [];
  let previous = usedSprites.at(-1);
  for (let index = 0; index < count; index += 1) {
    let spriteIndex = order[index % order.length];
    if (spriteIndex === previous) spriteIndex = order[(index + 1) % order.length];
    previous = spriteIndex;
    const sprite = sprites[spriteIndex];
    const height = row === 'rear'
      ? 108 + random() * 48
      : 178 + random() * 72;
    const displayWidth = height * sprite.width / sprite.height;
    const crossingSeconds = 10 + random() * 6;
    const direction = row === 'rear' ? 1 : -1;
    walkers.push({
      spriteIndex,
      x: random() * (width + displayWidth) - displayWidth,
      height,
      width: displayWidth,
      yOffset: random() * 10,
      phase: random() * Math.PI * 2,
      bobRate: 1.7 + random() * 0.6,
      direction,
      speed: direction * (width + displayWidth) / crossingSeconds,
      crossingSeconds,
      row,
    });
  }
  return walkers;
}

function drawWalkers(context, walkers, sprites, image, time, heightScale = 1) {
  context.clearRect(0, 0, context.canvas.clientWidth, context.canvas.clientHeight);
  for (const walker of walkers) {
    const sprite = sprites[walker.spriteIndex];
    const height = walker.height * heightScale;
    const width = height * sprite.width / sprite.height;
    const bob = Math.sin(time * walker.bobRate + walker.phase) * 5 + 5;
    const baseline = walker.row === 'rear'
      ? context.canvas.clientHeight * 0.88
      : context.canvas.clientHeight + height * 0.15;
    context.drawImage(
      image,
      sprite.x,
      sprite.y,
      sprite.width,
      sprite.height,
      walker.x,
      baseline - height + walker.yOffset + bob,
      width,
      height,
    );
  }
}

function ExploreLinks({ isContactPage }) {
  const sectionHref = (section) => `${isContactPage ? 'index.html' : ''}#${section}`;
  return (
    <nav className="crowd-footer-column" aria-label="Explore portfolio">
      <h2>Explore</h2>
      <div className="crowd-footer-links">
        <a href={sectionHref('home')}>Home</a>
        <a href={sectionHref('about')}>About</a>
        <a href={sectionHref('projects')}>Projects</a>
        <a href={sectionHref('journey')}>My journey</a>
        <a href={sectionHref('contact')}>Contact</a>
      </div>
    </nav>
  );
}

export default function CrowdFooter({ isContactPage = false }) {
  const stageRef = useRef(null);
  const rearCanvasRef = useRef(null);
  const frontCanvasRef = useRef(null);
  const animationTimeRef = useRef(0);
  const [sprites, setSprites] = useState(null);
  const [crowdImage, setCrowdImage] = useState(null);
  const [crowdError, setCrowdError] = useState('');
  const [isPaused, setIsPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const walkersRef = useRef({ rear: [], overlap: [], front: [] });
  const sceneVisibleRef = useRef(false);
  const documentVisibleRef = useRef(!document.hidden);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    const image = new Image();
    image.onload = () => {
      try {
        const result = findSpriteBounds(image);
        setSprites(result.sprites);
        setCrowdImage(image);
      } catch (error) {
        setCrowdError(error instanceof Error ? error.message : 'The crowd sprite sheet is invalid. Please provide a corrected transparent 5 by 3 PNG.');
      }
    };
    image.onerror = () => setCrowdError('Crowd artwork could not be loaded. Please check public/footer/crowd.png. The character and links are still available.');
    image.src = '/footer/crowd.png';

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = motionQuery.matches;
    setReducedMotion(motionQuery.matches);
    setIsPaused(motionQuery.matches);
    const onMotionChange = (event) => {
      reducedMotionRef.current = event.matches;
      setReducedMotion(event.matches);
      setIsPaused(event.matches);
    };
    motionQuery.addEventListener?.('change', onMotionChange);
    return () => motionQuery.removeEventListener?.('change', onMotionChange);
  }, []);

  const paint = useCallback((time = 0) => {
    if (!crowdImage || !sprites || !stageRef.current) return;
    const rearCanvas = rearCanvasRef.current;
    const frontCanvas = frontCanvasRef.current;
    if (!rearCanvas || !frontCanvas) return;
    const rearContext = rearCanvas.getContext('2d');
    const frontContext = frontCanvas.getContext('2d');
    if (!rearContext || !frontContext) return;
    const bounds = stageRef.current.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    [rearCanvas, frontCanvas].forEach((canvas) => {
      const width = Math.max(1, Math.round(bounds.width * ratio));
      const height = Math.max(1, Math.round(bounds.height * ratio));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      const context = canvas.getContext('2d');
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    });
    const rearWidth = rearCanvas.clientWidth;
    const mobile = window.matchMedia('(max-width: 599px)').matches;
    const random = makeRandom(Math.floor(bounds.width * 11 + bounds.height * 3));
    const counts = mobile ? { rear: 5, overlap: 2, front: 3 } : { rear: 19, overlap: 6, front: 16 };

    if (walkersRef.current.width !== rearWidth || walkersRef.current.mobile !== mobile) {
      const rear = createWalkers(counts.rear, 'rear', rearWidth, sprites, random);
      const overlap = createWalkers(counts.overlap, 'rear', rearWidth, sprites, random, rear.map((walker) => walker.spriteIndex));
      const front = createWalkers(counts.front, 'front', rearWidth, sprites, random, overlap.map((walker) => walker.spriteIndex));
      walkersRef.current = { rear, overlap, front, width: rearWidth, mobile };
    }

    const heightScale = 1;
    const visibleWalkers = (list) => list.map((walker) => ({
      ...walker,
      height: mobile ? walker.height * (walker.row === 'rear' ? 0.78 : 0.84) : walker.height,
      x: walker.x,
    }));
    const rear = visibleWalkers(walkersRef.current.rear);
    const overlap = visibleWalkers(walkersRef.current.overlap);
    const front = visibleWalkers(walkersRef.current.front);
    drawWalkers(rearContext, rear, sprites, crowdImage, time, heightScale);
    drawWalkers(frontContext, [...overlap, ...front], sprites, crowdImage, time, heightScale);
  }, [crowdImage, sprites]);

  useEffect(() => {
    if (!crowdImage || !sprites || !stageRef.current) return undefined;
    let frameId = 0;
    let lastFrame = null;
    let elapsed = animationTimeRef.current;

    const isPlaying = () => !isPaused && !reducedMotionRef.current && sceneVisibleRef.current && documentVisibleRef.current;
    const render = (timestamp) => {
      frameId = 0;
      if (!isPlaying()) return;
      if (lastFrame !== null) {
        const delta = Math.min((timestamp - lastFrame) / 1000, 0.05);
        elapsed += delta;
        animationTimeRef.current = elapsed;
        const width = walkersRef.current.width || 1;
        for (const row of ['rear', 'overlap', 'front']) {
          for (const walker of walkersRef.current[row] || []) {
            walker.x += walker.speed * delta;
            if (walker.direction > 0 && walker.x > width) walker.x = -walker.width;
            if (walker.direction < 0 && walker.x + walker.width < 0) walker.x = width;
          }
        }
      }
      lastFrame = timestamp;
      paint(elapsed);
      frameId = window.requestAnimationFrame(render);
    };
    const start = () => {
      if (isPlaying() && !frameId) {
        lastFrame = null;
        frameId = window.requestAnimationFrame(render);
      }
    };
    const stop = () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      frameId = 0;
      lastFrame = null;
      paint(elapsed);
    };

    const observer = new IntersectionObserver(([entry]) => {
      sceneVisibleRef.current = entry.isIntersecting;
      if (entry.isIntersecting) start();
      else stop();
    }, { threshold: 0.01 });
    observer.observe(stageRef.current);
    const onVisibility = () => {
      documentVisibleRef.current = !document.hidden;
      if (documentVisibleRef.current) start();
      else stop();
    };
    document.addEventListener('visibilitychange', onVisibility);
    const resizeObserver = new ResizeObserver(() => {
      walkersRef.current.width = 0;
      paint(elapsed);
      start();
    });
    resizeObserver.observe(stageRef.current);
    paint(animationTimeRef.current);
    if (reducedMotionRef.current || isPaused) paint(animationTimeRef.current);

    return () => {
      observer.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, [crowdImage, sprites, isPaused, paint]);

  const toggleMotion = () => {
    if (reducedMotion) return;
    setIsPaused((paused) => !paused);
  };

  const backToTop = (event) => {
    event.preventDefault();
    if (isContactPage) {
      window.location.assign('index.html#home');
      return;
    }
    document.querySelectorAll('.hero.is-visible, .hero-copy.is-visible, .hero-art.is-visible').forEach((element) => {
      element.classList.remove('is-visible');
    });
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('home')?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
  };

  return (
    <footer className="crowd-footer" aria-label="Portfolio footer">
      <div className="crowd-footer-content">
        <div className="crowd-footer-columns">
          <div className="crowd-footer-column crowd-footer-brand">
            <a className="crowd-footer-name" href={isContactPage ? 'index.html#home' : '#home'}>Chhaya Thapa<span>.</span></a>
            <p>AI-powered Web developer</p>
          </div>
          <ExploreLinks isContactPage={isContactPage} />
          <div className="crowd-footer-column crowd-footer-contact">
            <h2>Get in touch</h2>
            <a href="mailto:Chhayathapa04@gmail.com">Chhayathapa04@gmail.com</a>
            <p>© 2026 Chhaya Thapa</p>
          </div>
        </div>
        <div className="crowd-footer-signoff">
          <p>See you around.</p>
          <a href={isContactPage ? 'index.html#home' : '#home'} onClick={backToTop}>Back to top <span aria-hidden="true">↑</span></a>
        </div>
      </div>

      <button
        className="crowd-stage"
        type="button"
        ref={stageRef}
        aria-label={reducedMotion ? 'Crowd animation paused because reduced motion is enabled' : isPaused ? 'Resume crowd animation' : 'Pause crowd animation'}
        aria-pressed={isPaused || reducedMotion}
        onClick={toggleMotion}
      >
        <span className="crowd-name-back" aria-hidden="true">CHHAYA.</span>
        <canvas ref={rearCanvasRef} className="crowd-canvas crowd-canvas-rear" aria-hidden="true" />
        <img className="crowd-character" src="/footer/character.png" alt="" draggable="false" />
        <canvas ref={frontCanvasRef} className="crowd-canvas crowd-canvas-front" aria-hidden="true" />
        <span className="crowd-motion-indicator" aria-hidden="true">{isPaused || reducedMotion ? 'Crowd paused' : 'Pause crowd'}</span>
        <span className="crowd-sr-only" aria-live="polite">{crowdError || (isPaused ? 'Crowd animation paused' : 'Crowd animation playing')}</span>
      </button>
      {crowdError && <p className="crowd-art-error" role="status">{crowdError}</p>}
      <div className="crowd-footer-caption">Finally, some traffic on my website.</div>
    </footer>
  );
}
