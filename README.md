# Better Jira

A [Tampermonkey](https://www.tampermonkey.net/) userscript that calms the Jira issue view and dashboards: fields in two columns, empty ones out of the way, and content on cards instead of one long strip of grey text.

- **Two columns, by what each field is:** text fields down the left at 70% of the width, dropdowns, multiple choices and dates down the right. A dropdown holding one word and a paragraph holding one word look identical on screen and belong in different places.
- **Empty fields** are hidden, with a button in the top bar saying how many and bringing them back in one click. **Fix versions** stays visible even when empty, because an empty one is the point: it says the ticket still needs planning.
- **Labels and values** no longer look identical. Jira draws both at the same size, weight and colour; labels are now smaller, bolder and terracotta, so the content reads first.
- **Written-out fields** — description, actual behaviour, expected outcome and the like — sit together in a warm panel with a terracotta edge, at a readable line length rather than the full width of the window.
- **Depth:** a dark backdrop far behind, the ticket on a platform lifted off it, and the dropdown column recessed into that platform.
- **Theme:** light, dark, follow the Mac, or leave Jira's own setting alone. This changes **Jira itself**, not only this script's additions, and Jira keeps it.
- **Less noise:** Agents, Improve Change Request, Summarise work item, Ask Rovo, the Agent sessions panel and the floating Rovo button are hidden.
- **Dashboards** get the same treatment: gadgets become cards on the backdrop. Gadgets named in `COLLAPSE_ON_LOAD`, at the top of the script, start closed — Jira forgets a collapsed gadget on every reload, so the script closes them for you. Open one by hand and it stays open.
- **One control** in Jira's own top bar, beside the Jira logo, so it takes a slot there rather than covering anything. Everything is written out in its menu; nothing relies on an icon you would have to learn.
- **All of it off** in one click, for comparing against plain Jira. Also `Alt+Shift+B`. `Alt+Shift+J` hides the sidebar.

The script never changes a ticket: everything here is presentation. The one feature that moves parts of the page — the two columns — records where each field came from, so turning the script off hands the page back exactly as Jira built it, and if the page ever throws the kind of error a moved element can cause, that feature undoes itself and says so. Your choices are remembered in your own browser and go nowhere else. Pages it has nothing to say about are left alone rather than half-styled.

## Install

1. Install the [Tampermonkey](https://www.tampermonkey.net/) browser extension.
2. Open the [raw script file](https://raw.githubusercontent.com/Miche-Miche-Miche/Better-Jira/main/Better_Jira.user.js) and select **Install**.

Updates install automatically from the same file.

## How it survives Jira's updates

Jira's CSS class names are generated afresh on each deploy, so this script never uses them. Every selector keys off Jira's own `data-testid` attributes, and the colours come from its `--ds-*` design tokens — which is also how the theme switch turns the whole of Jira rather than just these additions. If a future Jira release does move the furniture, the control says so in plain words instead of quietly doing nothing.
