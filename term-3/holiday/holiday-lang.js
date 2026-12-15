/* Holiday Learning Map — Language Arts ('lang') and Writing ('write')
   topics. Same shape as holiday-math.js, but questions come from a bank:
     bank       [{ q, opts, a, why }]  a is the right option's text; why
                explains it (shown after every answer, right or wrong)
     detective  [{ s, bad, good, why }]  s is a sentence with one mistake:
                bad is the wrong word(s) as written in s, good the fix
     task       Write & Improve: { prompt, checklist: [...], min } (min
                words); writing topics have one, some language ones too.
   band: 'A' about Grades 3–5, 'B' about Grades 6–8, 'AB' both. */
(function () {
  var T = [];

  /* ================= Language Arts ================= */

  T.push({ id: 'l-parts-of-speech', subject: 'lang', band: 'A', icon: '🧱', name: 'Parts of Speech',
    video: 'parts of speech nouns verbs adjectives adverbs for kids',
    lesson: [
      { t: 'Naming and doing words', b: 'A noun names a person, place, thing or idea. A verb is an action or a state of being.', ex: 'The puppy (noun) chased (verb) the ball (noun).' },
      { t: 'Describing words', b: 'An adjective describes a noun. An adverb describes a verb (how, when, where) and often ends in -ly.', ex: 'The tiny (adj.) puppy ran quickly (adv.).' },
      { t: 'Helpers', b: 'Pronouns replace nouns (he, she, it, they). Prepositions show position (on, under, after). Conjunctions join (and, but, because).', ex: 'She hid the ball under the bed because it was hers.' }
    ],
    ideas: { yes: ['A noun can be an idea, like “courage”.', 'Adverbs often tell us how something was done.', '“Because” is a conjunction.', 'A word’s job in the sentence decides its part of speech.'],
      no: ['Every word ending in -ly is an adverb.', '“Run” can only ever be a verb.'] },
    flash: [['Noun', 'Names a person, place, thing or idea'], ['Verb', 'Action or state of being'], ['Adjective', 'Describes a noun'], ['Adverb', 'Describes a verb: how, when, where'], ['Pronoun', 'Replaces a noun'], ['Conjunction', 'Joins words or clauses']],
    bank: [
      { q: 'Which word is an adjective? “The clever fox escaped.”', opts: ['clever', 'fox', 'escaped', 'The'], a: 'clever', why: '“Clever” describes the fox (a noun), so it is an adjective.' },
      { q: 'Which word is an adverb? “She sang softly to the baby.”', opts: ['softly', 'sang', 'baby', 'She'], a: 'softly', why: '“Softly” tells us how she sang, so it is an adverb.' },
      { q: 'Which word is a noun? “Happiness filled the room.”', opts: ['Happiness', 'filled', 'the', 'quickly'], a: 'Happiness', why: '“Happiness” is an idea (an abstract noun).' },
      { q: 'Which word is a verb? “The children laughed at the joke.”', opts: ['laughed', 'children', 'joke', 'at'], a: 'laughed', why: '“Laughed” is the action.' },
      { q: 'Which word is a pronoun? “Ravi lost his bag, so he looked everywhere.”', opts: ['he', 'Ravi', 'bag', 'everywhere'], a: 'he', why: '“He” replaces the noun Ravi.' },
      { q: 'Which word is a preposition? “The cat slept under the table.”', opts: ['under', 'slept', 'cat', 'table'], a: 'under', why: '“Under” shows where the cat is in relation to the table.' },
      { q: 'Which word is a conjunction? “I was tired, but I finished my work.”', opts: ['but', 'tired', 'finished', 'I'], a: 'but', why: '“But” joins two clauses.' },
      { q: 'In “She will run the race”, what is “run”?', opts: ['a verb', 'a noun', 'an adjective', 'an adverb'], a: 'a verb', why: 'Here “run” is what she will do: a verb.' },
      { q: 'In “That was a great run”, what is “run”?', opts: ['a noun', 'a verb', 'an adverb', 'a pronoun'], a: 'a noun', why: '“A great run” names a thing, so here it is a noun.' },
      { q: 'Which word is an adverb? “We will leave tomorrow.”', opts: ['tomorrow', 'leave', 'will', 'We'], a: 'tomorrow', why: '“Tomorrow” tells us when, so it acts as an adverb.' },
      { q: 'Which is an adjective? “It was a lovely, warm day.”', opts: ['warm', 'was', 'day', 'It'], a: 'warm', why: '“Warm” describes the day.' },
      { q: 'Which word is NOT a noun?', opts: ['quickly', 'kindness', 'Delhi', 'teacher'], a: 'quickly', why: '“Quickly” describes how something is done: an adverb.' }
    ],
    detective: [
      { s: 'She ran quick to catch the bus.', bad: 'quick', good: 'quickly', why: 'We need an adverb to describe how she ran.' },
      { s: 'Me and Arjun went to the park.', bad: 'Me and Arjun', good: 'Arjun and I', why: 'The subject pronoun is “I”, and it is polite to put yourself last.' },
      { s: 'The cake tastes deliciously.', bad: 'deliciously', good: 'delicious', why: '“Tastes” links to the cake, so we need an adjective.' },
      { s: 'He did good in the test.', bad: 'good', good: 'well', why: '“Well” is the adverb that describes how he did.' },
      { s: 'Them books are mine.', bad: 'Them', good: 'Those', why: '“Them” is a pronoun; before a noun we need “those”.' },
      { s: 'Riya gave the pen to she.', bad: 'she', good: 'her', why: 'After “to”, we use the object pronoun “her”.' }
    ],
    mission: 'Pick a page from a favourite book. Find 3 nouns, 3 verbs, 3 adjectives and 3 adverbs, and colour-code them on a copy or a list. Snap your page.',
    create: 'Write a short poem of 6 lines where every line has one adjective and one adverb. Underline them.',
    teach: 'Teach someone at home the 8 parts of speech with one example sentence that uses as many as possible.',
    mindmap: 'Middle: PARTS OF SPEECH. Branches: noun, verb, adjective, adverb, pronoun, preposition, conjunction, interjection.'
  });

  T.push({ id: 'l-tenses', subject: 'lang', band: 'AB', icon: '⏳', name: 'Verb Tenses',
    video: 'verb tenses past present future perfect continuous',
    lesson: [
      { t: 'Past, present, future', b: 'The tense of a verb shows when something happens.', ex: 'I walked (past). I walk (present). I will walk (future).' },
      { t: 'Continuous and perfect', b: 'Continuous (be + -ing) shows an action in progress. Perfect (have + past participle) shows a finished action that connects to now.', ex: 'I am reading. I have read that book.' },
      { t: 'Keep it consistent', b: 'Don’t switch tense in the middle of a story unless the time really changes.', ex: 'She opened the door and saw (not sees) a cat.' }
    ],
    ideas: { yes: ['“I have eaten” is the present perfect.', 'A story usually stays in one tense.', '“Was running” is past continuous.', 'Irregular verbs don’t add -ed (go → went).'],
      no: ['“Goed” is the past tense of “go”.', 'You should switch tenses often to make a story exciting.'] },
    flash: [['Past of “bring”', 'brought'], ['Present perfect of “eat” (I)', 'I have eaten'], ['Past continuous of “play” (they)', 'they were playing'], ['Future of “go” (she)', 'she will go'], ['Past of “write”', 'wrote'], ['Past participle of “sing”', 'sung']],
    bank: [
      { q: 'Choose the past tense: “Yesterday, we ___ to the zoo.”', opts: ['went', 'go', 'goes', 'gone'], a: 'went', why: '“Yesterday” means the past: go → went.' },
      { q: 'Choose the right verb: “She ___ her homework already.”', opts: ['has finished', 'finish', 'finishing', 'will finished'], a: 'has finished', why: '“Already” goes with the present perfect: has finished.' },
      { q: 'Which sentence is in the future tense?', opts: ['They will visit Goa.', 'They visited Goa.', 'They visit Goa.', 'They are visiting Goa now.'], a: 'They will visit Goa.', why: '“Will + verb” shows the future.' },
      { q: 'Choose the right verb: “While I ___ , the phone rang.”', opts: ['was cooking', 'cook', 'cooked', 'have cooked'], a: 'was cooking', why: 'An action in progress interrupted in the past: past continuous.' },
      { q: 'What is the past tense of “catch”?', opts: ['caught', 'catched', 'catch', 'cought'], a: 'caught', why: '“Catch” is irregular: catch → caught.' },
      { q: 'Choose the right verb: “Every morning, he ___ to school.”', opts: ['walks', 'walked', 'walking', 'will walked'], a: 'walks', why: 'A habit is in the simple present: he walks.' },
      { q: 'Which verb keeps the tense the same? “She opened the box and ___ a puppy.”', opts: ['found', 'finds', 'will find', 'is finding'], a: 'found', why: '“Opened” is past, so “found” keeps it consistent.' },
      { q: 'Which is the past participle of “swim”?', opts: ['swum', 'swam', 'swimmed', 'swimming'], a: 'swum', why: 'swim, swam (past), swum (participle): “I have swum”.' },
      { q: 'Choose the right verb: “By next year, I ___ ten.”', opts: ['will be', 'was', 'am', 'have been'], a: 'will be', why: '“By next year” is the future.' },
      { q: 'Which sentence uses the present continuous?', opts: ['The birds are singing.', 'The birds sang.', 'The birds sing.', 'The birds have sung.'], a: 'The birds are singing.', why: 'am/is/are + -ing = present continuous.' },
      { q: 'Choose the right verb: “I ___ that film twice.”', opts: ['have seen', 'seen', 'have saw', 'seed'], a: 'have seen', why: 'Present perfect: have + past participle “seen”.' }
    ],
    detective: [
      { s: 'Yesterday I goed to the market.', bad: 'goed', good: 'went', why: '“Go” is irregular: the past is “went”.' },
      { s: 'She walked in and sits down.', bad: 'sits', good: 'sat', why: 'Keep the tense the same: walked … sat.' },
      { s: 'I have saw this movie before.', bad: 'saw', good: 'seen', why: 'After “have” we use the past participle “seen”.' },
      { s: 'They was playing cricket all afternoon.', bad: 'was', good: 'were', why: '“They” takes “were”.' },
      { s: 'He has wrote three letters today.', bad: 'wrote', good: 'written', why: 'After “has” we use the past participle “written”.' },
      { s: 'Tomorrow we went to the beach.', bad: 'went', good: 'will go', why: '“Tomorrow” needs the future tense.' }
    ],
    task: { prompt: 'Write about a day you remember well, all in the past tense. Use at least 3 irregular verbs (went, saw, ate, brought…).', checklist: ['Every verb is in the past tense', 'At least 3 irregular past verbs', 'Clear beginning, middle and end', 'Capital letters and full stops'], min: 80 },
    mission: 'Interview a grandparent or older relative about a day from their childhood. Write 5 sentences about it in the past tense and 2 about what they do now in the present.',
    create: 'Write a short time-travel story: start in the past, jump to the present, then the future. Use the right tense in each part.',
    teach: 'Teach someone at home the difference between “I ate”, “I have eaten” and “I was eating”, with a drawing for each.',
    mindmap: 'Middle: TENSES. Branches: past, present, future; simple, continuous, perfect; irregular verbs; staying consistent.'
  });

  T.push({ id: 'l-agreement', subject: 'lang', band: 'AB', icon: '🤝', name: 'Subject–Verb Agreement',
    video: 'subject verb agreement rules',
    lesson: [
      { t: 'Singular subject, singular verb', b: 'One subject takes a singular verb (often with -s). More than one takes a plural verb.', ex: 'The dog barks. The dogs bark.' },
      { t: 'Find the real subject', b: 'Ignore phrases between the subject and the verb.', ex: 'The box of chocolates is (not are) on the table.' },
      { t: 'Tricky subjects', b: 'Each, every, everyone, nobody are singular. Two subjects joined by “and” are plural.', ex: 'Everyone is here. Ria and Sam are here.' }
    ],
    ideas: { yes: ['“Everyone” takes a singular verb.', 'In “The box of pens is heavy”, the subject is “box”.', 'Two subjects joined by “and” usually take a plural verb.', '“The team is” is correct when the team acts as one group.'],
      no: ['“The list of names are long” is correct.', '“Each of the boys have a bat” is correct.'] },
    flash: [['Each of the girls ___ (has/have)', 'has'], ['The boys ___ (play/plays)', 'play'], ['Ravi and Meena ___ (is/are)', 'are'], ['Nobody ___ (knows/know)', 'knows'], ['The bunch of keys ___ (is/are)', 'is'], ['Neither he nor she ___ (is/are)', 'is']],
    bank: [
      { q: 'Choose the right verb: “The bag of apples ___ heavy.”', opts: ['is', 'are'], a: 'is', why: 'The subject is “bag” (one bag), so “is”.' },
      { q: 'Choose the right verb: “Everyone ___ invited.”', opts: ['is', 'are'], a: 'is', why: '“Everyone” is singular.' },
      { q: 'Choose the right verb: “My brother and I ___ late.”', opts: ['were', 'was'], a: 'were', why: 'Two subjects joined by “and” are plural.' },
      { q: 'Choose the right verb: “Each of the students ___ a book.”', opts: ['has', 'have'], a: 'has', why: '“Each” is singular.' },
      { q: 'Choose the right verb: “The children ___ in the garden.”', opts: ['play', 'plays'], a: 'play', why: '“Children” is plural.' },
      { q: 'Choose the right verb: “Neither the teacher nor the students ___ ready.”', opts: ['were', 'was'], a: 'were', why: 'With neither/nor, the verb agrees with the nearer subject: students → were.' },
      { q: 'Choose the right verb: “The news ___ good today.”', opts: ['is', 'are'], a: 'is', why: '“News” looks plural but is singular.' },
      { q: 'Choose the right verb: “One of my friends ___ a dog.”', opts: ['has', 'have'], a: 'has', why: 'The subject is “one”.' },
      { q: 'Choose the right verb: “There ___ many books on the shelf.”', opts: ['are', 'is'], a: 'are', why: 'The real subject comes after: “many books” is plural.' },
      { q: 'Choose the right verb: “Mathematics ___ my favourite subject.”', opts: ['is', 'are'], a: 'is', why: 'Subjects like mathematics are singular.' },
      { q: 'Choose the right verb: “The flowers in the vase ___ fresh.”', opts: ['are', 'is'], a: 'are', why: 'The subject is “flowers”, not “vase”.' }
    ],
    detective: [
      { s: 'The list of names are on the board.', bad: 'are', good: 'is', why: 'The subject is “list”, which is singular.' },
      { s: 'She don’t like spicy food.', bad: 'don’t', good: 'doesn’t', why: '“She” takes “doesn’t”.' },
      { s: 'Everybody have finished their lunch.', bad: 'have', good: 'has', why: '“Everybody” is singular.' },
      { s: 'The dogs runs around the yard.', bad: 'runs', good: 'run', why: '“Dogs” is plural.' },
      { s: 'There is three apples in the basket.', bad: 'is', good: 'are', why: '“Three apples” is plural.' },
      { s: 'My cousin and her friend is coming.', bad: 'is', good: 'are', why: 'Two subjects joined by “and” are plural.' }
    ],
    mission: 'Read a newspaper article or a page of a book. Find 5 sentences where the subject and verb are far apart, and write down the subject and verb of each. Snap your list.',
    create: 'Write a funny news report where every sentence uses a tricky subject (everyone, the team, a box of…, neither…nor) correctly.',
    teach: 'Teach someone at home how to find the real subject in “The box of chocolates is on the table”.',
    mindmap: 'Middle: AGREEMENT. Branches: singular & plural, the real subject, each/every/everyone, and, neither/nor, there is/are.'
  });

  T.push({ id: 'l-punctuation', subject: 'lang', band: 'AB', icon: '❗', name: 'Punctuation: Commas, Apostrophes & Speech Marks',
    video: 'commas apostrophes quotation marks punctuation',
    lesson: [
      { t: 'Commas', b: 'Use commas in lists, after an opening phrase, and before “but/so” joining two sentences.', ex: 'I bought eggs, milk and bread. After lunch, we left. It rained, but we played.' },
      { t: 'Apostrophes', b: 'Show missing letters (don’t = do not) or ownership (the dog’s bone). Plural owners: the dogs’ bones. “Its” (owning) has no apostrophe; “it’s” = it is.', ex: 'It’s raining. The cat licked its paw.' },
      { t: 'Speech marks', b: 'Put the spoken words inside “ ”. Punctuation goes inside the marks. Start a new line for a new speaker.', ex: '“Come here,” said Mum. “Now!”' }
    ],
    ideas: { yes: ['“It’s” means “it is”.', 'In speech, the comma goes inside the speech marks.', '“The girls’ room” is a room owned by more than one girl.', 'A comma can follow an opening phrase like “After school”.'],
      no: ['You make a plural with an apostrophe: apple’s.', '“Its” and “it’s” mean the same thing.'] },
    flash: [['it’s', 'it is / it has'], ['its', 'belonging to it'], ['The boy’s bag', 'One boy owns it'], ['The boys’ bags', 'More than one boy'], ['Where does the comma go in speech?', 'Inside the speech marks'], ['can’t', 'cannot']],
    bank: [
      { q: 'Which is correct?', opts: ['It’s going to rain.', 'Its going to rain.'], a: 'It’s going to rain.', why: '“It’s” = it is.' },
      { q: 'Which is correct?', opts: ['The dog wagged its tail.', 'The dog wagged it’s tail.'], a: 'The dog wagged its tail.', why: '“Its” shows ownership: no apostrophe.' },
      { q: 'Which shows the bags of many students?', opts: ['the students’ bags', 'the student’s bags', 'the students bag’s', 'the students’s bags'], a: 'the students’ bags', why: 'Plural owner ending in s: apostrophe after the s.' },
      { q: 'Which sentence is punctuated correctly?', opts: ['“I’m hungry,” said Leo.', '“I’m hungry” said Leo.', '“I’m hungry”, said Leo.', 'I’m hungry, “said Leo.”'], a: '“I’m hungry,” said Leo.', why: 'The comma goes inside the speech marks.' },
      { q: 'Where does the comma go? “After the match we ate ice cream.”', opts: ['After the match, we ate ice cream.', 'After, the match we ate ice cream.', 'After the match we ate, ice cream.'], a: 'After the match, we ate ice cream.', why: 'A comma follows the opening phrase.' },
      { q: 'Which is a correct list?', opts: ['I packed a torch, a map and some water.', 'I packed a torch a map, and, some water.', 'I packed, a torch a map and some water.'], a: 'I packed a torch, a map and some water.', why: 'Commas separate items in a list.' },
      { q: 'What does “they’re” mean?', opts: ['they are', 'belonging to them', 'in that place'], a: 'they are', why: 'The apostrophe replaces the “a” in “are”.' },
      { q: 'Which is correct?', opts: ['I bought three mangoes.', 'I bought three mango’s.', 'I bought three mangoe’s.'], a: 'I bought three mangoes.', why: 'Plurals don’t take apostrophes.' },
      { q: 'Which is correct?', opts: ['Priya’s book is on the desk.', 'Priyas book is on the desk.', 'Priyas’ book is on the desk.'], a: 'Priya’s book is on the desk.', why: 'One owner: ’s.' },
      { q: 'Which is correct?', opts: ['“Where are you going?” asked Dad.', '“Where are you going”? asked Dad.', '“Where are you going?,” asked Dad.'], a: '“Where are you going?” asked Dad.', why: 'The question mark goes inside the speech marks, with no extra comma.' }
    ],
    detective: [
      { s: 'The cat chased it’s tail.', bad: 'it’s', good: 'its', why: '“Its” (no apostrophe) shows ownership.' },
      { s: 'I love banana’s and mangoes.', bad: 'banana’s', good: 'bananas', why: 'Plurals don’t need apostrophes.' },
      { s: '“Let’s go” said Ana.', bad: 'go”', good: 'go,”', why: 'A comma is needed inside the speech marks.' },
      { s: 'The childrens’ toys were everywhere.', bad: 'childrens’', good: 'children’s', why: '“Children” is already plural, so add ’s.' },
      { s: 'Your going to love this.', bad: 'Your', good: 'You’re', why: '“You’re” = you are.' },
      { s: 'Their going to the park later.', bad: 'Their', good: 'They’re', why: '“They’re” = they are.' }
    ],
    task: { prompt: 'Write a short conversation (8–12 lines) between two characters who have found something strange. Use speech marks correctly and start a new line for each speaker.', checklist: ['Speech marks around every spoken word', 'Punctuation inside the speech marks', 'New line for each new speaker', 'At least 2 apostrophes used correctly'], min: 80 },
    mission: 'Find 5 punctuation mistakes in the real world (signs, menus, messages, packaging). Write each one and its fix. Snap a photo if you can.',
    create: 'Write a comic strip where the Apostrophe is a superhero who saves sentences from confusion (its vs it’s).',
    teach: 'Teach someone at home the difference between its/it’s and the boy’s/the boys’ with examples.',
    mindmap: 'Middle: PUNCTUATION. Branches: full stops & capitals, commas, apostrophes (missing letters, ownership), speech marks, question & exclamation marks.'
  });

  T.push({ id: 'l-sentences', subject: 'lang', band: 'AB', icon: '🧵', name: 'Sentences: Fragments, Run-ons & Joining',
    video: 'sentence fragments run on sentences compound complex sentences',
    lesson: [
      { t: 'A complete sentence', b: 'A sentence needs a subject and a verb, and must make sense on its own.', ex: '✗ Because it was raining. ✓ We stayed in because it was raining.' },
      { t: 'Run-ons', b: 'Two sentences squashed together without the right punctuation are a run-on. Fix with a full stop, a semicolon, or a comma + joining word.', ex: '✗ I was tired I went to bed. ✓ I was tired, so I went to bed.' },
      { t: 'Joining with conjunctions', b: 'FANBOYS (for, and, nor, but, or, yet, so) join two main clauses. Because, when, although, if start a dependent clause.', ex: 'Although it was late, we kept reading.' }
    ],
    ideas: { yes: ['A fragment is missing a subject, a verb or a complete thought.', '“I was tired, so I slept.” is correct.', '“Although it rained” is not a complete sentence.', 'A comma alone can’t join two sentences.'],
      no: ['“Running down the street.” is a complete sentence.', '“It was late we went home.” is correct.'] },
    flash: [['FANBOYS', 'for, and, nor, but, or, yet, so'], ['Fragment', 'An incomplete sentence'], ['Run-on', 'Two sentences joined wrongly'], ['Fix a run-on', 'Full stop, semicolon or comma + conjunction'], ['Subordinating conjunctions', 'because, although, when, if, since'], ['Comma splice', 'Two sentences joined with only a comma']],
    bank: [
      { q: 'Which is a complete sentence?', opts: ['The dog barked at the stranger.', 'Barking at the stranger.', 'When the dog barked.', 'The barking dog at the gate.'], a: 'The dog barked at the stranger.', why: 'It has a subject (the dog), a verb (barked) and makes sense alone.' },
      { q: 'Which is a run-on sentence?', opts: ['It was hot we went swimming.', 'It was hot, so we went swimming.', 'It was hot. We went swimming.', 'Because it was hot, we went swimming.'], a: 'It was hot we went swimming.', why: 'Two sentences joined with no punctuation or joining word.' },
      { q: 'Best way to fix: “I like tea, my sister likes coffee.”', opts: ['I like tea, but my sister likes coffee.', 'I like tea my sister likes coffee.', 'I like tea, my sister, likes coffee.'], a: 'I like tea, but my sister likes coffee.', why: 'A comma + conjunction joins two main clauses.' },
      { q: 'Which is a fragment?', opts: ['After we finished dinner.', 'We finished dinner.', 'After dinner, we played.', 'We played after dinner.'], a: 'After we finished dinner.', why: 'It doesn’t finish the thought: after dinner, what happened?' },
      { q: 'Choose the best joining word: “I studied hard, ___ I passed.”', opts: ['so', 'but', 'or', 'nor'], a: 'so', why: '“So” shows the result.' },
      { q: 'Choose the best joining word: “___ it was raining, we went out.”', opts: ['Although', 'Because', 'So', 'And'], a: 'Although', why: '“Although” shows a contrast.' },
      { q: 'Which sentence is correct?', opts: ['She was late because the bus broke down.', 'She was late. Because the bus broke down.', 'She was late, the bus broke down.'], a: 'She was late because the bus broke down.', why: 'The “because” clause is joined to the main clause.' },
      { q: 'Which sentence is a question?', opts: ['Have you seen my keys?', 'I wonder where my keys are.', 'Find my keys!', 'My keys are lost.'], a: 'Have you seen my keys?', why: 'It asks something directly and ends in a question mark.' },
      { q: 'Fix: “The match was cancelled, it rained all day.”', opts: ['The match was cancelled because it rained all day.', 'The match was cancelled it rained all day.', 'The match, was cancelled it rained all day.'], a: 'The match was cancelled because it rained all day.', why: 'A conjunction properly joins the two ideas (no comma splice).' },
      { q: 'Which is a complex sentence?', opts: ['When the bell rang, everyone ran out.', 'The bell rang.', 'The bell rang and everyone ran out.'], a: 'When the bell rang, everyone ran out.', why: 'It has a main clause and a dependent clause starting with “when”.' }
    ],
    detective: [
      { s: 'I love reading I read every night.', bad: 'reading I', good: 'reading, so I', why: 'Two sentences need a joining word or a full stop.' },
      { s: 'We went to the beach, it was sunny.', bad: 'beach, it', good: 'beach because it', why: 'A comma alone can’t join two sentences.' },
      { s: 'Because I was hungry.', bad: 'Because I was hungry.', good: 'I ate early because I was hungry.', why: 'The fragment needs a main clause.' },
      { s: 'She is clever, she is kind.', bad: 'clever, she', good: 'clever, and she', why: 'Add a conjunction after the comma.' },
      { s: 'Walking to school in the rain.', bad: 'Walking', good: 'I was walking', why: 'The fragment needs a subject and a full verb.' },
      { s: 'The film was long but, it was fun.', bad: 'long but, it', good: 'long, but it', why: 'The comma goes before “but”, not after.' }
    ],
    task: { prompt: 'Write a paragraph about your favourite place. Use at least one sentence joined with “and/but/so”, one starting with “When” or “Although”, and one short sentence for effect.', checklist: ['No fragments', 'No run-ons or comma splices', 'One FANBOYS sentence', 'One sentence starting with When/Although/Because', 'One short punchy sentence'], min: 70 },
    mission: 'Take 5 text messages or notes your family sent (with permission). Rewrite any fragments or run-ons as correct sentences. Snap the before and after.',
    create: 'Write a short story where a run-on sentence keeps growing until it trips over itself, and the Full Stop saves the day.',
    teach: 'Teach someone at home 3 ways to fix “It was late we went home.”',
    mindmap: 'Middle: SENTENCES. Branches: complete sentences, fragments, run-ons, FANBOYS, subordinating conjunctions, sentence types.'
  });

  T.push({ id: 'l-voice-speech', subject: 'lang', band: 'B', icon: '🔄', name: 'Active & Passive Voice, Direct & Reported Speech',
    video: 'active passive voice direct indirect speech',
    lesson: [
      { t: 'Active and passive', b: 'Active: the subject does the action. Passive: the action is done to the subject (be + past participle).', ex: 'Active: The chef cooked the rice. Passive: The rice was cooked by the chef.' },
      { t: 'Direct speech', b: 'The exact words, in speech marks.', ex: 'She said, “I am tired.”' },
      { t: 'Reported speech', b: 'Report what was said, usually one tense back, and change the pronouns and time words.', ex: 'She said that she was tired. (am → was, today → that day)' }
    ],
    ideas: { yes: ['In the passive voice, the object becomes the subject.', '“The window was broken by Ravi” is passive.', 'Reported speech usually moves one tense back.', '“Tomorrow” becomes “the next day” in reported speech.'],
      no: ['“Ravi broke the window” is passive.', 'Reported speech keeps the speech marks.'] },
    flash: [['Passive of “The cat ate the fish.”', 'The fish was eaten by the cat.'], ['Reported: He said, “I like mangoes.”', 'He said that he liked mangoes.'], ['will → in reported speech', 'would'], ['today → in reported speech', 'that day'], ['Passive needs…', 'be + past participle'], ['can → in reported speech', 'could']],
    bank: [
      { q: 'Which sentence is in the passive voice?', opts: ['The letter was written by Asha.', 'Asha wrote the letter.', 'Asha is writing a letter.'], a: 'The letter was written by Asha.', why: 'The subject (letter) receives the action: was + written.' },
      { q: 'Change to passive: “The boys painted the wall.”', opts: ['The wall was painted by the boys.', 'The wall painted the boys.', 'The boys were painted by the wall.', 'The wall is painting by the boys.'], a: 'The wall was painted by the boys.', why: 'Object → subject, was + past participle, by + doer.' },
      { q: 'Change to active: “The cake was eaten by Dev.”', opts: ['Dev ate the cake.', 'The cake ate Dev.', 'Dev was eaten by the cake.'], a: 'Dev ate the cake.', why: 'The doer (Dev) becomes the subject again.' },
      { q: 'Report: Meena said, “I am happy.”', opts: ['Meena said that she was happy.', 'Meena said that I am happy.', 'Meena said that she is happy today.'], a: 'Meena said that she was happy.', why: 'I → she, am → was.' },
      { q: 'Report: He said, “I will come tomorrow.”', opts: ['He said that he would come the next day.', 'He said that he will come tomorrow.', 'He said that I would come tomorrow.'], a: 'He said that he would come the next day.', why: 'will → would, tomorrow → the next day.' },
      { q: 'Report: “Close the door,” Mum told me.', opts: ['Mum told me to close the door.', 'Mum told me that close the door.', 'Mum told me closed the door.'], a: 'Mum told me to close the door.', why: 'Commands are reported with “to + verb”.' },
      { q: 'Report: She asked, “Where do you live?”', opts: ['She asked where I lived.', 'She asked where do I live?', 'She asked where did I live.'], a: 'She asked where I lived.', why: 'A reported question becomes a statement: no question mark, normal word order.' },
      { q: 'Change to passive: “People speak English all over the world.”', opts: ['English is spoken all over the world.', 'English was spoke all over the world.', 'English speaks all over the world.'], a: 'English is spoken all over the world.', why: 'Present passive: is + spoken (the “by people” can be left out).' },
      { q: 'Which is better in a science report?', opts: ['The water was heated to 100 °C.', 'I heated up the water a lot.'], a: 'The water was heated to 100 °C.', why: 'Science reports often use the passive to focus on what happened.' },
      { q: 'Report: He said, “I can swim.”', opts: ['He said that he could swim.', 'He said that he can swam.', 'He said that I could swim.'], a: 'He said that he could swim.', why: 'can → could, I → he.' }
    ],
    detective: [
      { s: 'The song was sang by the choir.', bad: 'sang', good: 'sung', why: 'Passive uses the past participle: sung.' },
      { s: 'She said that she is tired yesterday.', bad: 'is', good: 'was', why: 'Reported speech moves back a tense: was.' },
      { s: 'He asked me where was I going.', bad: 'was I', good: 'I was', why: 'Reported questions use normal word order.' },
      { s: 'The house was build in 1990.', bad: 'build', good: 'built', why: 'Passive needs the past participle: built.' },
      { s: 'Ravi said that he will help us.', bad: 'will', good: 'would', why: 'will → would in reported speech.' },
      { s: 'The thief was catched by the police.', bad: 'catched', good: 'caught', why: '“Catch” is irregular: caught.' }
    ],
    mission: 'Watch or listen to the news for 10 minutes. Write 3 things someone said as reported speech, and find 2 passive sentences the reporter used. Snap your page.',
    create: 'Write a news report about a funny event at home, using at least 3 passive sentences and 3 reported speech sentences.',
    teach: 'Teach someone at home how to change “The dog chased the cat” into the passive, and “I am hungry,” said Sam into reported speech.',
    mindmap: 'Middle: VOICE & SPEECH. Branches: active, passive, when to use passive, direct speech, reported speech, tense & pronoun changes.'
  });

  T.push({ id: 'l-vocabulary', subject: 'lang', band: 'AB', icon: '💎', name: 'Vocabulary: Synonyms, Antonyms & Context Clues',
    video: 'context clues synonyms antonyms vocabulary',
    lesson: [
      { t: 'Synonyms and antonyms', b: 'Synonyms mean the same (big, huge). Antonyms mean the opposite (big, tiny). Choose the word with exactly the right shade of meaning.', ex: 'Angry → furious (stronger), annoyed (milder)' },
      { t: 'Context clues', b: 'Use the words around a new word to guess its meaning: a definition, an example, a contrast or the mood.', ex: 'The room was frigid, so we wore our coats. → frigid = very cold' },
      { t: 'Word parts', b: 'Prefixes (un-, re-, pre-, mis-) and suffixes (-ful, -less, -able) change meaning.', ex: 'un + break + able = unbreakable (cannot be broken)' }
    ],
    ideas: { yes: ['“Enormous” is a synonym of “huge”.', 'Context clues are hints in the words around a new word.', '“Mis-” means wrongly, as in “misread”.', '“-less” means without, as in “fearless”.'],
      no: ['Synonyms always mean exactly the same thing in every sentence.', '“Ancient” is a synonym of “modern”.'] },
    flash: [['Synonym of “brave”', 'courageous'], ['Antonym of “generous”', 'selfish / mean'], ['pre-', 'before'], ['-able', 'can be done'], ['“Reluctant” means', 'not wanting to'], ['Antonym of “ancient”', 'modern']],
    bank: [
      { q: 'What does “exhausted” mean? “After the long hike, we were exhausted and fell asleep at once.”', opts: ['very tired', 'very hungry', 'excited', 'lost'], a: 'very tired', why: 'The clue is “fell asleep at once”.' },
      { q: 'Which is a synonym of “enormous”?', opts: ['gigantic', 'tiny', 'quiet', 'narrow'], a: 'gigantic', why: 'Both mean very big.' },
      { q: 'Which is an antonym of “ancient”?', opts: ['modern', 'old', 'historic', 'aged'], a: 'modern', why: 'Ancient means very old; modern means new.' },
      { q: 'What does “reluctant” mean? “Raj was reluctant to jump into the cold pool.”', opts: ['unwilling', 'eager', 'quick', 'proud'], a: 'unwilling', why: 'He didn’t want to jump: the cold pool is the clue.' },
      { q: 'What does the prefix “mis-” mean in “misunderstand”?', opts: ['wrongly', 'again', 'before', 'not able'], a: 'wrongly', why: 'To misunderstand is to understand wrongly.' },
      { q: 'Which word means “without fear”?', opts: ['fearless', 'fearful', 'unfear', 'fearable'], a: 'fearless', why: '-less means without.' },
      { q: 'Which word best fits? “The lion gave a ___ roar.”', opts: ['thunderous', 'whispering', 'tiny', 'polite'], a: 'thunderous', why: 'A lion’s roar is loud and powerful.' },
      { q: 'What does “scarce” mean? “Water was scarce in the desert, so every drop was saved.”', opts: ['hard to find', 'plentiful', 'dirty', 'cold'], a: 'hard to find', why: 'Every drop was saved because there was very little.' },
      { q: 'Which is a synonym of “begin”?', opts: ['commence', 'finish', 'pause', 'delay'], a: 'commence', why: 'Commence means start.' },
      { q: 'Which pair are antonyms?', opts: ['generous – selfish', 'happy – glad', 'quick – fast', 'shout – yell'], a: 'generous – selfish', why: 'They mean opposite things.' },
      { q: 'What does “transparent” mean? “The glass was so transparent we could see the fish clearly.”', opts: ['see-through', 'dirty', 'coloured', 'thick'], a: 'see-through', why: 'They could see clearly through it.' }
    ],
    detective: [
      { s: 'The tiny elephant was enormous.', bad: 'tiny', good: 'young', why: 'Tiny and enormous contradict each other.' },
      { s: 'She was so generous that she never shared anything.', bad: 'generous', good: 'selfish', why: 'Someone who never shares is selfish, not generous.' },
      { s: 'The fearless boy hid from the spider.', bad: 'fearless', good: 'frightened', why: 'Hiding from a spider shows fear.' },
      { s: 'The silent crowd cheered loudly.', bad: 'silent', good: 'excited', why: 'A crowd cheering loudly is not silent.' },
      { s: 'He was unable to lift the light box.', bad: 'light', good: 'heavy', why: 'A light box would be easy to lift.' },
      { s: 'It was a scorching day, so we wore warm jackets.', bad: 'scorching', good: 'freezing', why: 'You wear warm jackets on a cold day.' }
    ],
    task: { prompt: 'Write a short description of a storm using at least 6 strong words instead of plain ones (instead of “big”, “loud”, “scary”, “went”…).', checklist: ['At least 6 strong word choices', 'No “very” + weak word', 'Uses at least 2 senses', 'Clear beginning and end'], min: 70 },
    mission: 'Read a page of a book and find 5 words you don’t know. Guess each meaning from context, then check in a dictionary. How many did you guess right? Snap your table.',
    create: 'Write a poem where each line swaps a boring word for a brilliant synonym (said → whispered, roared, muttered…).',
    teach: 'Teach someone at home how to work out a new word from context clues, using a sentence you make up.',
    mindmap: 'Middle: VOCABULARY. Branches: synonyms, antonyms, shades of meaning, context clues, prefixes, suffixes, roots.'
  });

  T.push({ id: 'l-homophones', subject: 'lang', band: 'A', icon: '👂', name: 'Homophones & Commonly Confused Words',
    video: 'homophones their there they’re your you’re to too two',
    lesson: [
      { t: 'Same sound, different meaning', b: 'Homophones sound the same but are spelt differently and mean different things.', ex: 'their (belongs to them), there (a place), they’re (they are)' },
      { t: 'The tricky ones', b: 'to (direction), too (also / too much), two (2). your (belongs to you), you’re (you are).', ex: 'You’re going to the shop too? Bring your two bags.' },
      { t: 'More pairs', b: 'whose / who’s, where / wear / were, then / than, accept / except.', ex: 'She is taller than me. Then we left.' }
    ],
    ideas: { yes: ['“They’re” means “they are”.', '“Too” can mean “also”.', '“Than” is used to compare.', '“Who’s” means “who is”.'],
      no: ['“Your welcome” is correct.', '“Then” is used to compare: taller then me.'] },
    flash: [['their / there / they’re', 'owning / place / they are'], ['your / you’re', 'owning / you are'], ['to / too / two', 'direction / also / 2'], ['then / than', 'time / comparing'], ['whose / who’s', 'owning / who is'], ['accept / except', 'receive / leave out']],
    bank: [
      { q: '“___ going to the park later.”', opts: ['They’re', 'Their', 'There'], a: 'They’re', why: 'They are going → they’re.' },
      { q: '“Put the books over ___.”', opts: ['there', 'their', 'they’re'], a: 'there', why: 'A place → there.' },
      { q: '“The children forgot ___ bags.”', opts: ['their', 'there', 'they’re'], a: 'their', why: 'Belonging to them → their.' },
      { q: '“___ welcome!”', opts: ['You’re', 'Your'], a: 'You’re', why: 'You are welcome → you’re.' },
      { q: '“This tea is ___ hot.”', opts: ['too', 'to', 'two'], a: 'too', why: 'Too much heat → too.' },
      { q: '“My sister is taller ___ me.”', opts: ['than', 'then'], a: 'than', why: 'Comparing → than.' },
      { q: '“___ bag is this?”', opts: ['Whose', 'Who’s'], a: 'Whose', why: 'Asking who owns it → whose.' },
      { q: '“Everyone came ___ Ravi.”', opts: ['except', 'accept'], a: 'except', why: 'Leaving Ravi out → except.' },
      { q: '“We ___ at the beach all day.”', opts: ['were', 'where', 'wear'], a: 'were', why: 'Past of “are” → were.' },
      { q: '“I want ___ go home.”', opts: ['to', 'too', 'two'], a: 'to', why: '“To” goes before a verb or shows direction.' },
      { q: '“The dog hurt ___ paw.”', opts: ['its', 'it’s'], a: 'its', why: 'Belonging to the dog → its.' }
    ],
    detective: [
      { s: 'Their are three cats outside.', bad: 'Their', good: 'There', why: '“There are” points to things.' },
      { s: 'I hope your feeling better.', bad: 'your', good: 'you’re', why: 'You are feeling → you’re.' },
      { s: 'She ate two much cake.', bad: 'two', good: 'too', why: 'Too much → too.' },
      { s: 'He is faster then his brother.', bad: 'then', good: 'than', why: 'Comparing → than.' },
      { s: 'Who’s pencil is this?', bad: 'Who’s', good: 'Whose', why: 'Asking about owning → whose.' },
      { s: 'Where are you going to where for the party?', bad: 'to where', good: 'to wear', why: 'Clothes → wear.' }
    ],
    mission: 'Make a homophone hunt: write 10 sentences for your family with a gap, and see if they pick the right word. Snap the sheet with their answers.',
    create: 'Write a silly poem using at least 4 homophone pairs correctly (their/there, to/too, your/you’re, whose/who’s).',
    teach: 'Teach someone at home a trick for their/there/they’re (hint: “there” has “here” in it).',
    mindmap: 'Middle: HOMOPHONES. Branches: their/there/they’re, your/you’re, to/too/two, then/than, whose/who’s, its/it’s, memory tricks.'
  });

  T.push({ id: 'l-figurative', noDetectiveQs: true, subject: 'lang', band: 'AB', icon: '🌈', name: 'Figurative Language',
    video: 'simile metaphor personification hyperbole for kids',
    lesson: [
      { t: 'Simile and metaphor', b: 'A simile compares using “like” or “as”. A metaphor says something IS something else.', ex: 'Simile: as brave as a lion. Metaphor: The classroom was a zoo.' },
      { t: 'Personification', b: 'Giving human actions or feelings to things that aren’t human.', ex: 'The wind whispered through the trees.' },
      { t: 'Hyperbole and more', b: 'Hyperbole is huge exaggeration. Alliteration repeats first sounds. Onomatopoeia sounds like the noise it names.', ex: 'I’ve told you a million times! Silly snakes slither. Buzz, crash, pop.' }
    ],
    ideas: { yes: ['A simile uses “like” or “as”.', '“The sun smiled down on us” is personification.', '“I’m so hungry I could eat a horse” is hyperbole.', 'A metaphor says one thing is another.'],
      no: ['“Her eyes were like stars” is a metaphor.', '“The dog barked loudly” is personification.'] },
    flash: [['Simile', 'Compares with like/as'], ['Metaphor', 'Says it IS something else'], ['Personification', 'Human qualities to things'], ['Hyperbole', 'Huge exaggeration'], ['Alliteration', 'Repeated first sounds'], ['Onomatopoeia', 'Sound words: buzz, splash']],
    bank: [
      { q: '“She was as quiet as a mouse.” This is…', opts: ['a simile', 'a metaphor', 'personification', 'hyperbole'], a: 'a simile', why: 'It compares using “as”.' },
      { q: '“Time is a thief.” This is…', opts: ['a metaphor', 'a simile', 'onomatopoeia', 'alliteration'], a: 'a metaphor', why: 'It says time IS a thief.' },
      { q: '“The old car groaned up the hill.” This is…', opts: ['personification', 'a simile', 'hyperbole', 'alliteration'], a: 'personification', why: 'Groaning is a human action given to a car.' },
      { q: '“My bag weighs a ton!” This is…', opts: ['hyperbole', 'a simile', 'a metaphor', 'personification'], a: 'hyperbole', why: 'It’s a huge exaggeration.' },
      { q: '“Peter Piper picked a peck of pickled peppers.” This is…', opts: ['alliteration', 'onomatopoeia', 'a simile', 'a metaphor'], a: 'alliteration', why: 'The “p” sound repeats.' },
      { q: '“The bees buzzed in the garden.” Which word is onomatopoeia?', opts: ['buzzed', 'bees', 'garden', 'in'], a: 'buzzed', why: '“Buzz” sounds like the noise.' },
      { q: 'Which is a simile?', opts: ['He ran like the wind.', 'He was a rocket.', 'The wind ran past him.', 'He ran a thousand miles.'], a: 'He ran like the wind.', why: 'It compares using “like”.' },
      { q: 'What does “Her words were daggers” mean?', opts: ['She said hurtful things.', 'She carried knives.', 'She spoke very fast.', 'She was quiet.'], a: 'She said hurtful things.', why: 'The metaphor shows her words hurt like daggers.' },
      { q: 'Which is personification?', opts: ['The flowers danced in the breeze.', 'The flowers were red.', 'The flowers were like flames.', 'The flowers grew fast.'], a: 'The flowers danced in the breeze.', why: 'Dancing is a human action.' },
      { q: 'Why do writers use figurative language?', opts: ['To create pictures and feelings in the reader’s mind', 'To make writing longer', 'To confuse the reader', 'To follow grammar rules'], a: 'To create pictures and feelings in the reader’s mind', why: 'It makes writing vivid and memorable.' }
    ],
    detective: [
      { s: '“The sky was a blanket of stars” is a simile.', bad: 'simile', good: 'metaphor', why: 'There is no like/as: it’s a metaphor.' },
      { s: '“As tall as a giraffe” is personification.', bad: 'personification', good: 'simile', why: 'It compares with “as”: a simile.' },
      { s: '“The thunder grumbled” is hyperbole.', bad: 'hyperbole', good: 'personification', why: 'Grumbling is a human action: personification.' },
      { s: '“I waited forever” is alliteration.', bad: 'alliteration', good: 'hyperbole', why: 'It’s an exaggeration: hyperbole.' },
      { s: '“Crash! Bang! Boom!” is a metaphor.', bad: 'metaphor', good: 'onomatopoeia', why: 'Sound words are onomatopoeia.' },
      { s: '“Seven slippery snakes” is a simile.', bad: 'simile', good: 'alliteration', why: 'Repeated “s” sounds: alliteration.' }
    ],
    task: { prompt: 'Describe a place at night (a street, a forest, your home) in one rich paragraph using a simile, a metaphor, personification and one sound word.', checklist: ['A simile', 'A metaphor', 'Personification', 'Onomatopoeia', 'Reads like a picture'], min: 70 },
    mission: 'Find 5 examples of figurative language in songs, adverts or books. Write each one, name its type and say what it really means. Snap your table.',
    create: 'Write a song chorus or a short poem using at least 4 different kinds of figurative language.',
    teach: 'Teach someone at home the difference between a simile and a metaphor with 3 examples of each about them!',
    mindmap: 'Middle: FIGURATIVE LANGUAGE. Branches: simile, metaphor, personification, hyperbole, alliteration, onomatopoeia, why writers use it.'
  });

  T.push({ id: 'l-reading-main', noDetectiveQs: true, subject: 'lang', band: 'AB', icon: '🔎', name: 'Reading: Main Idea & Inference',
    video: 'main idea and inference reading comprehension',
    lesson: [
      { t: 'The main idea', b: 'The main idea is what the whole passage is mostly about. Details support it. Ask: what is the writer mostly telling me?', ex: 'A paragraph about bees making honey, pollinating flowers and living in hives → main idea: bees are busy, useful insects.' },
      { t: 'Inference', b: 'An inference is a smart guess using clues in the text + what you already know.', ex: '“Tara threw her umbrella down and wiped her soaked face.” → It’s raining and she got wet.' },
      { t: 'Prove it', b: 'Always back an answer with evidence from the text: “I know because…”.', ex: 'She is nervous: “her hands shook as she held the paper.”' }
    ],
    ideas: { yes: ['The main idea is what the whole text is mostly about.', 'An inference uses clues plus what you already know.', 'Good answers quote evidence from the text.', 'A detail supports the main idea.'],
      no: ['The main idea is always the first sentence.', 'An inference is a wild guess with no clues.'] },
    flash: [['Main idea', 'What the text is mostly about'], ['Inference', 'Clues + what I know'], ['Evidence', 'Words from the text that prove it'], ['Detail', 'Supports the main idea'], ['Sentence starter', '“I can tell because…”'], ['Summary', 'Main idea + key points, short']],
    bank: [
      { q: '“Ravi yawned, rubbed his eyes and put his head on the desk.” What can you infer?', opts: ['Ravi is tired.', 'Ravi is angry.', 'Ravi is hungry.', 'Ravi is excited.'], a: 'Ravi is tired.', why: 'Yawning and putting his head down are clues of tiredness.' },
      { q: '“The streets were flooded and people carried umbrellas.” What can you infer?', opts: ['It has been raining heavily.', 'It is a sunny day.', 'There is a festival.', 'It is winter.'], a: 'It has been raining heavily.', why: 'Floods and umbrellas point to heavy rain.' },
      { q: 'A paragraph says camels store fat in their humps, can drink 100 litres at once, and have thick eyelashes against sand. What is the main idea?', opts: ['Camels are well suited to desert life.', 'Camels have eyelashes.', 'Camels are big.', 'Camels drink water.'], a: 'Camels are well suited to desert life.', why: 'All the details show how camels survive in deserts.' },
      { q: '“Mira hugged the trophy and couldn’t stop smiling.” How does Mira feel?', opts: ['proud and happy', 'scared', 'bored', 'jealous'], a: 'proud and happy', why: 'Hugging the trophy and smiling show pride and happiness.' },
      { q: '“The old house had broken windows, and ivy covered the door.” What can you infer?', opts: ['Nobody has lived there for a long time.', 'It is a new house.', 'A big family lives there.', 'It is being painted.'], a: 'Nobody has lived there for a long time.', why: 'Broken windows and ivy suggest it’s been empty.' },
      { q: 'Which is the best evidence that a character is nervous?', opts: ['Her voice shook as she spoke.', 'She wore a blue dress.', 'She lived in Delhi.', 'She had a brother.'], a: 'Her voice shook as she spoke.', why: 'A shaking voice is a clue to nervousness.' },
      { q: 'What is a detail?', opts: ['A fact or example that supports the main idea', 'The title of the passage', 'The writer’s name', 'The last sentence'], a: 'A fact or example that supports the main idea', why: 'Details back up the main idea.' },
      { q: '“Dad looked at the empty biscuit tin, then at the crumbs on Arun’s shirt.” What does Dad think?', opts: ['Arun ate the biscuits.', 'The biscuits were never bought.', 'The dog ate the biscuits.', 'Arun is hungry.'], a: 'Arun ate the biscuits.', why: 'The crumbs are the clue.' },
      { q: 'Which question asks for an inference?', opts: ['Why do you think the girl hid the letter?', 'What colour was the letter?', 'Where did the girl live?', 'How many letters were there?'], a: 'Why do you think the girl hid the letter?', why: 'It asks you to use clues to work out a reason.' },
      { q: 'Where is the main idea often found?', opts: ['Anywhere: you decide by what the whole text is about', 'Only in the first sentence', 'Only in the title', 'Only in the last word'], a: 'Anywhere: you decide by what the whole text is about', why: 'Sometimes it’s first, sometimes last, sometimes not stated at all.' }
    ],
    detective: [
      { s: 'The main idea is always the first sentence.', bad: 'always', good: 'often', why: 'The main idea can be anywhere, or not stated.' },
      { s: 'She was shivering, so I infer she was hot.', bad: 'hot', good: 'cold', why: 'Shivering is a clue for cold.' },
      { s: 'An inference needs no evidence.', bad: 'no', good: 'some', why: 'Inferences are based on clues from the text.' },
      { s: 'He slammed the door and stomped upstairs, so he was calm.', bad: 'calm', good: 'angry', why: 'Slamming and stomping show anger.' },
      { s: 'A detail is what the whole passage is about.', bad: 'A detail', good: 'The main idea', why: 'That describes the main idea, not a detail.' },
      { s: 'The puppy hid under the bed during the thunder, so it was brave.', bad: 'brave', good: 'scared', why: 'Hiding during thunder shows fear.' }
    ],
    task: { prompt: 'Read a short article or story of your choice (a page). Write its main idea in one sentence, 3 supporting details, and one inference with the evidence that proves it.', checklist: ['Main idea in one sentence', '3 supporting details', 'One inference', 'Evidence quoted from the text'], min: 80 },
    mission: 'Watch 5 minutes of a film with the sound off. Write 3 inferences about the characters’ feelings and the clues you used. Then watch with sound: were you right?',
    create: 'Write a short mystery (6–10 sentences) that never says who did it, but leaves 3 clues so a reader can infer it.',
    teach: 'Teach someone at home how to find the main idea of a paragraph and make an inference, using a page from a book.',
    mindmap: 'Middle: READING. Branches: main idea, details, inference, evidence, summarising, questions to ask.'
  });

  /* ================= Writing ================= */

  T.push({ id: 'w-paragraphs', subject: 'write', band: 'AB', icon: '🧱', name: 'Paragraphs: Topic Sentence, Support, Conclusion',
    video: 'how to write a paragraph topic sentence supporting details',
    lesson: [
      { t: 'One paragraph, one idea', b: 'A paragraph is a group of sentences about one main idea.', ex: 'A paragraph about why dogs are great pets should only be about that.' },
      { t: 'The burger', b: 'Top bun: the topic sentence (the main idea). Fillings: supporting sentences (reasons, examples, details). Bottom bun: the concluding sentence.', ex: 'Dogs make great pets. They are loyal… They keep you active… That’s why every family should have one.' },
      { t: 'Linking words', b: 'Use linking words so sentences flow: first, also, for example, however, finally.', ex: 'For example, my dog waits at the gate for me every day.' }
    ],
    ideas: { yes: ['A topic sentence tells the reader what the paragraph is about.', 'Every sentence in a paragraph should support the main idea.', 'A concluding sentence wraps up the paragraph.', 'Linking words help sentences flow.'],
      no: ['A paragraph can jump between three different topics.', 'Supporting sentences should introduce a brand new idea.'] },
    flash: [['Top bun', 'Topic sentence'], ['Fillings', 'Supporting details'], ['Bottom bun', 'Concluding sentence'], ['A linking word for examples', 'For example / For instance'], ['A linking word for contrast', 'However'], ['One paragraph =', 'One main idea']],
    bank: [
      { q: 'Which is the best topic sentence for a paragraph about why reading is important?', opts: ['Reading helps us in many ways.', 'I read a book yesterday.', 'Books have pages.', 'My friend likes football.'], a: 'Reading helps us in many ways.', why: 'It states the main idea the paragraph will explain.' },
      { q: 'Which sentence does NOT belong in a paragraph about keeping healthy?', opts: ['My cousin lives in Pune.', 'Eating fruit gives us vitamins.', 'Exercise makes our hearts strong.', 'Sleep helps our bodies repair.'], a: 'My cousin lives in Pune.', why: 'It has nothing to do with keeping healthy.' },
      { q: 'Which is the best concluding sentence for a paragraph about why trees matter?', opts: ['Without trees, our world would be a much poorer place.', 'Trees are green.', 'I climbed a tree once.', 'Some trees are tall.'], a: 'Without trees, our world would be a much poorer place.', why: 'It wraps up the main idea.' },
      { q: 'Which linking word introduces an example?', opts: ['For example', 'However', 'Finally', 'Although'], a: 'For example', why: '“For example” introduces an example.' },
      { q: 'What is the job of supporting sentences?', opts: ['To give reasons, examples and details for the main idea', 'To start a new topic', 'To end the essay', 'To ask questions'], a: 'To give reasons, examples and details for the main idea', why: 'They support the topic sentence.' },
      { q: 'Which linking word shows a contrast?', opts: ['However', 'Also', 'Firstly', 'For instance'], a: 'However', why: '“However” shows the opposite or a different side.' },
      { q: 'Put in order: (A) Finally, they make the garden colourful. (B) Flowers are useful plants. (C) First, they feed bees.', opts: ['B, C, A', 'A, B, C', 'C, A, B', 'B, A, C'], a: 'B, C, A', why: 'Topic sentence, then First, then Finally.' },
      { q: 'When should you start a new paragraph?', opts: ['When you move to a new idea, time, place or speaker', 'After every sentence', 'Only at the end', 'Never'], a: 'When you move to a new idea, time, place or speaker', why: 'A new paragraph signals a change.' },
      { q: 'Which is the strongest supporting sentence for “Cycling is great exercise”?', opts: ['Cycling for 30 minutes works your legs, heart and lungs.', 'Bicycles have two wheels.', 'My bike is red.', 'Cycling is a word.'], a: 'Cycling for 30 minutes works your legs, heart and lungs.', why: 'It gives a specific reason that supports the topic.' }
    ],
    detective: [
      { s: 'Cats are great pets. They are clean. Mount Everest is very tall. They are quiet.', bad: 'Mount Everest is very tall.', good: 'They are easy to look after.', why: 'That sentence is off-topic.' },
      { s: 'However, there are many reasons to recycle.', bad: 'However,', good: 'There', why: '“However” needs a contrast; a topic sentence shouldn’t start with it.' },
      { s: 'For example, exercise is good for you.', bad: 'For example,', good: 'Overall,', why: 'This is a main idea, not an example.' },
      { s: 'Firstly, in conclusion, plants need water.', bad: 'Firstly, in conclusion,', good: 'Firstly,', why: 'Two linking words that clash.' },
      { s: 'In conclusion, the first reason is that it is fun.', bad: 'In conclusion, the first reason', good: 'The first reason', why: 'A first reason doesn’t go in the conclusion.' },
      { s: 'My paragraph is about dogs. Dogs are loyal.', bad: 'My paragraph is about dogs.', good: 'Dogs make wonderful pets.', why: 'Don’t announce it: state the idea.' }
    ],
    task: { prompt: 'Write one strong paragraph: “The best thing about holidays is…”. Use the burger: a topic sentence, 3 supporting sentences with examples, and a concluding sentence.', checklist: ['A clear topic sentence', '3 supporting sentences', 'At least one example', 'At least 2 linking words', 'A concluding sentence', 'Everything stays on topic'], min: 80 },
    mission: 'Find a paragraph in a book, newspaper or website. Label its topic sentence, supporting details and conclusion with colours (copy it out if needed). Snap your page.',
    create: 'Make a “paragraph burger” poster: draw the burger and write a real paragraph about your favourite food inside its layers.',
    teach: 'Teach someone at home the paragraph burger. Write one together about their favourite hobby.',
    mindmap: 'Middle: PARAGRAPHS. Branches: topic sentence, supporting details, examples, linking words, concluding sentence, when to start a new one.'
  });

  T.push({ id: 'w-narrative', subject: 'write', band: 'AB', icon: '📚', name: 'Narrative Writing (Stories)',
    video: 'how to write a story narrative writing for kids',
    lesson: [
      { t: 'The story mountain', b: 'Opening (who, where, when) → build-up → problem (the peak) → resolution → ending.', ex: 'Riya finds a map (opening), follows it (build-up), gets lost in a storm (problem), uses the stars to find her way (resolution), and keeps the map safe (ending).' },
      { t: 'Hook the reader', b: 'Start with action, dialogue, a question or a surprising sentence, not “One day”.', ex: '“Don’t open that door!” shouted Grandpa. But it was too late.' },
      { t: 'Show, don’t tell', b: 'Show feelings through actions, speech and details.', ex: 'Tell: She was scared. Show: Her hands trembled and her heart thudded in her ears.' }
    ],
    ideas: { yes: ['A story usually builds up to a problem, then solves it.', 'Starting with dialogue or action hooks the reader.', '“Her knees shook” shows fear instead of telling it.', 'The ending should tie back to the problem.'],
      no: ['Every story should start with “Once upon a time”.', 'A story doesn’t need a problem.'] },
    flash: [['Story mountain', 'Opening, build-up, problem, resolution, ending'], ['Hook', 'A first line that grabs the reader'], ['Show don’t tell', 'Feelings through actions and details'], ['Setting', 'Where and when'], ['Resolution', 'How the problem is solved'], ['Dialogue', 'What characters say']],
    bank: [
      { q: 'Which is the best story opening?', opts: ['The ground shook, and the glass on the table began to dance.', 'One day there was a boy.', 'This is my story.', 'Once there was a day.'], a: 'The ground shook, and the glass on the table began to dance.', why: 'It hooks the reader with action and mystery.' },
      { q: 'Which sentence SHOWS that a character is nervous?', opts: ['She chewed her nails and kept glancing at the door.', 'She was nervous.', 'She felt bad.', 'She was a girl.'], a: 'She chewed her nails and kept glancing at the door.', why: 'Actions show the feeling.' },
      { q: 'What comes at the peak of the story mountain?', opts: ['The problem or climax', 'The opening', 'The ending', 'The title'], a: 'The problem or climax', why: 'The problem is the most exciting point.' },
      { q: 'What is the setting of a story?', opts: ['Where and when it happens', 'The main character', 'The problem', 'The lesson'], a: 'Where and when it happens', why: 'Setting = place and time.' },
      { q: 'Which ending is strongest for a story about a lost puppy found at last?', opts: ['As Milo licked her face, Asha promised she’d never let go of his lead again.', 'The end.', 'And then I woke up.', 'It was a good day.'], a: 'As Milo licked her face, Asha promised she’d never let go of his lead again.', why: 'It ties back to the problem and shows a feeling.' },
      { q: 'Which is better dialogue punctuation?', opts: ['“Run!” yelled Kabir.', '“Run” yelled Kabir!', 'Run! “yelled Kabir.”'], a: '“Run!” yelled Kabir.', why: 'The exclamation mark goes inside the speech marks.' },
      { q: 'Which verb is the most vivid?', opts: ['She sprinted to the gate.', 'She went to the gate.', 'She got to the gate.'], a: 'She sprinted to the gate.', why: '“Sprinted” shows exactly how she moved.' },
      { q: 'Which detail best creates a spooky setting?', opts: ['A single candle flickered, throwing long shadows up the walls.', 'The room had a table.', 'It was a house.', 'There were some windows.'], a: 'A single candle flickered, throwing long shadows up the walls.', why: 'Sensory details build the mood.' },
      { q: 'Why should a story avoid “And then I woke up, it was a dream” endings?', opts: ['It cheats the reader: nothing that happened mattered.', 'Dreams aren’t allowed.', 'It’s too short.', 'It uses too many words.'], a: 'It cheats the reader: nothing that happened mattered.', why: 'Readers want the problem truly solved.' }
    ],
    detective: [
      { s: 'One day a boy went to school and then he came back and then he slept.', bad: 'and then he came back and then', good: '. After school, he', why: 'Too many “and then”s: vary your sentences.' },
      { s: 'She was very very scared.', bad: 'was very very scared', good: 'froze, her breath caught in her throat', why: 'Show the feeling instead of repeating “very”.' },
      { s: 'The dragon was big and nice and good.', bad: 'big and nice and good', good: 'as tall as a temple, with gentle golden eyes', why: 'Use specific, vivid details.' },
      { s: '“Help” he said loudly.', bad: '“Help” he said loudly.', good: '“Help!” he screamed.', why: 'A stronger verb and the right punctuation.' },
      { s: 'Then I woke up and it was all a dream.', bad: 'it was all a dream', good: 'the map was still in my pocket', why: 'Avoid the dream ending: give a real resolution.' },
      { s: 'It was a dark and dark night.', bad: 'dark and dark', good: 'dark and stormy', why: 'Don’t repeat the same word.' }
    ],
    task: { prompt: 'Write a short story (150–250 words) that starts with this line: “The parcel on the doorstep had my name on it, but no stamp.”', checklist: ['A hooking opening', 'A clear problem', 'At least 2 lines of dialogue', 'Shows a feeling instead of telling it', 'A resolution and an ending that ties back', 'Paragraphs for each part'], min: 150 },
    mission: 'Tell a short story aloud to your family using the story mountain, then ask them which part was best and why. Write your story mountain plan and their feedback. Snap it.',
    create: 'Turn your favourite song into a short story with a beginning, a problem and an ending.',
    teach: 'Teach someone at home the story mountain by mapping a film you both know onto it.',
    mindmap: 'Middle: STORY. Branches: characters, setting, story mountain, hooks, show don’t tell, dialogue, endings.'
  });

  T.push({ id: 'w-descriptive', subject: 'write', band: 'AB', icon: '🎨', name: 'Descriptive Writing',
    video: 'descriptive writing using the five senses show don’t tell',
    lesson: [
      { t: 'Use all five senses', b: 'Describe what you see, hear, smell, taste and feel.', ex: 'The market roared with voices, and the smell of fresh jalebis drifted from a stall.' },
      { t: 'Precise words', b: 'Swap general words for exact ones: dog → spaniel, walked → shuffled, red → crimson.', ex: 'The old spaniel shuffled across the crimson rug.' },
      { t: 'Zoom in', b: 'Like a camera: start wide (the whole scene), then zoom in on small details.', ex: 'The beach stretched for miles. Near the water, a tiny crab scuttled sideways.' }
    ],
    ideas: { yes: ['Good description uses more than just sight.', '“Crimson” is more precise than “red”.', 'Zooming in on small details makes writing vivid.', 'Strong verbs can replace adverbs: “crept” instead of “walked quietly”.'],
      no: ['Adding “very” makes every description better.', 'Description should only say what things look like.'] },
    flash: [['The 5 senses', 'Sight, sound, smell, taste, touch'], ['Swap “walked quietly”', 'crept / tiptoed'], ['Swap “very big”', 'enormous / gigantic'], ['Camera trick', 'Start wide, zoom in'], ['Precise noun for “bird”', 'sparrow, kingfisher…'], ['Avoid', '“very”, “nice”, “good”, “thing”']],
    bank: [
      { q: 'Which sentence uses the sense of smell?', opts: ['The scent of rain on hot soil filled the air.', 'The sky was grey.', 'Thunder rumbled.', 'The rain felt cold.'], a: 'The scent of rain on hot soil filled the air.', why: '“Scent” is about smell.' },
      { q: 'Which is the most precise?', opts: ['A golden retriever bounded across the lawn.', 'A dog went across the grass.', 'An animal moved.', 'A nice dog was there.'], a: 'A golden retriever bounded across the lawn.', why: 'Exact noun and a strong verb.' },
      { q: 'Which strong verb could replace “walked slowly”?', opts: ['trudged', 'ran', 'jumped', 'walked'], a: 'trudged', why: '“Trudged” means walked slowly and heavily.' },
      { q: 'Which sentence uses touch?', opts: ['The rough bark scratched my palms.', 'The tree was tall.', 'Birds sang in the tree.', 'The tree smelled of pine.'], a: 'The rough bark scratched my palms.', why: 'Rough and scratched are about touch.' },
      { q: 'Which description is strongest?', opts: ['Steam curled from the cup of masala chai, warming my cold fingers.', 'The tea was very nice.', 'I had some tea.', 'The tea was good and hot.'], a: 'Steam curled from the cup of masala chai, warming my cold fingers.', why: 'Precise detail, a strong verb and two senses.' },
      { q: 'Which word is a weak, vague word to avoid?', opts: ['nice', 'glittering', 'thunderous', 'fragrant'], a: 'nice', why: '“Nice” tells the reader nothing specific.' },
      { q: 'What does “zooming in” mean in descriptive writing?', opts: ['Moving from the big scene to a small detail', 'Writing faster', 'Using bigger handwriting', 'Describing only colours'], a: 'Moving from the big scene to a small detail', why: 'Like a camera lens.' },
      { q: 'Which sentence uses sound?', opts: ['Leaves crunched beneath our boots.', 'The leaves were orange.', 'The leaves were dry.', 'There were many leaves.'], a: 'Leaves crunched beneath our boots.', why: '“Crunched” is a sound.' },
      { q: 'Which best replaces “very cold”?', opts: ['freezing', 'very very cold', 'not hot', 'coldish'], a: 'freezing', why: 'One precise word beats “very + weak word”.' }
    ],
    detective: [
      { s: 'The flower was very very pretty.', bad: 'very very pretty', good: 'a glowing scarlet', why: 'Use a precise, vivid description.' },
      { s: 'He walked quietly into the dark room.', bad: 'walked quietly', good: 'crept', why: 'A strong verb replaces verb + adverb.' },
      { s: 'The food was nice.', bad: 'nice', good: 'spicy and fragrant', why: '“Nice” is vague.' },
      { s: 'There was a thing on the table.', bad: 'a thing', good: 'a dusty brass lamp', why: 'Name it precisely.' },
      { s: 'The sea was blue and the sky was blue and the boat was blue.', bad: 'blue and the sky was blue and the boat was blue', good: 'turquoise under a pale sky, and a cobalt boat bobbed on it', why: 'Vary your words and use precise colours.' },
      { s: 'The market was loud and had stuff.', bad: 'had stuff', good: 'overflowed with mangoes, spices and bright bangles', why: 'Give specific details.' }
    ],
    task: { prompt: 'Describe a busy place you know (a market, a railway station, a festival) so a reader feels they are there. Use all five senses and zoom in on one tiny detail.', checklist: ['All 5 senses', 'At least 3 precise nouns', 'At least 3 strong verbs', 'Zooms in on a small detail', 'No “very”, “nice” or “thing”'], min: 120 },
    mission: 'Sit in one spot (a balcony, a park, the kitchen) for 10 minutes. Write down everything you notice with each of the 5 senses. Snap your notes.',
    create: 'Write a “sense poem”: one line each for what a festival looks, sounds, smells, tastes and feels like.',
    teach: 'Teach someone at home the “zoom in” trick: describe the room together, starting wide and ending on one tiny detail.',
    mindmap: 'Middle: DESCRIPTION. Branches: 5 senses, precise nouns, strong verbs, figurative language, zooming in, words to avoid.'
  });

  T.push({ id: 'w-persuasive', subject: 'write', band: 'B', icon: '📣', name: 'Persuasive & Opinion Writing',
    video: 'persuasive writing techniques for kids',
    lesson: [
      { t: 'Clear opinion', b: 'Say exactly what you think at the start, and stick to it.', ex: 'Every school should have a library period every day.' },
      { t: 'Reasons with evidence', b: 'Give 2–3 reasons, each backed by a fact, an example or an expert.', ex: 'Reading every day builds vocabulary: studies show daily readers learn thousands more words a year.' },
      { t: 'Persuasive tricks', b: 'Rhetorical questions, the rule of three, speaking to the reader (“you”), and answering the other side.', ex: 'Wouldn’t you rather be healthy, happy and strong? Some say it costs too much, but…' }
    ],
    ideas: { yes: ['A persuasive piece states its opinion clearly.', 'Each reason should be backed with evidence or an example.', 'Answering the other side makes your argument stronger.', 'A rhetorical question makes the reader think.'],
      no: ['Persuasive writing should never mention the other side.', 'Shouting in capital letters is the best way to persuade.'] },
    flash: [['Rhetorical question', 'A question asked for effect'], ['Rule of three', 'Three ideas in a row'], ['Counter-argument', 'The other side, answered'], ['Linking words', 'Firstly, furthermore, therefore'], ['Evidence', 'Facts, examples, experts'], ['A strong ending', 'Call to action']],
    bank: [
      { q: 'Which is the clearest opinion?', opts: ['Children should get a daily hour of outdoor play.', 'Playing is something some people do.', 'I don’t know about play.', 'Outside is a place.'], a: 'Children should get a daily hour of outdoor play.', why: 'It states exactly what the writer believes.' },
      { q: 'Which is the strongest evidence?', opts: ['Doctors say children need at least an hour of activity a day.', 'Everybody knows it.', 'My friend said so.', 'It is obvious.'], a: 'Doctors say children need at least an hour of activity a day.', why: 'An expert source is strong evidence.' },
      { q: 'Which is a rhetorical question?', opts: ['Who wouldn’t want cleaner air?', 'What time is it?', 'Where is the park?', 'How old are you?'], a: 'Who wouldn’t want cleaner air?', why: 'It is asked for effect, not for an answer.' },
      { q: 'Which uses the rule of three?', opts: ['Trees give us shade, shelter and oxygen.', 'Trees are good.', 'Trees give us shade.', 'Trees are tall and green.'], a: 'Trees give us shade, shelter and oxygen.', why: 'Three benefits in a row.' },
      { q: 'Which sentence answers the other side?', opts: ['Some say uniforms cost too much, but they save money on everyday clothes.', 'Uniforms are great.', 'I like uniforms.', 'Uniforms are blue.'], a: 'Some say uniforms cost too much, but they save money on everyday clothes.', why: 'It states the opposite view and answers it.' },
      { q: 'Which is the best ending for a persuasive piece?', opts: ['So join us: plant a tree this weekend and help your city breathe.', 'That is all.', 'The end.', 'Trees are trees.'], a: 'So join us: plant a tree this weekend and help your city breathe.', why: 'A call to action.' },
      { q: 'Which linking word adds another reason?', opts: ['Furthermore', 'However', 'Although', 'Instead'], a: 'Furthermore', why: '“Furthermore” adds a point.' },
      { q: 'Which is more persuasive?', opts: ['You can make a difference today.', 'People can maybe do something.', 'Someone should perhaps try.'], a: 'You can make a difference today.', why: 'It speaks directly to the reader with confidence.' }
    ],
    detective: [
      { s: 'I think maybe homework is kind of bad, perhaps.', bad: 'I think maybe homework is kind of bad, perhaps.', good: 'Homework should be shorter.', why: 'State your opinion confidently.' },
      { s: 'Everybody knows that sugar is bad.', bad: 'Everybody knows that', good: 'Doctors warn that', why: 'Use real evidence, not “everybody knows”.' },
      { s: 'WE MUST SAVE THE TIGERS!!!!', bad: 'WE MUST SAVE THE TIGERS!!!!', good: 'We must act now to save the tigers.', why: 'Capitals and !!!! don’t persuade; reasons do.' },
      { s: 'Secondly, my first reason is that it is cheap.', bad: 'Secondly, my first reason', good: 'Firstly, my first reason', why: 'The linking word doesn’t match.' },
      { s: 'People who disagree are stupid.', bad: 'People who disagree are stupid.', good: 'Some people disagree, but the evidence shows otherwise.', why: 'Answer the other side respectfully.' },
      { s: 'In conclusion, trees.', bad: 'trees.', good: 'trees are worth protecting, so let’s plant one today.', why: 'A conclusion should sum up and call to action.' }
    ],
    task: { prompt: 'Write a persuasive letter or speech (150–250 words): “Our family should spend one evening a week with no screens.” (Or argue the opposite!)', checklist: ['Opinion stated clearly at the start', '3 reasons, each with evidence or an example', 'A rhetorical question', 'Answers the other side', 'Linking words', 'A call to action at the end'], min: 150 },
    mission: 'Persuade your family about something real (a weekend outing, a new house rule). Write a short speech, deliver it, and record the vote. Snap your speech and the result!',
    create: 'Make a poster or a 30-second advert script that persuades people to read more, using 3 persuasive tricks.',
    teach: 'Teach someone at home the 4 persuasive tricks (rhetorical question, rule of three, speaking to “you”, answering the other side).',
    mindmap: 'Middle: PERSUASION. Branches: opinion, reasons, evidence, tricks, counter-argument, linking words, call to action.'
  });

  T.push({ id: 'w-letters', subject: 'write', band: 'AB', icon: '✉️', name: 'Letters & Emails (Formal and Informal)',
    video: 'formal and informal letter writing format',
    lesson: [
      { t: 'Informal letters', b: 'To friends and family: friendly greeting (Dear Nani), chatty tone, contractions are fine, warm sign-off (Love, Lots of love).', ex: 'Dear Arjun, Guess what happened at the zoo!… See you soon, Kiran' },
      { t: 'Formal letters', b: 'To people you don’t know or officials: address and date, formal greeting (Dear Sir/Madam), a subject line, polite and clear, no slang, “Yours faithfully / sincerely”.', ex: 'Subject: Request for a library card' },
      { t: 'Clear purpose', b: 'Say why you’re writing in the first paragraph, give details in the middle, say what you want to happen at the end.', ex: 'I am writing to complain about… I would be grateful if you could…' }
    ],
    ideas: { yes: ['A formal letter avoids slang.', '“Yours faithfully” goes with “Dear Sir/Madam”.', 'The first paragraph should say why you are writing.', 'Informal letters can be chatty and friendly.'],
      no: ['A letter to a company should start “Hey there!”.', 'Formal letters don’t need a clear purpose.'] },
    flash: [['Dear Sir/Madam → sign off', 'Yours faithfully'], ['Dear Mrs Rao → sign off', 'Yours sincerely'], ['Informal sign-off', 'Love / Best wishes'], ['Formal letters avoid', 'Slang and contractions'], ['First paragraph', 'Why you’re writing'], ['Subject line', 'Says what the letter is about']],
    bank: [
      { q: 'Which greeting suits a letter to a newspaper editor?', opts: ['Dear Sir/Madam,', 'Hey buddy!', 'Hi there,', 'Yo!'], a: 'Dear Sir/Madam,', why: 'Formal letters use formal greetings.' },
      { q: 'Which sign-off goes with “Dear Sir/Madam”?', opts: ['Yours faithfully,', 'Love,', 'See ya,', 'Cheers,'], a: 'Yours faithfully,', why: 'When you don’t know the name: Yours faithfully.' },
      { q: 'Which sentence is formal?', opts: ['I would be grateful if you could reply soon.', 'Pls reply asap!!', 'Write back quick, ok?', 'Gimme an answer.'], a: 'I would be grateful if you could reply soon.', why: 'Polite, complete and no slang.' },
      { q: 'Which is the best first sentence for a complaint letter?', opts: ['I am writing to complain about the broken swings in Lake Park.', 'Hello, how are you?', 'The weather is nice today.', 'I like parks.'], a: 'I am writing to complain about the broken swings in Lake Park.', why: 'It says the purpose straight away.' },
      { q: 'Which is an informal letter?', opts: ['A letter to your cousin about your holiday', 'A letter to the principal asking for leave', 'A job application', 'A complaint to a shop'], a: 'A letter to your cousin about your holiday', why: 'Family and friends get informal letters.' },
      { q: 'What should the last paragraph of a formal letter do?', opts: ['Say what you would like to happen next', 'Tell a joke', 'Start a new topic', 'Repeat the address'], a: 'Say what you would like to happen next', why: 'End with your request or next step.' },
      { q: 'Which subject line is best for an email asking to borrow a book from the library?', opts: ['Request to borrow “Wings of Fire”', 'Hi', 'Book', 'Important!!!'], a: 'Request to borrow “Wings of Fire”', why: 'Clear and specific.' },
      { q: 'Which sign-off goes with “Dear Mr Kumar”?', opts: ['Yours sincerely,', 'Yours faithfully,', 'Bye!', 'XOXO'], a: 'Yours sincerely,', why: 'When you know the name: Yours sincerely.' }
    ],
    detective: [
      { s: 'Dear Sir/Madam, wassup? I want my money back.', bad: 'wassup?', good: 'I am writing to request a refund.', why: 'No slang in a formal letter.' },
      { s: 'Dear Principal, Yours faithfully, Love, Asha', bad: 'Love,', good: '', why: 'Don’t mix formal and informal sign-offs.' },
      { s: 'Dear Sir/Madam, … Yours sincerely,', bad: 'Yours sincerely', good: 'Yours faithfully', why: 'Unknown name → Yours faithfully.' },
      { s: 'I am writing because of stuff.', bad: 'stuff', good: 'the late delivery of my order', why: 'Be specific about your purpose.' },
      { s: 'Pls send it asap thx.', bad: 'Pls send it asap thx.', good: 'Please send it as soon as possible. Thank you.', why: 'Write in full sentences.' },
      { s: 'Dear Nani, I hereby inform you that I miss you.', bad: 'I hereby inform you that', good: '', why: 'Too formal for a letter to your grandmother.' }
    ],
    task: { prompt: 'Write a formal letter or email to the manager of a park, library or shop near you, suggesting one improvement. Then write a 3-line informal note to a friend telling them you did it.', checklist: ['Formal greeting and sign-off that match', 'A clear subject line', 'Purpose in the first paragraph', 'Polite, no slang', 'A clear request at the end', 'An informal note with a different tone'], min: 120 },
    mission: 'Write a real thank-you letter or email to someone (a relative, a teacher, a driver, a shopkeeper) and send it. Snap your letter (and their reply if they send one!).',
    create: 'Write two letters about the same event: a formal complaint to a pizza shop about a cold pizza, and a funny informal letter to a friend about it.',
    teach: 'Teach someone at home the difference between Yours faithfully and Yours sincerely, and when to use each.',
    mindmap: 'Middle: LETTERS. Branches: formal, informal, layout, greetings & sign-offs, tone, purpose, emails.'
  });

  T.push({ id: 'w-summary', subject: 'write', band: 'AB', icon: '✂️', name: 'Summary Writing',
    video: 'how to write a summary for kids',
    lesson: [
      { t: 'Short and in your own words', b: 'A summary gives the main idea and key points of a text in far fewer words, in your own words.', ex: 'A 300-word article → a 60-word summary.' },
      { t: 'Find, cut, write', b: 'Find the main idea. Cut examples, repeats and small details. Write it again simply.', ex: 'Keep: what happened, who, why. Cut: colours, quotes, side stories.' },
      { t: 'No opinions', b: 'A summary reports what the text says, not what you think of it.', ex: '✗ This was a boring article about bees. ✓ The article explains why bees are disappearing.' }
    ],
    ideas: { yes: ['A summary is much shorter than the original.', 'A summary uses your own words.', 'You leave out small details and examples.', 'A summary doesn’t include your opinion.'],
      no: ['A summary should copy the best sentences word for word.', 'A good summary includes every detail.'] },
    flash: [['Summary =', 'Main idea + key points, short'], ['Leave out', 'Examples, repeats, small details'], ['Own words?', 'Yes'], ['Opinions?', 'No'], ['Story summary', 'Who, problem, what happened, ending'], ['Length', 'About a quarter or less']],
    bank: [
      { q: 'What should a summary include?', opts: ['The main idea and key points', 'Every detail', 'Your opinion', 'All the quotes'], a: 'The main idea and key points', why: 'Only what matters most.' },
      { q: 'Which detail would you cut from a summary of a story about a girl who rescues a kitten from a well?', opts: ['Her shoes were blue.', 'She heard a kitten crying in the well.', 'She lowered a basket to rescue it.', 'She took the kitten home.'], a: 'Her shoes were blue.', why: 'It doesn’t matter to what happened.' },
      { q: 'Which is the best one-sentence summary of “The Hare and the Tortoise”?', opts: ['A slow but steady tortoise beats a boastful hare who naps during their race.', 'There was a hare and a tortoise.', 'The hare was fast and liked to run and had long ears.', 'I liked this story a lot.'], a: 'A slow but steady tortoise beats a boastful hare who naps during their race.', why: 'Who, what happened and the ending, briefly.' },
      { q: 'Which sentence does NOT belong in a summary?', opts: ['I think this was the best article ever.', 'The article explains how volcanoes form.', 'Magma rises through cracks in the crust.', 'Eruptions can change the land.'], a: 'I think this was the best article ever.', why: 'No opinions in a summary.' },
      { q: 'How long should a summary usually be?', opts: ['Much shorter than the original', 'The same length', 'Longer', 'One word'], a: 'Much shorter than the original', why: 'A summary condenses.' },
      { q: 'What is the first step in summarising?', opts: ['Read and find the main idea', 'Start writing at once', 'Copy the first paragraph', 'Count the words'], a: 'Read and find the main idea', why: 'Understand it before you shrink it.' },
      { q: 'Which shows “own words”? Original: “The festival attracted an enormous crowd of visitors.”', opts: ['Huge numbers of people came to the festival.', 'The festival attracted an enormous crowd of visitors.', 'Festival crowd enormous visitors.'], a: 'Huge numbers of people came to the festival.', why: 'Same meaning, different words.' }
    ],
    detective: [
      { s: 'In my opinion, the article about rivers was boring.', bad: 'In my opinion, the article about rivers was boring.', good: 'The article explains how rivers shape the land.', why: 'Summaries report, not judge.' },
      { s: 'The hare, who had long ears and brown fur and a fluffy tail, lost.', bad: 'who had long ears and brown fur and a fluffy tail,', good: '', why: 'Cut small details.' },
      { s: 'A summary should be longer than the story.', bad: 'longer', good: 'much shorter', why: 'Summaries condense.' },
      { s: 'The article says, word for word, “Bees are essential pollinators of crops.”', bad: 'says, word for word,', good: 'explains that', why: 'Use your own words.' },
      { s: 'The story is about a boy. The end.', bad: 'The story is about a boy. The end.', good: 'A boy finds a lost dog and returns it to its owner.', why: 'Include the main events.' },
      { s: 'Firstly, secondly, thirdly, fourthly, fifthly, sixthly, every detail.', bad: 'every detail', good: 'the key points', why: 'Only key points.' }
    ],
    task: { prompt: 'Choose a short article, story or chapter you’ve read recently (name it). Write a summary of 60–100 words: the main idea and the key points, in your own words, with no opinions.', checklist: ['Names the text', 'States the main idea', 'Only key points', 'Own words', 'No opinions', '60–100 words'], min: 60 },
    mission: 'Watch a short news item or a documentary clip with your family. Each of you summarises it in 3 sentences. Compare: what did everyone keep and cut? Snap your notes.',
    create: 'Summarise a long film or book you love as a 6-panel comic: only the most important moments.',
    teach: 'Teach someone at home “Find, Cut, Write” by summarising a newspaper article together.',
    mindmap: 'Middle: SUMMARY. Branches: main idea, key points, cut details, own words, no opinions, length.'
  });

  T.push({ id: 'w-sentence-craft', subject: 'write', band: 'AB', icon: '🎯', name: 'Sentence Variety & Openers',
    video: 'sentence openers fronted adverbials sentence variety',
    lesson: [
      { t: 'Vary the length', b: 'Mix long, flowing sentences with short, punchy ones. A short sentence after long ones adds drama.', ex: 'We searched the forest all afternoon, calling his name until our voices cracked. Nothing.' },
      { t: 'Vary the opener', b: 'Don’t start every sentence with “I” or “The”. Try a time (Later,), a place (Under the bridge,), a feeling (Nervously,) or an -ing word (Grinning,).', ex: 'Silently, the cat crept closer.' },
      { t: 'Combine sentences', b: 'Join short, choppy sentences with conjunctions or relative clauses (who, which).', ex: 'My uncle is a pilot. He lives in Delhi. → My uncle, who lives in Delhi, is a pilot.' }
    ],
    ideas: { yes: ['A short sentence can create drama.', 'Starting with an adverb like “Slowly,” varies your writing.', '“Who” and “which” can join two sentences.', 'Too many sentences starting with “I” sounds repetitive.'],
      no: ['Every sentence should be the same length.', 'Short sentences are always wrong.'] },
    flash: [['Time openers', 'Later, Suddenly, After lunch,'], ['Place openers', 'Under the bed, Across the road,'], ['-ing opener', 'Laughing, Running,'], ['Adverb opener', 'Carefully, Silently,'], ['Join with', 'who, which, because, although'], ['Short sentence effect', 'Drama, emphasis']],
    bank: [
      { q: 'Which sentence starts with a time opener?', opts: ['At midnight, the clock struck twelve.', 'The clock struck twelve.', 'Struck the clock twelve.', 'Twelve was struck.'], a: 'At midnight, the clock struck twelve.', why: '“At midnight” tells when.' },
      { q: 'Best way to combine: “Priya is my friend. She plays the violin.”', opts: ['Priya, who plays the violin, is my friend.', 'Priya is my friend she plays the violin.', 'Priya is my friend, she plays the violin.'], a: 'Priya, who plays the violin, is my friend.', why: 'A relative clause joins them smoothly.' },
      { q: 'Which is the most dramatic ending to a tense paragraph?', opts: ['Then the lights went out.', 'Then after a while the lights went out and it was dark and we were in the dark.', 'The lights were on and then not.'], a: 'Then the lights went out.', why: 'Short and punchy.' },
      { q: 'Which opener uses an -ing word?', opts: ['Whistling, he strolled down the lane.', 'He whistled down the lane.', 'Down the lane he went.', 'He strolled.'], a: 'Whistling, he strolled down the lane.', why: 'It begins with an -ing verb.' },
      { q: 'Which paragraph has the best variety?', opts: ['Slowly, I opened the box. Inside lay a tiny key. Who had left it?', 'I opened the box. I saw a key. I wondered who left it.', 'The box was opened. The key was seen. The person was wondered about.'], a: 'Slowly, I opened the box. Inside lay a tiny key. Who had left it?', why: 'Different openers, lengths and a question.' },
      { q: 'Which opener tells you where?', opts: ['Beneath the old bridge,', 'Suddenly,', 'Angrily,', 'Later that day,'], a: 'Beneath the old bridge,', why: 'It names a place.' },
      { q: 'Which word joins: “I wore a coat ___ it was freezing.”', opts: ['because', 'but', 'or', 'so'], a: 'because', why: '“Because” gives the reason.' },
      { q: 'What comes after a fronted opener like “After dinner”?', opts: ['A comma', 'A full stop', 'A question mark', 'Nothing'], a: 'A comma', why: 'A comma follows a fronted opener.' }
    ],
    detective: [
      { s: 'I went home. I ate dinner. I went to bed.', bad: 'I ate dinner. I went', good: 'After dinner, I went', why: 'Vary the openers to avoid repetition.' },
      { s: 'Suddenly the door burst open.', bad: 'Suddenly the', good: 'Suddenly, the', why: 'A comma follows a fronted adverb.' },
      { s: 'My dog is fluffy. My dog is brown. My dog is cute.', bad: 'My dog is fluffy. My dog is brown. My dog is cute.', good: 'My fluffy brown dog is very cute.', why: 'Combine choppy sentences.' },
      { s: 'The man who was tall and who was old and who was kind smiled.', bad: 'who was tall and who was old and who was kind', good: 'tall, old and kind', why: 'Too many relative clauses.' },
      { s: 'Then we ran. Then we hid. Then we waited.', bad: 'Then we hid. Then we waited.', good: 'Diving behind a bush, we hid and waited.', why: 'Too many “Then”s.' },
      { s: 'Under the bed a monster waited.', bad: 'bed a', good: 'bed, a', why: 'A comma follows a fronted place phrase.' }
    ],
    task: { prompt: 'Write a tense scene (100–180 words): someone hears a noise in the house at night. Use 4 different sentence openers and at least one dramatic short sentence.', checklist: ['4 different kinds of opener', 'At least one short dramatic sentence', 'At least one joined sentence (who/which/because/although)', 'Commas after fronted openers', 'No more than 2 sentences in a row starting the same way'], min: 100 },
    mission: 'Take a paragraph you wrote before (from school or a quest). Rewrite it with varied openers and lengths. Snap the before and after side by side.',
    create: 'Write a 10-line poem where every line starts with a different kind of opener.',
    teach: 'Teach someone at home 4 kinds of sentence opener by rewriting “The cat sat on the mat” 4 ways.',
    mindmap: 'Middle: SENTENCE VARIETY. Branches: long & short, openers (time, place, -ing, adverb), joining, questions & exclamations.'
  });

  T.push({ id: 'w-editing', subject: 'write', band: 'AB', icon: '🖍️', name: 'Editing & Proofreading',
    video: 'editing and proofreading checklist for kids',
    lesson: [
      { t: 'Edit, then proofread', b: 'Editing improves the ideas and words (is it clear? interesting? in order?). Proofreading fixes the surface (spelling, capitals, punctuation).', ex: 'Edit: swap a weak word. Proofread: fix “recieve” → “receive”.' },
      { t: 'CUPS', b: 'Proofread with CUPS: Capitals, Usage (grammar), Punctuation, Spelling.', ex: 'i went to delhi → I went to Delhi.' },
      { t: 'Read it aloud', b: 'Reading aloud (slowly) catches missing words and sentences that don’t flow.', ex: '“We went the park” → you hear the missing “to”.' }
    ],
    ideas: { yes: ['Reading aloud helps you catch mistakes.', 'CUPS stands for Capitals, Usage, Punctuation, Spelling.', 'Editing can mean changing words to make writing clearer.', 'Proper nouns like Mumbai need capital letters.'],
      no: ['Proofreading means rewriting the whole story.', 'Spell-check catches every mistake.'] },
    flash: [['CUPS', 'Capitals, Usage, Punctuation, Spelling'], ['Edit vs proofread', 'Ideas & words vs surface errors'], ['Best trick', 'Read it aloud'], ['Capital needed', 'Names, places, days, “I”, sentence starts'], ['“recieve” →', 'receive'], ['Spell-check misses', 'Right spelling, wrong word (their/there)']],
    bank: [
      { q: 'Which sentence is correct?', opts: ['On Monday, Riya and I went to Chennai.', 'on monday, riya and i went to chennai.', 'On monday, Riya and I went to chennai.'], a: 'On Monday, Riya and I went to Chennai.', why: 'Days, names, places and “I” need capitals.' },
      { q: 'Which word is spelt correctly?', opts: ['necessary', 'neccessary', 'necesary', 'neccesary'], a: 'necessary', why: 'One collar (c), two sleeves (ss).' },
      { q: 'What does the U in CUPS stand for?', opts: ['Usage (grammar)', 'Underlining', 'Uppercase', 'Unity'], a: 'Usage (grammar)', why: 'Usage means grammar and word use.' },
      { q: 'Which mistake would spell-check probably miss?', opts: ['“I’ll meet you their.”', '“I’ll meat yu.”', '“I’ll meett you.”'], a: '“I’ll meet you their.”', why: '“Their” is a real word, just the wrong one.' },
      { q: 'What’s the best way to catch a missing word?', opts: ['Read your writing aloud slowly', 'Count the words', 'Make the font bigger', 'Skip to the end'], a: 'Read your writing aloud slowly', why: 'You hear what’s missing.' },
      { q: 'Which is an EDITING change (not proofreading)?', opts: ['Replacing “nice” with “delicious”', 'Adding a missing full stop', 'Fixing “teh” to “the”', 'Adding a capital letter'], a: 'Replacing “nice” with “delicious”', why: 'Editing improves the words and ideas.' },
      { q: 'Which word is spelt correctly?', opts: ['believe', 'beleive', 'belive', 'beleave'], a: 'believe', why: '“i before e except after c”.' },
      { q: 'Find the mistake: “The childrens played happily.”', opts: ['childrens → children', 'played → plays', 'happily → happy', 'The → A'], a: 'childrens → children', why: '“Children” is already plural.' }
    ],
    detective: [
      { s: 'my brother and i visited mysore last sunday.', bad: 'my brother and i visited mysore last sunday.', good: 'My brother and I visited Mysore last Sunday.', why: 'Capitals for the start, I, places and days.' },
      { s: 'I recieved a letter from my freind.', bad: 'recieved', good: 'received', why: '“i before e except after c”.' },
      { s: 'We goes to the market every week.', bad: 'goes', good: 'go', why: '“We” takes “go”.' },
      { s: 'She bought apples bananas and grapes', bad: 'apples bananas and grapes', good: 'apples, bananas and grapes.', why: 'Commas in a list, and a full stop at the end.' },
      { s: 'I went the library yesterday.', bad: 'went the', good: 'went to the', why: 'A missing word: reading aloud catches it.' },
      { s: 'The dog wagged it’s tail happily.', bad: 'it’s', good: 'its', why: '“Its” shows ownership.' }
    ],
    task: { prompt: 'Paste or type a piece of your own writing (at least 80 words) from school, a quest or a diary. Then rewrite it improved: fix every CUPS mistake and make 3 editing changes (stronger words, better order or a new detail).', checklist: ['Every capital letter right', 'Grammar fixed', 'Punctuation fixed', 'Spelling fixed', '3 editing improvements'], min: 80 },
    mission: 'Be the family proofreader: check 3 real things (a shopping list, a message, a notice) for CUPS mistakes. Write what you fixed. Snap your page.',
    create: 'Write a funny short piece with 10 deliberate mistakes for a family member to find. Include the answer key.',
    teach: 'Teach someone at home CUPS and proofread something they wrote together.',
    mindmap: 'Middle: EDITING. Branches: editing vs proofreading, C, U, P, S, read aloud, common spelling rules.'
  });

  /* ---------- More topics (Grades 3–8) ---------- */

  T.push({ id: 'l-pronouns', subject: 'lang', band: 'A', icon: '👥', name: 'Pronouns: I or Me, Who or Whom',
    video: 'subject and object pronouns I or me',
    lesson: [
      { t: 'Pronouns stand in for nouns', b: 'Instead of repeating a name, use a pronoun: I, you, he, she, it, we, they (doing the action) or me, you, him, her, it, us, them (receiving it).', ex: 'Riya called Sam. She asked him to come.' },
      { t: 'I or me? Take the other person out', b: 'Say the sentence with just you in it. The pronoun that sounds right is the one to keep.', ex: '“Mum and (I / me) went out” → “I went out”, so “Mum and I went out”.' },
      { t: 'Possessives have no apostrophe', b: 'Its, yours, hers, ours, theirs show ownership and never have an apostrophe.', ex: 'The book is hers. The dog wagged its tail.' }
    ],
    ideas: { yes: ['“Me” is used when the person receives the action.', '“Between you and me” is correct.', '“Its” (owning) has no apostrophe.', 'To choose I or me, try the sentence with just you in it.'],
      no: ['“Him and me went to the shop” is correct.', '“The bag is her’s” is correct.'] },
    flash: [['Riya and ___ played (I / me)', 'I'], ['She gave it to Sam and ___ (I / me)', 'me'], ['___ are late (They / Them)', 'They'], ['Belongs to her', 'hers (no apostrophe)'], ['Tell ___ the news (we / us)', 'us'], ['The quick test', 'Take the other person out']],
    bank: [
      { q: 'Choose: “Dad and ___ cleaned the car.”', opts: ['I', 'me'], a: 'I', why: '“I cleaned the car”, so “Dad and I”.' },
      { q: 'Choose: “The teacher praised Arjun and ___.”', opts: ['me', 'I'], a: 'me', why: '“The teacher praised me”.' },
      { q: 'Choose: “___ and his sister are twins.”', opts: ['He', 'Him'], a: 'He', why: '“He is a twin”: the subject needs “he”.' },
      { q: 'Choose: “This secret is between you and ___.”', opts: ['me', 'I'], a: 'me', why: 'After “between”, use the object pronoun “me”.' },
      { q: 'Choose: “The cat licked ___ paw.”', opts: ['its', 'it’s'], a: 'its', why: '“Its” shows ownership; “it’s” means “it is”.' },
      { q: 'Choose: “Is this umbrella ___?”', opts: ['yours', 'your’s'], a: 'yours', why: 'Possessive pronouns never take an apostrophe.' },
      { q: 'Choose: “Grandma gave ___ some sweets.”', opts: ['us', 'we'], a: 'us', why: 'We receive the sweets, so “us”.' },
      { q: 'Choose: “___ is knocking at the door?”', opts: ['Who', 'Whom'], a: 'Who', why: '“Who” does the action (knocking).' },
      { q: 'Choose: “To ___ did you send the card?”', opts: ['whom', 'who'], a: 'whom', why: 'After “to”, use “whom” (you sent it to him).' },
      { q: 'Choose: “Meena and ___ are in the same class.”', opts: ['she', 'her'], a: 'she', why: '“She is in the class.”' }
    ],
    detective: [
      { s: 'Ravi and me went to the park.', bad: 'me', good: 'I', why: '“I went to the park”, so “Ravi and I”.' },
      { s: 'The coach chose Priya and I for the team.', bad: 'I', good: 'me', why: '“The coach chose me”.' },
      { s: 'The dog chased it’s tail.', bad: 'it’s', good: 'its', why: '“Its” shows ownership.' },
      { s: 'Him and his brother play cricket.', bad: 'Him', good: 'He', why: '“He plays cricket”.' },
      { s: 'That decision is their’s to make.', bad: 'their’s', good: 'theirs', why: 'Possessive pronouns have no apostrophe.' },
      { s: 'Mum gave Asha and I a hug.', bad: 'I', good: 'me', why: '“Mum gave me a hug”.' }
    ],
    mission: 'Listen to people talking at home or on TV for 15 minutes. Write down 5 sentences with pronouns, and check each one with the “take the other person out” test. Snap your list.',
    create: 'Write a comic where I and Me are two superheroes who keep getting sent to the wrong jobs, until someone uses the test.',
    teach: 'Teach someone at home the “take the other person out” test for I and me, with three examples.',
    mindmap: 'Middle: PRONOUNS. Branches: subject pronouns, object pronouns, I or me, possessives (no apostrophe), who or whom.'
  });

  T.push({ id: 'l-articles', subject: 'lang', band: 'A', icon: '🅰️', name: 'Articles & Determiners: a, an, the, some, many',
    video: 'articles a an the determiners much many',
    lesson: [
      { t: 'A or an? Listen to the sound', b: 'Use “an” before a vowel sound and “a” before a consonant sound. It is the sound that counts, not the letter.', ex: 'an apple, an hour (silent h), a uniform (sounds like “you”), a dog' },
      { t: 'A or the?', b: '“A/an” is for any one thing, or mentioning it for the first time. “The” is for a particular thing everyone knows about.', ex: 'I saw a cat. The cat was black.' },
      { t: 'Much or many? Few or little?', b: '“Many” and “few” go with things you can count; “much” and “little” with things you can’t.', ex: 'many books, few chairs; much water, little time' }
    ],
    ideas: { yes: ['“An hour” is correct because the h is silent.', '“A university” is correct because it starts with a “you” sound.', '“Many” is used with things you can count.', '“The” is used for a particular thing.'],
      no: ['“An uniform” is correct because u is a vowel.', '“How much chairs are there?” is correct.'] },
    flash: [['___ orange (a / an)', 'an'], ['___ hour (a / an)', 'an'], ['___ one-rupee coin (a / an)', 'a'], ['___ water (much / many)', 'much'], ['___ pencils (much / many)', 'many'], ['First mention or particular?', 'a = first/any, the = particular']],
    bank: [
      { q: 'Choose: “She is ___ honest girl.”', opts: ['an', 'a'], a: 'an', why: 'The h in “honest” is silent, so it starts with a vowel sound.' },
      { q: 'Choose: “He wore ___ uniform.”', opts: ['a', 'an'], a: 'a', why: '“Uniform” starts with a “you” sound (a consonant sound).' },
      { q: 'Choose: “We waited for ___ hour.”', opts: ['an', 'a'], a: 'an', why: 'Silent h: “an hour”.' },
      { q: 'Choose: “How ___ sugar do you need?”', opts: ['much', 'many'], a: 'much', why: 'Sugar can’t be counted one by one.' },
      { q: 'Choose: “How ___ eggs are left?”', opts: ['many', 'much'], a: 'many', why: 'Eggs can be counted.' },
      { q: 'Choose: “There is very ___ milk in the jug.”', opts: ['little', 'few'], a: 'little', why: 'Milk is uncountable, so “little”.' },
      { q: 'Choose: “Only a ___ children came.”', opts: ['few', 'little'], a: 'few', why: 'Children can be counted.' },
      { q: 'Choose: “I bought a pen. ___ pen is blue.”', opts: ['The', 'A'], a: 'The', why: 'It is now a particular pen we already know about.' },
      { q: 'Choose: “___ sun rises in the east.”', opts: ['The', 'A'], a: 'The', why: 'There is only one sun.' },
      { q: 'Choose: “She wants to be ___ engineer.”', opts: ['an', 'a'], a: 'an', why: '“Engineer” starts with a vowel sound.' }
    ],
    detective: [
      { s: 'I ate a apple after lunch.', bad: 'a', good: 'an', why: '“Apple” starts with a vowel sound.' },
      { s: 'She goes to an university in Pune.', bad: 'an', good: 'a', why: '“University” starts with a “you” sound.' },
      { s: 'How much books did you read?', bad: 'much', good: 'many', why: 'Books can be counted.' },
      { s: 'There are less people here today.', bad: 'less', good: 'fewer', why: 'People can be counted, so “fewer”.' },
      { s: 'We waited for a hour.', bad: 'a', good: 'an', why: 'Silent h: “an hour”.' },
      { s: 'Moon looks bright tonight.', bad: 'Moon', good: 'The moon', why: 'There is only one moon, so “the moon”.' }
    ],
    mission: 'Look at 10 things in your kitchen. Sort them into “can count” (many, few) and “can’t count” (much, little), and write a sentence for 4 of them. Snap your list.',
    create: 'Write a short story about a dinosaur called A who is jealous of his cousin An, using a and an correctly every time.',
    teach: 'Teach someone at home why we say “an hour” but “a uniform”, using the sound rule.',
    mindmap: 'Middle: ARTICLES & DETERMINERS. Branches: a or an (sounds), a or the, much/many, few/little, less/fewer.'
  });

  T.push({ id: 'l-comparatives', subject: 'lang', band: 'A', icon: '📏', name: 'Comparatives & Superlatives',
    video: 'comparative and superlative adjectives',
    lesson: [
      { t: 'Comparing two', b: 'Short adjectives add -er; longer ones use “more”. Use “than” after them.', ex: 'taller than, more beautiful than' },
      { t: 'The most of all', b: 'Short adjectives add -est; longer ones use “most”. Use “the” before them.', ex: 'the tallest, the most beautiful' },
      { t: 'Irregular ones, and never both', b: 'good → better → best, bad → worse → worst, far → farther → farthest. Never use “more” and -er together.', ex: 'This is better (not “more better”).' }
    ],
    ideas: { yes: ['“Better” is the comparative of “good”.', 'We say “more careful”, not “carefuller”.', 'Superlatives usually have “the” before them.', '“Worse” compares two bad things.'],
      no: ['“More taller” is correct.', '“She is the most fast runner” is correct.'] },
    flash: [['good → ? → ?', 'better, best'], ['bad → ? → ?', 'worse, worst'], ['big → ? → ?', 'bigger, biggest'], ['happy → ? → ?', 'happier, happiest'], ['beautiful → ? → ?', 'more beautiful, most beautiful'], ['Comparing two: use…', 'than']],
    bank: [
      { q: 'Choose: “An elephant is ___ than a horse.”', opts: ['bigger', 'more big'], a: 'bigger', why: 'Short adjective: add -er (and double the g).' },
      { q: 'Choose: “This is the ___ film I have ever seen.”', opts: ['best', 'goodest'], a: 'best', why: 'good → better → best.' },
      { q: 'Choose: “Today’s test was ___ than yesterday’s.”', opts: ['easier', 'more easy'], a: 'easier', why: 'easy → easier (y changes to i).' },
      { q: 'Choose: “She is the ___ person in our class.”', opts: ['most patient', 'patientest'], a: 'most patient', why: 'Longer adjectives use “most”.' },
      { q: 'Choose: “My cold is ___ today.”', opts: ['worse', 'badder'], a: 'worse', why: 'bad → worse → worst.' },
      { q: 'Choose: “Which is the ___ planet from the sun?”', opts: ['farthest', 'most far'], a: 'farthest', why: 'far → farther → farthest.' },
      { q: 'Choose: “This puzzle is ___ than that one.”', opts: ['more difficult', 'difficulter'], a: 'more difficult', why: 'Long adjective: “more”.' },
      { q: 'Choose: “He is ___ than his brother.”', opts: ['taller', 'more taller'], a: 'taller', why: 'Never use “more” with -er.' },
      { q: 'Choose: “Of the three, Riya is the ___.”', opts: ['youngest', 'younger'], a: 'youngest', why: 'Three or more: superlative.' },
      { q: 'Choose: “Of the two bags, this one is ___.”', opts: ['heavier', 'heaviest'], a: 'heavier', why: 'Two things: comparative.' }
    ],
    detective: [
      { s: 'My brother is more taller than me.', bad: 'more taller', good: 'taller', why: 'Use -er or “more”, never both.' },
      { s: 'This is the most cheapest shop in town.', bad: 'most cheapest', good: 'cheapest', why: 'Use -est or “most”, never both.' },
      { s: 'Her drawing is gooder than mine.', bad: 'gooder', good: 'better', why: 'good → better.' },
      { s: 'Of all the rivers, the Ganga is longer.', bad: 'longer', good: 'the longest', why: 'Comparing many: superlative.' },
      { s: 'The weather got badder in the evening.', bad: 'badder', good: 'worse', why: 'bad → worse.' },
      { s: 'This box is heavyer than that one.', bad: 'heavyer', good: 'heavier', why: 'y changes to i: heavier.' }
    ],
    mission: 'Compare real things at home: three family members’ heights, three fruits’ weights, three shoes’ sizes. Write 6 sentences with comparatives and superlatives. Snap your page.',
    create: 'Write a boastful song by three animals, each claiming to be bigger, faster and the most amazing of all.',
    teach: 'Teach someone at home when to use -er/-est and when to use more/most, and the irregular good/bad/far.',
    mindmap: 'Middle: COMPARING. Branches: -er/-est, more/most, spelling changes (big → bigger, happy → happier), irregulars, than, the.'
  });

  T.push({ id: 'l-spelling', subject: 'lang', band: 'A', icon: '🔤', name: 'Spelling Rules: Plurals & Endings',
    video: 'spelling rules plurals adding ing ed',
    lesson: [
      { t: 'Plurals', b: 'Most add -s. Words ending s, x, ch, sh add -es. Consonant + y: change y to i and add -es. Some change: knife → knives, child → children.', ex: 'boxes, churches, babies, leaves, mice' },
      { t: 'Adding -ing and -ed', b: 'Drop a silent e (make → making). Double the last letter after a short vowel in short words (run → running, stop → stopped).', ex: 'hope → hoping, hop → hopping' },
      { t: 'Words ending in y', b: 'Consonant + y: change to i (cry → cried, happy → happiness), but keep y before -ing (crying).', ex: 'carry → carried, carrying' }
    ],
    ideas: { yes: ['The plural of “baby” is “babies”.', '“Hop” becomes “hopping”, but “hope” becomes “hoping”.', 'Words ending in -ch add -es in the plural.', '“Cry” becomes “cried” but “crying”.'],
      no: ['The plural of “knife” is “knifes”.', '“Make” becomes “makeing”.'] },
    flash: [['Plural of box', 'boxes'], ['Plural of city', 'cities'], ['Plural of leaf', 'leaves'], ['run + ing', 'running'], ['write + ing', 'writing'], ['study + ed', 'studied']],
    bank: [
      { q: 'Which is spelt correctly?', opts: ['babies', 'babys'], a: 'babies', why: 'Consonant + y: change y to i and add -es.' },
      { q: 'Which is spelt correctly?', opts: ['running', 'runing'], a: 'running', why: 'Short vowel, one consonant: double it.' },
      { q: 'Which is spelt correctly?', opts: ['writing', 'writeing'], a: 'writing', why: 'Drop the silent e before -ing.' },
      { q: 'Which is spelt correctly?', opts: ['churches', 'churchs'], a: 'churches', why: 'Words ending in -ch add -es.' },
      { q: 'Which is spelt correctly?', opts: ['leaves', 'leafs'], a: 'leaves', why: 'leaf → leaves (f becomes v).' },
      { q: 'Which is spelt correctly?', opts: ['studied', 'studyed'], a: 'studied', why: 'Consonant + y: change y to i before -ed.' },
      { q: 'Which is spelt correctly?', opts: ['playing', 'plaiing'], a: 'playing', why: 'Vowel + y (ay): keep the y.' },
      { q: 'Which is spelt correctly?', opts: ['stopped', 'stoped'], a: 'stopped', why: 'Short vowel, one consonant: double it.' },
      { q: 'Which is spelt correctly?', opts: ['children', 'childs'], a: 'children', why: 'An irregular plural.' },
      { q: 'Which is spelt correctly?', opts: ['potatoes', 'potatos'], a: 'potatoes', why: 'potato → potatoes (like tomato → tomatoes).' }
    ],
    detective: [
      { s: 'We saw three foxs at the zoo.', bad: 'foxs', good: 'foxes', why: 'Words ending in x add -es.' },
      { s: 'The ladys waited for the bus.', bad: 'ladys', good: 'ladies', why: 'Consonant + y: change y to i, add -es.' },
      { s: 'He is makeing a kite.', bad: 'makeing', good: 'making', why: 'Drop the silent e before -ing.' },
      { s: 'She hoped the bus had stoped.', bad: 'stoped', good: 'stopped', why: 'Double the p after a short vowel.' },
      { s: 'The wolfs howled at night.', bad: 'wolfs', good: 'wolves', why: 'wolf → wolves.' },
      { s: 'The baby cryed all night.', bad: 'cryed', good: 'cried', why: 'cry → cried.' }
    ],
    mission: 'Find 10 plural words or -ing/-ed words in a newspaper or book. Sort them by which rule they follow. Snap your table.',
    create: 'Write a short poem about a city full of babies, foxes, wolves and potatoes, using as many tricky plurals as you can.',
    teach: 'Teach someone at home the “drop the e” and “double the letter” rules with hope/hop and write/run.',
    mindmap: 'Middle: SPELLING RULES. Branches: -s/-es plurals, y → ies, f → ves, irregular plurals, drop the e, double the letter.'
  });

  T.push({ id: 'l-clauses', subject: 'lang', band: 'B', icon: '🔗', name: 'Clauses & Complex Sentences',
    video: 'main clause subordinate clause relative clause',
    lesson: [
      { t: 'Main and subordinate clauses', b: 'A main clause makes sense on its own. A subordinate clause starts with a word like because, although, when, if, while and needs a main clause.', ex: 'Although it rained (subordinate), we played outside (main).' },
      { t: 'Relative clauses', b: 'Who (people), which (things) and that (either) add information about a noun.', ex: 'The boy who won the race is my cousin. The book, which was old, fell apart.' },
      { t: 'The comma rule', b: 'When the subordinate clause comes first, put a comma after it.', ex: 'When the bell rang, everyone ran out. / Everyone ran out when the bell rang.' }
    ],
    ideas: { yes: ['A main clause can stand on its own.', '“Because it was late” is a subordinate clause.', '“Who” is used in relative clauses about people.', 'If a subordinate clause starts the sentence, a comma follows it.'],
      no: ['“Although she was tired.” is a complete sentence.', '“The dog who barked” is the best way to write about a dog.'] },
    flash: [['Main clause', 'Makes sense on its own'], ['Subordinate clause', 'Needs a main clause'], ['Relative pronoun for people', 'who'], ['Relative pronoun for things', 'which (or that)'], ['Comma rule', 'After a subordinate clause that comes first'], ['Some subordinating words', 'because, although, when, if, while, since']],
    bank: [
      { q: 'Which is the main clause in “When the rain stopped, we went out”?', opts: ['we went out', 'When the rain stopped'], a: 'we went out', why: 'It makes sense on its own.' },
      { q: 'Choose: “The girl ___ sings in the choir is my sister.”', opts: ['who', 'which'], a: 'who', why: '“Who” is for people.' },
      { q: 'Choose: “The bike, ___ was rusty, squeaked.”', opts: ['which', 'who'], a: 'which', why: '“Which” is for things.' },
      { q: 'Which sentence is punctuated correctly?', opts: ['Although he was tired, he finished.', 'Although he was tired he, finished.'], a: 'Although he was tired, he finished.', why: 'The comma goes after the opening subordinate clause.' },
      { q: 'Which is a complete sentence?', opts: ['Because we missed the bus, we walked.', 'Because we missed the bus.'], a: 'Because we missed the bus, we walked.', why: 'A subordinate clause alone is a fragment.' },
      { q: 'Which word starts a subordinate clause?', opts: ['although', 'and'], a: 'although', why: '“And” joins two main clauses; “although” starts a subordinate one.' },
      { q: 'Join them: “I was hungry. I ate a mango.”', opts: ['Because I was hungry, I ate a mango.', 'Because I was hungry I, ate a mango.'], a: 'Because I was hungry, I ate a mango.', why: 'Subordinate clause first, then a comma.' },
      { q: 'Choose: “This is the house ___ Jack built.”', opts: ['that', 'who'], a: 'that', why: '“That” works for things.' },
      { q: 'Which sentence has a relative clause?', opts: ['The man who fixed the fan left.', 'The man fixed the fan and left.'], a: 'The man who fixed the fan left.', why: '“Who fixed the fan” tells us which man.' },
      { q: 'Which needs no comma?', opts: ['We stayed in because it rained.', 'Because it rained we stayed in.'], a: 'We stayed in because it rained.', why: 'When the main clause comes first, no comma is needed.' }
    ],
    detective: [
      { s: 'Although I studied hard. I found the test tricky.', bad: 'hard.', good: 'hard,', why: '“Although I studied hard” can’t stand alone: join it with a comma.' },
      { s: 'The teacher which helped me was kind.', bad: 'which', good: 'who', why: '“Who” is for people.' },
      { s: 'The phone who I bought is broken.', bad: 'who', good: 'that', why: 'A phone is a thing: “that” or “which”.' },
      { s: 'When the film ended we clapped loudly.', bad: 'ended', good: 'ended,', why: 'A comma follows an opening subordinate clause.' },
      { s: 'Because it was raining.', bad: 'raining.', good: 'raining, we stayed in.', why: 'A subordinate clause needs a main clause.' },
      { s: 'My friend which lives next door is ill.', bad: 'which', good: 'who', why: 'People take “who”.' }
    ],
    mission: 'Find 6 complex sentences in a book you are reading. Underline the main clause and circle the subordinate or relative clause in each. Snap your page.',
    create: 'Write a story where every sentence is complex: each one has a main clause and a “because/although/when/who/which” clause.',
    teach: 'Teach someone at home the difference between a main and a subordinate clause, and the comma rule, with two examples.',
    mindmap: 'Middle: CLAUSES. Branches: main clause, subordinate clause, linking words, relative clauses (who, which, that), the comma rule, fragments.'
  });

  T.push({ id: 'l-conditionals', subject: 'lang', band: 'B', icon: '🔀', name: 'If Sentences (Conditionals)',
    video: 'first second conditional if sentences',
    lesson: [
      { t: 'Real possibilities (first conditional)', b: 'If + present, will + verb: for things that might really happen.', ex: 'If it rains, we will stay in.' },
      { t: 'Imaginary situations (second conditional)', b: 'If + past, would + verb: for things that are unlikely or imagined.', ex: 'If I had wings, I would fly to school.' },
      { t: 'Never “will” after “if”', b: 'The “if” part never has will or would in it.', ex: 'If you study (not “will study”), you will pass.' }
    ],
    ideas: { yes: ['“If it rains, we will stay in” is a first conditional.', 'Second conditionals talk about imagined situations.', '“If I were you” is correct.', 'The “if” part does not use “will”.'],
      no: ['“If you will come, I will be happy” is correct.', '“If I would have money, I would buy a car” is correct.'] },
    flash: [['First conditional', 'If + present, will + verb'], ['Second conditional', 'If + past, would + verb'], ['If I ___ you (was / were)', 'were'], ['If she runs, she ___ catch the bus', 'will'], ['If I won, I ___ travel', 'would'], ['Never in the “if” part', 'will / would']],
    bank: [
      { q: 'Choose: “If it ___ tomorrow, the match will stop.”', opts: ['rains', 'will rain'], a: 'rains', why: 'No “will” in the if part.' },
      { q: 'Choose: “If I had a lot of money, I ___ a big house.”', opts: ['would buy', 'will buy'], a: 'would buy', why: 'Imagined situation: “would”.' },
      { q: 'Choose: “If I ___ you, I would apologise.”', opts: ['were', 'am'], a: 'were', why: 'Second conditional: “If I were you”.' },
      { q: 'Choose: “If you heat ice, it ___.”', opts: ['melts', 'would melt'], a: 'melts', why: 'A fact that is always true: present + present.' },
      { q: 'Choose: “If she studies, she ___ pass.”', opts: ['will', 'would'], a: 'will', why: 'A real possibility: “will”.' },
      { q: 'Choose: “If dogs could talk, they ___ ask for more food.”', opts: ['would', 'will'], a: 'would', why: 'Imaginary: “would”.' },
      { q: 'Which is correct?', opts: ['If you hurry, you will catch it.', 'If you will hurry, you will catch it.'], a: 'If you hurry, you will catch it.', why: 'No “will” after “if”.' },
      { q: 'Which is an imagined situation?', opts: ['If I lived on Mars, I would be lonely.', 'If I finish early, I will help you.'], a: 'If I lived on Mars, I would be lonely.', why: 'Second conditional: past + would.' },
      { q: 'Choose: “We ___ go out if the rain stops.”', opts: ['will', 'would'], a: 'will', why: 'A real possibility: “will”.' },
      { q: 'Choose: “If I ___ the answer, I would tell you.”', opts: ['knew', 'know'], a: 'knew', why: 'Second conditional uses the past: “knew”.' }
    ],
    detective: [
      { s: 'If it will rain, we will stay home.', bad: 'will rain', good: 'rains', why: 'No “will” in the if part.' },
      { s: 'If I would have a pet, I would call it Tiger.', bad: 'would have', good: 'had', why: 'Second conditional: if + past.' },
      { s: 'If I was you, I would rest.', bad: 'was', good: 'were', why: '“If I were you” is the correct form.' },
      { s: 'If you study hard, you would pass easily.', bad: 'would', good: 'will', why: 'A real possibility: “will”.' },
      { s: 'If I won the lottery, I will buy a boat.', bad: 'will', good: 'would', why: 'Imaginary: “would”.' },
      { s: 'If she will call, tell her I am out.', bad: 'will call', good: 'calls', why: 'No “will” after “if”.' }
    ],
    mission: 'Interview two family members: “What will you do if…?” (something likely) and “What would you do if…?” (something imaginary). Write 6 if sentences from their answers. Snap your page.',
    create: 'Write a poem called “If I Were…” with 8 lines, each one a correct second conditional.',
    teach: 'Teach someone at home the difference between “If it rains, we will…” and “If I had wings, I would…”.',
    mindmap: 'Middle: IF SENTENCES. Branches: facts (zero), real chances (first), imagined (second), “if I were”, no will after if.'
  });

  T.push({ id: 'w-informational', subject: 'write', band: 'AB', icon: '📰', name: 'Information Writing (Reports & Explanations)',
    video: 'how to write a non chronological report for kids',
    lesson: [
      { t: 'Facts, clearly organised', b: 'An information text teaches the reader about a topic. It has a title, an introduction that says what it is about, sections (often with subheadings) and a conclusion.', ex: 'Title: Monsoons. Intro: what a monsoon is. Sections: Causes, Effects, Staying Safe. Conclusion.' },
      { t: 'Formal and factual', b: 'Use the present tense, technical words, and facts, not opinions. Write “Tigers hunt at night”, not “I think tigers are cool”.', ex: 'The heart pumps blood around the body.' },
      { t: 'Explanations use cause and effect', b: 'Words like because, so, therefore, as a result and this causes show how one thing leads to another.', ex: 'Warm air rises, so cooler air rushes in. As a result, wind blows.' }
    ],
    ideas: { yes: ['An information text gives facts, not opinions.', 'Subheadings help the reader find information.', '“As a result” shows cause and effect.', 'Information texts usually use the present tense.'],
      no: ['An information report should be full of the writer’s opinions.', 'A report should not have a conclusion.'] },
    flash: [['Purpose', 'To inform the reader'], ['Tense', 'Mostly present'], ['Organised with…', 'Subheadings and paragraphs'], ['Cause and effect words', 'because, so, as a result, therefore'], ['Fact or opinion: “Lions are the best”', 'Opinion'], ['Ends with…', 'A conclusion that sums up']],
    bank: [
      { q: 'Which sentence belongs in an information report?', opts: ['Camels can go for days without drinking.', 'Camels are the funniest animals ever!'], a: 'Camels can go for days without drinking.', why: 'Reports use facts, not opinions.' },
      { q: 'What does a subheading do?', opts: ['Tells the reader what the next section is about', 'Ends the report'], a: 'Tells the reader what the next section is about', why: 'Subheadings organise the information.' },
      { q: 'Which word shows cause and effect?', opts: ['therefore', 'suddenly'], a: 'therefore', why: '“Therefore” shows a result.' },
      { q: 'Which is the best title for a report?', opts: ['How Volcanoes Erupt', 'My Trip and Stuff'], a: 'How Volcanoes Erupt', why: 'It tells the reader exactly what they will learn.' },
      { q: 'Which tense do reports usually use?', opts: ['Present (Bees make honey.)', 'Future (Bees will make honey.)'], a: 'Present (Bees make honey.)', why: 'Facts are written in the present tense.' },
      { q: 'Which is a fact?', opts: ['Water boils at 100 °C at sea level.', 'Hot water is nicer than cold water.'], a: 'Water boils at 100 °C at sea level.', why: 'It can be checked and proved.' },
      { q: 'What does the introduction of a report do?', opts: ['Says what the report is about', 'Tells a funny story'], a: 'Says what the report is about', why: 'It introduces the topic.' },
      { q: 'Which is more formal?', opts: ['The plant needs sunlight to grow.', 'The plant totally needs loads of sun.'], a: 'The plant needs sunlight to grow.', why: 'Reports use formal, precise language.' },
      { q: 'Which joins a cause and its effect?', opts: ['The ice melted, so the river rose.', 'The ice melted and the bird sang.'], a: 'The ice melted, so the river rose.', why: '“So” shows the result of the ice melting.' },
      { q: 'What should a conclusion do?', opts: ['Sum up the main points', 'Introduce a brand-new topic'], a: 'Sum up the main points', why: 'A conclusion wraps the report up.' }
    ],
    detective: [
      { s: 'Elephants are the coolest animals and everyone should love them.', bad: 'the coolest animals and everyone should love them', good: 'the largest land animals', why: 'Information writing gives facts, not opinions.' },
      { s: 'The sun will be a star at the centre of our solar system.', bad: 'will be', good: 'is', why: 'Facts use the present tense.' },
      { s: 'Plants need water and they also kinda need sunlight.', bad: 'kinda', good: 'also', why: 'Use formal language in reports.' },
      { s: 'The ground got too dry. So the crops failed.', bad: 'dry. So', good: 'dry, so', why: 'Join the cause and effect into one sentence.' },
      { s: 'I think the heart pumps blood around the body.', bad: 'I think the', good: 'The', why: 'State facts directly.' },
      { s: 'Bees makes honey from nectar.', bad: 'makes', good: 'make', why: '“Bees” is plural: “make”.' }
    ],
    task: { prompt: 'Write a short information report (at least 120 words) about an animal, a place in India or how something works (for example, how a pressure cooker works). Use a title, an introduction, at least two sections with subheadings and a conclusion.', checklist: ['A clear title', 'An introduction', 'At least two subheadings', 'Facts, not opinions', 'Present tense', 'At least one cause-and-effect word', 'A conclusion'], min: 120 },
    mission: 'Choose something at home that works in an interesting way (a fan, a pressure cooker, a plant on the windowsill). Observe it, ask an adult about it, and note 6 facts with one cause and effect. Snap your notes.',
    create: 'Make an information poster or mini-book about your favourite animal, with subheadings and at least 6 facts.',
    teach: 'Teach someone at home the difference between a fact and an opinion, and how subheadings organise a report.',
    mindmap: 'Middle: INFORMATION WRITING. Branches: title, introduction, subheadings, facts not opinions, present tense, cause and effect, conclusion.'
  });

  T.push({ id: 'l-prepositions', subject: 'lang', band: 'A', icon: '📍', name: 'Prepositions: in, on, at, for, since…',
    video: 'prepositions of time and place in on at',
    lesson: [
      { t: 'Prepositions show how things are linked', b: 'A preposition tells us where, when or how something is, in relation to something else: in, on, at, under, between, across, during, since, for.', ex: 'The keys are under the cushion. We left after lunch.' },
      { t: 'Time: at, on, in', b: '“At” for a clock time, “on” for a day or date, “in” for months, years, seasons and parts of the day.', ex: 'at 7 o’clock, on Monday, on 25 December, in July, in 2027, in the morning' },
      { t: 'For or since? Between or among?', b: '“For” + a length of time, “since” + a starting point. “Between” for two, “among” for more than two.', ex: 'for three hours, since Tuesday; between the two trees, among the crowd' }
    ],
    ideas: { yes: ['“On Monday” is correct.', '“Since 2024” gives a starting point.', '“Between” is used for two things.', 'A preposition is usually followed by a noun or pronoun.'],
      no: ['“In Sunday” is correct.', '“I have lived here since five years” is correct.'] },
    flash: [['___ 6 o’clock (at / on / in)', 'at'], ['___ Friday (at / on / in)', 'on'], ['___ March (at / on / in)', 'in'], ['___ two hours (for / since)', 'for'], ['___ last week (for / since)', 'since'], ['Two people or a crowd?', 'between two, among many']],
    bank: [
      { q: 'Choose: “The film starts ___ 8 p.m.”', opts: ['at', 'on', 'in'], a: 'at', why: 'Use “at” with a clock time.' },
      { q: 'Choose: “My birthday is ___ 3 May.”', opts: ['on', 'in', 'at'], a: 'on', why: 'Use “on” with a date.' },
      { q: 'Choose: “We go to the hills ___ summer.”', opts: ['in', 'on', 'at'], a: 'in', why: 'Use “in” with seasons.' },
      { q: 'Choose: “She has been waiting ___ an hour.”', opts: ['for', 'since'], a: 'for', why: '“An hour” is a length of time.' },
      { q: 'Choose: “He has played chess ___ 2022.”', opts: ['since', 'for'], a: 'since', why: '2022 is the starting point.' },
      { q: 'Choose: “Divide the cake ___ the two sisters.”', opts: ['between', 'among'], a: 'between', why: 'Two people: “between”.' },
      { q: 'Choose: “The prize was shared ___ all the class.”', opts: ['among', 'between'], a: 'among', why: 'More than two: “among”.' },
      { q: 'Choose: “The cat jumped ___ the wall.”', opts: ['over', 'since', 'during'], a: 'over', why: '“Over” shows movement from one side to the other.' },
      { q: 'Choose: “Please don’t talk ___ the exam.”', opts: ['during', 'between', 'since'], a: 'during', why: '“During” means while something is happening.' },
      { q: 'Choose: “The book is ___ the shelf.”', opts: ['on', 'at', 'since'], a: 'on', why: 'Resting on top of a surface: “on”.' }
    ],
    detective: [
      { s: 'We will meet in Saturday.', bad: 'in', good: 'on', why: 'Days take “on”.' },
      { s: 'The bus leaves on 9 o’clock.', bad: 'on', good: 'at', why: 'Clock times take “at”.' },
      { s: 'I have known Meera since six years.', bad: 'since', good: 'for', why: '“Six years” is a length of time: “for”.' },
      { s: 'The secret stayed among Raj and me.', bad: 'among', good: 'between', why: 'Two people: “between”.' },
      { s: 'My grandparents visit us at December.', bad: 'at', good: 'in', why: 'Months take “in”.' },
      { s: 'She is good in drawing.', bad: 'in', good: 'at', why: 'We say “good at” something.' }
    ],
    mission: 'Hide a small toy somewhere at home and write 6 clues for someone to find it, each using a different preposition (under, behind, between, next to…). Snap your clues.',
    create: 'Write a short adventure where a lost ant travels through your house, using at least 10 different prepositions. Underline them.',
    teach: 'Teach someone at home when to use at, on and in for times, with an example of each.',
    mindmap: 'Middle: PREPOSITIONS. Branches: place (in, on, under, between), time (at, on, in), for or since, between or among, fixed pairs (good at, afraid of).'
  });

  T.push({ id: 'l-conjunctions', subject: 'lang', band: 'A', icon: '🔗', name: 'Conjunctions & Connectives',
    video: 'conjunctions and but so because although',
    lesson: [
      { t: 'Conjunctions join ideas', b: 'A conjunction joins words or clauses. Each one has a meaning: “and” adds, “but” contrasts, “so” gives a result, “because” gives a reason, “or” gives a choice.', ex: 'I was hungry, so I made a sandwich.' },
      { t: 'Because or so?', b: '“Because” comes before the reason; “so” comes before the result. They point in opposite directions.', ex: 'I stayed in because it rained. It rained, so I stayed in.' },
      { t: 'Contrast words', b: '“Although”, “even though”, “but” and “however” show something surprising. Use “although” or “but”, never both together.', ex: 'Although it was late, we kept playing.' }
    ],
    ideas: { yes: ['“So” introduces a result.', '“Because” introduces a reason.', '“Although” shows a contrast.', '“Or” gives a choice.'],
      no: ['“Although it was cold, but we swam” is correct.', '“And” shows a contrast.'] },
    flash: [['Adds an idea', 'and'], ['Shows a contrast', 'but, although'], ['Gives a reason', 'because'], ['Gives a result', 'so'], ['Gives a choice', 'or'], ['Never together', 'although + but']],
    bank: [
      { q: 'Choose: “I was tired, ___ I went to bed early.”', opts: ['so', 'because', 'but'], a: 'so', why: 'Going to bed is the result.' },
      { q: 'Choose: “I went to bed early ___ I was tired.”', opts: ['because', 'so', 'or'], a: 'because', why: 'Being tired is the reason.' },
      { q: 'Choose: “She practised hard, ___ she lost the match.”', opts: ['but', 'so', 'because'], a: 'but', why: 'Losing is surprising after practising: a contrast.' },
      { q: 'Choose: “Would you like tea ___ juice?”', opts: ['or', 'but', 'so'], a: 'or', why: 'A choice between two things.' },
      { q: 'Choose: “___ it was raining, we played outside.”', opts: ['Although', 'Because', 'So'], a: 'Although', why: 'Playing outside in rain is a contrast.' },
      { q: 'Choose: “He likes cricket ___ football.”', opts: ['and', 'but', 'although'], a: 'and', why: 'Adding a second thing he likes.' },
      { q: 'Which sentence is correct?', opts: ['Although it was cold, we swam.', 'Although it was cold, but we swam.'], a: 'Although it was cold, we swam.', why: 'Use “although” or “but”, not both.' },
      { q: 'Choose: “The road was blocked, ___ we took another way.”', opts: ['so', 'because', 'or'], a: 'so', why: 'Taking another way is the result.' },
      { q: 'Choose: “Wear a jacket ___ you will feel cold.”', opts: ['or', 'and', 'because'], a: 'or', why: '“Or” here means “otherwise”.' },
      { q: 'Choose: “The shop was closed ___ it was a holiday.”', opts: ['because', 'so', 'but'], a: 'because', why: 'The holiday is the reason.' }
    ],
    detective: [
      { s: 'It was raining, because we took umbrellas.', bad: 'because', good: 'so', why: 'Taking umbrellas is the result: “so”.' },
      { s: 'Although he was ill, but he came to school.', bad: 'but he', good: 'he', why: 'Use “although” or “but”, not both.' },
      { s: 'I like mangoes so I don’t like papaya.', bad: 'so', good: 'but', why: 'This is a contrast, not a result.' },
      { s: 'We stayed home so it was too hot.', bad: 'so', good: 'because', why: 'Being too hot is the reason.' },
      { s: 'You can have rice but chapati for dinner.', bad: 'but', good: 'or', why: 'This is a choice: “or”.' },
      { s: 'She was happy and she failed the test.', bad: 'and', good: 'but', why: 'Failing is a surprise, so use a contrast word.' }
    ],
    mission: 'Read a page of any storybook and hunt for 8 conjunctions. Write each one with its job (adds, contrast, reason, result, choice). Snap your list.',
    create: 'Write a “because… so… but…” chain story: each sentence must use one of these and lead into the next, for at least 8 sentences.',
    teach: 'Teach someone at home the difference between “because” and “so” with the rain example.',
    mindmap: 'Middle: CONJUNCTIONS. Branches: and (adds), but / although (contrast), because (reason), so (result), or (choice), never although + but.'
  });

  // More questions for the topics whose sentence checks can't be turned
  // into questions (Writing, figurative language, reading), so practice,
  // the game and the Mastery Check have enough different ones.
  var MORE = {
    'l-figurative': [
      { q: 'What is “The wind whispered through the trees”?', opts: ['Personification', 'Simile', 'Hyperbole'], a: 'Personification', why: 'The wind is given a human action: whispering.' },
      { q: 'What is “Her smile was as bright as the sun”?', opts: ['Simile', 'Metaphor', 'Alliteration'], a: 'Simile', why: 'It compares using “as … as”.' },
      { q: 'What is “My brother is a couch potato”?', opts: ['Metaphor', 'Simile', 'Onomatopoeia'], a: 'Metaphor', why: 'It says he IS something, without “like” or “as”.' },
      { q: 'What is “I have told you a million times!”?', opts: ['Hyperbole', 'Personification', 'Simile'], a: 'Hyperbole', why: 'It is a huge exaggeration for effect.' },
      { q: 'Which is onomatopoeia?', opts: ['The bees buzzed.', 'The bees were busy.', 'The bees flew away.'], a: 'The bees buzzed.', why: '“Buzzed” sounds like the noise it names.' },
      { q: 'Which is alliteration?', opts: ['Tiny Tina told tall tales.', 'Tina told a story.', 'The story was long.'], a: 'Tiny Tina told tall tales.', why: 'Several words start with the same sound.' }
    ],
    'l-reading-main': [
      { q: '“Rohan yawned, rubbed his eyes and put his head on the desk.” What can you infer?', opts: ['Rohan is tired.', 'Rohan is excited.', 'Rohan is hungry.'], a: 'Rohan is tired.', why: 'Yawning and resting his head are clues that he is tired.' },
      { q: 'What is the main idea of a passage?', opts: ['What the whole passage is mostly about', 'One small detail', 'The last word'], a: 'What the whole passage is mostly about', why: 'The main idea covers the whole text.' },
      { q: '“The streets were wet and people carried umbrellas.” What can you infer?', opts: ['It has been raining.', 'It is very hot.', 'It is night.'], a: 'It has been raining.', why: 'Wet streets and umbrellas are the evidence.' },
      { q: 'A passage describes how bees make honey, carry pollen and help plants grow. What is the main idea?', opts: ['Bees are important to nature.', 'Bees are yellow.', 'Honey is sweet.'], a: 'Bees are important to nature.', why: 'All the details support how useful bees are.' },
      { q: 'Which is a detail, not the main idea?', opts: ['Camels can drink 100 litres at once.', 'Camels are built for the desert.'], a: 'Camels can drink 100 litres at once.', why: 'It is one fact that supports the bigger idea.' },
      { q: '“Meera hugged the trophy and couldn’t stop smiling.” How does Meera feel?', opts: ['Proud and happy', 'Bored', 'Scared'], a: 'Proud and happy', why: 'Hugging the trophy and smiling show her feelings.' }
    ],
    'w-paragraphs': [
      { q: 'Which is the best topic sentence for a paragraph about why mangoes are popular?', opts: ['Mangoes are loved across India for many reasons.', 'I ate a mango.', 'Mangoes are yellow.'], a: 'Mangoes are loved across India for many reasons.', why: 'It tells the reader what the whole paragraph will be about.' },
      { q: 'Which sentence does NOT belong in a paragraph about keeping fit?', opts: ['My cousin lives in Pune.', 'Walking every day keeps your heart strong.', 'Sleep helps your muscles recover.'], a: 'My cousin lives in Pune.', why: 'It has nothing to do with keeping fit.' },
      { q: 'What does a supporting sentence do?', opts: ['Gives a reason, fact or example', 'Starts a new topic', 'Ends the story'], a: 'Gives a reason, fact or example', why: 'Supporting sentences back up the topic sentence.' },
      { q: 'Which is the best concluding sentence?', opts: ['So, a little exercise each day makes a big difference.', 'Also, I like cricket.', 'The end.'], a: 'So, a little exercise each day makes a big difference.', why: 'It sums up the paragraph’s main point.' },
      { q: 'When should you start a new paragraph?', opts: ['When you move to a new idea', 'After every sentence', 'Never'], a: 'When you move to a new idea', why: 'Each paragraph holds one main idea.' },
      { q: 'Which linking word adds another reason?', opts: ['Also', 'However', 'Finally'], a: 'Also', why: '“Also” adds one more point.' }
    ],
    'w-narrative': [
      { q: 'What should the opening of a story do?', opts: ['Hook the reader and set the scene', 'Tell how the story ends', 'List all the characters’ ages'], a: 'Hook the reader and set the scene', why: 'A good opening makes the reader want more.' },
      { q: 'What is the problem in a story called?', opts: ['The conflict', 'The setting', 'The title'], a: 'The conflict', why: 'The conflict is what the character must deal with.' },
      { q: 'Which is better “show, don’t tell”?', opts: ['Her hands shook as she opened the letter.', 'She was nervous.'], a: 'Her hands shook as she opened the letter.', why: 'It shows the feeling through an action.' },
      { q: 'Which ending is stronger?', opts: ['Arjun smiled. The lost puppy was finally home.', 'And then it was over and that was all.'], a: 'Arjun smiled. The lost puppy was finally home.', why: 'It solves the problem and leaves a feeling.' },
      { q: 'Which shows time passing in a story?', opts: ['Later that evening,', 'Because of this,', 'For example,'], a: 'Later that evening,', why: 'It moves the story forward in time.' },
      { q: 'Where is the setting?', opts: ['Where and when the story happens', 'Who the hero is', 'How the story ends'], a: 'Where and when the story happens', why: 'Setting is place and time.' }
    ],
    'w-descriptive': [
      { q: 'Which uses the sense of smell?', opts: ['The air was thick with the scent of jasmine.', 'The sky was blue.', 'The bell rang loudly.'], a: 'The air was thick with the scent of jasmine.', why: '“Scent” appeals to smell.' },
      { q: 'Which is the most vivid?', opts: ['The old door creaked open slowly.', 'The door opened.'], a: 'The old door creaked open slowly.', why: 'It adds sound, age and movement.' },
      { q: 'Which word is the strongest choice for “very big”?', opts: ['enormous', 'nice', 'good'], a: 'enormous', why: 'One precise word beats “very” + a weak word.' },
      { q: 'Which describes sound?', opts: ['Rain drummed on the tin roof.', 'The rain was wet.'], a: 'Rain drummed on the tin roof.', why: '“Drummed” tells us how it sounded.' },
      { q: 'Which describes touch?', opts: ['The stone was cold and smooth.', 'The stone was grey.'], a: 'The stone was cold and smooth.', why: 'Cold and smooth are how it feels.' },
      { q: 'A good descriptive piece is organised…', opts: ['in a clear order, like near to far', 'in any random order', 'as one long sentence'], a: 'in a clear order, like near to far', why: 'Order helps the reader picture it.' }
    ],
    'w-persuasive': [
      { q: 'Which is the best opening for a persuasive piece?', opts: ['Imagine a city with no trees: hot, dusty and grey.', 'This is my essay.'], a: 'Imagine a city with no trees: hot, dusty and grey.', why: 'It hooks the reader and sets up the argument.' },
      { q: 'Which is evidence?', opts: ['A survey found 8 out of 10 students sleep better without screens.', 'Screens are bad, everyone knows it.'], a: 'A survey found 8 out of 10 students sleep better without screens.', why: 'Evidence is a fact that can be checked.' },
      { q: 'What is a counter-argument?', opts: ['What people on the other side might say', 'Your strongest point', 'Your conclusion'], a: 'What people on the other side might say', why: 'Answering it makes your case stronger.' },
      { q: 'Which is a rhetorical question?', opts: ['Who wouldn’t want cleaner air?', 'What time is it?'], a: 'Who wouldn’t want cleaner air?', why: 'It makes the reader think, without needing an answer.' },
      { q: 'Which ending is most persuasive?', opts: ['Plant one tree this month: our city will thank you.', 'That is all I have to say.'], a: 'Plant one tree this month: our city will thank you.', why: 'It ends with a clear call to action.' },
      { q: 'Which word makes a point sound strongest?', opts: ['Clearly', 'Maybe', 'Perhaps'], a: 'Clearly', why: '“Clearly” sounds confident.' }
    ],
    'w-letters': [
      { q: 'How do you end a formal letter that starts “Dear Sir/Madam”?', opts: ['Yours faithfully,', 'Love,', 'See ya,'], a: 'Yours faithfully,', why: 'When you don’t know the name: “Yours faithfully”.' },
      { q: 'How do you end a formal letter that starts “Dear Mrs Rao”?', opts: ['Yours sincerely,', 'Yours faithfully,', 'Cheers,'], a: 'Yours sincerely,', why: 'When you know the name: “Yours sincerely”.' },
      { q: 'Which is a good subject line for an email?', opts: ['Request for a library card', 'Hi', 'Read this'], a: 'Request for a library card', why: 'It tells the reader exactly what it is about.' },
      { q: 'Which belongs in an informal letter to a cousin?', opts: ['Guess what happened at school today!', 'I am writing to complain about the service.'], a: 'Guess what happened at school today!', why: 'Informal letters are chatty and friendly.' },
      { q: 'What goes in the first paragraph of a formal letter?', opts: ['Why you are writing', 'A joke', 'Your full life story'], a: 'Why you are writing', why: 'Get to the point straight away.' },
      { q: 'Which is more polite and formal?', opts: ['I would be grateful if you could reply soon.', 'Reply fast.'], a: 'I would be grateful if you could reply soon.', why: 'Formal letters use polite, complete sentences.' }
    ],
    'w-summary': [
      { q: 'What should a summary leave out?', opts: ['Small details and examples', 'The main idea', 'The key events'], a: 'Small details and examples', why: 'A summary keeps only what matters most.' },
      { q: 'Whose words should a summary mostly use?', opts: ['Your own words', 'The author’s exact sentences', 'Nobody’s'], a: 'Your own words', why: 'Summarising means retelling it briefly yourself.' },
      { q: 'Which is the best one-sentence summary of “The Hare and the Tortoise”?', opts: ['A slow, steady tortoise beats a boastful hare in a race.', 'There is a hare.', 'The hare sleeps under a tree near some grass.'], a: 'A slow, steady tortoise beats a boastful hare in a race.', why: 'It covers who, what and the outcome.' },
      { q: 'Should a summary include your opinion?', opts: ['No', 'Yes, lots'], a: 'No', why: 'A summary reports what the text says.' },
      { q: 'A good first step before summarising is to…', opts: ['find the main idea of each paragraph', 'count the words', 'copy the first line'], a: 'find the main idea of each paragraph', why: 'The main ideas become your summary.' },
      { q: 'A summary is usually…', opts: ['much shorter than the original', 'longer than the original', 'the same length'], a: 'much shorter than the original', why: 'It gives only the key points.' }
    ],
    'w-sentence-craft': [
      { q: 'Which sentence starts with an adverb?', opts: ['Carefully, she lifted the lid.', 'She lifted the lid carefully.'], a: 'Carefully, she lifted the lid.', why: 'It opens with “Carefully”.' },
      { q: 'Which joins the two ideas best? “The rain stopped. We went out.”', opts: ['When the rain stopped, we went out.', 'The rain stopped we went out.'], a: 'When the rain stopped, we went out.', why: 'A joining word makes one smooth sentence.' },
      { q: 'Why mix short and long sentences?', opts: ['To keep the writing lively', 'To make it harder to read', 'To use more words'], a: 'To keep the writing lively', why: 'Variety keeps the reader interested.' },
      { q: 'Which sentence starts with a place?', opts: ['Behind the old shed, a cat was hiding.', 'A cat was hiding.'], a: 'Behind the old shed, a cat was hiding.', why: 'It opens with where it happened.' },
      { q: 'Which short sentence adds drama?', opts: ['Silence.', 'It was very quiet and nobody said anything at all.'], a: 'Silence.', why: 'A very short sentence can create tension.' },
      { q: 'Which uses an -ing opener correctly?', opts: ['Running to the gate, Priya waved.', 'Running to the gate, the bus left.'], a: 'Running to the gate, Priya waved.', why: 'Priya is the one running.' }
    ],
    'w-editing': [
      { q: 'Which is correct?', opts: ['Their house is next to ours.', 'There house is next to ours.'], a: 'Their house is next to ours.', why: '“Their” means belonging to them.' },
      { q: 'Which is correctly punctuated?', opts: ['We bought rice, dal and onions.', 'We bought rice dal, and, onions.'], a: 'We bought rice, dal and onions.', why: 'Commas separate items in a list.' },
      { q: 'Which word is spelt correctly?', opts: ['beautiful', 'beutiful', 'beautifull'], a: 'beautiful', why: 'b-e-a-u-t-i-f-u-l.' },
      { q: 'Which sentence has the right tense?', opts: ['Yesterday we played chess.', 'Yesterday we play chess.'], a: 'Yesterday we played chess.', why: '“Yesterday” needs the past tense.' },
      { q: 'What is the best way to spot mistakes?', opts: ['Read your work aloud slowly', 'Read it once very fast', 'Don’t read it again'], a: 'Read your work aloud slowly', why: 'Reading aloud helps you hear mistakes.' },
      { q: 'Which is correct?', opts: ['The dog wagged its tail.', 'The dog wagged it’s tail.'], a: 'The dog wagged its tail.', why: '“Its” shows ownership.' }
    ],
    'w-informational': [
      { q: 'Which is a good subheading for a report on tigers?', opts: ['Where Tigers Live', 'I Love Tigers', 'The End'], a: 'Where Tigers Live', why: 'It tells the reader what the section is about.' },
      { q: 'Which technical word fits a report on plants?', opts: ['photosynthesis', 'awesome', 'stuff'], a: 'photosynthesis', why: 'Reports use precise, technical words.' },
      { q: 'Which is written in the present tense?', opts: ['Penguins live in cold places.', 'Penguins lived in cold places.'], a: 'Penguins live in cold places.', why: 'Facts that are always true use the present tense.' },
      { q: 'Which is the best introduction?', opts: ['Volcanoes are openings in the Earth where hot lava escapes.', 'This is about something.'], a: 'Volcanoes are openings in the Earth where hot lava escapes.', why: 'It tells the reader the topic clearly.' },
      { q: 'Which phrase explains a result?', opts: ['As a result,', 'Once upon a time,', 'In my opinion,'], a: 'As a result,', why: 'It shows what happened because of something.' },
      { q: 'Which belongs in an explanation of how rain forms?', opts: ['Water vapour cools and forms clouds.', 'Rainy days are boring.'], a: 'Water vapour cools and forms clouds.', why: 'It is a fact that explains a step.' }
    ]
  };
  T.forEach(function (t) { if (MORE[t.id]) t.bank = (t.bank || []).concat(MORE[t.id]); });

  window.HL_LANG = T;
})();
