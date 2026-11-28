export const SAW_I_CASE = {
  hero: 'Two strangers wake up chained in a bathroom. One is told to kill the other.',
  introduction: 'Adam and Dr. Lawrence Gordon wake up chained at opposite ends of an abandoned bathroom. Each finds a cassette in his pocket. The recordings give them different instructions.',
  synopsis: 'While Adam and Gordon try to make sense of their instructions, the film follows a police investigation and the threat to Gordon’s family outside the bathroom. Flashbacks gradually show how these events are connected.',
  details: { director: 'James Wan', year: '2004', runtime: 103 },
  tapes: [
    {
      key: 'adam',
      title: 'Adam’s Tape',
      subtitle: 'Will you act?',
      image: '/media/saw1-adams-tape.png',
      audio: '/media/saw1-adams-tape.mp3',
      position: 'left-[27%]',
      summary: 'The voice accuses Adam of spending his life watching other people from the shadows. Now he must decide whether to take action or watch himself die in the room.',
      relatedTab: 'tapp',
      relatedLabel: 'Why was Adam watching Gordon?',
    },
    {
      key: 'gordon',
      title: 'Gordon’s Tape',
      subtitle: 'Deadline: 6:00',
      image: '/media/saw1-gordons-tape.png',
      audio: '/media/saw1-gordons-tape.mp3',
      position: 'left-[54%]',
      summary: 'The voice orders Dr. Lawrence Gordon to kill Adam by six o’clock. If he fails, his wife Alison and daughter Diana will die. The recording also hints that clues are hidden around the room.',
      relatedTab: 'family',
      relatedLabel: 'See what happened to his family',
    },
  ],
  outside: [
    {
      id: 'family',
      title: 'Gordon’s Family',
      text: 'Gordon hears the threat on his tape. At their home, hospital orderly Zep Hindle is holding Alison and Diana Gordon hostage. Alison fights back, and Tapp intervenes before pursuing Zep.',
    },
    {
      id: 'amanda',
      title: 'Amanda’s Testimony',
      text: 'Amanda Young tells the police how she survived one of Jigsaw’s tests. Gordon watches her interview after his alibi clears him. Amanda says the experience changed her life.',
    },
    {
      id: 'tapp',
      title: 'Tapp’s Investigation',
      text: 'A penlight found at a crime scene leads Tapp and Sing to question Gordon. Even after Gordon is cleared, Tapp remains convinced he is involved. He hires Adam to photograph Gordon, linking the investigation to the other man in the bathroom.',
    },
  ],
  reveal: [
    {
      title: 'Zep was following orders.',
      text: 'Adam finds a recording on Zep. It reveals that Zep had been poisoned and was following instructions to earn the antidote.',
    },
    {
      title: 'John was in the room all along.',
      text: 'The man Adam and Gordon believed was dead stands up. He is John Kramer, Gordon’s patient and the man behind the game.',
    },
    {
      title: 'The opening held the answer.',
      text: 'The object that slipped down the bathtub drain was the key to Adam’s chain. Gordon leaves to find help, while Adam is locked inside.',
    },
  ],
};
