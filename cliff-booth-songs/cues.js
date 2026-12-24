// The film's music in order.
// t: when it starts (h:mm:ss, WhatSong's timeline). No t: the captions fix its place, but no source times it.
// how: radio | room | scene | screen | score. big: gets the large layout. note: where sources disagree or the ID is weaker.
window.CHAPTERS = [
{ title: "The New Beverly", img: "cinema", alt: "Hot Rod Harrison lights a cigarette in purple light", cap: "Yahya Abdul-Mateen II as Hot Rod Harrison", cues: [
  { id: "tightrope", t: "0:00:02", title: "Tightrope", by: "Electric Light Orchestra", year: 1976, how: "scene", scene: "The title card: Hollywood, June 1977. The song comes back in full for the last fight.", note: "WhatSong, Wikipedia and TheWrap hear it here. Netflix’s captions say only “ominous music”, and What’s on Netflix names Show and Tell as the opener." },
  { id: "showtell", t: "0:00:29", title: "Show and Tell", by: "Al Wilson", year: 1973, how: "screen", big: true, scene: "Inside Soul Brothers Die Hard!, the film showing at the New Beverly. Cliff walks down the aisle and slips behind the screen, saying the lines along with it.", extra: "Fincher had always loved the song, but the original album’s cover is what convinced him to use it. The cover here is from a later best-of." },
  { title: "Distant rock, classical and R&B", by: "Three unnamed pieces", how: "room", scene: "Faint music around the cinema while Cliff sends two teenagers home and goes up to the booth." },
  { id: "flyrobin", t: "0:03:58", title: "Fly, Robin, Fly", by: "Silver Convention", year: 1975, how: "radio", scene: "Joey and Frank wait in a parked car across the street." },
  { id: "soulfinger", t: "0:04:11", title: "Soul Finger", by: "The Bar-Kays", year: 1967, how: "radio", scene: "A KRLA dedication in the projection booth. Cliff threads the reel and turns it up." },
  { id: "scorpio", t: "0:04:30", title: "Scorpio", by: "Dennis Coffey & The Detroit Guitar Band", year: 1971, how: "screen", scene: "Hot Rod’s shootout, on the cinema screen." },
  { id: "war", t: "0:05:26", title: "War", by: "Edwin Starr", year: 1970, how: "screen", scene: "Soul Brothers Die Hard! ends, the audience claps and people leave." },
  { id: "moremore", t: "0:05:52", title: "More, More, More", by: "Andrea True Connection", year: 1976, how: "radio", scene: "Back in the parked car. Frank tells Joey to let him do the talking." },
  { id: "neverfound", t: "0:06:14", title: "I’ve Never Found a Girl (To Love Me Like You Do)", by: "Eddie Floyd", year: 1968, how: "room", scene: "Cliff shuts down the projector. Soon after, he phones KRLA and asks for a song for his dad, Gus." },
  { id: "younghearts", t: "0:09:16", title: "Young Hearts Run Free", by: "Candi Staton", year: 1976, how: "radio", scene: "Cliff signals to the car with a flashlight. Joey and Frank cross to the cinema." },
  { title: "Suspenseful funk", how: "score", scene: "Cliff lets the two of them into the lobby and offers them a cola." },
  { title: "Suspense", how: "score", scene: "Inside the empty cinema, the haggling over Teddy’s stolen things begins." },
  { title: "Dramatic music", how: "score", scene: "Cliff shoots Frank. Joey runs." }
]},
{ title: "Compton, then home to Gus", img: "home", alt: "Cliff leans on the sofa while Gus sits at a tray table", cap: "Brad Pitt and Peter Weller", cues: [
  { title: "Ominous and pensive", how: "score", scene: "Cliff and Joey get rid of the body. It returns under the drive to Compton." },
  { id: "frankenstein", t: "0:18:55", title: "Frankenstein", by: "The Edgar Winter Group", year: 1972, how: "radio", scene: "Cliff drives with Joey following in the other car. An advert for Mohawk Speedway runs over it." },
  { id: "seacabo", t: "0:19:25", title: "Se a Cabo", by: "Santana", year: 1970, how: "radio", scene: "They leave the car in Compton with the keys under the seat, and Joey gets in with Cliff." },
  { id: "shooting", t: "0:21:43", title: "Shooting Star", by: "Bad Company", year: 1975, how: "radio", scene: "Cliff puts Joey on a bus to Detroit, waves and drives away." },
  { id: "cliffbooth", t: "0:22:56", title: "The Further Mis-Adventures of Cliff Booth", by: "Trent Reznor and Atticus Ross", year: 2026, how: "score", big: true, scene: "Teddy has his Oscar back. Cliff drives home in the morning heat.", extra: "Fincher first told Reznor and Ross he wouldn’t need a score. In spring 2026 he rang and asked for some LA noir and a muted trumpet. This is the only piece of it released so far.", note: "WhatSong names this track. The captions call it “poignant, pensive music”." },
  { title: "Desert Sands", by: "Paul Dunlap", how: "screen", scene: "Gus is watching this Foreign Legion film on TV. Cliff tells him the Ralph Meeker story over it." },
  { id: "canttake", t: "0:29:00", title: "Can’t Take My Eyes Off You", by: "Frankie Valli", year: 1967, how: "room", scene: "Cliff puts it on the stereo and gets dressed for work, with Rick Dalton’s engraved watch." }
]},
{ title: "Beach Bum Bill’s", img: "bar", alt: "Cliff rings a bell behind a crowded bar", cap: "Cliff behind the bar", drinks: ["banana", "What everyone’s drinking"], cues: [
  { id: "lovestheme", t: "0:30:03", title: "Love’s Theme", by: "The Love Unlimited Orchestra", year: 1973, how: "radio", scene: "The drive to work, at night, in sunglasses." },
  { id: "petergunn", t: "0:30:40", title: "Peter Gunn", by: "Emerson, Lake & Palmer", year: 1977, how: "room", scene: "Cliff arrives late and walks through the cheering crowd to the bar." },
  { id: "sexything", t: "0:31:41", title: "You Sexy Thing", by: "Hot Chocolate", year: 1975, how: "room", scene: "The cocktail orders start." },
  { id: "jackieblue", t: "0:31:56", title: "Jackie Blue", by: "The Ozark Mountain Daredevils", year: 1974, how: "room", scene: "More orders. Someone would love extra ginger." },
  { id: "whambam", t: "0:32:20", title: "Wham Bam Shang-A-Lang", by: "Silver", year: 1976, how: "room", scene: "A man asks for a Vesper martini and ends up with bananas in it." },
  { id: "ballroom", t: "0:32:38", title: "Ballroom Blitz", by: "Sweet", year: 1973, how: "room", scene: "The mud wrestling, with Cliff watching from the bar." },
  { id: "ladybump", t: "0:33:16", title: "Lady Bump", by: "Penny McLean", year: 1975, how: "radio", scene: "Cut to Mulholland Drive. The Verdusco brothers are hunting for a house number." },
  { id: "feelsgood", t: "0:34:23", title: "Feels So Good", by: "Chuck Mangione", year: 1977, how: "room", scene: "Back at the bar, a customer’s friend thinks she knows Cliff from somewhere." },
  { title: "Ominous, haunting, then unsettling", how: "score", scene: "The Verduscos find the house and kill the family. The score carries the whole sequence." }
]},
{ title: "Who is Charlie Peters?", img: "enemy", alt: "Two men at a table, one in a Nazi uniform, in a scene from the TV show Enemy Territory", cap: "Enemy Territory, one of Charlie’s TV shows", cues: [
  { title: "Alluring and inquisitive", how: "score", scene: "Cliff meets Karen Crosby at her office." },
  { id: "racedevil", t: "0:41:56", title: "Race with the Devil", by: "Gene Vincent & His Blue Caps", year: 1956, how: "screen", scene: "Tarantino narrates Charlie’s career. First up is Fireball Jungle, about two moonshine-running brothers." },
  { t: "0:42:22", title: "The Rifleman (Main Title)", by: "Herschel Burke Gilbert", year: 1958, how: "screen", scene: "Tom Horn, the Western that made Charlie a star.", note: "Named by WhatSong. The captions say “Western theme”." },
  { id: "comancheros", t: "0:43:31", title: "The Comancheros (Main Title)", by: "Elmer Bernstein", year: 1961, how: "screen", scene: "The Tom Horn advert, as the narrator says Charlie does his own stunts.", note: "Named by WhatSong. The preview is a later re-recording." },
  { t: "0:43:40", title: "The Tonight Show theme", by: "Johnny Carson’s band", how: "screen", scene: "Charlie walks out to talk to Carson about a stunt that went wrong." },
  { id: "rhapsody", t: "0:44:14", title: "Rhapsody in Blue", by: "Walter Murphy", year: 1977, how: "screen", scene: "Charlie gets rich advertising macho products.", note: "Named by WhatSong. The captions say “upbeat music”." },
  { id: "policewoman", t: "0:45:11", title: "Police Woman (Main Title)", by: "Morton Stevens", year: 1974, how: "screen", scene: "Enemy Territory, his Second World War series.", note: "Named by WhatSong. The captions say “dramatic theme”." },
  { title: "Tense TV music", by: "Unnamed", how: "screen", scene: "Charlie puts a live round in the gun to get a better performance out of James Stacy." },
  { title: "The Real Easy Dog, and Chicken Little Is a Little Chicken", by: "Mike Post and Pete Carpenter", how: "screen", scene: "Both come from The Rockford Files, which Cliff and Gus are watching when Karen rings.", note: "Both are credited. They’re placed here because Cliff says on the phone that he’s watching The Rockford Files." },
  { title: "Red Apple and Nutter Butter adverts", by: "TV jingles", how: "screen", scene: "In the advert breaks. Margot Robbie’s Sharon Tate is in the Red Apple one." }
]},
{ title: "Disco 9000 and the drive back", img: "disco", alt: "Charlie Peters in a dark suit under a disco ball", cap: "Charlie filming at Disco 9000", cues: [
  { id: "feellove", t: "0:51:00", title: "I Feel Love", by: "Donna Summer", year: 1977, how: "room", scene: "Charlie faces Hot Rod over a club takeover, until the director calls cut. It’s a film set." },
  { id: "bestlove", t: "1:04:19", title: "Best of My Love", by: "The Emotions", year: 1977, how: "radio", scene: "Cliff rides home in Karen’s car. The station changes after a few seconds." },
  { id: "mistyblue", t: "1:04:30", title: "Misty Blue", by: "Dorothy Moore", year: 1976, how: "radio", scene: "They talk about Charlie, and the pig Karen now has to find. Cliff invites her in to meet his dad." },
  { title: "A dramatic film theme", by: "Unnamed", how: "screen", scene: "On TV at home. Gus insists he was listening, not sleeping." },
  { title: "Alluring jazz", how: "score", scene: "Karen slaps Cliff, at his request, and leaves. The music carries over into the tennis club." }
]},
{ title: "The Velvet Turtle", img: "tennis", alt: "Cliff, Karen, Charlie and Toni in tennis whites on court", cap: "Doubles at the Velvet Turtle Tennis Club", cues: [
  { title: "Soft jazz", by: "Unnamed", how: "room", scene: "In the club bar, Cliff and Toni talk for the first time in ten years." },
  { id: "fanfare", t: "1:17:01", title: "Fanfare for the Common Man", by: "Emerson, Lake & Palmer", year: 1977, how: "scene", scene: "The doubles match. It fades as the four of them sit down for a drink." },
  { id: "everything", t: "1:23:26", title: "I Just Want to Be Your Everything", by: "Andy Gibb", year: 1977, how: "radio", scene: "Karen starts her car and flicks through stations. Cliff has told her to try KRLA.", note: "Named by WhatSong. The captions note only the stations changing." },
  { id: "confessin", t: "1:23:50", title: "Confessin’ a Feeling", by: "Sly, Slick and Wicked", year: 1972, how: "radio", scene: "Cliff says he’s into her. She drives off, and the DJ reads out the dedications." },
  { id: "shame", t: "1:24:22", title: "It’s a Shame", by: "The Spinners", year: 1970, how: "radio", big: true, scene: "“Karen, from Cliff in Marina del Rey.” She turns it up.", extra: "The film has three of these dedications on KRLA: Cliff to his dad, Cliff to Karen, and Karen to Cliff." }
]},
{ title: "Charlie’s problem", img: "beach", alt: "Cliff and Charlie walking on a beach", cap: "Cliff and Charlie", cues: [
  { id: "releaseme", t: "1:24:50", title: "Release Me", by: "Engelbert Humperdinck", year: 1967, how: "radio", scene: "In the club lounge, Charlie gets round to asking for help.", note: "Named by WhatSong. The captions say “soft jazz” on the radio." },
  { title: "Ominous music", how: "score", scene: "Charlie says someone is going to kill his wife, Toni." },
  { title: "Lively funk", by: "Unnamed", how: "scene", scene: "The Manila flashback, where Charlie hires the Verduscos. It returns when he meets them in Los Angeles, in disguise." },
  { title: "Ominous, then unsettling", how: "score", scene: "The brothers want their $200,000 whether they kill her or not." },
  { title: "Mysterious and pensive", how: "score", scene: "Cliff agrees to help, and sets the meeting for midnight at Lucy’s." }
]},
{ title: "The premiere, the derby and the pizza", img: "derby", alt: "Cliff yelling at the wheel in a stars and stripes helmet", cap: "Cliff at Mohawk Raceway", cues: [
  { t: "1:37:46", title: "Gloom, Despair and Agony on Me", by: "The Hee Haw cast", how: "screen", scene: "Gus’s TV, when Cliff turns the sound back on. The phone rings: Karen wants to know why Charlie needs $125,000." },
  { title: "Alluring jazz", how: "score", scene: "The end of that call. He gives her directions to the raceway." },
  { id: "midnight", t: "1:39:30", title: "Working the Midnight Shift", by: "Donna Summer", year: 1977, how: "scene", big: true, scene: "Karen works the premiere of Looking for Mr. Goodbar, in a montage of party photographs. Then she drives out to the track." },
  { id: "dirtydeeds", t: "1:41:24", title: "Dirty Deeds Done Dirt Cheap", by: "AC/DC", year: 1976, how: "scene", big: true, scene: "Figure-eight racing. Karen watches in white, Cliff crashes, and a passing car covers her in mud." },
  { id: "beale", t: "1:45:00", title: "Beale Street Blues", by: "Lu Watters’ Yerba Buena Jazz Band", how: "radio", scene: "Afterwards, at Shakey’s Pizza. Karen wipes off the mud and asks about the money." },
  { title: "Lively funk", by: "Unnamed", how: "scene", scene: "A couple recognise Cliff as Randy Rodford, his name in adult films." },
  { id: "daddydo", t: "1:48:00", title: "Daddy Do", by: "Lu Watters’ Yerba Buena Jazz Band", how: "radio", scene: "The couple finish their conversation with Cliff. Karen excuses herself." },
  { id: "firechief", t: "1:49:31", title: "Firechief Rag", by: "Firehouse Five Plus Two", how: "room", scene: "Karen asks about the name, next to the arcade games." },
  { title: "Alluring jazz", how: "score", scene: "Cliff and Karen by the mechanical horse. Firechief Rag picks up again afterwards." },
  { id: "papadip", t: "1:51:11", title: "Papa Dip", by: "Turk Murphy’s Jazz Band", how: "room", scene: "Outside. She invites him home, and he says there’s no rush." },
  { title: "Poignant jazz", how: "score", scene: "She drives away." }
]},
{ title: "Hot Rod, then Malibu", img: "brothers", alt: "The Verdusco brothers seen through glass doors at night", cap: "Matt Groove and JB Tadena as the Verdusco brothers", cues: [
  { id: "boogie", t: "1:52:50", title: "Yes Sir, I Can Boogie", by: "Baccara", year: 1977, how: "radio", big: true, scene: "The Verduscos follow Hot Rod from the studio and attack him with a hammer. The song keeps playing on the car radio throughout.", extra: "The score runs underneath, first ominous, then dramatic, then unsettling." },
  { t: "1:55:34", title: "Lively jazz, and a KHJ weather jingle", how: "score", scene: "Morning. Cliff drives to Charlie’s house in Malibu for the money.", note: "WhatSong matches this to the title track. The captions call it “lively jazz music”." },
  { id: "lowdown", t: "1:59:55", title: "Lowdown", by: "Boz Scaggs", year: 1976, how: "radio", scene: "Cliff leaves after the row with Charlie and stops to tell Toni she looks dynamite." },
  { t: "2:00:30", title: "Guns of the Magnificent Seven (Main Title)", by: "Elmer Bernstein", year: 1969, how: "screen", scene: "Gus is asleep in front of the TV. Cliff writes him a note and leaves the money.", note: "WhatSong links the 1960 Magnificent Seven recording. The captions name this 1969 sequel." }
]},
{ title: "Lucy’s El Adobe", drinks: ["kong", "The two cocktails Cliff makes here"], img: "lucys", alt: "Lucy’s El Adobe Cafe at night, with neon signs in the windows", cap: "Lucy’s El Adobe Cafe on Melrose Avenue", cues: [
  { t: "2:02:10", title: "Dramatic orchestral music", how: "score", scene: "Cliff drives to Lucy’s and tells the staff he’s closing up.", note: "WhatSong matches this to the title track." },
  { id: "wannabe", t: "2:02:53", title: "I Wanna Be Loved", by: "Ricky Nelson", year: 1959, how: "radio", scene: "Cliff vacuums the empty bar, while Karen calls KRLA." },
  { id: "violent", t: "2:03:47", title: "Violent Love", by: "Koko Taylor", year: 1972, how: "radio", scene: "Karen’s dedication: “To my daredevil in Marina del Rey, Randy.” It’s still playing when the Verduscos arrive and tell him to turn it off." },
  { id: "yearcat", t: "2:06:34", title: "Year of the Cat", by: "Al Stewart", year: 1976, how: "radio", big: true, scene: "Turned down low. Cliff makes the brothers cocktails, admires their hammer and talks about fighting in the Philippines." },
  { title: "Intense music", how: "score", scene: "Cliff offers shots, then fires the first one." },
  { id: "tightrope", t: "2:12:55", title: "Tightrope", by: "Electric Light Orchestra", year: 1976, how: "radio", big: true, scene: "The fight with Eddie, until the bar is on fire and the title appears.", extra: "Fincher wanted the song to “metastasize”. It was broadcast to old radios and re-recorded until it stuttered and broke up. Reznor and Ross then wrote a hidden layer beneath it, in the same tempo, with choir voices." },
  { id: "toknow", t: "2:15:31", title: "To Know Him Is to Love Him", by: "The Teddy Bears", year: 1958, how: "radio", big: true, scene: "The dedication Cliff made for Gus in the first ten minutes finally gets played. Cliff sits hurt in the burning bar.", extra: "Gus asked which song it was, and Cliff told him he’d have to listen." },
  { id: "lowdown", t: "2:17:50", title: "Lowdown", by: "Boz Scaggs", year: 1976, how: "scene", scene: "The end credits." }
]}
];
