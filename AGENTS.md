# For AI assistants changing this dashboard

This is one person's dashboard for 2027: plain HTML, CSS and JavaScript, no framework and no server. The person asking may not write code. Make the change, build it, and tell them in plain words what to open and what to look at.

## How to work

1. Edit the files in `code/`. **Never edit `index.html` in the top folder:** it is built, and your change would be lost.
2. Run `node build.mjs`. It writes `index.html`. There is nothing to install.
3. Open `index.html` in a browser and check your change in light and dark, and at phone width. Add `?date=2027-06-14` to the address to see another day, and `&view=week` to open a screen.
4. Check the browser console has no errors.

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
