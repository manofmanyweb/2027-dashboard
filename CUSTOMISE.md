# Make it completely yours

You have all the code, and it's yours to change. You don't need to know how to write any: your AI can do it. Pick whichever of these suits you.

- [Change anything with an AI that edits files](#change-anything-with-an-ai-that-edits-files)
- [Change it in a chat](#change-it-in-a-chat)
- [Put it on your own page](#put-it-on-your-own-page)
- [Put your favourite AI around it](#put-your-favourite-ai-around-it)
- [Use it as a tool in another app](#use-it-as-a-tool-in-another-app)

**Before you start:** if you've already filled in a dashboard, open the menu and choose **Save a copy**. On the web page, choose **Save**, then **Download my dashboard**. Afterwards, open your new version, choose **Settings** in the menu and load that file in.

## Change anything with an AI that edits files

This is the best way for big changes. It works with Claude Code, Codex, Cursor and similar apps.

1. [Download the code](https://github.com/manofmanyweb/2027-dashboard/archive/refs/heads/main.zip) and unzip it.
2. Open the folder in your AI app. It needs [Node](https://nodejs.org) 18 or later on your computer.
3. Paste this in, with your own idea at the end:

```
Read AGENTS.md first. This is my 2027 dashboard and I want to change it. Edit the files in code/, run node build.mjs, check it works on a phone and a computer, then tell me what to open. Ask me first if anything is unclear. Here's what I want:
```

Not sure what you want? Have it interview you before it builds anything:

```
Read AGENTS.md first. Interview me one question at a time about my 2027 and what I want to see every day. Show me a short plan of what you'd add, change and take out, and wait for my yes. Then build it, check it works on a phone and a computer, and tell me what to open.
```

Ideas to finish the first one with:

- "Swap the Reading card for one that tracks guitar practice, with a streak."
- "Make it look like a 1970s racing poster, in cream, red and navy."
- "Add a card for my marathon plan with this week's runs and my pace."
- "Add a Family screen with everyone's birthdays, school dates and dinners."
- "Add a Recovery card with my resting heart rate and HRV, filled from my Garmin or Apple Health export on my own device."
- "Take out Money and Sleep, and make the goals twice as big."
- "Translate the whole thing into Spanish, and start the week on Sunday."

## Change it in a chat

For ChatGPT, Claude, Gemini or any chat that takes files.

1. [Download the code](https://github.com/manofmanyweb/2027-dashboard/archive/refs/heads/main.zip) and unzip it.
2. Attach `AGENTS.md`, `code/index.html`, `code/style.css` and `code/app.js`. Leave out the `index.html` in the top folder: the fonts inside make it too long for most chats.
3. Paste this in, with your idea at the end:

```
Read AGENTS.md first. This is my 2027 dashboard. Tell me exactly which file to change, and give me the lines to find and the lines to put in their place. If you need to see another file from its list, ask me for it. Here's what I want:
```

4. Make the changes, then run `node build.mjs` in the folder and open `index.html`.

If you only want new colours, you can skip the build. Open `index.html` in a text editor and find `[data-look=white]`, `[data-look=navy]`, `[data-look=black]` or `[data-look=smoke]`. Each is one line: `--ground` is the background, `--ink` is the text and `--pc` is the cards.

## Put it on your own page

Upload `index.html` to your own site as, say, `2027.html`. Then add it to any page there:

```html
<iframe src="/2027.html" title="My 2027 dashboard" style="width:100%;height:100vh;border:0"></iframe>
```

It works in anything that takes an HTML embed. Three things to know:

- Use your own copy of the file. The one on manofmany.com can't be framed by other sites.
- The plan is saved in each visitor's own browser, so everyone who opens your page gets their own blank dashboard. Yours won't show up on your phone by itself.
- Some browsers clear or block saved data in a frame from a different site, so keep the file on the same site as the page.

## Put your favourite AI around it

`examples/ai-wrapper` is a small working page with the dashboard and a box to ask your AI. It shows you what it wants to change, and nothing happens until you say so.

It works with any AI that accepts the common "chat completions" format. That covers OpenAI and many others, as well as models that run on your own computer through Ollama or LM Studio.

With a model on your own computer, through [Ollama](https://ollama.com):

```
AI_MODEL=your-model node examples/ai-wrapper/server.mjs
```

With a service that needs a key, set these three first, then run the same file. Your AI's help pages list the address and the model names.

```
AI_URL=https://api.openai.com/v1
AI_KEY=your key
AI_MODEL=the model's name
```

Then open http://localhost:2027. Your key stays in the server and never reaches the page. With an online service, your plan goes to that service each time you ask and it may charge you. The example only answers your own computer. If you put it online, add a login first, or anyone could use your key.

### Build your own

A page on the same site as the dashboard can use it directly:

```js
const dashboard = document.querySelector("iframe").contentWindow.my2027;
dashboard.read();    // {today, plan}
dashboard.change([   // {done: [...], notDone: [...]}
  {do: "add_event", title: "Swim", date: "2027-02-02", start: "06:30", weekly: true},
  {do: "add_goal", name: "Learn to sail", by: "September", steps: ["Book a lesson"]}
]);
```

Every change is checked, and the person can undo it. These are all of them:

```
add_goal {name, by: month name, why, steps: []}; remove_goal {name}; add_step {goal, step}; tick_step {goal, step, done}
add_habit {name, days: ["mon"], cue: what they already do that it follows}; remove_habit {name}; tick_habit {name, date, done}
add_event {title, date, start: "18:30", minutes, weekly}, with no start for all day; tick_event {title, date, done}; remove_event {title, date}
add_task {text, project, due, high: true, status: todo, doing or done, note, repeat: day, week, fortnight, month or year, date: the day it was finished}; change_task {task, status, due, high, project, note, repeat, date}, with date when status is done; remove_task {task}
top_three {date, tasks: []}; tick_top {date, task, done}; log_day {date, water: glasses, sleep: hours, move: minutes, km: kilometres run, ridden or swum, pages, mood: 1 to 5, energy: 1 to 5, line}
add_number {name, target}; count {name, add}; add_spend {what, amount, date}; add_note {title, text}; add_thought {text}
set_race {name, date}: what they're training for; set_year {word, wordline, book, budget: a month, water, rest: hours of sleep, move, pages}
```

Each change has "do" and its fields. Dates are YYYY-MM-DD. "done": false unticks.

## Use it as a tool in another app

If your AI app runs local MCP servers, it can read and update your saved file without any of the above. The [README](README.md#use-it-with-your-own-ai) has the steps. The two tools are `read_2027` and `change_2027`, and they take the same changes as the list above.

## Sharing your version

The code is MIT, so you can publish what you make. Please take out the Man of Many name and logos first, and keep the licence files.
