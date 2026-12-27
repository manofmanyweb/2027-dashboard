# Make your own 2027 dashboard

A free dashboard from [Man of Many](https://manofmany.com). Put your name on it, pick your colours, and track your goals, habits, water and sleep in one place.

![The dashboard on 13 May](screenshot.png)

## Use it

Download `index.html` and open it in any browser. There is nothing to install and no account.

- **Today:** your top three, a schedule, habits, water, sleep, photos of what it's all for, and one line about the day. The sky catches fire as you get things done. Unfinished tasks carry over to tomorrow.
- **Type it how you’d say it:** "Lifted weights, dentist moved to 3, had two waters" ticks, moves and logs in one go, with undo.
- **Rough day?** One tap shrinks today to three small things and keeps your runs.
- **Training:** count down to a race and see eight weeks of distance or time.
- **Reminders:** put your bookings, due dates and a daily check-in in your own calendar.
- **Widgets:** small tiles you can tap, resize and rearrange, made for a phone. Each habit gets its own, with the last 13 weeks and a button to mark it done.
- **Week:** a timetable from 6am to 10pm. Type "Gym every Monday 6:30am" or drag a block to move it. Then a review that rates six parts of your life.
- **Tasks:** a board with To do, Doing and Done. Type "Send the deck Friday #Launch !" and it's filed in a project, dated and marked high priority. Drag cards, or see everything by date. What's due shows on Today and in your week.
- **Calendar:** bring in a file from Google, Apple or Outlook, or send your week the other way.
- **Goals:** write down why it matters, break it into steps and watch its ring fill. Each goal gets a picture in your theme's colours, or your own photo, and it colours in as you finish steps. Count up to four numbers for the year.
- **Year:** every day shaded by how much you got done, with totals and best runs for each habit and your average sleep. Save it as a picture for a Story.
- **Three kinds of lettering, four looks and any colour:** wide, tall or dots, on white, navy, black or smoke, with one tap between light and dark. Charts can burn like fire or match your colour.

On a phone it works best from the web page, [manofmany.com/2027-dashboard](https://manofmany.com/2027-dashboard), added to your Home Screen.

## Make it yours

Open the menu and choose **Settings** to set your name, colours, habits, water target and numbers.

To change anything else, give the code to your AI and tell it what you want. **[CUSTOMISE.md](CUSTOMISE.md)** has the steps and the words to paste, whichever AI you use. It also covers putting the dashboard on your own page, and wrapping your favourite AI around it.

The readable code is in `code/`, and `node build.mjs` turns it back into `index.html`. Add `?date=2027-06-14` to the address to see any day of the year.

## Use it with your own AI

Your assistant works on your saved file, on your computer. First save a copy: on the web page, choose **Save**, then **Download my dashboard**. If you already have the file, open the menu and choose **Save a copy**. Leave the file in Downloads, Documents or on your Desktop. Then ask for things like "Plan my 2027 with me", "Add a swim every Tuesday at 6:30am" or "How did my week go?"

**Claude Code**, which installs the skill and the connector together:

```
claude plugin marketplace add manofmanyweb/2027-dashboard
claude plugin install my-2027@man-of-many
```

**Claude on your computer:** download [my-2027.mcpb](https://github.com/manofmanyweb/2027-dashboard/raw/main/downloads/my-2027.mcpb) and open it.

**Claude in a browser:** download [my-2027.zip](https://github.com/manofmanyweb/2027-dashboard/raw/main/downloads/my-2027.zip), leave it zipped and upload it in Claude under Customize, then Skills. Code execution has to be on. Attach your dashboard file to the chat.

**Codex:** clone this repo, then copy `skills/my-2027` into `~/.agents/skills/`.

**Any app that runs local MCP servers:** point it at the script. It needs Node 18 or later, and nothing else.

```json
{"mcpServers": {"my-2027": {"command": "node", "args": ["/path/to/skills/my-2027/scripts/2027.mjs", "--folder", "/path/to/your/folder"]}}}
```

**ChatGPT, Gemini and anything else:** open the menu, choose **Settings**, then **Copy the prompt**. It interviews you about your year, and you paste its plan back in.

Changes wait inside the file and are merged in when you open or reload it, so nothing you ticked off since your last save is lost. Save it again afterwards to keep one up-to-date copy.

### Gmail and Google Calendar

Your saved dashboard has no Google sign-in. If your assistant can already read your email and calendar, as Claude can once you connect them, ask it: "Look through my Gmail and Google Calendar for the next two weeks. Show me what belongs in my 2027 dashboard, then add what I pick." It shows you a list first, and is told never to send, change or answer anything.

If there's more than one person's dashboard in the folder, the connector asks which is yours.

## Your data

Your plan is saved in your browser, on your device. We can't see it, and there is no tracking or cookies in the file. The connector makes no network calls. If you use an AI, what it reads goes to that AI's maker under their terms. Browsers can clear saved data, so choose **Save a copy** from the menu now and then. It downloads your dashboard as one file with everything in it, and you can load that file back in from **Settings**. Photos and stories load from manofmany.com, so offline you get the words without the pictures.

## Licence

The code is MIT (`LICENSE`). The Man of Many name and logos are trade marks and are not part of that licence, so take them out of anything you publish yourself. Photos are linked, not included, and belong to their owners. The typefaces are Hanken Grotesk (`LICENSE-font.txt`) and renamed, cut-down headline faces (`LICENSE-font-tall.txt`, `LICENSE-font-wide.txt` and `LICENSE-font-dots.txt`), all under the SIL Open Font License.

---

Like it? [The newsletter](https://manofmany.com/newsletter) is free too.
