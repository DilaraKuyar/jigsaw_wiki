/**
 * Dedektif panosu (Home) yapılandırması.
 *
 * Bu dosya yalnızca panonun DÜZENİNİ ve karakterler arası İLİŞKİLERİ tutar
 * (kaynak: https://sawfilms.fandom.com — karakter sayfalarındaki "Relationships" kutuları).
 * Fotoğraflar ve /characters/:id bağlantıları TMDB API'den (oyuncu adıyla eşleştirilerek) gelir.
 *
 * Koordinatlar 1600 x 1000 sanal pano birimindedir: x/y = kartın merkezi.
 */

export const BOARD_WIDTH = 1600;
export const BOARD_HEIGHT = 1000;

// Baskı fotoğraf boyutları (sanal birim). Raptiye, fotoğrafın üst-orta noktasına takılır.
export const CARD_W = 190;
export const CARD_H = 245;
export const CENTER_W = 250;
export const CENTER_H = 320;

/**
 * note: fotoğrafın kenarına el yazısıyla düşülmüş dedektif notu.
 */
export const BOARD_CHARACTERS = [
  { key: 'john', name: 'John Kramer', alias: 'JIGSAW', actor: 'Tobin Bell', x: 800, y: 495, center: true,
    note: 'Who is carrying on?',
    films: 'SAW I – X', role: 'The Jigsaw Killer' },

  { key: 'lawrence', name: 'Dr. Lawrence Gordon', actor: 'Cary Elwes', x: 235, y: 185,
    note: 'Missing since 2004',
    films: 'SAW I · 3D · X', role: 'Oncologist / secret ally' },
  { key: 'kerry', name: 'Det. Allison Kerry', actor: 'Dina Meyer', x: 615, y: 165,
    films: 'SAW I – III', role: 'Homicide detective' },
  { key: 'eric', name: 'Det. Eric Matthews', actor: 'Donnie Wahlberg', x: 990, y: 165,
    films: 'SAW II – IV', role: 'Corrupt detective' },
  { key: 'rigg', name: 'Lt. Daniel Rigg', actor: 'Lyriq Bent', x: 1390, y: 205,
    films: 'SAW II – IV', role: 'SWAT commander' },

  { key: 'jill', name: 'Jill Tuck', actor: 'Betsy Russell', x: 215, y: 580,
    note: 'Ex-wife. The box?',
    films: 'SAW III – 3D', role: 'Ex-wife / executor' },
  { key: 'amanda', name: 'Amanda Young', actor: 'Shawnee Smith', x: 490, y: 455,
    note: 'Survivor → accomplice',
    films: 'SAW I – III · X', role: 'First apprentice' },
  { key: 'hoffman', name: 'Det. Mark Hoffman', actor: 'Costas Mandylor', x: 1115, y: 470,
    note: 'ONE OF US?!',
    films: 'SAW III – 3D', role: 'Successor / copycat' },

  { key: 'lynn', name: 'Dr. Lynn Denlon', actor: 'Bahar Soomekh', x: 475, y: 820,
    films: 'SAW III', role: "John's surgeon" },
  { key: 'jeff', name: 'Jeff Denlon', actor: 'Angus Macfadyen', x: 805, y: 850,
    films: 'SAW III', role: 'Grieving father' },
  { key: 'strahm', name: 'Agt. Peter Strahm', actor: 'Scott Patterson', x: 1135, y: 830,
    films: 'SAW IV · V', role: 'FBI agent' },
];

/**
 * İpler. type: 'apprentice' | 'family' | 'test' | 'kill' | 'ally' | 'law'
 * Tümü kırmızı çizilir; tür yalnızca kalınlık/kesik çizgi ve not etiketini etkiler.
 */
