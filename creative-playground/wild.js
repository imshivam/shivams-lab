/* For each field: real work by other people, ideas to start from, and the limits. Sources checked 29 December 2026. */
window.WILD = {
  '3d': {
    wild: [
      { yt: 'LZMWsZbZU5w', title: 'Claude working inside Blender', by: 'Anthropic, with Claude and Blender', what: 'Blender is a free 3D app that film and game artists use. Claude can inspect a scene, change every object at once and build new tools for the artist.', src: ['How it works', 'https://www.anthropic.com/news/claude-for-creative-work'] },
      { yt: '8AQjMCtc1iM', title: 'A real room becomes another world', by: 'World Labs, with Marble 1.1', what: 'A few photos of a place become a 3D space you can walk through. Then it’s restyled into somewhere else entirely.', src: ['World Labs', 'https://www.worldlabs.ai'] },
      { yt: 'EZN8xb1xHzU', title: 'A flat picture you can hold', by: 'Meshy', what: 'One image becomes a coloured 3D model, then a real object from a 3D printer.', src: ['Meshy', 'https://www.meshy.ai'] },
    ],
    ideas: ['Pull a product apart on its web page, so people see what they’re paying for.', 'Try ten versions of an object before you make one.', 'Turn a drawing into something you can print and hold.'],
    easy: 'Hard-edged things such as watches, furniture, packaging and rooms.', hard: 'Faces, hands, cloth and anything that has to move naturally.', not: 'A finished design a factory could build from without an engineer checking it.' },
  film: {
    wild: [
      { yt: 'wytfCS-N8Sk', title: 'A prize-winning short by one person', by: 'Robert Gaudette, with AI video', what: 'A Face Only A Mother Could Love won the 2026 Grand Prix at Runway’s AI film festival, then the top prize at Reply’s festival.', src: ['The Reply award', 'https://www.reply.com/en/newsroom/news/robert-gaudette-wins-the-reply-ai-film-festival-2026'] },
      { yt: 'HEs9miwtwh4', title: 'Real actors, impossible shots', by: 'Eliza McNitt and Primordial Soup, with Google DeepMind', what: 'Ancestra mixes live acting with AI-made images. More than 200 filmmakers and artists worked on it, so AI didn’t replace the crew.', src: ['How it was made', 'https://www.youtube.com/watch?v=WLDARkKs-T4'] },
      { yt: '-FIY1MrDv-Y', title: '45 seconds without a cut', by: 'Kling AI, with Kling 4.5 Preview', what: 'A monster fight in one unbroken shot. Kling says it came out in one go. It’s their own showcase, so expect rougher results.', src: ['Kling', 'https://kling.ai'] },
    ],
    ideas: ['Show the shot in your head before you ask anyone to film it.', 'Make a trailer for a story you haven’t written yet.', 'Give a small project the one expensive shot it could never afford.'],
    easy: 'A single striking shot, a few seconds long.', hard: 'The same person, clothes and room from one shot to the next.', not: 'A whole film from one request. People still write, choose and cut.' },
  poster: {
    wild: [
      { yt: 'LFmpVy6eGXs', title: 'Even AI thinks ketchup is Heinz', by: 'Rethink for Heinz, with DALL-E 2', what: 'They asked an image AI to draw ketchup and used what came back as the campaign. The idea was human. The AI was the joke and the artist.', src: ['The Drum on the campaign', 'https://www.thedrum.com/news/2022/08/12/how-heinz-s-agency-used-machine-learning-prove-its-ketchup-the-dominant-condiment'] },
      { big: 'Four weeks', title: 'A whole campaign for an optician', by: 'Design Army for Georgetown Optician', what: 'The models, clothes and sets in Adventures in A-EYE are all AI. The glasses are real, and so is the type. The shop was opening in four weeks.', src: ['See the campaign', 'https://www.printmag.com/branding-identity-design/design-army-for-georgetown-optician/'] },
      { yt: '9ZxCOHkfn_8', title: 'Change the background, keep the product', by: 'OpenAI, with GPT Image 2.6', what: 'A product keeps its shape and texture while everything around it changes. That used to be careful retouching.', src: ['OpenAI', 'https://openai.com/index/introducing-images-2-6/'] },
    ],
    ideas: ['Put three real directions on the table on day one.', 'Make every size of a campaign from one design.', 'Try a style you’d never normally risk, because it costs nothing to look.'],
    easy: 'Variations, sizes, layouts and mock-ups.', hard: 'Keeping a brand exact across hundreds of pieces.', not: 'Knowing which idea is the brave one. That’s still your eye.' },
  motion: {
    wild: [
      { yt: 'en0GuyhieQk', title: 'A report that explains itself', by: 'Anthropic, with Claude Motion', what: 'Claude turns a report or chart into a short animated film. It writes the animation as code, so any word or number can be changed later.', src: ['Watch on YouTube', 'https://www.youtube.com/watch?v=en0GuyhieQk'] },
      { yt: 'i5bZ-Be9cAQ', title: 'Motion graphics from plain English', by: 'vidIQ, with Claude and Remotion', what: 'Remotion is a tool that makes video from code. You describe the graphic, Claude writes it, and you get a video file.', src: ['Remotion’s guide', 'https://www.remotion.dev/docs/ai/claude-code'] },
      { yt: 'tsu8q2Bv0sg', title: 'A motion designer’s honest test', by: 'Nick Greenawalt', what: 'A working motion designer tries the current AI tools and says what’s real and what’s hype.', src: ['Watch on YouTube', 'https://www.youtube.com/watch?v=tsu8q2Bv0sg'] },
    ],
    ideas: ['Animate your case studies instead of showing still screens.', 'Make a title sequence for your own film nights.', 'Turn a number people ignore into ten seconds they remember.'],
    easy: 'Type, shapes, charts and particles that follow rules.', hard: 'Timing that feels witty or emotional rather than just smooth.', not: 'A drawn character who can act, from code alone.' },
  music: {
    wild: [
      { yt: 'mUQCcfcpTek', title: 'A songwriter’s words, an AI singer', by: 'Telisha Jones as Xania Monet, with Suno', what: 'Jones writes the lyrics and Suno helps turn them into songs. Billboard says Xania Monet was the first AI-powered artist on one of its radio charts.', src: ['Billboard', 'https://billboard.substack.com/p/how-many-ai-artists-have-debuted'] },
      { yt: '6Sb1Nvi7oQs', title: 'Number one, with a catch', by: 'Breaking Rust, AI-assisted country', what: 'It topped a US country chart for paid downloads. That took about 3,000 sales in a week, so it’s a real first but not a real hit.', src: ['Billboard on the numbers', 'https://www.billboard.com/pro/ai-music-artists-charts-popular/'] },
      { yt: '6jYgX526zS8', title: 'The same singer in another language', by: 'ElevenLabs, with Eleven Dubbing v2.5', what: 'A finished song moves into a new language and keeps its melody and the singer’s own voice.', src: ['Watch on YouTube', 'https://www.youtube.com/watch?v=6jYgX526zS8'] },
    ],
    ideas: ['Score a video with music that follows its story.', 'Hear your own lyrics sung tonight.', 'Take one tune through ten moods to find out what it’s about.'],
    easy: 'A polished song in a familiar style, from a sentence.', hard: 'Changing one small thing without changing everything else.', not: 'Clear rules on who owns it. Record companies are still in court over how these tools learned.' },
  game: {
    wild: [
      { yt: '6vFgMIWJyj4', title: 'A world for many players, started in two days', by: 'Levy Street, with Claude', what: 'World of ClaudeCraft is free, runs in a browser and began as a two-day build. Critics liked the scope and disliked the messy code.', src: ['Play it', 'https://worldofclaudecraft.com'] },
      { yt: '8GJnEFXIDnw', title: 'A flying game made in an afternoon', by: 'Pieter Levels, with AI', what: 'Its maker says it earned more than $50,000 a month. He already had a large following, which most people don’t.', src: ['404 Media’s report', 'https://www.404media.co/this-game-created-by-ai-vibe-coding-makes-50-000-a-month-yours-probably-wont/'] },
      { yt: 'sFfPkUJd_Jk', title: 'Describe a place, then walk into it', by: 'Google DeepMind, with Genie 4', what: 'There’s no game file here. The AI invents the world as you move, and you can change it in plain words.', src: ['Genie 4', 'https://deepmind.google/models/genie/'] },
    ],
    ideas: ['Make a birthday game about one person and send them the link.', 'Turn a lesson or a museum visit into something you play.', 'Try a strange idea in an evening and throw it away if it isn’t fun.'],
    easy: 'One clear idea, playable the same day.', hard: 'Balance, and staying fun after the first ten minutes.', not: 'Telling whether it’s fun. Someone has to play it.' },
  painting: {
    wild: [
      { yt: '5Y384U-bOJo', title: 'A museum dreaming about itself', by: 'Refik Anadol at MoMA, New York', what: 'Unsupervised learned from 200 years of the museum’s collection, then kept inventing new images on a giant wall.', src: ['MoMA', 'https://www.moma.org/calendar/exhibitions/5535'] },
      { yt: 'I0ZEZlI3J0s', title: 'A museum only for AI art', by: 'Dataland, Los Angeles', what: 'It opened in June 2026 with Machine Dreams: Rainforest, which is on until 31 January 2027.', src: ['The Art Newspaper’s visit', 'https://www.theartnewspaper.com/2026/06/18/refik-anadol-dataland-opens-los-angeles'] },
      { yt: 'KawaK_PlGbc', title: 'A robot’s portrait sold for $1.32 million', by: 'Ai-Da, a robot artist', what: 'Its painting of Alan Turing went to auction at Sotheby’s in 2024. Reuters called it the first of its kind sold by a major auction house.', src: ['Reuters report', 'https://www.youtube.com/watch?v=KawaK_PlGbc'] },
    ],
    ideas: ['See your own photo as an oil, a drawing or dots.', 'Keep one style across a whole children’s book.', 'Make art that changes with the weather or the time of day.'],
    easy: 'Almost any known style, very quickly.', hard: 'A style nobody has seen before.', not: 'A reason to paint it. That has to come from you.' },
  writing: {
    wild: [
      { big: '95% AI', title: 'A prize-winner hands over the pen', by: 'Rie Kudan, with ChatGPT', what: 'She used a little AI in a novel that won Japan’s Akutagawa Prize. Then she made a short story, Shadow Rain, that was 95% AI and 5% her.', src: ['Read about it', 'https://view.asiae.co.kr/en/article/2025032512513136767'] },
      { yt: 'LY7x2Ihqjmc', title: 'How far it’s come since 2016', by: 'Oscar Sharp and Ross Goodwin, with an early AI', what: 'Sunspring is a short film whose whole script was written by a machine. It barely makes sense, which is why it’s worth seeing now.', src: ['Watch on YouTube', 'https://www.youtube.com/watch?v=LY7x2Ihqjmc'] },
      { yt: 'th_tXR2QQ6U', title: 'Hear a script performed', by: 'ElevenLabs, with Eleven v4', what: 'Words on a page become voices that follow tone, pace and feeling, before you’ve found an actor.', src: ['Watch on YouTube', 'https://www.youtube.com/watch?v=th_tXR2QQ6U'] },
    ],
    ideas: ['Tell one memory five ways and keep the one that hurts.', 'Give a draft the toughest reader you can imagine.', 'Turn a voice note into a story while it’s still fresh.'],
    easy: 'Clear, tidy writing in any form you can name.', hard: 'Surprise. Its first idea is usually everybody’s first idea.', not: 'Having lived it. The true detail comes from you.' },
  effects: {
    wild: [
      { yt: 'X1sSbr4ciJU', title: 'The two rocks in an Oscar winner', by: 'Evan Halleck, with Runway', what: 'For Everything Everywhere All at Once, he used AI to cut the rocks out of their background in minutes rather than half a day. The co-director says AI played a tiny part in the film.', src: ['The co-director’s side', 'https://www.moviemaker.com/daniel-scheinert-everything-everywhere-ai/'] },
      { yt: 'TqT4fDQQqCc', title: 'A building falls in Buenos Aires', by: 'Netflix, in The Eternaut', what: 'This is the trailer. Netflix says AI made the series’ building collapse ten times faster than usual, and that the budget couldn’t have covered it otherwise.', src: ['Engadget’s report', 'https://www.engadget.com/entertainment/streaming/netflix-is-already-using-generative-ai-in-its-original-shows-201209502.html'] },
      { yt: 'KUHx-2uz_qI', title: 'Edit footage by describing the change', by: 'Runway, with Aleph', what: 'Add, remove or change things in a video you’ve already shot, or ask for a new angle.', src: ['Runway', 'https://runwayml.com/research/introducing-runway-aleph'] },
    ],
    ideas: ['Put weather, crowds or night into something you filmed on your phone.', 'Build a sky or a sea for a website that never repeats.', 'Test an effect before paying for the real one.'],
    easy: 'Removing backgrounds, and adding weather, smoke or light.', hard: 'Matching real footage so closely that nobody notices.', not: 'Full control of every detail, the way a big studio needs.' },
};
