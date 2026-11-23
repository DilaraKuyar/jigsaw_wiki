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
    desc: {
      en: ['Eight strangers wake up in a locked house slowly filling with nerve gas.', 'They have two hours to find the antidote — and Detective Matthews is watching on the monitors.'],
      tr: ['Sekiz kişi, sinir gazıyla dolan kilitli bir evde uyanır.', 'Panzehiri bulmak için iki saatleri var — ve Dedektif Matthews her şeyi ekrandan izliyor.'],
    },
  },
  'saw-iii': {
    backdropPath: '/oVBeL7nutaboumcnIPIvJSEWN39.jpg',
    focus: '70% center',
    glow: 'radial-gradient(35% 50% at 70% 35%, rgba(255, 180, 90, 0.14) 0%, transparent 75%)',
    year: 2006,
    runtime: 108,
    alt: 'Troy chained through his own skin',
    desc: {
      en: ["A man wakes up with chains hooked through his flesh — Jigsaw's games are getting crueler.", "John Kramer is dying, and Dr. Lynn Denlon must keep him alive with a shotgun collar locked around her neck."],
      tr: ["Bir adam etine geçirilmiş zincirlerle uyanır — Jigsaw'un oyunları giderek acımasızlaşıyor.", "John Kramer ölüyor; Dr. Lynn Denlon boynuna kilitli av tüfeği tasmasıyla onu hayatta tutmak zorunda."],
    },
  },
  'saw-iv': {
    backdropPath: '/iSbsNXFvfniYvZ0cfoCBlfINRSE.jpg',
    focus: '50% center',
    glow: 'radial-gradient(40% 35% at 60% 5%, rgba(210, 235, 255, 0.14) 0%, transparent 75%)',
    year: 2007,
    runtime: 93,
    alt: "John Kramer's autopsy",
    desc: {
      en: ["Jigsaw is dead — but a wax-covered cassette is found in his stomach during the autopsy.", 'SWAT commander Rigg has 90 minutes to save his colleagues. The game goes on.'],
      tr: ['Jigsaw öldü — ama otopside midesinden balmumuna sarılı bir kaset çıkar.', 'SWAT komutanı Rigg\'in meslektaşlarını kurtarmak için 90 dakikası var. Oyun devam ediyor.'],
    },
  },
  'saw-v': {
    backdropPath: '/vpgEmq4VMJTFKMGOl6Kkqwt9KYr.jpg',
    focus: '50% center',
    glow: 'radial-gradient(22% 45% at 66% 40%, rgba(170, 255, 140, 0.16) 0%, transparent 75%)',
    year: 2008,
    runtime: 92,
    alt: 'A trap hanging in a green-lit tunnel',
    desc: {
      en: ["Deep in the tunnels beneath the city, the game goes on without Jigsaw.", "FBI agent Strahm suspects Detective Hoffman is his heir — while five strangers must work together or die one by one."],
      tr: ["Şehrin altındaki tünellerde oyun, Jigsaw olmadan da devam ediyor.", "FBI ajanı Strahm, Dedektif Hoffman'ın onun varisi olduğundan şüphelenir — bu sırada beş yabancı ya birlikte çalışacak ya da teker teker ölecek."],
    },
  },
  'saw-vi': {
    backdropPath: '/mXtmBzeLvOqwnnLe11CCnBwqwV5.jpg',
    focus: '55% center',
    glow: 'radial-gradient(40% 50% at 60% 30%, rgba(255, 170, 90, 0.14) 0%, transparent 75%)',
    year: 2009,
    runtime: 90,
    alt: 'The shotgun carousel trap',
    desc: {
      en: ['Insurance executive William Easton denied John\'s treatment with a formula.', 'Now he must decide who on his team lives and who dies — on the shotgun carousel.'],
      tr: ['Sigorta yöneticisi William Easton, bir formülle John\'un tedavisini reddetti.', 'Şimdi ekibinden kimin yaşayıp kimin öleceğine o karar verecek — pompalı tüfek atlıkarıncasında.'],
    },
  },
  'saw-vii': {
    backdropPath: '/3eOXIpQ1zcunG8aX8RSjLRQA9g9.jpg',
    focus: '50% center',
    glow: 'radial-gradient(30% 45% at 60% 40%, rgba(255, 200, 150, 0.12) 0%, transparent 75%)',
    year: 2010,
    runtime: 90,
    alt: 'The car trap in the garage',
    desc: {
      en: ["Glued to the seat of his own car, a man must watch the engine tear his friends apart.", "Meanwhile Bobby Dagen, famous for a trap he never survived, faces the real game."],
      tr: ["Kendi arabasının koltuğuna yapıştırılmış bir adam, motorun arkadaşlarını parçalamasını izlemek zorunda.", "Bu sırada hiç yaşamadığı bir tuzaktan kurtulmuş gibi yaparak ünlenen Bobby Dagen gerçek oyunla yüzleşir."],
    },
  },
  jigsaw: {
    backdropPath: '/sbwDWST4QshgWWbxuIC2yGOzno3.jpg',
    focus: '50% center',
    glow: 'radial-gradient(45% 30% at 50% 5%, rgba(190, 225, 255, 0.16) 0%, transparent 75%)',
    year: 2017,
    runtime: 92,
    alt: 'Five people chained with buckets on their heads',
    desc: {
      en: ['Ten years after John Kramer\'s death, bodies start turning up again.', 'Five strangers wake up chained in a barn with buckets over their heads. Is Jigsaw back?'],
      tr: ['John Kramer\'ın ölümünden on yıl sonra cesetler yeniden ortaya çıkmaya başlar.', 'Beş yabancı, başlarında kovalarla bir ahırda zincirli uyanır. Jigsaw geri mi döndü?'],
    },
  },
  'saw-x': {
    backdropPath: '/hzRugS73YNOFGnSqN9aUbQnLhHj.jpg',
    focus: '50% center',
    glow: 'radial-gradient(30% 45% at 55% 40%, rgba(150, 255, 240, 0.12) 0%, transparent 75%)',
    year: 2023,
    runtime: 118,
    alt: 'The eye vacuum trap',
    desc: {
      en: ['Dying of cancer, John Kramer travels to Mexico for a miracle cure — and learns it was a scam.', 'Now the con artists will play his game.'],
      tr: ['Kanserden ölmek üzere olan John Kramer mucize tedavi için Meksika\'ya gider — ve bunun bir dolandırıcılık olduğunu öğrenir.', 'Şimdi dolandırıcılar onun oyununu oynayacak.'],
    },
  },
  spiral: {
    backdropPath: '/e17rqNSjdlpIYW4p31UXdC3ZyNu.jpg',
    focus: '55% center',
    glow: 'radial-gradient(35% 40% at 40% 35%, rgba(255, 90, 90, 0.12) 0%, transparent 75%)',
    year: 2021,
    runtime: 93,
    alt: 'A dark alley marked with a spiral',
    desc: {
      en: ['A copycat killer hunts corrupt cops with Jigsaw-style traps.', 'Detective Zeke Banks follows the spiral marks deeper into his own precinct.'],
      tr: ['Taklitçi bir katil, yozlaşmış polisleri Jigsaw tarzı tuzaklarla avlıyor.', 'Dedektif Zeke Banks, sarmal işaretlerin izini kendi karakolunun içine kadar sürüyor.'],
    },
  },
};
