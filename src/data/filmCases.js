export const FILM_CASES = {
  'saw-ii': {
    sectionTitle: 'Behind the Monitors',
    image: {
      dark: '/backgrounds/dark/saw2_plugged.png',
      light: '/backgrounds/light/saw2_plugged.png',
      alt: 'CRT monitor bank inside the abandoned steel plant',
    },
    tabs: [
      {
        id: 'house',
        label: 'The House',
        text: 'Daniel and seven other people wake up inside a locked house. The recording says antidotes are hidden throughout the building.',
      },
      {
        id: 'factory',
        label: 'The Factory',
        text: 'John tells Eric to stay and talk. If Eric follows the rules, he will see Daniel again.',
      },
    ],
    story: [
      'A message left at the scene of Michael Marks’s death brings Detective Eric Matthews into the Jigsaw investigation. Eric joins Allison Kerry and Daniel Rigg in a raid on an abandoned steel plant. Inside, they find John Kramer sitting near a bank of monitors. One of the people on the screens is Eric’s teenage son, Daniel. Another is Amanda Young, the woman who survived an earlier Jigsaw game.',
      'The people in the house learn that they have been breathing a nerve agent and that antidotes are hidden throughout the building. The search turns violent as doors open, clues run out and the prisoners begin to recognize what links them. Most of them went to prison after Eric planted evidence against them. Daniel’s presence makes him a target as soon as the others discover who his father is.',
      'At the factory, John tells Eric he can see Daniel again if he stays and talks with him. Kerry tries to buy time for the team to trace the signal. Eric watches Xavier hunt the other prisoners and eventually decides he cannot wait any longer. He forces John to take him to the house himself.',
    ],
    ending: [
      'The police trace the signal and discover that the footage was recorded before the raid. Daniel and Amanda had already fled through a passage leading to the bathroom from the first film, where Daniel killed Xavier. Back at the factory, the timer expires and a safe opens. Daniel is inside with an oxygen mask. Eric would have been there to see him if he had stayed.',
      'Eric reaches the bathroom without knowing his son is safe. Amanda ambushes him and leaves him chained to a pipe. A recording reveals that she has been working with John and intends to continue his work.',
    ],
  },

  'saw-iii': {
    sectionTitle: 'Two Tests, One Heartbeat',
    tabs: [
      {
        id: 'lynn',
        label: 'Lynn’s Room',
        text: 'Lynn has to keep John alive while a second game takes place elsewhere in the building.',
        image: {
          dark: '/dossiers/gideon-plant.png',
          light: '/dossiers/gideon-plant.png',
          alt: 'Gideon Meatpacking Plant case file photograph',
        },
      },
      {
        id: 'jeff',
        label: 'Jeff’s Route',
        text: 'Jeff encounters the witness, the judge and the driver connected to his son’s death.',
        image: {
          dark: '/backgrounds/dark/saw3.png',
          light: '/backgrounds/light/saw3.png',
          alt: 'Stone archway inside the Gideon Meatpacking Plant',
        },
      },
    ],
    story: [
      'A new crime scene leaves Detective Allison Kerry with a question. The victim was supposed to reach a door, but the door had been welded shut. Kerry is later taken and put through a test herself. She retrieves the key she is told to find, yet the device still kills her. Someone is using John Kramer’s methods while taking away the possibility of escape.',
      'At the Gideon Meatpacking Plant, Amanda brings surgeon Lynn Denlon to John, whose illness has left him bedridden. Lynn is told to keep him alive until another test is complete. The collar she wears is linked to his condition, so every time he deteriorates she has a reason to fear for her own life. With no hospital equipment or team to rely on, she operates on him in the room where he is being held.',
      'Elsewhere in the plant, Jeff faces three people he holds responsible for what happened after his son Dylan was killed by a drunk driver. He reaches the witness too late, saves the judge and struggles to rescue the driver. As Jeff makes his way through the building, Amanda grows increasingly hostile toward Lynn. By the time Jeff arrives at John’s bedside, Amanda has to decide whether to let the surgeon go.',
    ],
    ending: [
      'Amanda shoots Lynn just as Jeff enters. Lynn and Jeff are married, and Jeff shoots Amanda in retaliation. John reveals that he knew Amanda was making her games impossible to survive. Lynn’s ordeal was also a test of whether Amanda could let someone live.',
      'John offers Jeff one last choice. Jeff kills him, which activates Lynn’s collar and kills her. A final recording tells Jeff that his daughter Corbett is hidden somewhere in the plant. The one person who knew where she was is now dead.',
    ],
  },

  'saw-iv': {
    sectionTitle: 'The Last Door',
    image: {
      dark: '/backgrounds/dark/saw4.png',
      light: '/backgrounds/light/saw4.png',
      alt: 'Autopsy table and cassette tape recovered from John Kramer',
    },
    tabs: [
      {
        id: 'autopsy',
        label: 'Autopsy Tape',
        text: 'A cassette recovered from John Kramer’s body addresses Detective Hoffman.',
      },
      {
        id: 'rigg',
        label: 'Rigg’s Instructions',
        text: 'Rigg has ninety minutes. His first instruction is to stop trying to save everyone.',
      },
      {
        id: 'jill',
        label: 'Jill’s Interview',
        text: 'Jill tells Strahm about Gideon and the events that preceded John’s first games.',
      },
    ],
    story: [
      'An autopsy on John Kramer uncovers a cassette hidden in his stomach. Detective Mark Hoffman is called in to hear it. John’s voice tells him the games are still going. The film then follows Officer Daniel Rigg, who is struggling with the deaths and disappearances of officers he worked with. When he learns Eric Matthews is alive, he follows a trail of instructions that gives him ninety minutes to reach him.',
      'Each stop pushes Rigg to intervene. In his apartment he tries to free a woman even though the message tells him to leave her. The trail takes him to a motel and then a school, where he encounters more people caught up in the game. Rigg keeps treating every instruction as a race to get to the next person in time.',
      'FBI agent Peter Strahm follows a separate lead through Jill Tuck, John’s former wife. She tells him about their unborn son Gideon and the robbery at her clinic that preceded the miscarriage. Her account leads Strahm to the Gideon Meatpacking Plant. Rigg reaches the same building and sees Eric alive on the other side of a door.',
    ],
    ending: [
      'Eric tries to stop Rigg from entering. Rigg pushes through before the timer expires, triggering Eric’s death. Hoffman, who appeared to be another hostage, gets up unharmed. He has been working with John. Strahm reaches another room, encounters Jeff Denlon and shoots him when Jeff raises a gun.',
      'Rigg’s game and the events of Saw III took place at the same time. The autopsy shown at the beginning happens later. The cassette recovered from John’s body is a message for Hoffman after the events at Gideon.',
    ],
  },

  'saw-v': {
    sectionTitle: 'The Rule They Missed',
    image: {
      dark: '/media/saw4/cassette-tape.png',
      light: '/media/saw4/cassette-tape.png',
      alt: 'Cassette tape evidence from the case file',
      contain: true,
    },
    tabs: [
      {
        id: 'the-five',
        label: 'The Five',
        text: 'Ashley, Brit, Charles, Luba and Mallick receive the same instruction: do the opposite of what comes naturally.',
      },
      {
        id: 'strahm-files',
        label: 'Strahm’s Files',
        text: 'Strahm investigates the death of Seth Baxter and its connection to Hoffman.',
      },
    ],
    spoilerAction: {
      label: 'The Rule Behind the Rooms',
    },
    story: [
      'Peter Strahm survives an attack at the Gideon plant and returns to a case everyone else thinks Hoffman has closed. Hoffman is credited with bringing out Corbett Denlon, but Strahm has questions about how he escaped. He looks back through the Jigsaw files and finds the death of Seth Baxter, a man who followed his instructions and still died.',
      'A second investigation unfolds inside a series of rooms. Ashley, Brit, Charles, Luba and Mallick are told they have something in common. Their first impulse is to compete for keys and places to hide. Every time the group leaves someone behind, the next room becomes harder for the people who are left. By the final room only Brit and Mallick are still alive.',
      'Strahm establishes that Baxter killed Hoffman’s sister. Hoffman killed him in revenge and made it look like one of Jigsaw’s games. John recognized the imitation and recruited Hoffman into his work. With Strahm getting closer, Hoffman uses the official investigation to turn suspicion back on him.',
    ],
    ending: [
      'Brit and Mallick realize that all five were connected to the same fatal building fire. Looking back at the rooms, they see that the keys and shelters could have been shared and that the final task was designed for five people working together. Both survive long enough for Agent Erickson to find them.',
      'Strahm confronts Hoffman in a room with a glass box and forces him inside it. The box lowers Hoffman to safety as the walls close around Strahm. By planting Strahm’s phone at the scene of the other game, Hoffman gives Erickson a reason to believe Strahm was behind it.',
    ],
  },

  'saw-vi': {
    sectionTitle: 'Who Gets to Decide?',
    image: {
      dark: '/backgrounds/dark/saw6.png',
      light: '/backgrounds/light/saw6.png',
      alt: 'Shotgun carousel chamber inside the abandoned zoo',
    },
    tabs: [
      {
        id: 'coverage',
        label: 'Coverage Review',
        text: 'William’s company denied John coverage for an experimental cancer treatment.',
      },
      {
        id: 'employee-tests',
        label: 'Employee Tests',
        text: 'William is forced to decide which employees he can save. The people watching him have a reason to remember his decisions.',
      },
    ],
    story: [
      'William Easton helped decide who qualified for medical coverage at his insurance company. When John Kramer asked for coverage for an experimental cancer treatment, William denied it. Years later, William wakes up in an abandoned zoo and is told that the people he works with are scattered throughout it. He has to get from room to room while making decisions that will leave some of them behind.',
      'In one room, William must choose between two employees with very different lives outside work. Later, he faces six members of his own team and can save only two. People watch from separate enclosures as he works his way toward what he thinks is the end of his game. William can see that they are there without yet understanding why they were brought in.',
      'Meanwhile, agents Dan Erickson and Lindsey Perez reopen the investigation and look at the evidence used to implicate Strahm. Their analysis leads back to Hoffman. Jill Tuck, meanwhile, has a box John left her containing instructions. Hoffman takes the envelopes he expects to need for William’s game. Jill keeps one behind.',
    ],
    ending: [
      'At the end of the route, William finds his sister Pamela and faces Tara and Brent Abbott. They are the widow and son of a man whose coverage William denied. This time, the decision belongs to them. Tara hesitates, and Brent kills William.',
      'Hoffman kills the investigators when they uncover his role. Jill then opens the last envelope, which contains instructions for a test meant for Hoffman himself. She leaves him in a modified version of the device Amanda once survived. He breaks free and escapes before it can kill him.',
    ],
  },

  'saw-vii': {
    sectionTitle: 'The Survivor Who Lied',
    image: {
      dark: '/backgrounds/dark/saw7.png',
      light: '/backgrounds/light/saw7.png',
      alt: 'Red-lit public glass display and countdown timer',
    },
    countdown: true,
    tabs: [
      {
        id: 'bobby-story',
        label: 'Bobby’s Story',
        text: 'Bobby Dagen built a career around a test he said he survived.',
      },
      {
        id: 'real-test',
        label: 'The Real Test',
        text: 'When Bobby wakes up inside an actual game, the person he has to reach is Joyce.',
      },
    ],
    story: [
      'Bobby Dagen has turned a story about surviving Jigsaw into a book and a public career. He meets real survivors, talks about what the experience supposedly taught him, and lets his wife Joyce believe it happened. Then he wakes up in a psychiatric hospital and learns that Joyce has been taken. He has an hour to find her.',
      'The rooms ahead contain people who helped Bobby sell his story. His publicist, lawyer and closest friend all knew what he had done. Bobby tries to reach them as he moves through the building, losing time at each stop. When he finally finds Joyce, the last recording directs him to perform the very test he has spent years claiming he survived.',
      'Elsewhere, Jill Tuck goes to Internal Affairs after Hoffman survives the test John left for him. She offers to identify him in exchange for protection. As the police concentrate on finding Bobby’s game, Hoffman uses the investigation to get inside the station and reach Jill.',
    ],
    ending: [
      'Bobby cannot complete the test he invented for his book. The timer runs out and Joyce dies. Hoffman kills Jill and prepares to leave, but three masked figures intercept him. One removes his mask. It is Dr. Lawrence Gordon, who survived the first film and went on to help John.',
      'John had asked Gordon to act if Jill came to harm. Gordon takes Hoffman back to the bathroom from the first film, chains him up and throws away the saw he once used to escape. Then he shuts the door.',
    ],
  },

  jigsaw: {
    sectionTitle: 'Two Cases, One Barn',
    image: {
      dark: '/backgrounds/dark/jigsaw-left.png',
      light: '/backgrounds/light/jigsaw-left.png',
      alt: 'The barn interior under fluorescent lighting',
    },
    tabs: [
      {
        id: 'barn-record',
        label: 'Barn Record',
        dateTag: 'Date unconfirmed',
        text: 'Five people are put through a series of tests inside a barn.',
      },
      {
        id: 'police-record',
        label: 'Police Record',
        dateTag: 'Date unconfirmed',
        text: 'Bodies with familiar markings turn up years after John Kramer’s death.',
      },
    ],
    spoilerAction: {
      label: 'Compare the timelines',
    },
    timelineComparison: [
      {
        era: 'Ten years earlier — Barn Record',
        summary: 'John Kramer ran the original barn game ten years earlier, with Logan Nelson as the unconscious fifth participant.',
      },
      {
        era: 'Present day — Police Record',
        summary: 'Logan staged a new recreation using people Detective Halloran had let walk free and planted evidence pointing to Halloran.',
      },
    ],
    story: [
      'A police pursuit ends on a rooftop, where Edgar Munsen claims he has to start a game. He activates a remote before officers shoot him. Elsewhere, five people wake up chained inside a barn. Recordings in John Kramer’s voice guide them from room to room, bringing up incidents from their past that they had hoped would stay buried.',
      'As bodies turn up, Detectives Halloran and Hunt look for a link to the original Jigsaw murders. The victims appear to match people seen in the barn. Forensic specialists Logan Nelson and Eleanor Bonneville both draw suspicion. Eleanor has collected information and replicas related to the old cases, which could help her identify the location or make her look responsible.',
      'When a body turns up in John Kramer’s grave, the investigation gets harder to explain. Eleanor identifies the barn and goes there with Logan. Halloran follows. By the time they reach the property, the question of who arranged the tests depends on when the events inside actually happened.',
    ],
    ending: [
      'John ran the barn game ten years earlier. Logan was the unconscious fifth participant. He had mistakenly mislabeled John’s X-rays, delaying the diagnosis. John saved him from the first test and later took him on as an apprentice.',
      'The deaths in the present come from a recreation staged by Logan. He chose people Halloran had let walk free and planted evidence to make Halloran look responsible. When Halloran confesses to his corruption in the final room, Logan leaves him to die.',
    ],
  },

  spiral: {
    sectionTitle: 'The Cases Beneath the City',
    image: {
      dark: '/backgrounds/dark/spiral.png',
      light: '/backgrounds/light/spiral.png',
      alt: 'Dark subway tunnel marked with a red spiral',
    },
    tabs: [
      {
        id: 'subway',
        label: 'Subway',
        text: 'Detective Marv Bozwick is found dead after chasing a thief into the tunnels.',
      },
      {
        id: 'precinct',
        label: 'Precinct',
        text: 'As more officers are targeted, Zeke’s investigation turns toward his own department.',
      },
      {
        id: 'article-8',
        label: 'Article 8',
        text: 'The case leads back to the years when Marcus Banks was police chief.',
      },
    ],
    story: [
      'On the Fourth of July, Detective Marv Bozwick follows a thief into the tunnels beneath the city and is found dead on a subway line. Detective Zeke Banks recognizes details that resemble a Jigsaw case. Captain Angie Garza assigns him a new partner, William Schenk, and the two start looking at the officers who might be connected to Bozwick.',
      'The case quickly becomes personal. Detective Fitch, an officer with a history of leaving Zeke without backup, becomes another victim. A package sent to the station points the investigation to a butcher shop that Zeke remembers visiting with his father, former police chief Marcus Banks. Inside, the team finds a body they believe is Schenk’s.',
      'Zeke has been isolated by other officers since he reported his former partner, Peter Dunleavy, for killing a witness. The new murders bring that case back to the surface, along with questions about what the department allowed under Marcus’s leadership. When Marcus disappears and Garza is killed, Zeke follows the trail to a warehouse and finds Dunleavy there.',
    ],
    ending: [
      'Schenk faked his death. His real name is William Emmerson, and the witness Dunleavy killed was his father. He wants Zeke to help him take revenge on the department. To force a decision, he puts Marcus’s life in Zeke’s hands.',
      'Zeke chooses to save his father. The arriving SWAT team is tricked into mistaking Marcus for the shooter and kills him. Schenk escapes while Zeke watches.',
    ],
  },

  'saw-x': {
    sectionTitle: 'The Cure That Never Was',
    image: {
      dark: '/backgrounds/dark/sawx.png',
      light: '/backgrounds/light/sawx.png',
      alt: 'Skull X-rays and brain scans illuminated on a lightbox',
    },
    tabs: [
      {
        id: 'diagnosis',
        label: 'Diagnosis',
        text: 'John’s doctors tell him his brain cancer is advanced.',
      },
      {
        id: 'clinic',
        label: 'The Clinic',
        text: 'Cecilia Pederson offers John an experimental treatment outside Mexico City.',
      },
      {
        id: 'surgery-recording',
        label: 'Surgery Recording',
        text: 'The clinic is empty. A video of the supposed procedure is still there.',
      },
    ],
    story: [
      'John Kramer has been told he has only months to live when he runs into Henry Kessler, a man he knows from a cancer support group. Henry says an experimental treatment cured him. John follows the lead to Cecilia Pederson and travels to a clinic outside Mexico City. There, he meets the staff, other patients and Carlos, the young son of the caretaker.',
      'After the procedure, Cecilia tells John the surgery worked. For a short time he believes he has a future beyond his diagnosis. He comes back to thank the people who helped him and finds the clinic deserted. A video shows how the surgery was staged. When he removes his bandages, he finds no incision. The operation he paid for never happened.',
      'John and Amanda bring Cecilia and the other people involved back to the clinic. The group faces a series of tests in the place where they had pretended to treat patients. Parker, a man John previously met as a fellow patient, arrives demanding his money back. Amanda restrains him while the tests continue. His arrival gives Cecilia the opening she has been waiting for.',
    ],
    ending: [
      'Parker is Cecilia’s accomplice. He frees her, and the two force John into a test meant for Cecilia. When Carlos appears, Cecilia puts him beside John. They leave both of them behind and go for the money, setting off a second trap that seals the room around them and frees John and Carlos.',
      'John had already learned about Parker’s role. Cecilia kills Parker to reach the room’s only source of fresh air. John, Amanda and Carlos leave while Cecilia remains locked inside. In a mid-credits scene, John and Hoffman confront Henry in the bathroom from the first film.',
    ],
  },
};
