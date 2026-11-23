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
 * status: 'dead' → fotoğrafın üzerine kırmızı keçeli kalemle X çizilir.
 * note: fotoğrafın kenarına el yazısıyla düşülmüş dedektif notu.
 */
export const BOARD_CHARACTERS = [
  { key: 'john', name: 'John Kramer', alias: 'JIGSAW', actor: 'Tobin Bell', x: 800, y: 495, center: true,
    status: 'dead', note: { en: 'Who is carrying on?', tr: 'Oyunu kim sürdürüyor?' },
    films: 'SAW I – X', role: { en: 'The Jigsaw Killer', tr: 'Jigsaw Katili' } },

  { key: 'lawrence', name: 'Dr. Lawrence Gordon', actor: 'Cary Elwes', x: 235, y: 185, status: 'alive',
    note: { en: 'Missing since 2004', tr: "2004'ten beri kayıp" },
    films: 'SAW I · 3D · X', role: { en: 'Oncologist / secret ally', tr: 'Onkolog / gizli yardımcı' } },
  { key: 'kerry', name: 'Det. Allison Kerry', actor: 'Dina Meyer', x: 615, y: 165, status: 'dead',
    films: 'SAW I – III', role: { en: 'Homicide detective', tr: 'Cinayet dedektifi' } },
  { key: 'eric', name: 'Det. Eric Matthews', actor: 'Donnie Wahlberg', x: 990, y: 165, status: 'dead',
    films: 'SAW II – IV', role: { en: 'Corrupt detective', tr: 'Yozlaşmış dedektif' } },
  { key: 'rigg', name: 'Lt. Daniel Rigg', actor: 'Lyriq Bent', x: 1390, y: 205, status: 'dead',
    films: 'SAW II – IV', role: { en: 'SWAT commander', tr: 'SWAT komutanı' } },

  { key: 'jill', name: 'Jill Tuck', actor: 'Betsy Russell', x: 215, y: 580, status: 'dead',
    note: { en: 'Ex-wife. The box?', tr: 'Eski eşi. Kutu?' },
    films: 'SAW III – 3D', role: { en: 'Ex-wife / executor', tr: 'Eski eş / vasiyet yürütücüsü' } },
  { key: 'amanda', name: 'Amanda Young', actor: 'Shawnee Smith', x: 490, y: 455, status: 'dead',
    note: { en: 'Survivor → accomplice', tr: 'Hayatta kalan → suç ortağı' },
    films: 'SAW I – III · X', role: { en: 'First apprentice', tr: 'İlk çırak' } },
  { key: 'hoffman', name: 'Det. Mark Hoffman', actor: 'Costas Mandylor', x: 1115, y: 470, status: 'alive',
    note: { en: 'ONE OF US?!', tr: 'İÇİMİZDEN BİRİ Mİ?!' },
    films: 'SAW III – 3D', role: { en: 'Successor / copycat', tr: 'Varis / taklitçi' } },

  { key: 'lynn', name: 'Dr. Lynn Denlon', actor: 'Bahar Soomekh', x: 475, y: 820, status: 'dead',
    films: 'SAW III', role: { en: "John's surgeon", tr: "John'un cerrahı" } },
  { key: 'jeff', name: 'Jeff Denlon', actor: 'Angus Macfadyen', x: 805, y: 850, status: 'dead',
    films: 'SAW III', role: { en: 'Grieving father', tr: 'Yas tutan baba' } },
  { key: 'strahm', name: 'Agt. Peter Strahm', actor: 'Scott Patterson', x: 1135, y: 830, status: 'dead',
    films: 'SAW IV · V', role: { en: 'FBI agent', tr: 'FBI ajanı' } },
];

/**
 * İpler. type: 'apprentice' | 'family' | 'test' | 'kill' | 'ally' | 'law'
 * Tümü kırmızı çizilir; tür yalnızca kalınlık/kesik çizgi ve not etiketini etkiler.
 */
