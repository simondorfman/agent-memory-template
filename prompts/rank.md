# Re-rank NEXT.md and report

*After Dan Romero's [proceed prompt](https://danromero.org/prompts/proceed).*

> Bring `docs/NEXT.md` up to date:
>
> 1. Delete rows whose work is finished, and close their items
>    (`python3 Scripts/backlog.py done ID`).
> 2. Re-rank what's left: the most valuable thing that can happen now goes
>    on top. Correct each row's who (You, Agent, Agent + device) and its
>    Ready or "Waits on: …". Keep the format in `docs/work/README.md`: one
>    unnumbered line per row, plain text.
> 3. If nothing near the top is Ready for an agent, suggest up to three items
>    from `docs/work/ideas/` to promote, each with its first step. Don't
>    promote them yourself.
> 4. Update the header row with today's date and "ranked by <agent>, not yet
>    reviewed". Run `python3 Scripts/backlog.py lint`, then commit.
>
> Report in a few lines: what changed in the ranking and why, then every open
> decision that's mine, each with your pick and a one-line reason.

## Every so often: the sweep

Items get built and never closed: the code lands, the commit names the item,
and the file sits in `docs/work/` forever, making the list look longer and
staler than it is. Every few weeks, add this:

> Sweep: for each item in `docs/work/`, check its Done when against the code
> and `git log --grep=<ID>`. If it's built, close it with
> `backlog.py done ID --note "<one line: what shows it's done>"`. If nobody
> has touched it in months and it isn't in NEXT.md, park it
> (`backlog.py park ID`). List anything you're unsure of instead of guessing.
> One commit for the sweep, with the count of closed and parked items.

The first sweep of a six-month-old project closed 17 items.
