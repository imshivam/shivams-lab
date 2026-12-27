// Asks Claude for a new piece. Only works when the page is opened inside Claude.
{
const SVG = (w, h) => `Reply with only one complete SVG, starting <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">. Between 25 and 60 separate shapes, drawn back to front so it makes sense when they appear one at a time. Attributes only: no <style>, <image>, <foreignObject>, <script>, <use>, animation or links. A background shape covers the whole canvas.`;
const CODE = `Reply with only the body of this JavaScript function, no wrapper and no explanation:
function frame(c, w, h, t, dt, p, s, k)
It runs once per screen refresh. c is a CanvasRenderingContext2D that is already cleared, w and h are the size in pixels (it may be a tall phone or a wide laptop, so place everything relative to w and h), t is seconds since the start, dt is seconds since the last frame, p is the pointer {x, y, down, tap} (tap is true for one frame), s is an empty object that is kept between frames.
Plain canvas drawing only. No network, no images, no DOM, no timers, no libraries, no endless loops. Under 90 lines.`;
const ASK = {
  drawing: () => `Make a drawing. Give it one clear subject, depth from back to front, one light direction and a bold limited palette. ${SVG(800, 600)}`,
  poster: o => `Make a poster in this style: ${{ swiss: "Swiss: a strict grid, one huge geometric form, few colours, big Helvetica", punk: "punk: cut-out letters at odd angles, clashing colours, loud", quiet: "quiet: almost empty, one small detail, a short line of serif type" }[o]}. Write a short original line for it, and keep every letter inside the poster and off other letters. Fonts: only Helvetica, Georgia, Impact or Courier New. ${SVG(600, 800)}`,
  writing: o => `Write ${{ haiku: "a haiku, 5, 7 and 5 syllables; count them", verse: "a rhyming poem of eight lines in two verses, with a steady beat", story: "the opening of a short story, under 90 words, in two paragraphs", scene: "a very short film scene with two or three people, under 80 words" }[o]}. Be specific and concrete. Avoid clichés, and don't explain the feeling. Reply with only JSON: {"title": string or "", "lines": [string, ...]}. Each line of verse, paragraph or line of dialogue is one string, and "" is a gap.`,
  music: () => `Write a short piece of music that loops. Reply with only JSON: {"bpm": 50 to 160, "root": MIDI note 52 to 64, "mood": "bright" | "wistful" | "dark", "beats": 16 or 32, "tracks": [{"name": short word, "sound": "pad" | "bass" | "pluck" | "bell" | "lead" | "kick" | "snare" | "hat" | "wave", "oct": octave shift -2 to 1, "notes": [[beat, step, length in beats, loudness 0 to 1], ...]}]}.
"step" is a step of the seven-note scale, where 0 is the root, 7 is an octave up and -1 is the note below. Drums and "wave" (a wash of noise) use step 0. Use 4 to 6 tracks and at most 120 notes. Bass sits at oct -2 or -1. Give it a melody someone could hum, chords that move, and some silence.`,
  motion: () => `Make a moving picture that loops or keeps going without repeating too obviously. k runs from 0 to 2 and sets how strong or how much of the effect there is; 1 is normal. ${CODE}`,
  game: () => `Make a tiny game played with only the pointer, on a phone or a laptop. It can be understood in five seconds, says how to play in one short line until the first point, shows the score, gets slowly harder, ends, and starts again on a tap. Ignore k. ${CODE}`,
  space: () => `Build a 3D scene from simple solids. Reply with only JSON: {"sky": [top hex, bottom hex], "objects": [{"shape": "box" | "sphere" | "cylinder" | "cone" | "torus", "size": [...], "pos": [x, y, z], "rot": [degrees x, y, z], "color": hex, "opacity": optional 0 to 1, "glow": optional true, "squash": optional height scale for spheres, "move": optional "bob" | "sway" | "spin"}]}.
size is [width, height, depth] for a box, [radius] for a sphere, [top radius, bottom radius, height] for a cylinder, [radius, height] for a cone, [radius, thickness] for a torus. pos is the centre, y is up. Use 20 to 45 objects within 8 units of the middle. Work out the positions so that things rest on each other and nothing floats by accident. List them in the order you would build them.`,
  screen: () => `Design one phone screen for an app about this idea, 390 pixels wide and 780 tall. It should do one job well, with realistic content and one main button that does something when pressed. It must also hold up at 320 and 700 pixels wide. Reply with only an HTML fragment: a <style>, one root <div class="app"> with min-height 780px, and a small <script> if needed. Draw any pictures as inline SVG or CSS. No links, no outside files, no fonts to load, no emoji.`,
};
const say = {
  not_granted: "Claude isn't allowed to run on this page. Open the page again to be asked once more.",
  sampling_disabled: "Claude isn't available on this account.",
  rate_limited: "You've reached a limit for now. Try again in a while.",
  session_expired: "Sign in to Claude again, then try once more.",
  refused: "Claude didn't want to make that one. Try wording it differently.",
  invalid_json: "That one came back broken. Try again.",
};
const num = (v, lo, hi, or) => Number.isFinite(+v) && v !== null ? Math.min(hi, Math.max(lo, +v)) : or;
const hex = (v, or) => /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(v) ? v : or;
const pick = (v, list) => list.includes(v) ? v : list[0];
const bad = m => { throw { plain: m }; };
const CLEAN = {
  text(d) { const lines = (Array.isArray(d?.lines) ? d.lines : []).map(String).slice(0, 60); return lines.length ? { title: String(d.title || ""), lines } : bad("Nothing came back. Try again."); },
  music(d) {
    const beats = num(d?.beats, 4, 64, 16);
    const tracks = (Array.isArray(d?.tracks) ? d.tracks : []).slice(0, 8).map(t => ({ name: String(t.name || "Part").slice(0, 16), sound: pick(t.sound, ["pluck", "pad", "bass", "bell", "lead", "kick", "snare", "hat", "wave"]), oct: Math.round(num(t.oct, -3, 2, 0)),
      notes: (Array.isArray(t.notes) ? t.notes : []).filter(n => Array.isArray(n) && +n[0] >= 0 && +n[0] < beats).slice(0, 200).map(n => [+n[0], Math.round(num(n[1], -14, 21, 0)), num(n[2], .05, 16, .5), num(n[3], 0, 1, .6)]) })).filter(t => t.notes.length);
    return tracks.length ? { bpm: Math.round(num(d.bpm, 40, 200, 100)), root: Math.round(num(d.root, 40, 72, 60)), mood: pick(d.mood, ["bright", "wistful", "dark"]), beats, tracks } : bad("No notes came back. Try again.");
  },
  space(d) {
    const xyz = (a, lo, hi) => [0, 1, 2].map(i => num(a?.[i], lo, hi, 0));
    const objects = (Array.isArray(d?.objects) ? d.objects : []).slice(0, 120).map(o => ({ shape: pick(o.shape, ["box", "sphere", "cylinder", "cone", "torus"]), size: (Array.isArray(o.size) && o.size.length ? o.size : [1]).slice(0, 3).map(v => num(v, 0, 40, 1)), pos: xyz(o.pos, -30, 30), rot: xyz(o.rot, -720, 720), color: hex(o.color, "#cccccc"),
      ...(o.opacity != null && { opacity: num(o.opacity, .05, 1, 1) }), ...(o.glow === true && { glow: true }), ...(o.squash != null && { squash: num(o.squash, .05, 5, 1) }), ...(["bob", "sway", "spin"].includes(o.move) && { move: o.move }) }));
    return objects.length ? { sky: [hex(d.sky?.[0], "#9cc9ea"), hex(d.sky?.[1], "#f3efe6")], objects } : bad("Nothing came back. Try again.");
  },
  svg(t) { const m = t.match(/<svg[\s\S]*<\/svg>/i); if (!m) bad("The picture didn't finish. Try again."); try { Stage.parts("svg", m[0]); } catch (e) { bad(e.message + " Try again."); } return m[0]; },
  code(t) { return (t.match(/```\w*\n([\s\S]*?)```/)?.[1] ?? t).trim().replace(/^function\s+frame\s*\([^)]*\)\s*\{([\s\S]*)\}\s*;?$/, "$1"); },
  html(t) { const x = (t.match(/```\w*\n([\s\S]*?)```/)?.[1] ?? t).trim(); return x.includes("<") ? x.slice(x.indexOf("<")) : bad("The screen didn't finish. Try again."); },
};
let sample = null;
window.Live = {
  ready: (async () => { try { sample = await window.claude?.use?.("sample") ?? null; } catch {} return !!sample; })(),
  async make({ craft, kind, opt, idea, before, change, signal, onText }) {
    let q = `${ASK[craft](opt)}\n\nThe idea: ${JSON.stringify(idea)}`;
    if (before) q += `\n\nHere is the version so far:\n${typeof before === "string" ? before : JSON.stringify(before)}\n\nChange it like this, and keep the rest as it is: ${JSON.stringify(change)}\nReply with the whole new version in the same format.`;
    const o = { signal, cache: false, onText: ({ text }) => onText(text.length) };
    try {
      if (["text", "music", "space"].includes(kind)) return CLEAN[kind](await sample.json(q, o));
      const { text, truncated } = await sample(q, o);
      if (truncated) bad("It ran out of room before finishing. Ask for something simpler.");
      return CLEAN[kind](text);
    } catch (e) {
      if (e?.code === "cancelled") return null;
      throw new Error(e?.plain || say[e?.code] || "Something went wrong on the way. Try again.");
    }
  },
};
}
