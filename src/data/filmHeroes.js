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
    localImage: '/backgrounds/dark/saw3.png',
    lightLocalImage: '/backgrounds/light/saw3.png',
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
    localImage: '/backgrounds/dark/saw4.png',
    lightLocalImage: '/backgrounds/light/saw4.png',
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
    backdropPath: '/vpgEmq4VMJTFKMGOl6Kkqwt9KYr.jpg',
    focus: '50% center',
    glow: 'radial-gradient(22% 45% at 66% 40%, rgba(170, 255, 140, 0.16) 0%, transparent 75%)',
    year: 2008,
    runtime: 92,
    alt: 'A trap hanging in a green-lit tunnel',
    desc: [
      'Deep in the tunnels beneath the city, the game goes on without Jigsaw.',
      'FBI agent Strahm suspects Detective Hoffman is his heir — while five strangers must work together or die one by one.',
    ],
  },
  'saw-vi': {
    localImage: '/backgrounds/dark/saw6.png',
    lightLocalImage: '/backgrounds/light/saw6.png',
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
    backdropPath: '/3eOXIpQ1zcunG8aX8RSjLRQA9g9.jpg',
    focus: '50% center',
    glow: 'radial-gradient(30% 45% at 60% 40%, rgba(255, 200, 150, 0.12) 0%, transparent 75%)',
    year: 2010,
    runtime: 90,
    alt: 'The car trap in the garage',
    desc: [
      'Glued to the seat of his own car, a man must watch the engine tear his friends apart.',
      'Meanwhile Bobby Dagen, famous for a trap he never survived, faces the real game.',
    ],
  },
  jigsaw: {
    localImage: '/backgrounds/dark/jigsaw-left.png',
    localImageAlt: '/backgrounds/dark/jigsaw-right.png',
    lightLocalImage: '/backgrounds/light/jigsaw-left.png',
    lightLocalImageAlt: '/backgrounds/light/jigsaw-right.png',
    fullBleed: true,
    dualFluorescent: true,
    backdropPath: '/sbwDWST4QshgWWbxuIC2yGOzno3.jpg',
    focus: '50% center',
    year: 2017,
    runtime: 92,
    alt: 'Five people chained with buckets on their heads under alternating fluorescent tubes',
    desc: [
      "Ten years after John Kramer's death, bodies start turning up again.",
      'Five strangers wake up chained in a barn with buckets over their heads. Is Jigsaw back?',
    ],
  },
  'saw-x': {
    backdropPath: '/hzRugS73YNOFGnSqN9aUbQnLhHj.jpg',
    focus: '50% center',
    glow: 'radial-gradient(30% 45% at 55% 40%, rgba(150, 255, 240, 0.12) 0%, transparent 75%)',
    year: 2023,
    runtime: 118,
    alt: 'The eye vacuum trap',
    desc: [
      'Dying of cancer, John Kramer travels to Mexico for a miracle cure — and learns it was a scam.',
      'Now the con artists will play his game.',
    ],
  },
  spiral: {
    localImage: '/backgrounds/dark/spiral.png',
    lightLocalImage: '/backgrounds/light/spiral.png',
    fullBleed: true,
    spiralLamp: true,
    backdropPath: '/e17rqNSjdlpIYW4p31UXdC3ZyNu.jpg',
    focus: '55% center',
    year: 2021,
    runtime: 93,
    alt: 'A dark tunnel marked with a red spiral under a warm caged lamp',
    desc: [
      'A copycat killer hunts corrupt cops with Jigsaw-style traps.',
      'Detective Zeke Banks follows the spiral marks deeper into his own precinct.',
    ],
  },
};
