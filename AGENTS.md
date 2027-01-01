# For AI assistants changing this dashboard

This is one person's dashboard for 2027: plain HTML, CSS and JavaScript, no framework and no server. The person asking may not write code. Make the change, build it, and tell them in plain words what to open and what to look at.

## How to work

1. Edit the files in `code/`. **Never edit `index.html` in the top folder:** it is built, and your change would be lost.
2. Run `node build.mjs`. It writes `index.html`. There is nothing to install.
3. Open `index.html` in a browser and check your change in light and dark, and at phone width. Add `?date=2027-06-14` to the address to see another day, and `&view=week` to open a screen.
4. Check the browser console has no errors.

## If they ask to be interviewed first

Ask one question at a time, and wait for each answer: what they want finished by December, what they keep putting off, what a normal week looks like, what they want to see first each morning, which screens they'd never use, what they already track and where, and how it should look. Push back if they pick too much. Then show a short plan of what you'd add, change and take out. Build nothing until they say yes.

## If they want their health data in it

Garmin, Strava, Apple Health, Google Health and Fitbit all have their own exports. Sleep, workout minutes and distance already have a place: each day in the plan has `sleep` in hours, `move` in minutes and `km`. `skills/my-2027/SKILL.md` says how to add them up. For anything else, such as heart rate, add the field to `clean()` and build a card for it. Read the file in the browser and keep only the daily figures. Never upload it, and never ask for or store a login or an API key.

## Where things are

| File | What it does |
|---|---|
| `code/index.html` | The page: the seven screens, their cards and the pop-up boxes |
| `code/style.css` | All the styling. The four looks are the lines starting `:root` and `[data-look=` |
| `code/app.js` | Loading and saving, Today, Week, Goals, Year, settings and Save |
| `code/tiles.js` | The Widgets screen |
| `code/tasks.js` | The task board |
| `code/cal.js` | Calendar files, and the steps for connecting an AI |
| `code/live.js`, `code/glass.js` | Charts, moving type and the glass effect |
| `code/objects.js` | The water glass, the sleep dial, the lap of towers, and the chips that show what your words will become |
| `code/nudge.js` | Reminders and shareable pictures |
| `code/talk.js`, `code/says.js`, `code/train.js` | Typing it how you'd say it, what the year says, training |
| `code/asks.js` | Every change an AI can make to a plan, and the checks on each |
| `code/bridge.js` | `window.my2027`, for a page that holds the dashboard in a frame |
| `code/assets/goals` | The built-in goal pictures, as grey 16 to 9 WebP files. Their names are listed in `PIC_NAMES` in `app.js` |
| `code/settings.json` | The starting photos and stories |
| `code/assets/` | Fonts and logos |

`build.mjs` joins the scripts into one, so they share names. Search all of `code/` before you add a function or a class.

## Rules

- **Keep their data safe.** The plan is in the browser's local storage under `mom-2027`. `clean()` in `app.js` checks everything that is loaded and drops any field it doesn't know, so a new field needs adding there and to the starting plan just above it. Never rename or remove a field that exists.
- Suggest they open the menu and choose **Save a copy** before they switch to a new version. They can load that file back in from **Settings**.
- Call `commit()` after changing `plan`. It saves and redraws.
- Build elements with `el()` and set words with `textContent`. Never put what someone typed into `innerHTML`.
- Never put an API key in these files. Anyone who gets the file gets the key. `examples/ai-wrapper` shows how to keep it on a server.
- Don't add trackers or send the plan anywhere unless the person asks for it.
- Respect `prefers-reduced-motion`, keep buttons at least 44px high on a phone, and keep text readable in all four looks.
- The Man of Many name and logos aren't covered by the MIT licence. If the person will publish their version, replace the logos in `code/assets/` and the name in the page.
