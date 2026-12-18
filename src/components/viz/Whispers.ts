/**
 * The Whispering Orb: shows what any website can read the instant you
 * arrive, with no permission prompts. Everything is gathered from browser
 * APIs on the visitor's own machine and rendered locally — nothing is
 * sent anywhere, stored, or logged.
 *
 * Data flow: gatherWhispers() reads navigator/screen/Intl/WebGL and
 * returns a list of { sigil, mystic, fact }; mountWhispers() wires the
 * "Gaze into the orb" button to reveal them one by one in an aria-live
 * list, then shows the lesson block.
 */

export interface Whisper {
  /** Emoji marker for the row. */
  sigil: string;
  /** The fortune-teller line. */
  mystic: string;
  /** The plain fact, verbatim from the browser. */
  fact: string;
}

interface NavigatorExtra extends Navigator {
  deviceMemory?: number;
  connection?: { effectiveType?: string };
  userAgentData?: {
    brands: { brand: string; version: string }[];
    platform: string;
    mobile: boolean;
  };
  getBattery?: () => Promise<{ level: number; charging: boolean }>;
}

const nav = (): NavigatorExtra => navigator as NavigatorExtra;

function browserName(): string {
  const brands = nav().userAgentData?.brands;
  if (brands?.length) {
    const main = brands.find((b) => !/Not.*Brand/i.test(b.brand));
    if (main) return `${main.brand} ${main.version}`;
  }
  const match = navigator.userAgent.match(
    /(Firefox|Edg|OPR|Chrome|Safari)\/([\d.]+)/,
  );
  return match ? `${match[1]} ${match[2]?.split('.')[0]}` : 'a cloaked vessel';
}

function osName(): string {
  const platform = nav().userAgentData?.platform;
  if (platform) return platform;
  const ua = navigator.userAgent;
  if (/iPhone|iPad/.test(ua)) return 'iOS';
  if (/Mac/.test(ua)) return 'macOS';
  if (/Windows/.test(ua)) return 'Windows';
  if (/Android/.test(ua)) return 'Android';
  if (/Linux/.test(ua)) return 'Linux';
  return 'an unknown realm';
}

function gpuName(): string | null {
  try {
    const gl = document.createElement('canvas').getContext('webgl');
    const ext = gl?.getExtension('WEBGL_debug_renderer_info');
    if (!gl || !ext) return null;
    return String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL));
  } catch {
    return null;
  }
}

export async function gatherWhispers(): Promise<Whisper[]> {
  const whispers: Whisper[] = [];
  const add = (sigil: string, mystic: string, fact: string | null) => {
    if (fact) whispers.push({ sigil, mystic, fact });
  };

  add('🔮', 'Your vessel', `${browserName()} on ${osName()}`);
  add(
    '🪟',
    'Your window onto this world',
    `${window.innerWidth} × ${window.innerHeight} of a ${screen.width} × ${screen.height} screen, at ${Math.round(window.devicePixelRatio * 100) / 100}× sharpness`,
  );
  add(
    '🕰️',
    'Where the sun finds you',
    Intl.DateTimeFormat().resolvedOptions().timeZone,
  );
  add('🗣️', 'The tongues you speak', navigator.languages.join(', '));
  add(
    '🌗',
    'Your chosen side of the light',
    window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark mode'
      : 'light mode',
  );
  if (navigator.hardwareConcurrency)
    add(
      '🧠',
      'The minds in your machine',
      `${navigator.hardwareConcurrency} CPU cores`,
    );
  const memory = nav().deviceMemory;
  if (memory) add('💾', 'Its wells of memory', `about ${memory} GB`);
  const gpu = gpuName();
  if (gpu) add('💎', 'The crystal that paints your pixels', gpu);
  if (navigator.maxTouchPoints > 0)
    add(
      '🖐️',
      'How you touch the glass',
      `${navigator.maxTouchPoints} touch points`,
    );
  const net = nav().connection?.effectiveType;
  if (net) add('🕸️', 'The thread that binds you here', `a ${net} connection`);
  try {
    const battery = await nav().getBattery?.();
    if (battery)
      add(
        '⚡',
        'The life left in your lantern',
        `${Math.round(battery.level * 100)}%${battery.charging ? ', drinking power' : ''}`,
      );
  } catch {
    /* battery API refused: fine */
  }
  if (document.referrer)
    add('🚪', 'The door you came through', document.referrer);

  return whispers;
}

/** Wires up the orb section: button click reveals the whispers. */
export function mountWhispers(section: HTMLElement): void {
  const button = section.querySelector<HTMLButtonElement>('button');
  const list = section.querySelector<HTMLUListElement>('ul');
  const lesson = section.querySelector<HTMLElement>('.lesson');
  if (!button || !list || !lesson) return;

  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches;

  button.addEventListener('click', async () => {
    button.disabled = true;
    button.textContent = 'The orb stirs…';
    const whispers = await gatherWhispers();
    whispers.forEach((whisper, i) => {
      const item = document.createElement('li');
      const mystic = document.createElement('strong');
      mystic.textContent = `${whisper.sigil} ${whisper.mystic}: `;
      item.append(mystic, whisper.fact);
      if (!reducedMotion) {
        item.classList.add('appear');
        item.style.animationDelay = `${i * 0.45}s`;
      }
      list.append(item);
    });
    const delay = reducedMotion ? 0 : whispers.length * 450 + 400;
    setTimeout(() => {
      lesson.hidden = false;
      button.textContent = 'The orb has spoken.';
    }, delay);
  });
}
