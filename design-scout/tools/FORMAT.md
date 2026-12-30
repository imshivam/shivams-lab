# How data.json works

`design-scout/data.json` is everything the page shows. The scout edits only this file. The code, checks and pictures are looked after separately.

The file holds `updated` (the date of the latest check), `events` and `communities`.

## How an update goes live
1. Edit `design-scout/data.json`.
2. Run `python3 design-scout/tools/check.py --against OLD.json`, where OLD.json is the copy on `main`. Fix whatever it lists.
3. Commit it alone and push to a branch named `claude/design-scout-YYYY-MM-DD`.
4. The "Design scout" workflow checks it again, fetches the pictures, commits to `main` and removes the branch. The page follows a minute or two later.

## An event
| Field | Meaning |
|---|---|
| `id` | short name in lower case with dashes. Never changes |
| `kind` | `london`, or `world` for big conferences and festivals anywhere, including London |
| `found` | the date it was added. Never changes |
| `title` | the event's name, without the date |
| `tags` | 1 to 3: what it is, what it's about, then Free, Online or the region. See `tags.json` |
| `url` | the official page where you book |
| `lede` | one or two plain sentences: what happens there and who it's for |
| `start`, `end` | `2027-01-21T18:00`, or `2027-01-21` when there is no time. Always London time for London events |
| `when` | `Thu 21 Jan, 6pm to 8:30pm, Place, Area.` For several days: `Wed 10 to Thu 11 Nov, City.` For something open now: `Until Sun 7 Feb, Place, Area.` |
| `place`, `map` | the place exactly as written in `when`, and what to search for on a map. Both or neither |
| `status` | `on sale`, `sold out`, `check` (couldn't confirm) or `soon` (not on sale yet) |
| `price` | the price now, without a full stop: `£129`, `€430 + VAT`, `Free` |
| `deadline` | the last day of the price now, only when the organiser gives it |
| `then` | the price after that, only when the organiser gives it |
| `facts` | up to 3 pairs, `["Speakers", "Amy Hupe and Diego González."]`. Links are written `[words](https://address)` |
| `community` | the id of the community that runs it, if it's in the list |
| `site` | the name of the organiser, shown as the picture's credit |
| `order` | 1 to 3, for the best new London finds of the day. They are shown large while `found` equals `updated` |
| `photoFrom` | another official page, or a direct picture link, when `url` has no good picture |
| `pos` | which part of the picture to keep in view, such as `50% 20%` |

## A community
| Field | Meaning |
|---|---|
| `id`, `found`, `tags`, `site`, `photoFrom`, `pos` | as above. Tags are free here |
| `name`, `url` | its name, and the page where you join or follow |
| `what` | one or two plain sentences |
| `join` | how to join, without a full stop: `Follow on Luma` |
| `cost` | `Free`, `Often free`, `£45 a year` |
| `last` | the date of its last meetup |
| `next` | the id of its next event in `events` |
| `state` | `active`, or `quiet` after about six months with nothing |
| `note` | one short line, only when needed |

## Rules
- Nothing is ever removed. A cancelled event becomes `sold out` with a fact saying it was cancelled. Past events fold away by themselves.
- The file is public. Nothing personal goes in it, and no private or tracking links.
- Plain English, no hype. Only what the official page says.
- `missing.json` lists entries with no picture. Give those a `photoFrom` if an official page has a real one.
