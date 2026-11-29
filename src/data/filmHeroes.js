/**
 * Film sayfalarının üst kısmındaki tam genişlikli "hero" sahneleri.
 * SAW I kendi özel banyo görselini (public/saw1.png) kullanır; diğer filmler
 * TMDB'deki film karelerinden (backdrop) filmin konusuyla bağlantılı olanı kullanır.
 *
 * - backdropPath: TMDB görsel yolu (image.tmdb.org/t/p/original/...)
 * - focus: object-position — karenin ana öznesinin görünür kalacağı nokta
 * - glow: (opsiyonel) sahnedeki ışık kaynağının titreyen halesi
 * - scanlines: tüplü TV tarama çizgileri (yalnızca TV ekranı içeren karelerde)
 */
export const FILM_HEROES = {
  'saw-ii': {
    backdropPath: '/4tsJ8tnkb0XrTuYZXHlnM8JssR5.jpg',
    focus: '35% center',
    scanlines: true,
    glow: 'radial-gradient(26% 42% at 62% 48%, rgba(120, 255, 200, 0.16) 0%, rgba(60, 160, 120, 0.06) 50%, transparent 80%)',
    year: 2005,
    runtime: 93,
    alt: 'Billy the puppet on a TV screen',
    desc: [
      'Eight strangers wake up in a locked house slowly filling with nerve gas.',
      'They have two hours to find the antidote — and Detective Matthews is watching on the monitors.',
    ],
  },
  'saw-iii': {
    localImage: '/backgrounds/dark/saw3.jpg',
    lightLocalImage: '/backgrounds/light/saw3.jpg',
    fullBleed: true,
    emeraldArch: true,
    backdropPath: '/oVBeL7nutaboumcnIPIvJSEWN39.jpg',
    focus: '70% center',
    year: 2006,
    runtime: 108,
    alt: 'Frozen industrial pipes with icicles under a flickering caged lamp',
    desc: [
      "Detective Kerry wakes up suspended in a stone archway with a mechanical harness hooked into her ribs — Jigsaw's games are getting crueler.",
      'Meanwhile John Kramer is dying, and Dr. Lynn Denlon must keep him alive with a shotgun collar locked around her neck.',
    ],
  },
  'saw-iv': {
    localImage: '/backgrounds/dark/saw4.jpg',
    lightLocalImage: '/backgrounds/light/saw4.jpg',
    fullBleed: true,
    fluorescent: true,
    backdropPath: '/iSbsNXFvfniYvZ0cfoCBlfINRSE.jpg',
    focus: '70% center',
    year: 2007,
    runtime: 93,
    alt: "John Kramer's autopsy room and cassette tape",
    desc: [
      'Jigsaw is dead — but a wax-covered cassette is found in his stomach during the autopsy.',
      'SWAT commander Rigg has 90 minutes to save his colleagues. The game goes on.',
    ],
  },
  'saw-v': {
    localImage: '/backgrounds/dark/saw5.jpg',
    lightLocalImage: '/backgrounds/light/saw5.jpg',
    fullBleed: true,
    year: 2008,
    runtime: 92,
    alt: 'An FBI case file with surveillance photos',
    desc: [
      'Deep in the tunnels beneath the city, the game goes on without Jigsaw.',
      'FBI agent Strahm suspects Detective Hoffman is his heir — while five strangers must work together or die one by one.',
    ],
  },
  'saw-vi': {
    localImage: '/backgrounds/dark/saw6.jpg',
    lightLocalImage: '/backgrounds/light/saw6.jpg',
    fullBleed: true,
    pendantLamp: true,
    backdropPath: '/mXtmBzeLvOqwnnLe11CCnBwqwV5.jpg',
    focus: '70% center',
    year: 2009,
    runtime: 90,
    alt: 'The shotgun carousel trap under an industrial pendant lamp',
    desc: [
      "Insurance executive William Easton denied John's treatment with a formula.",
      'Now he must decide who on his team lives and who dies — on the shotgun carousel.',
    ],
  },
  'saw-vii': {
    localImage: '/backgrounds/dark/saw7.jpg',
    lightLocalImage: '/backgrounds/light/saw7.jpg',
    alternateTitle: 'Saw 3D: The Final Chapter',
    fullBleed: true,
    countdown: true,
    year: 2010,
    runtime: 90,
    alt: 'A crowd gathers outside a red-lit glass display',
    desc: [
      'A Jigsaw game unfolds behind glass in a crowded shopping plaza. People stop to watch. By the time they realize what they’re seeing, the clock is already running.',
    ],
  },
  jigsaw: {
    localImage: '/backgrounds/dark/jigsaw-left.jpg',
    localImageAlt: '/backgrounds/dark/jigsaw-right.jpg',
    lightLocalImage: '/backgrounds/light/jigsaw-left.jpg',
    lightLocalImageAlt: '/backgrounds/light/jigsaw-right.jpg',
    fullBleed: true,
    dualFluorescent: true,
    backdropPath: '/sbwDWST4QshgWWbxuIC2yGOzno3.jpg',
    focus: '50% center',
    year: 2017,
    runtime: 92,
    alt: 'Five people chained with buckets on their heads under alternating fluorescent tubes',
    desc: [
      'John Kramer has been dead for ten years when bodies start turning up again. The police recognize Jigsaw’s methods. Inside a barn, five strangers hear his voice.',
    ],
  },
  'saw-x': {
    localImage: '/backgrounds/dark/sawx.jpg',
    lightLocalImage: '/backgrounds/light/sawx.jpg',
    fullBleed: true,
    year: 2023,
    runtime: 118,
    timelineLabel: 'Set between Saw and Saw II',
    alt: 'Skull X-rays and brain scans on a lightbox',
    desc: [
      'With only months to live, John Kramer travels to Mexico for an experimental treatment. He leaves believing the surgery worked. When he returns to thank the people who treated him, the clinic is empty.',
    ],
  },
  spiral: {
    localImage: '/backgrounds/dark/spiral.jpg',
    lightLocalImage: '/backgrounds/light/spiral.jpg',
    fullBleed: true,
    spiralLamp: true,
    alternateTitle: 'From the Book of Saw',
    backdropPath: '/e17rqNSjdlpIYW4p31UXdC3ZyNu.jpg',
    focus: '55% center',
    year: 2021,
    runtime: 93,
    alt: 'A dark tunnel marked with a red spiral under a warm caged lamp',
    desc: [
      'A detective is found dead in a subway tunnel. Zeke Banks recognizes the kind of trap that made Jigsaw infamous. Then the killer starts sending packages to the precinct.',
    ],
  },
};
