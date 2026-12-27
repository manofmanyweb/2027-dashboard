// ---- For your own page or tool ----
/**
 * window.my2027, for a page of yours that holds the dashboard in a frame from the same address. Other sites can't reach it.
 * read() gives the plan without its photos. change(list) takes the changes listed in CUSTOMISE.md, checks each one, and can be undone.
 */
window.my2027 = {
  read() {
    if (gated()) throw new Error("Set up the dashboard first.");
    const {board, asked, id, ...rest} = structuredClone(plan); return {today: iso(today()), plan: {...rest, goals: rest.goals.map(({pic, ...g}) => g), photos: board.length}};
  },
  change(list) {
    if (gated()) throw new Error("Set up the dashboard first.");
    if (!Array.isArray(list) || !list.length || list.length > 60) throw new Error("Send a list of 1 to 60 changes.");
    const old = structuredClone(plan), done = [], notDone = []; let next = structuredClone(plan);
    for (const a of list) { const p = structuredClone(next); try { done.push(applyAsk(p, a)); next = p; } catch (e) { notDone.push(`${a?.do || "change"}: ${e.message}`); } }
    if (done.length) { plan = clean(next); commit(); toast(`Your AI made ${plural(done.length, "change")}`, () => { plan = old; commit(); }); }
    return {done, notDone};
  }
};
