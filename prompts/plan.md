# Plan an item before building

*After Dan Romero's [plan prompt](https://danromero.org/prompts/plan).*

> Plan <<ITEM-ID>> before writing any code. Read its item file, the specs,
> ADRs and lessons it touches, and the code it will change. Then add a
> `- Plan:` section to the item with:
>
> - **Decided:** every open question with its answer and who decided it.
>   Where it's my call, give your pick and a one-line reason, and mark it
>   "agent's pick, awaiting OWNER_NAME".
> - **Not doing:** what's left out on purpose.
> - **Steps:** each step ships on its own, names the files it owns, and has
>   its own Done when that anyone can check. Split steps by file ownership so
>   sessions can take steps that don't share files in parallel.
>
> Then cold-read it: hand only the item file to a fresh agent (a subagent or
> a new session, with no other context) and ask it to list every question it
> would need answered before starting step 1. Fix the plan and repeat until
> it has none. Record the date of the clean cold read in the plan.
>
> Commit the item, then stop and show me the Decided list and the steps. No
> code until I say go.