export const BOARD_CONNECTIONS = [
  // --- John Kramer ---
  { from: 'john', to: 'amanda', type: 'apprentice',
    label: { en: 'Mentor & apprentice', tr: 'Akıl hocası & çırak' },
    desc: { en: 'Amanda survived the reverse bear trap and became John\'s first and most devoted apprentice.', tr: 'Amanda ters ayı tuzağından kurtuldu ve John\'un ilk, en sadık çırağı oldu.' } },
  { from: 'john', to: 'hoffman', type: 'apprentice',
    label: { en: 'Recruited successor', tr: 'Devşirilen varis' },
    desc: { en: 'John discovered Hoffman\'s copycat murder and forced him into becoming his accomplice and, later, his successor.', tr: 'John, Hoffman\'ın taklitçi cinayetini keşfetti ve onu suç ortağı, sonra da varisi olmaya zorladı.' } },
  { from: 'john', to: 'jill', type: 'family',
    label: { en: 'Ex-wife', tr: 'Eski eş' },
    desc: { en: 'Married to John until the loss of their unborn son Gideon; she later executed his will.', tr: 'Doğmamış oğulları Gideon\'u kaybedene dek John\'la evliydi; sonra vasiyetini yürüttü.' } },
  { from: 'john', to: 'lawrence', type: 'ally',
    label: { en: 'Oncologist → accomplice', tr: 'Onkolog → suç ortağı' },
    desc: { en: 'John\'s own oncologist, tested in the bathroom, who secretly became one of his accomplices.', tr: 'John\'un onkoloğuydu; banyoda sınandı ve gizlice suç ortaklarından biri oldu.' } },
  { from: 'john', to: 'eric', type: 'test',
    label: { en: 'Enemy & test subject', tr: 'Düşman & denek' },
    desc: { en: 'John lured Eric to his hideout while Eric\'s son was trapped in the Nerve Gas House.', tr: 'Oğlu Sinir Gazı Evi\'nde kapalıyken John, Eric\'i sığınağına çekti.' } },
  { from: 'john', to: 'kerry', type: 'law',
    label: { en: 'Investigator', tr: 'Soruşturmacı' },
    desc: { en: 'Kerry spent years on the Jigsaw case before becoming one of its victims.', tr: 'Kerry yıllarca Jigsaw dosyasında çalıştı, sonunda kurbanlarından biri oldu.' } },
  { from: 'john', to: 'lynn', type: 'test',
    label: { en: 'Doctor & test subject', tr: 'Doktor & denek' },
    desc: { en: 'Abducted to keep the dying John alive while her own game was being played.', tr: 'Kendi oyunu oynanırken ölmekte olan John\'u hayatta tutmak için kaçırıldı.' } },
  { from: 'john', to: 'jeff', type: 'kill',
    label: { en: 'Killed John', tr: 'John\'u öldürdü' },
    desc: { en: 'At the end of his test Jeff slit John\'s throat with a power saw.', tr: 'Sınavının sonunda Jeff, John\'un boğazını elektrikli testereyle kesti.' } },
  { from: 'john', to: 'rigg', type: 'test',
    label: { en: 'Test subject', tr: 'Denek' },
    desc: { en: 'Rigg\'s obsession with saving everyone became the theme of his own game.', tr: 'Rigg\'in herkesi kurtarma takıntısı kendi oyununun konusu oldu.' } },
  { from: 'john', to: 'strahm', type: 'law',
    label: { en: 'Hunted the legacy', tr: 'Mirasın peşinde' },
    desc: { en: 'The FBI agent who kept chasing Jigsaw\'s game after John\'s death.', tr: 'John\'un ölümünden sonra da Jigsaw oyununun peşini bırakmayan FBI ajanı.' } },
  // --- Çıraklar ---
  { from: 'amanda', to: 'hoffman', type: 'kill',
    label: { en: 'Rival apprentices', tr: 'Rakip çıraklar' },
    desc: { en: 'Hoffman blackmailed Amanda with a letter, pushing her to sabotage Jeff\'s game.', tr: 'Hoffman bir mektupla Amanda\'ya şantaj yaptı ve onu Jeff\'in oyununu sabote etmeye itti.' } },
  { from: 'amanda', to: 'kerry', type: 'kill',
    label: { en: 'Rigged her trap', tr: 'Tuzağını hileledi' },
    desc: { en: 'Amanda built Kerry\'s Angel trap to be inescapable.', tr: 'Amanda, Kerry\'nin Melek tuzağını kaçışı imkânsız olacak şekilde kurdu.' } },
  { from: 'amanda', to: 'eric', type: 'kill',
    label: { en: 'Abducted him', tr: 'Onu kaçırdı' },
    desc: { en: 'After the Nerve Gas House she held Eric captive in the bathroom.', tr: 'Sinir Gazı Evi\'nden sonra Eric\'i banyoda esir tuttu.' } },
  { from: 'amanda', to: 'lynn', type: 'kill',
    label: { en: 'Shot her', tr: 'Onu vurdu' },
    desc: { en: 'Unable to accept Lynn as a test subject, Amanda shot her.', tr: 'Lynn\'in denek olmasını kabullenemeyen Amanda onu vurdu.' } },
  { from: 'amanda', to: 'jeff', type: 'kill',
    label: { en: 'Killed by Jeff', tr: 'Jeff tarafından öldürüldü' },
    desc: { en: 'Jeff shot Amanda after she shot his wife.', tr: 'Amanda karısını vurunca Jeff de Amanda\'yı vurdu.' } },
  { from: 'amanda', to: 'jill', type: 'family',
    label: { en: 'Former patient', tr: 'Eski hasta' },
    desc: { en: 'Amanda was a recovering addict at Jill\'s clinic.', tr: 'Amanda, Jill\'in kliniğinde tedavi gören bir bağımlıydı.' } },
  // --- Hoffman ---
  { from: 'hoffman', to: 'jill', type: 'kill',
    label: { en: 'Killed her', tr: 'Onu öldürdü' },
    desc: { en: 'Hoffman locked Jill in the reverse bear trap after she betrayed him.', tr: 'Jill ona ihanet edince Hoffman onu ters ayı tuzağına kilitledi.' } },
  { from: 'hoffman', to: 'lawrence', type: 'kill',
    label: { en: 'Sealed by Gordon', tr: 'Gordon\'un kapanı' },
    desc: { en: 'Lawrence chained Hoffman in the bathroom: "Game over."', tr: 'Lawrence, Hoffman\'ı banyoya zincirledi: "Oyun bitti."' } },
  { from: 'hoffman', to: 'strahm', type: 'kill',
    label: { en: 'Crushed him', tr: 'Onu ezdi' },
    desc: { en: 'Hoffman framed Strahm and let the closing glass room crush him.', tr: 'Hoffman, Strahm\'a suçu yıktı ve kapanan cam odanın onu ezmesine izin verdi.' } },
  { from: 'hoffman', to: 'kerry', type: 'law',
    label: { en: 'Colleague & abductor', tr: 'Meslektaş & kaçıran' },
    desc: { en: 'Hoffman worked beside Kerry while secretly being Jigsaw\'s man.', tr: 'Hoffman, gizlice Jigsaw\'un adamıyken Kerry\'nin yanında çalıştı.' } },
  { from: 'hoffman', to: 'eric', type: 'law',
    label: { en: 'Partner', tr: 'Ortak' },
    desc: { en: 'Hoffman later used Eric as a pawn in Rigg\'s game.', tr: 'Hoffman, Eric\'i sonradan Rigg\'in oyununda piyon olarak kullandı.' } },
  { from: 'hoffman', to: 'rigg', type: 'test',
    label: { en: 'Set up his test', tr: 'Sınavını kurdu' },
    desc: { en: 'Hoffman "survived" alongside Rigg\'s game while orchestrating it.', tr: 'Hoffman, Rigg\'in oyununu yönetirken içinde "kurban" rolü oynadı.' } },
  { from: 'hoffman', to: 'jeff', type: 'test',
    label: { en: 'Abducted him', tr: 'Onu kaçırdı' },
    desc: { en: 'Hoffman kidnapped Jeff for the Saw III game.', tr: 'Hoffman, Jeff\'i SAW III oyunu için kaçırdı.' } },

  // --- Diğer bağlar ---
  { from: 'jill', to: 'lawrence', type: 'ally',
    label: { en: 'Accomplice', tr: 'Suç ortağı' },
    desc: { en: 'Jill turned to the Jigsaw survivors\' group — and Lawrence — against Hoffman.', tr: 'Jill, Hoffman\'a karşı Jigsaw hayatta kalanları grubuna — ve Lawrence\'a — sığındı.' } },
  { from: 'kerry', to: 'eric', type: 'family',
    label: { en: 'Partner & lover', tr: 'Ortak & sevgili' },
    desc: { en: 'Partners on the force who were also romantically involved.', tr: 'Teşkilatta ortaktılar, aynı zamanda aralarında ilişki vardı.' } },
  { from: 'kerry', to: 'strahm', type: 'law',
    label: { en: 'FBI contact', tr: 'FBI bağlantısı' },
    desc: { en: 'Strahm and Perez coordinated with Kerry on the case.', tr: 'Strahm ve Perez dosya için Kerry ile koordineli çalıştı.' } },
  { from: 'eric', to: 'rigg', type: 'kill',
    label: { en: 'Shot him', tr: 'Onu vurdu' },
    desc: { en: 'In the final room of Rigg\'s test, Eric shot Rigg moments before dying himself.', tr: 'Rigg\'in sınavının son odasında Eric, kendisi ölmeden hemen önce Rigg\'i vurdu.' } },
  { from: 'jeff', to: 'lynn', type: 'family',
    label: { en: 'Married', tr: 'Evli' },
    desc: { en: 'Their games were connected: his test decided whether her collar would kill her.', tr: 'Oyunları bağlantılıydı: onun sınavı, kadının tasmasının onu öldürüp öldürmeyeceğini belirliyordu.' } },
  { from: 'jeff', to: 'strahm', type: 'kill',
    label: { en: 'Shot by Strahm', tr: 'Strahm vurdu' },
    desc: { en: 'Strahm shot Jeff in self-defence in John\'s lair.', tr: 'Strahm, John\'un sığınağında Jeff\'i nefsi müdafaa için vurdu.' } },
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