export const BOARD_CONNECTIONS = [
  // --- John Kramer ---
  { from: 'john', to: 'amanda', type: 'apprentice',
    label: 'Mentor & apprentice',
    desc: "Amanda survived the reverse bear trap and became John's first and most devoted apprentice." },
  { from: 'john', to: 'hoffman', type: 'apprentice',
    label: 'Recruited successor',
    desc: "John discovered Hoffman's copycat murder and forced him into becoming his accomplice and, later, his successor." },
  { from: 'john', to: 'jill', type: 'family',
    label: 'Ex-wife',
    desc: 'Married to John until the loss of their unborn son Gideon; she later executed his will.' },
  { from: 'john', to: 'lawrence', type: 'ally',
    label: 'Oncologist → accomplice',
    desc: "John's own oncologist, tested in the bathroom, who secretly became one of his accomplices." },
  { from: 'john', to: 'eric', type: 'test',
    label: 'Enemy & test subject',
    desc: "John lured Eric to his hideout while Eric's son was trapped in the Nerve Gas House." },
  { from: 'john', to: 'kerry', type: 'law',
    label: 'Investigator',
    desc: 'Kerry spent years on the Jigsaw case before becoming one of its victims.' },
  { from: 'john', to: 'lynn', type: 'test',
    label: 'Doctor & test subject',
    desc: 'Abducted to keep the dying John alive while her own game was being played.' },
  { from: 'john', to: 'jeff', type: 'kill',
    label: 'Killed John',
    desc: "At the end of his test Jeff slit John's throat with a power saw." },
  { from: 'john', to: 'rigg', type: 'test',
    label: 'Test subject',
    desc: "Rigg's obsession with saving everyone became the theme of his own game." },
  { from: 'john', to: 'strahm', type: 'law',
    label: 'Hunted the legacy',
    desc: "The FBI agent who kept chasing Jigsaw's game after John's death." },
  // --- Çıraklar ---
  { from: 'amanda', to: 'hoffman', type: 'kill',
    label: 'Rival apprentices',
    desc: "Hoffman blackmailed Amanda with a letter, pushing her to sabotage Jeff's game." },
  { from: 'amanda', to: 'kerry', type: 'kill',
    label: 'Rigged her trap',
    desc: "Amanda built Kerry's Angel trap to be inescapable." },
  { from: 'amanda', to: 'eric', type: 'kill',
    label: 'Abducted him',
    desc: 'After the Nerve Gas House she held Eric captive in the bathroom.' },
  { from: 'amanda', to: 'lynn', type: 'kill',
    label: 'Shot her',
    desc: 'Unable to accept Lynn as a test subject, Amanda shot her.' },
  { from: 'amanda', to: 'jeff', type: 'kill',
    label: 'Killed by Jeff',
    desc: 'Jeff shot Amanda after she shot his wife.' },
  { from: 'amanda', to: 'jill', type: 'family',
    label: 'Former patient',
    desc: "Amanda was a recovering addict at Jill's clinic." },
  // --- Hoffman ---
  { from: 'hoffman', to: 'jill', type: 'kill',
    label: 'Killed her',
    desc: 'Hoffman locked Jill in the reverse bear trap after she betrayed him.' },
  { from: 'hoffman', to: 'lawrence', type: 'kill',
    label: 'Sealed by Gordon',
    desc: 'Lawrence chained Hoffman in the bathroom: "Game over."' },
  { from: 'hoffman', to: 'strahm', type: 'kill',
    label: 'Crushed him',
    desc: 'Hoffman framed Strahm and let the closing glass room crush him.' },
  { from: 'hoffman', to: 'kerry', type: 'law',
    label: 'Colleague & abductor',
    desc: "Hoffman worked beside Kerry while secretly being Jigsaw's man." },
  { from: 'hoffman', to: 'eric', type: 'law',
    label: 'Partner',
    desc: "Hoffman later used Eric as a pawn in Rigg's game." },
  { from: 'hoffman', to: 'rigg', type: 'test',
    label: 'Set up his test',
    desc: 'Hoffman "survived" alongside Rigg\'s game while orchestrating it.' },
  { from: 'hoffman', to: 'jeff', type: 'test',
    label: 'Abducted him',
    desc: 'Hoffman kidnapped Jeff for the Saw III game.' },

  // --- Diğer bağlar ---
  { from: 'jill', to: 'lawrence', type: 'ally',
    label: 'Accomplice',
    desc: "Jill turned to the Jigsaw survivors' group — and Lawrence — against Hoffman." },
  { from: 'kerry', to: 'eric', type: 'family',
    label: 'Partner & lover',
    desc: 'Partners on the force who were also romantically involved.' },
  { from: 'kerry', to: 'strahm', type: 'law',
    label: 'FBI contact',
    desc: 'Strahm and Perez coordinated with Kerry on the case.' },
  { from: 'eric', to: 'rigg', type: 'kill',
    label: 'Shot him',
    desc: "In the final room of Rigg's test, Eric shot Rigg moments before dying himself." },
  { from: 'jeff', to: 'lynn', type: 'family',
    label: 'Married',
    desc: 'Their games were connected: his test decided whether her collar would kill her.' },
  { from: 'jeff', to: 'strahm', type: 'kill',
    label: 'Shot by Strahm',
    desc: "Strahm shot Jeff in self-defence in John's lair." },
];

// İp türü → çizim stili (hepsi kırmızı tonlarında)
export const STRING_STYLES = {
  apprentice: { color: '#c1121f', width: 4.2, dash: null },
  family:     { color: '#b5121b', width: 3, dash: null },
  ally:       { color: '#d62828', width: 3, dash: null },
  test:       { color: '#a4161a', width: 2.6, dash: null },
  kill:       { color: '#e5383b', width: 3, dash: '10 7' },
  law:        { color: '#9d0208', width: 2.4, dash: '3 6' },
};
