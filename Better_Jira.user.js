// ==UserScript==
// @name         Better Jira
// @namespace    local.atlassian.better-jira
// @version      0.18.2
// @description  Calms the Jira issue view and dashboards: fields in two columns, empty ones hidden, content on cards, and a light or dark theme that turns the whole of Jira.
// @author       Miche
// @homepageURL  https://github.com/Miche-Miche-Miche/Better-Jira
// @match        https://*.atlassian.net/browse/*
// @match        https://*.atlassian.net/jira/*
// @icon         https://images.icon-icons.com/2699/PNG/512/atlassian_logo_icon_171000.png
// @updateURL    https://raw.githubusercontent.com/Miche-Miche-Miche/Better-Jira/main/Better_Jira.user.js
// @downloadURL  https://raw.githubusercontent.com/Miche-Miche-Miche/Better-Jira/main/Better_Jira.user.js
// @grant        none
// @run-at       document-idle
// ==/UserScript==
/*
Better Jira: the issue view, easier on the eyes.

The problem it fixes: Jira draws a field's label and its value at exactly the
same size, weight and colour, so nothing stands out; roughly half the fields
on a busy ticket are empty but take up as much room as the filled ones; and a
long description runs the full width of the window, far past a comfortable
reading line.

What it does, each switchable from the panel (the small button at the bottom
left):
- Quiet: labels become smaller, lighter and bolder than their values, so you
  read the content first. Each field gets a hairline rule under it.
- Empty fields: dimmed right down, or hidden entirely, with the count shown in
  the panel.
- Cards: the page behind the ticket turns a darker, muted grey and the content
  sits on white cards, so each block reads as its own thing. The main column
  keeps a hairline border and a soft shadow; the right column has no lines at
  all and is told apart by its white panels and the space between them. Written-out fields (description and the like) get a terracotta
  spine down their left edge; the sticky header gets a proper bar.
- Theme: light, dark, follow the Mac, or leave Jira's own setting alone, which
  is what it does until you choose otherwise. This sets Jira's own colour mode,
  so Jira itself goes dark, not merely this script's additions - and Jira
  remembers the choice, on every page and every machine you sign in from.
- One button turns the whole thing on or off, for comparing against plain Jira.
  Off removes every class, so Jira is left exactly as it was. Also Alt+Shift+B.
- Empty fields are hidden from the start. The button at the bottom left says
  how many there are and shows them again in one click.
- The Agent sessions panel ("Uses AI. Verify results.", "Start work") is hidden.
- Columns: the field list is laid out in columns instead of one long strip,
  each column as wide as the longest value needs, so a one-word answer stops
  occupying half the window. Paragraph fields and wide rows of tags still take
  the full width. The three small icon buttons under the title move up to the
  empty space at the right of the breadcrumb line, which also buys back a row
  of vertical space.
- Readable: long text is capped at about 72 characters a line with roomier
  line spacing.
- Focus: hides Jira's left sidebar.

How it keeps working: every selector uses Jira's own `data-testid` attributes
and its `--ds-*` design tokens, never its class names, which are machine
generated and change on any deploy. Using the tokens also means the colours
follow Jira's own light and dark themes. If a Jira release ever moves the
furniture, the panel says so in plain words instead of quietly doing nothing.

It never writes to the ticket: everything here is presentation only. Your
choices are remembered in this browser (localStorage, key "better-jira").

Maintainers: bump @version on every change or Tampermonkey will not update,
and keep this note and the changelog below current.

Changelog
- 0.18.2 - the menu shows which version is running. GitHub serves raw files with
  a five-minute cache, so installing straight after an upload fetches the
  previous one - which is exactly what happened on 18 December: a fault was
  reported against v0.18.1 while v0.17.0 was still running, and the hunt nearly
  went looking for a bug in code that was not on the page. The version is now
  readable at a glance instead of having to be worked out from which features
  are present.
  Maintainers: VERSION just below the header has to be bumped with @version.
- 0.18.1 - the two zones are only ever built from the field list in the MAIN
  column. On a ticket with no custom field panel - DLPS-152, say - the fields
  live in the narrow right-hand context column instead, and "the container with
  the most fields" found that: a 223px column, split into two zones of 223px
  stacked on top of each other. Splitting the context column was never the
  intent; it has its own treatment. Such a ticket now gets Jira's own field
  layout with the colours and cards over it, and no zones at all.
  Found by the regression check for 0.18.0 rather than by the popup that
  prompted it - the width guard was quietly masking it by stacking.
- 0.18.0 - the two columns only happen where there is room for them. Opening a
  ticket as a popup from a board gives the field list about 286px, and splitting
  that 70/30 produced two useless slivers - measured at 172px and 74px, which is
  why a date wrapped one character per line and "Due date" sat in a 58px box.
  Below 700px the two zones stack instead: the written panel first, the
  dropdowns under it. The panel and the colours stay; only the side-by-side
  goes. 700px is not a round number picked for looks - a field needs about 620px
  for its label and its widest value, measured on a real ticket back in v0.2.0.
- 0.17.0 - the icon buttons move to the far right of the breadcrumb line instead
  of sitting just after the ticket key. Jira's own Copy link icon appears there
  on hover - measured at x=541-561 with these buttons starting at x=595, so they
  were 34px from a control Michele uses constantly, with 770px of empty space
  further right going spare. They now hang off the right-hand end of the header
  row, which is the full width of the card.
- 0.16.0 - gadgets named in COLLAPSE_ON_LOAD start closed on a dashboard, which
  Jira will not do by itself: collapsing one by hand holds until the next reload
  and then it is back (checked - 2961px, 72px after collapsing, 2961px again
  after a reload). To add another, put its title in that list near the top.
  It collapses each named gadget once per page load and never again, so opening
  one by hand is not undone a moment later. The title is noted as handled
  *before* the click, not after, because the click makes Jira re-render and a
  second click would open it straight back up.
- 0.15.1 - Jira's own bar, sidebar and page are painted with the backdrop only on
  the pages this script actually handles - a ticket or a dashboard. It matches
  all of /jira/*, so on every other kind of page (for-you, boards, backlogs,
  filters, plans) it was painting the chrome and nothing else, leaving the bar in
  the backdrop colour against Jira's white content: the same half a treatment the
  dashboard had, on page types nobody had looked at. Confirmed on /jira/for-you
  before the fix - nav rgb(216,210,200) against content rgb(255,255,255) - and
  gone after. Fixing it by page rather than page type means the rest of /jira/*
  needs no enumerating: anything this script does not handle is left as Jira
  built it.
- 0.15.0 - dashboards. This script already ran there, because it matches all of
  /jira/*, and the result was half a treatment: Jira's bar and body took the
  backdrop while the dashboard's own sheet stayed white, so the two met in the
  same tonal step that was fixed for the ticket view. The sheet now goes
  transparent and the gadgets become cards on the backdrop, which is the same
  model as the ticket - backdrop behind, cards standing off it.
  The page sheet and a gadget card are both plain divs with nothing to aim at,
  so they are told apart by which one holds a gadget: the innermost painted
  element above a gadget's own markup is that gadget's card, and a painted
  element that merely contains cards is the sheet behind them.
  Also: the control used to read "Jira has changed" on any page without issue
  fields, which on a dashboard was simply wrong - Jira had not changed, it was
  another kind of page. It now knows which page it is on and says so.
- 0.14.2 - the right-hand column started 20px lower than the left. Jira gives
  that column 20px of padding at the top and the left column none, which was
  invisible while both were plain and obvious once each held a card with a top
  edge. Both columns now start level, 16px under the bar.
- 0.14.1 - the line across the top was a tonal step, not a border: Jira's top
  bar is painted #1F1F21 and the backdrop behind the ticket #16181C, so the two
  met in a clean horizontal edge the width of the window. The bar, the sidebar
  and the page behind them now take the backdrop colour, so everything that is
  not content is one tone and the cards are the only things standing off it.
- 0.14.0 - the watch, share and more-actions buttons get a card of their own at
  the top of the right column, the full width of it, with the buttons to the
  right. They were sitting in a bare strip that hung 24px outside the column's
  left edge on a negative margin, which is what broke the line.
- 0.13.1 - the walk up from each panel title stopped one step short of the div
  that paints it, so 0.13.0's fix tagged nothing at all and the dark bar stayed
  exactly where it was. It climbs further now. Measured: the painted div is the
  sixth element above the title and the loop ran five.
  The band across the top of the right column was Jira's watchers bar, which
  0.12.0 had painted in the platform colour so it would stop being see-through
  while it was sticky. Nothing is sticky since 0.13.0, so it is transparent
  again and the band is gone.
- 0.13.0 - the panel titles no longer float over the column. Each one was
  position:sticky at z-index 95, so scrolling slid the content up behind the
  title - which is the "weird stuff", and the same for Jira's watchers bar
  above it. Both sit still now.
  The dark bar behind each panel title is gone too. It is a plain div with no
  attribute to aim at, painted in Jira's own surface colour inside a panel of a
  different colour, so it is found by walking up from the title and cleared -
  one colour per card, as asked twice now.
  Fix versions stays visible even when empty: it says what is planned and what
  still needs planning, so hiding it loses the thing worth seeing.
  Show/hide empty fields is its own button in the bar, beside the theme button.
- 0.12.0 - the controls now sit in Jira's own top bar, in the flex group beside
  the Jira logo, so they claim a slot and the bar's other items lay out around
  them instead of being covered. One button rather than four: it carries the
  script's mark and a small sign of the theme in force, and opens a menu holding
  everything. Four icon-only circles were the other option and were turned down
  on purpose - "hide empty fields" and "theme" have no icon anybody would read
  correctly, so they would have to be learned, and these are controls used once
  in a while rather than constantly. Everything in the menu is written out.
  The menu takes its colours from the palette, so it follows light and dark.
  Ask Rovo is hidden, as offered, which is where the space comes from.
  Fixed: the right column's sticky bar was made transparent in 0.11.0 so it
  would not read as a third box, and a transparent sticky bar lets the content
  scroll visibly underneath it. It is opaque again, in the platform colour with
  no shadow, which keeps it flush with the box below while staying solid.
- 0.11.0 - one colour per panel in the right-hand column: Jira draws a second,
  darker surface inside each box, which showed as a box within a box. The inner
  one is now transparent, so the lighter colour carries the whole panel.
  The status row and the pinned fields are a single box rather than two.
  The buttons have moved to the bottom-right corner, which the Rovo button has
  vacated. They were overlapping Jira's own search field in the top bar - their
  right edge at 615px against a search box starting at 350px - which is a thing
  I had put there and never checked.
- 0.10.1 - two corrections to 0.10.0. The wrapping was aimed at every span in a
  right-hand panel, which caught the summary line a collapsed panel shows - the
  long list of field names - and stretched it over ten lines, while missing the
  value Michele actually asked about, because the text sits in a child of the
  tag rather than the tag itself. Now it is the panel title and the contents of
  a tag that wrap, and the summary is left truncated as Jira had it.
  And the Rovo corner is hidden properly: the testid is
  "...bottom-right-corner.container.styled-container", not ".container", so the
  selector matched nothing and the pale blob stayed. Taken from a probe that had
  cut the name off at 46 characters - a truncated reading is not a reading.
- 0.10.0 - section titles on the left are terracotta at last. They never were:
  the rule listed two selectors either side of a comma, so the second lost the
  class in front of it, and at one attribute's worth of specificity it lost to
  Jira's own rule even with !important. Proven on the page - the plain selector
  changed nothing, the same selector with the tag name in front turned the
  heading green. Both faults fixed, and section headings now included.
  Values no longer get cut off with an ellipsis: panel titles, their summaries
  and the tags in the right-hand column wrap onto a second line instead.
  The on/off button reloads the page itself, which it needed doing by hand.
  And the floating Rovo button's corner is hidden outright - hiding the button
  left the dark shape it sits in behind it.
- 0.9.0 - the beige panel now wraps the written content on the left, not the
  dropdowns on the right, which simply sit on the platform. The panel carries
  one terracotta edge instead of a stripe beside every paragraph - four of those
  in a row read as stripes rather than emphasis. Field labels are terracotta.
  Hidden: Agents, Improve Change Request, Summarise work item, the Summarise
  button by the comments, and the floating Rovo button.
  The near-black backdrop is gone. It was too hard on the eyes: a near-black
  surround against near-white paper is the contrast a reader's pupil has to
  keep adjusting to, and that adjustment is what tires. Depth now comes from a
  warm greige backdrop a few steps darker than the paper plus the shadow, which
  is the usual advice - keep large surfaces close in tone and save strong
  contrast for text.
- 0.8.0 - depth, and a working theme toggle.
  The page is now three planes rather than one flat sheet: a very dark backdrop
  far behind, a platform lifted off it carrying the ticket, and the dropdown
  column recessed into that platform. Lift comes from a long soft shadow plus a
  one-pixel highlight along the top edge, which is what makes an edge read as
  catching light from above; the recess is the same trick inverted. v0.7.0 had
  gone the other way - a pale backdrop, and the shadows taken off the right-hand
  panels along with their borders - so it was flatter than v0.6.0, not deeper.
  The theme toggle - light, dark or follow the Mac - sets Jira's own colour mode
  and Jira keeps it, including on other pages. An earlier note here said that
  could not be done: that was wrong. Setting the attribute does work; the test
  that said otherwise read the value back before the page had repainted and
  mistook the lag for a revert. Setting it also saves the choice to the Jira
  account, which is how Michele's Jira ended up dark during testing.
- 0.7.0 - a proper colour palette, warm stone and terracotta, with a dark set
  that takes over from Jira's own colour-mode attribute. Surfaces and the
  accent come from the palette; all text still comes from Jira's tokens, so
  contrast stays Jira's problem and stays correct.
  Three fixes. The right-hand panels' LEFT and RIGHT borders were never
  removed - v0.3.0 only took off the top and bottom, and the checking only
  looked at those two sides, so four panels kept their vertical lines through
  two rounds of "no lines in that column". The icon buttons are no longer
  positioned absolutely, which was dropping them on top of a Jira control that
  already sits at the card's top right; they now move into the breadcrumb row
  itself and flow there. And the empty-field count was counting placeholder
  elements, not fields - it said 37 where 73 elements were marked, 25 of them
  labels - so it now counts fields.
- 0.6.0 - the field list is split by what a field IS, not by where it falls on
  the page: every text field down the left at 70% of the width, every dropdown,
  multiple choice and date down the right at 30%. On this ticket that is 21
  left and 15 right.
  This is the first change that moves things rather than restyling them, and it
  has to be: two independent stacks cannot be made with CSS alone, which is why
  the earlier two-column version left a large gap under the first dropdown.
  Every moved field's original position is recorded, so turning the theme off
  puts the page back exactly as Jira built it. There is also a safety net - if
  the page throws the kind of error that moving a node can cause, the split
  undoes itself and the panel says so.
  The buttons have moved to the top of the page, into the empty space in Jira's
  own bar, on windows wide enough to hold them.
- 0.5.0 - a master on/off button, so the whole thing can be put back to plain
  Jira in one click and compared. Off means off: every class is removed, hidden
  fields come back and Jira is untouched.
- 0.4.0 - empty fields are hidden from the start, with a labelled button to show
  them again rather than a tick box to go hunting for. The Agent sessions panel
  is hidden too, and the page behind the cards is deeper. A rich-text field
  holding one short line no longer gets the prose spine, which looked like a
  mistake beside six words.
  Two bugs fixed, both found by looking at the page rather than measuring it.
  - v0.3.0 shipped with the title overlapping "Key details" by 18px. Moving the
    icon buttons by a negative margin pulled everything below them up by 76px,
    and the measurements taken at the time checked where the buttons went but
    not what moved underneath. The row is now taken out of the page's flow, so
    the space it gives back is exactly its own size.
  - Worse: the row was found by climbing until something was at least 900px
    wide, but taking it out of the flow shrank it, so the next pass climbed
    higher and tagged a bigger ancestor, and so on until it had tagged the
    whole main column and positioned it absolutely over the right-hand column,
    which is why that column appeared blank. It is now found as the lowest
    element containing all the icon buttons, with two guards - no element
    holding the title, none with over 40 elements inside - so a bad climb
    cannot reach the layout again. Nothing in this script may key off a
    measurement that its own styling changes.
- 0.3.0 - the right column carries no lines at all: no outline around each
  panel and no rule between rows. Four of those dividers turned out to be this
  script's own hairline leaking out of the main column, so that rule is now
  scoped; the rest were Jira's panel borders. Jira's transparent inline-edit
  borders are deliberately left in place, since they appear on hover and are
  how you know a field can be clicked.
- 0.2.0 - fields laid out in columns, sized from the widest label (194px) and
  the widest value (410px) measured on a real ticket, which comes to two
  columns at the usual width and one on a narrow window. Icon buttons moved up
  to the breadcrumb line. Page behind the cards made darker and more muted.
  Label column narrowed from 494px to 210px, since the longest label needs 194.
- 0.1.0 - first version: quiet, empty-field handling, cards, readable width,
  focus mode, the settings panel and the layout health check.
*/
(() => {
  'use strict';

  // Keep in step with @version in the header above. Shown in the menu so the
  // running version can be read at a glance - GitHub's raw files are cached for
  // five minutes, so an install straight after an upload can quietly be the
  // previous one.
  const VERSION = '0.18.2';

  const KEY = 'better-jira';
  const DEFAULTS = { enabled: true, theme: 'jira', quiet: true, cards: true, grid: true, readable: true, hideEmpty: true, hideAgent: true, focus: false };
  const load = () => {
    try { return Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem(KEY) || '{}')); }
    catch { return Object.assign({}, DEFAULTS); }
  };
  const save = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
  let state = load();

  // Dashboard gadgets that should start closed, by their title as shown on the
  // page. Jira will not remember a collapsed gadget - collapsing one by hand
  // lasts until the next reload - so the script closes these each time.
  // Add another by putting its title here.
  const COLLAPSE_ON_LOAD = ["Miche's completed tasks"];

  // Fields worth seeing even when empty. Fix versions is on this list because
  // an empty one is the point: it says this ticket still needs planning.
  const NEVER_HIDE = ['fixVersions'];

  // Jira's own placeholders for an unset field. Anything whose whole value is
  // one of these counts as empty.
  const PLACEHOLDERS = new Set([
    'Add text', 'Add options', 'Add option', 'Add components', 'Add story points',
    'Add label', 'Add labels', 'Add parent', 'Add a team', 'Add sprint', 'Add value',
    'Add description', 'Add a description...', 'None'
  ]);

  // A field's outer block. All stable testids; no class names.
  const FIELD_WRAPPER =
    '[data-testid^="issue.issue-view-layout."],' +
    '[data-testid^="issue.views.field."],' +
    '[data-testid^="issue.views.issue-base.common."]';

  const LABELS =
    '[data-testid^="issue-field-heading-styled-field-heading."],' +
    '[data-testid$=".label"]';

  /* ---------------------------------------------------------------- styles */

  // Deliberately NOT in an @layer: Jira's styles are unlayered, and a layer
  // would always lose to them. Plain selectors plus a few targeted
  // !important flags are what actually win here.
  const CSS = `
  /* Palette: warm stone and terracotta. Surfaces and the accent come from
     here; every piece of text still takes Jira's own colour tokens, so reading
     contrast stays correct in both themes rather than being re-invented. */
  /* Three planes, not one sheet:
       backdrop - very dark, far behind everything
       platform - the ticket, lifted off it and catching light on its top edge
       recess   - the dropdown column, sunk into the platform
     The lift is a long soft shadow plus a one-pixel highlight along the top
     edge; that highlight is what makes an edge read as lit from above. The
     recess is the same idea inverted. */
  :root {
    --bj-backdrop: #D8D2C8;    /* the distance: warm greige, a few steps down from the paper */
    --bj-platform: #FBFAF7;    /* paper, a touch warmer than white */
    --bj-zone: #F2EBE2;        /* the written content's own panel */
    --bj-rule: #DCD5CA;
    --bj-accent: #A2543C;      /* terracotta */
    --bj-lift: 0 22px 44px -26px rgba(60, 48, 38, .45), 0 6px 14px -8px rgba(60, 48, 38, .22);
    --bj-bevel: inset 0 1px 0 rgba(255, 255, 255, .8);
    --bj-recess: inset 0 2px 6px -2px rgba(8, 10, 14, .22);
    --bj-dim: 0.32;
    /* Narrowest a field column may be: the widest label (194px) plus the
       widest value (410px) measured on a real ticket, plus the gap. Columns
       are then fitted to the available width, so this decides two or three. */
    --bj-col: 620px;
    --bj-label: 210px;
  }

  /* Keyed off the theme in force, which the script works out: Jira's own
     setting when it is left alone, otherwise the one chosen here. */
  :root[data-bj-theme="dark"] {
    --bj-backdrop: #16181C;
    --bj-platform: #23252B;
    --bj-zone: #1C1E23;
    --bj-rule: #2E3138;
    --bj-accent: #D2886A;
    --bj-lift: 0 22px 48px -26px rgba(0, 0, 0, .7), 0 6px 16px -8px rgba(0, 0, 0, .45);
    --bj-bevel: inset 0 1px 0 rgba(255, 255, 255, .07);
    --bj-recess: inset 0 2px 7px -2px rgba(0, 0, 0, .55);
  }

  /* --- Quiet: give labels and values different voices ------------------- */
  /* Both selectors carry the class AND a second attribute for weight. Written
     as one interpolated string before, which put the second selector outside
     the class and left it too weak to beat Jira's own rule - so the paragraph
     headings on the left were never styled at all. */
  .bj-quiet [data-testid][data-testid^="issue-field-heading-styled-field-heading."],
  .bj-quiet [data-testid][data-testid$=".label"] {
    font-size: 12px !important;
    font-weight: 600 !important;
    color: var(--bj-accent) !important;
    letter-spacing: .01em;
    line-height: 1.35 !important;
  }
  /* The section titles proper - Key details and the collapsible section
     headings - so they carry the same colour and stand out from the body. */
  .bj-quiet [data-testid][data-testid="issue-view-product-templates-views.ui.content.tabs-section-heading-title"],
  .bj-quiet [data-testid][data-testid^="issue.views.common.collapsible-section."][data-testid$=".title"] {
    color: var(--bj-accent) !important;
  }
  .bj-quiet [data-bj-field] [data-testid="issue-field-inline-edit-read-view-container.ui.container"] {
    color: var(--ds-text, #292A2E);
    font-weight: 500;
  }
  /* A hairline under each field in the main column, so the eye tracks label to
     value across the gap. Scoped to that column on purpose: the right column
     is meant to have no lines, and this rule used to leak into it. */
  .bj-quiet [data-testid="issue.views.issue-details.issue-layout.container-left"] [data-bj-field="filled"] {
    border-bottom: 1px solid var(--bj-rule);
    padding-bottom: 6px;
  }

  /* --- Empty fields ----------------------------------------------------- */
  .bj-quiet [data-bj-field="empty"] {
    opacity: var(--bj-dim);
    transition: opacity .12s ease-out;
  }
  .bj-quiet [data-bj-field="empty"]:hover,
  .bj-quiet [data-bj-field="empty"]:focus-within { opacity: 1; }
  .bj-hide-empty [data-bj-field="empty"] { display: none !important; }
  /* Hiding the field is not always enough: a few of Jira's wrappers still draw
     a line's worth of space once their contents go, so a cell with nothing but
     empty fields in it is hidden outright. */
  .bj-hide-empty [data-bj-cell-state="empty"] { display: none !important; }

  /* --- Cards: background, foreground, separation ------------------------ */
  .bj-cards [data-testid="issue.views.issue-details.issue-layout.issue-layout"],
  .bj-cards [data-testid="issue.views.issue-details.issue-layout.container-left"],
  .bj-cards [data-testid="issue.views.issue-details.issue-layout.container-right"] {
    background: var(--bj-backdrop);
  }
  /* Jira's own chrome takes the backdrop colour too. Left alone, the top bar is
     painted a different dark from the backdrop and the two meet in a hard
     horizontal edge across the whole window.
     Only on a page this script actually handles, though - bj-known, not
     bj-cards. It matches all of /jira/*, and on a page it does nothing else to,
     painting the chrome alone just moves the seam somewhere nobody looked. */
  .bj-known body,
  .bj-known [data-testid="page-layout.top-nav"],
  .bj-known [data-testid="page-layout.sidebar"] {
    background: var(--bj-backdrop) !important;
  }

  /* Breathing room so the dark actually shows around the platform, rather than
     the platform meeting the window edge and reading as the page itself. */
  .bj-cards [data-testid="issue.views.issue-details.issue-layout.issue-layout"] {
    padding: 16px 18px 28px;
  }
  /* Jira gives the right-hand column 20px of padding at the top and the left
     column none, so the first card on the right sat 20px lower than the one on
     the left. Nothing to see while both columns were plain; plain as day once
     each one had a card with a top edge. */
  .bj-cards [data-testid="issue.views.issue-details.issue-layout.right-most-column"] {
    padding-top: 0 !important;
  }
  .bj-cards [data-testid="issue.views.issue-details.issue-layout.left-most-column"] {
    background: var(--bj-platform);
    border-radius: 14px;
    padding: 20px 24px 26px;
    box-shadow: var(--bj-lift), var(--bj-bevel);
  }
  /* The right column's panels: a white background and space, and no lines of
     any kind - no outline, no shadow, no rule between rows. Jira's own
     transparent inline-edit borders are left alone, because they show on hover
     and are how you know a field can be clicked. */
  .bj-cards [data-testid^="issue-view-layout-templates-views.ui.context.visible-hidden.ui.context-group.container"] {
    background: var(--bj-platform);
    border-radius: 14px;
    padding: 6px 16px 12px;
    margin-bottom: 16px;
    box-shadow: var(--bj-lift), var(--bj-bevel);
  }
  .bj-cards [data-testid="issue.views.issue-details.issue-layout.container-right"]
    section[data-testid^="issue-view-layout-group.common.ui.collapsible-group-factory"] {
    border: 0 !important;   /* all four sides: the left and right ones were
                               missed twice, which is what "still those ugly
                               vertical lines" was about */
    /* Jira paints a second, darker surface inside each panel, which read as a
       box inside a box. Clearing it lets the panel's own lighter colour carry
       the whole thing - one colour per section, no extra separation needed. */
    background: transparent !important;
  }
  /* Jira's remaining dividers there are plain unnamed divs, so the script finds
     them by their drawn colour and tags them (see tagLines). The colour is set
     to transparent rather than the width to zero, so nothing shifts by a pixel
     as the line goes. */
  .bj-cards [data-bj-noline] {
    border-color: transparent !important;
  }
  /* the sticky header reads as a real bar instead of floating text */
  .bj-cards [data-testid="issue-view-sticky-header-container.sticky-header"] {
    background: var(--bj-platform);
    box-shadow: 0 14px 28px -18px rgba(8, 10, 14, .55), var(--bj-bevel);
  }
  /* No spine per paragraph any more: with four paragraphs in a row they read
     as stripes rather than as emphasis, and the panel's own edge says it once. */
  /* headings inside a description earn their weight back */
  .bj-cards [data-bj-prose] h1,
  .bj-cards [data-bj-prose] h2,
  .bj-cards [data-bj-prose] h3 {
    font-weight: 600;
    margin-top: 1.1em;
  }

  /* --- Two zones, by what each field is --------------------------------- */
  /* Text down the left at 70%, dropdowns, multiple choices and dates down the
     right at 30%. The two are separate stacks, each flowing on its own, which
     is why the script moves the fields into two containers: a single grid
     shares its row heights between the columns, so one tall paragraph on the
     left would leave a matching hole on the right. */
  .bj-grid [data-bj-grid] {
    display: grid;
    grid-template-columns: minmax(0, 7fr) minmax(0, 3fr);
    column-gap: 40px;
    align-items: start;
  }
  /* Too narrow to put two columns side by side - a popup opened from a board
     gives this about 286px. The zones stack instead, so the written panel and
     the colours survive and only the side-by-side goes. */
  .bj-grid [data-bj-grid][data-bj-narrow] {
    grid-template-columns: minmax(0, 1fr);
  }
  .bj-grid [data-bj-grid][data-bj-narrow] [data-bj-zone="choice"] {
    grid-column: 1;
    padding-top: 4px;
  }
  /* The written content gets the panel: its own warmer surface, recessed into
     the platform, with a single terracotta edge. */
  .bj-grid [data-bj-zone="text"] {
    grid-column: 1;
    min-width: 0;
    background: var(--bj-zone);
    border-left: 3px solid var(--bj-accent);
    border-radius: 4px 10px 10px 4px;
    padding: 18px 22px;
    box-shadow: var(--bj-recess);
  }
  /* The dropdowns are not in a box of their own: they sit straight on the
     platform, which is what tells the two halves apart now. */
  .bj-grid [data-bj-zone="choice"] {
    grid-column: 2;
    min-width: 0;
    padding: 18px 2px 0 0;
  }
  /* In a narrow column a label beside its value wraps badly ("Work
     Classification" broke over two lines), so here the label sits above. */
  /* Not plain [data-bj-field]: that outweighed the rule that hides an empty
     field, so nothing in this column could ever be hidden. */
  .bj-grid [data-bj-zone="choice"] [data-bj-field]:not([data-bj-field="empty"]) {
    display: block !important;
  }
  .bj-grid [data-bj-zone="choice"] [data-bj-field] > [data-testid^="issue-field-heading-styled-field-heading."] {
    flex: none !important;
    width: auto !important;
    margin-bottom: 2px;
  }

  /* The label column only ever needed 194px, not 494px, so the value sits
     next to its label instead of a third of a window away. */
  .bj-grid [data-bj-field] > [data-testid^="issue-field-heading-styled-field-heading."] {
    flex: 0 0 var(--bj-label) !important;
    width: var(--bj-label) !important;
  }

  /* The icon buttons sit at the right-hand end of the breadcrumb line. Still
     in the flow, not positioned by hand - margin-left:auto in a flex row is
     what pushes them over. They used to sit immediately after the ticket key,
     which is where Jira shows its Copy link icon on hover. */
  .bj-grid [data-bj-crumb-slot] {
    display: flex;
    align-items: center;
    margin-left: auto;
    padding-left: 16px;
  }
  .bj-grid [data-bj-crumb-slot] [data-bj-quickadd] { width: auto; }

  /* --- Things that are only noise on a change ticket -------------------- */
  .bj-no-agent [data-bj-agent],
  .bj-no-agent [data-bj-hide] { display: none !important; }

  /* --- Readable: stop prose running the whole window width -------------- */
  .bj-readable [data-testid^="issue.views.field.rich-text."] .ak-renderer-document,
  .bj-readable [data-testid^="issue.views.field.rich-text."] p,
  .bj-readable [data-testid^="issue.views.field.rich-text."] ul,
  .bj-readable [data-testid^="issue.views.field.rich-text."] ol {
    max-width: 72ch;
  }
  .bj-readable [data-testid^="issue.views.field.rich-text."] p,
  .bj-readable [data-testid^="issue.views.field.rich-text."] li {
    line-height: 1.65;
    text-wrap: pretty;
  }

  /* The status row and the pinned fields are one object, not two boxes: the
     status row takes the platform surface and the top corners, the pinned box
     drops its top corners, and the drop shadow comes from the lower half so
     there is no seam across the middle. */
  .bj-cards [data-testid="ref-spotlight-target-status-and-approval-spotlight"] {
    background: var(--bj-platform);
    border-radius: 14px 14px 0 0;
    padding: 12px 16px 6px;
    box-shadow: var(--bj-bevel);
  }
  .bj-cards [data-testid^="issue-view-layout-templates-views.ui.context.visible-hidden.ui.context-group.container.pinned-context-items"] {
    border-radius: 0 0 14px 14px;
    margin-top: 0;
    box-shadow: var(--bj-lift);
  }
  /* Nothing in this column sticks. Every panel title was position:sticky at
     z-index 95, so scrolling slid the content up behind the title; the same for
     Jira's watchers bar. A title inside a card has nothing to gain from
     following the scroll, and plenty to lose. */
  .bj-cards [data-testid="issue.views.issue-details.issue-layout.container-right"] [data-testid="issue-view-sticky-header-container.sticky-header"],
  .bj-cards [data-testid="issue.views.issue-details.issue-layout.container-right"] section[data-testid^="issue-view-layout-group.common.ui.collapsible-group-factory"] {
    position: static !important;
  }

  /* The bar behind a panel title: a plain div painted in Jira's own surface
     colour inside a panel of a different colour. Found by walking up from the
     title, since it has no attribute to aim at. */
  .bj-cards [data-bj-flat] { background: transparent !important; }

  /* Watch, share and more actions get a card of their own, the full width of
     the column, with the buttons at its right. The strip they sat in carried a
     -24px left margin, so it hung outside the column's left edge and broke the
     line that every other card in the column keeps. */
  .bj-cards [data-testid="issue.views.issue-details.issue-layout.container-right"]
    [data-testid="issue-view-sticky-header-container.sticky-header"] {
    display: flex !important;
    justify-content: flex-end;
    align-items: center;
    gap: 4px;
    background: var(--bj-platform) !important;
    margin: 0 0 12px 0 !important;
    padding: 5px 10px !important;
    border-radius: 12px !important;
    box-shadow: var(--bj-lift), var(--bj-bevel);
    min-height: 42px;
  }

  /* --- Let values wrap rather than be cut off --------------------------- */
  /* Jira truncates a panel's title, its summary line and the tags in the
     right-hand column, so a long value reads "(Low) Quick updates & experim...".
     Tables are left alone: a table wants its cells on one line. */
  /* The panel's TITLE, and the text inside a tag - not every span in the panel.
     That catch-all caught the summary line a collapsed panel shows, the long
     list of field names, and ran it over ten lines. And the value itself lives
     in a child of the tag, so the tag alone was not enough. */
  .bj-cards [data-testid="issue-view-layout-group.common.ui.collapsible-group-factory.title"],
  .bj-cards [data-testid="issue-view-layout-group.common.ui.collapsible-group-factory.title"] *,
  .bj-cards [data-testid="issue.views.issue-details.issue-layout.container-right"] [data-testid*="tag"],
  .bj-cards [data-testid="issue.views.issue-details.issue-layout.container-right"] [data-testid*="tag"] *,
  .bj-cards [data-testid="issue.views.issue-details.issue-layout.container-right"] [data-testid*="lozenge"],
  .bj-cards [data-bj-field] [data-testid*="tag"],
  .bj-cards [data-bj-field] [data-testid*="tag"] * {
    white-space: normal !important;
    text-overflow: clip !important;
    overflow: visible !important;
    max-width: none !important;
    height: auto !important;
  }

  /* --- Dashboards ------------------------------------------------------- */
  /* Same model as the ticket: the backdrop behind, cards standing off it. The
     sheet the gadgets sit on is painted white by Jira and has no attribute to
     aim at, so it is tagged by the script (see tagDashboard). */
  .bj-cards [data-bj-sheet] { background: transparent !important; }
  .bj-cards [data-bj-gadget] {
    background: var(--bj-platform) !important;
    border-radius: 14px !important;
    box-shadow: var(--bj-lift), var(--bj-bevel);
    overflow: hidden;
  }
  .bj-quiet [data-bj-gadget] [data-testid^="dashboard-internal-common.ui.gadget.title"] {
    color: var(--bj-accent) !important;
  }

  /* --- Focus ------------------------------------------------------------ */
  .bj-focus [data-testid="page-layout.sidebar"] { display: none !important; }

  /* ---------------------------------------------------------------------
     Jira's own two colour palettes, 453 tokens that differ between them,
     read straight out of Jira's stylesheets rather than invented here.

     Jira paints everything from these, so redefining them turns the whole of
     Jira, not just this script's additions. This is the way the theme switch
     had to be built: writing Jira's data-color-mode attribute does not hold,
     because Jira puts it straight back from the setting saved on the account.
     Overriding the values it paints with cannot be put back.

     Applied only while the switch is set to something other than "Jira's own";
     the extra attribute keeps the specificity above anything Jira adds later.
     --------------------------------------------------------------------- */
  :root[data-bj-override="on"][data-bj-theme="dark"] {
    --ds-background-accent-blue-bolder: #669DF1;
    --ds-background-accent-blue-bolder-hovered: #8FB8F6;
    --ds-background-accent-blue-bolder-pressed: #ADCBFB;
    --ds-background-accent-blue-subtle: #1558BC;
    --ds-background-accent-blue-subtle-hovered: #144794;
    --ds-background-accent-blue-subtle-pressed: #123263;
    --ds-background-accent-blue-subtler: #123263;
    --ds-background-accent-blue-subtler-hovered: #144794;
    --ds-background-accent-blue-subtler-pressed: #1558BC;
    --ds-background-accent-blue-subtlest: #1C2B42;
    --ds-background-accent-blue-subtlest-hovered: #123263;
    --ds-background-accent-blue-subtlest-pressed: #144794;
    --ds-background-accent-gray-bolder: #96999E;
    --ds-background-accent-gray-bolder-hovered: #A9ABAF;
    --ds-background-accent-gray-bolder-pressed: #BFC1C4;
    --ds-background-accent-gray-subtle: #63666B;
    --ds-background-accent-gray-subtle-hovered: #4B4D51;
    --ds-background-accent-gray-subtle-pressed: #3D3F43;
    --ds-background-accent-gray-subtler: #4B4D51;
    --ds-background-accent-gray-subtler-hovered: #63666B;
    --ds-background-accent-gray-subtler-pressed: #7E8188;
    --ds-background-accent-gray-subtlest: #303134;
    --ds-background-accent-gray-subtlest-hovered: #3D3F43;
    --ds-background-accent-gray-subtlest-pressed: #4B4D51;
    --ds-background-accent-green-bolder: #4BCE97;
    --ds-background-accent-green-bolder-hovered: #7EE2B8;
    --ds-background-accent-green-bolder-pressed: #97EDC9;
    --ds-background-accent-green-subtle: #216E4E;
    --ds-background-accent-green-subtle-hovered: #19573D;
    --ds-background-accent-green-subtle-pressed: #164B35;
    --ds-background-accent-green-subtler: #164B35;
    --ds-background-accent-green-subtler-hovered: #19573D;
    --ds-background-accent-green-subtler-pressed: #216E4E;
    --ds-background-accent-green-subtlest: #1C3329;
    --ds-background-accent-green-subtlest-hovered: #164B35;
    --ds-background-accent-green-subtlest-pressed: #19573D;
    --ds-background-accent-lime-bolder: #94C748;
    --ds-background-accent-lime-bolder-hovered: #B3DF72;
    --ds-background-accent-lime-bolder-pressed: #BDE97C;
    --ds-background-accent-lime-subtle: #4C6B1F;
    --ds-background-accent-lime-subtle-hovered: #3F5224;
    --ds-background-accent-lime-subtle-pressed: #37471F;
    --ds-background-accent-lime-subtler: #37471F;
    --ds-background-accent-lime-subtler-hovered: #3F5224;
    --ds-background-accent-lime-subtler-pressed: #4C6B1F;
    --ds-background-accent-lime-subtlest: #28311B;
    --ds-background-accent-lime-subtlest-hovered: #37471F;
    --ds-background-accent-lime-subtlest-pressed: #3F5224;
    --ds-background-accent-magenta-bolder: #E774BB;
    --ds-background-accent-magenta-bolder-hovered: #F797D2;
    --ds-background-accent-magenta-bolder-pressed: #FCB6E1;
    --ds-background-accent-magenta-subtle: #943D73;
    --ds-background-accent-magenta-subtle-hovered: #77325B;
    --ds-background-accent-magenta-subtle-pressed: #50253F;
    --ds-background-accent-magenta-subtler: #50253F;
    --ds-background-accent-magenta-subtler-hovered: #77325B;
    --ds-background-accent-magenta-subtler-pressed: #943D73;
    --ds-background-accent-magenta-subtlest: #3D2232;
    --ds-background-accent-magenta-subtlest-hovered: #50253F;
    --ds-background-accent-magenta-subtlest-pressed: #77325B;
    --ds-background-accent-orange-bolder: #FCA700;
    --ds-background-accent-orange-bolder-hovered: #FBC828;
    --ds-background-accent-orange-bolder-pressed: #FBD779;
    --ds-background-accent-orange-subtle: #9E4C00;
    --ds-background-accent-orange-subtle-hovered: #7A3B00;
    --ds-background-accent-orange-subtle-pressed: #693200;
    --ds-background-accent-orange-subtler: #693200;
    --ds-background-accent-orange-subtler-hovered: #7A3B00;
    --ds-background-accent-orange-subtler-pressed: #9E4C00;
    --ds-background-accent-orange-subtlest: #3A2C1F;
    --ds-background-accent-orange-subtlest-hovered: #693200;
    --ds-background-accent-orange-subtlest-pressed: #7A3B00;
    --ds-background-accent-purple-bolder: #C97CF4;
    --ds-background-accent-purple-bolder-hovered: #D8A0F7;
    --ds-background-accent-purple-bolder-pressed: #E3BDFA;
    --ds-background-accent-purple-subtle: #803FA5;
    --ds-background-accent-purple-subtle-hovered: #673286;
    --ds-background-accent-purple-subtle-pressed: #48245D;
    --ds-background-accent-purple-subtler: #48245D;
    --ds-background-accent-purple-subtler-hovered: #673286;
    --ds-background-accent-purple-subtler-pressed: #803FA5;
    --ds-background-accent-purple-subtlest: #35243F;
    --ds-background-accent-purple-subtlest-hovered: #48245D;
    --ds-background-accent-purple-subtlest-pressed: #673286;
    --ds-background-accent-red-bolder: #F87168;
    --ds-background-accent-red-bolder-hovered: #FD9891;
    --ds-background-accent-red-bolder-pressed: #FFB8B2;
    --ds-background-accent-red-subtle: #AE2E24;
    --ds-background-accent-red-subtle-hovered: #872821;
    --ds-background-accent-red-subtle-pressed: #5D1F1A;
    --ds-background-accent-red-subtler: #5D1F1A;
    --ds-background-accent-red-subtler-hovered: #872821;
    --ds-background-accent-red-subtler-pressed: #AE2E24;
    --ds-background-accent-red-subtlest: #42221F;
    --ds-background-accent-red-subtlest-hovered: #5D1F1A;
    --ds-background-accent-red-subtlest-pressed: #872821;
    --ds-background-accent-teal-bolder: #6CC3E0;
    --ds-background-accent-teal-bolder-hovered: #9DD9EE;
    --ds-background-accent-teal-bolder-pressed: #B1E4F7;
    --ds-background-accent-teal-subtle: #206A83;
    --ds-background-accent-teal-subtle-hovered: #1A5265;
    --ds-background-accent-teal-subtle-pressed: #164555;
    --ds-background-accent-teal-subtler: #164555;
    --ds-background-accent-teal-subtler-hovered: #1A5265;
    --ds-background-accent-teal-subtler-pressed: #206A83;
    --ds-background-accent-teal-subtlest: #1E3137;
    --ds-background-accent-teal-subtlest-hovered: #164555;
    --ds-background-accent-teal-subtlest-pressed: #1A5265;
    --ds-background-accent-yellow-bolder: #DDB30E;
    --ds-background-accent-yellow-bolder-hovered: #EED12B;
    --ds-background-accent-yellow-bolder-pressed: #EFDD4E;
    --ds-background-accent-yellow-subtle: #7F5F01;
    --ds-background-accent-yellow-subtle-hovered: #614A05;
    --ds-background-accent-yellow-subtle-pressed: #533F04;
    --ds-background-accent-yellow-subtler: #533F04;
    --ds-background-accent-yellow-subtler-hovered: #614A05;
    --ds-background-accent-yellow-subtler-pressed: #7F5F01;
    --ds-background-accent-yellow-subtlest: #332E1B;
    --ds-background-accent-yellow-subtlest-hovered: #533F04;
    --ds-background-accent-yellow-subtlest-pressed: #614A05;
    --ds-background-brand-bold: #669DF1;
    --ds-background-brand-bold-hovered: #8FB8F6;
    --ds-background-brand-bold-pressed: #ADCBFB;
    --ds-background-brand-boldest: #E9F2FE;
    --ds-background-brand-boldest-hovered: #CFE1FD;
    --ds-background-brand-boldest-pressed: #ADCBFB;
    --ds-background-brand-subtlest: #1C2B42;
    --ds-background-brand-subtlest-hovered: #123263;
    --ds-background-brand-subtlest-pressed: #144794;
    --ds-background-code-added-highlight: #1C3329;
    --ds-background-code-added-line: #164B35B2;
    --ds-background-code-default: #1F1F21;
    --ds-background-code-gutter: #242528;
    --ds-background-code-highlight: #242528;
    --ds-background-code-removed-highlight: #42221F;
    --ds-background-code-removed-line: #5D1F1AB2;
    --ds-background-danger: #42221F;
    --ds-background-danger-bold: #F87168;
    --ds-background-danger-bold-hovered: #FD9891;
    --ds-background-danger-bold-pressed: #FFB8B2;
    --ds-background-danger-hovered: #5D1F1A;
    --ds-background-danger-pressed: #872821;
    --ds-background-danger-subtle: #AE2E24;
    --ds-background-danger-subtler: #5D1F1A;
    --ds-background-danger-subtler-hovered: #872821;
    --ds-background-danger-subtler-pressed: #AE2E24;
    --ds-background-disabled: #E3E4F21F;
    --ds-background-discovery: #35243F;
    --ds-background-discovery-bold: #C97CF4;
    --ds-background-discovery-bold-hovered: #D8A0F7;
    --ds-background-discovery-bold-pressed: #E3BDFA;
    --ds-background-discovery-hovered: #48245D;
    --ds-background-discovery-pressed: #673286;
    --ds-background-discovery-subtle: #803FA5;
    --ds-background-discovery-subtler: #48245D;
    --ds-background-discovery-subtler-hovered: #673286;
    --ds-background-discovery-subtler-pressed: #803FA5;
    --ds-background-draghandle: #669DF1;
    --ds-background-droptarget: #1C2B42;
    --ds-background-droptarget-hovered: #123263;
    --ds-background-information: #1C2B42;
    --ds-background-information-bold: #669DF1;
    --ds-background-information-bold-hovered: #8FB8F6;
    --ds-background-information-bold-pressed: #ADCBFB;
    --ds-background-information-hovered: #123263;
    --ds-background-information-pressed: #144794;
    --ds-background-information-subtle: #1558BC;
    --ds-background-information-subtler: #123263;
    --ds-background-information-subtler-hovered: #144794;
    --ds-background-information-subtler-pressed: #1558BC;
    --ds-background-input: #242528;
    --ds-background-input-hovered: #2B2C2F;
    --ds-background-input-pressed: #242528;
    --ds-background-inverse-subtle: #FFFFFF29;
    --ds-background-inverse-subtle-hovered: #FFFFFF3D;
    --ds-background-inverse-subtle-pressed: #FFFFFF52;
    --ds-background-neutral: #CECED912;
    --ds-background-neutral-bold: #CECFD2;
    --ds-background-neutral-bold-hovered: #BFC1C4;
    --ds-background-neutral-bold-pressed: #A9ABAF;
    --ds-background-neutral-hovered: #E3E4F21F;
    --ds-background-neutral-pressed: #E5E9F640;
    --ds-background-neutral-subtle-hovered: #CECED912;
    --ds-background-neutral-subtle-pressed: #E3E4F21F;
    --ds-background-selected: #1C2B42;
    --ds-background-selected-bold: #669DF1;
    --ds-background-selected-bold-hovered: #8FB8F6;
    --ds-background-selected-bold-pressed: #CFE1FD;
    --ds-background-selected-hovered: #123263;
    --ds-background-selected-pressed: #1558BC;
    --ds-background-success: #28311B;
    --ds-background-success-bold: #94C748;
    --ds-background-success-bold-hovered: #B3DF72;
    --ds-background-success-bold-pressed: #BDE97C;
    --ds-background-success-hovered: #37471F;
    --ds-background-success-pressed: #3F5224;
    --ds-background-success-subtle: #4C6B1F;
    --ds-background-success-subtler: #37471F;
    --ds-background-success-subtler-hovered: #3F5224;
    --ds-background-success-subtler-pressed: #4C6B1F;
    --ds-background-warning: #3A2C1F;
    --ds-background-warning-hovered: #693200;
    --ds-background-warning-pressed: #7A3B00;
    --ds-background-warning-subtle: #9E4C00;
    --ds-background-warning-subtler: #693200;
    --ds-background-warning-subtler-hovered: #7A3B00;
    --ds-background-warning-subtler-pressed: #9E4C00;
    --ds-blanket: #10121499;
    --ds-blanket-danger: #E3493514;
    --ds-blanket-selected: #1D7AFC14;
    --ds-border: #E3E4F21F;
    --ds-border-accent-blue: #4688EC;
    --ds-border-accent-blue-subtle: #1558BC;
    --ds-border-accent-gray: #7E8188;
    --ds-border-accent-gray-subtle: #4B4D51;
    --ds-border-accent-green: #2ABB7F;
    --ds-border-accent-green-subtle: #216E4E;
    --ds-border-accent-lime: #82B536;
    --ds-border-accent-lime-subtle: #4C6B1F;
    --ds-border-accent-magenta: #DA62AC;
    --ds-border-accent-magenta-subtle: #943D73;
    --ds-border-accent-orange: #F68909;
    --ds-border-accent-orange-subtle: #9E4C00;
    --ds-border-accent-purple: #BF63F3;
    --ds-border-accent-purple-subtle: #803FA5;
    --ds-border-accent-red: #F15B50;
    --ds-border-accent-red-subtle: #AE2E24;
    --ds-border-accent-teal: #42B2D7;
    --ds-border-accent-teal-subtle: #206A83;
    --ds-border-accent-yellow: #CF9F02;
    --ds-border-accent-yellow-subtle: #7F5F01;
    --ds-border-bold: #7E8188;
    --ds-border-brand: #669DF1;
    --ds-border-code: #E3E4F21F;
    --ds-border-danger: #F15B50;
    --ds-border-danger-subtle: #AE2E24;
    --ds-border-disabled: #CECED912;
    --ds-border-discovery: #BF63F3;
    --ds-border-discovery-subtle: #803FA5;
    --ds-border-dropindicator: #4688EC;
    --ds-border-dropindicator-warning: #F68909;
    --ds-border-focused: #8FB8F6;
    --ds-border-information: #4688EC;
    --ds-border-information-subtle: #1558BC;
    --ds-border-input: #7E8188;
    --ds-border-input-search: #E3E4F21F;
    --ds-border-inverse: #18191A;
    --ds-border-selected: #669DF1;
    --ds-border-success: #82B536;
    --ds-border-success-subtle: #4C6B1F;
    --ds-border-warning: #F68909;
    --ds-border-warning-subtle: #9E4C00;
    --ds-chart-blue-bold: #357DE8;
    --ds-chart-blue-bold-hovered: #4688EC;
    --ds-chart-blue-bolder: #4688EC;
    --ds-chart-blue-bolder-hovered: #669DF1;
    --ds-chart-blue-boldest: #8FB8F6;
    --ds-chart-blue-boldest-hovered: #CFE1FD;
    --ds-chart-brand: #4688EC;
    --ds-chart-brand-hovered: #669DF1;
    --ds-chart-categorical-1: #4688EC;
    --ds-chart-categorical-1-hovered: #669DF1;
    --ds-chart-categorical-2: #94C748;
    --ds-chart-categorical-2-hovered: #B3DF72;
    --ds-chart-categorical-3: #C97CF4;
    --ds-chart-categorical-3-hovered: #D8A0F7;
    --ds-chart-categorical-4: #FCA700;
    --ds-chart-categorical-4-hovered: #FBC828;
    --ds-chart-categorical-5-hovered: #1868DB;
    --ds-chart-categorical-6-hovered: #AF59E1;
    --ds-chart-categorical-7-hovered: #6CC3E0;
    --ds-chart-categorical-8: #E06C00;
    --ds-chart-categorical-8-hovered: #FBD779;
    --ds-chart-danger-bold: #FFB8B2;
    --ds-chart-danger-bold-hovered: #FD9891;
    --ds-chart-danger-hovered: #F15B50;
    --ds-chart-discovery-bold: #D8A0F7;
    --ds-chart-discovery-bold-hovered: #EED7FC;
    --ds-chart-discovery-hovered: #C97CF4;
    --ds-chart-gray-bold: #7E8188;
    --ds-chart-gray-bold-hovered: #96999E;
    --ds-chart-gray-bolder: #96999E;
    --ds-chart-gray-bolder-hovered: #A9ABAF;
    --ds-chart-gray-boldest: #A9ABAF;
    --ds-chart-gray-boldest-hovered: #BFC1C4;
    --ds-chart-green-bold: #2ABB7F;
    --ds-chart-green-bold-hovered: #4BCE97;
    --ds-chart-green-bolder: #4BCE97;
    --ds-chart-green-bolder-hovered: #7EE2B8;
    --ds-chart-green-boldest: #7EE2B8;
    --ds-chart-green-boldest-hovered: #BAF3DB;
    --ds-chart-information: #4688EC;
    --ds-chart-information-bold: #8FB8F6;
    --ds-chart-information-bold-hovered: #CFE1FD;
    --ds-chart-information-hovered: #669DF1;
    --ds-chart-lime-bold: #82B536;
    --ds-chart-lime-bold-hovered: #94C748;
    --ds-chart-lime-bolder: #94C748;
    --ds-chart-lime-bolder-hovered: #B3DF72;
    --ds-chart-lime-boldest: #B3DF72;
    --ds-chart-lime-boldest-hovered: #D3F1A7;
    --ds-chart-magenta-bold: #CD519D;
    --ds-chart-magenta-bold-hovered: #DA62AC;
    --ds-chart-magenta-bolder: #DA62AC;
    --ds-chart-magenta-bolder-hovered: #E774BB;
    --ds-chart-magenta-boldest: #F797D2;
    --ds-chart-magenta-boldest-hovered: #FDD0EC;
    --ds-chart-neutral: #7E8188;
    --ds-chart-neutral-hovered: #96999E;
    --ds-chart-orange-bold: #F68909;
    --ds-chart-orange-bold-hovered: #FCA700;
    --ds-chart-orange-bolder: #FCA700;
    --ds-chart-orange-bolder-hovered: #FBC828;
    --ds-chart-orange-boldest: #FBD779;
    --ds-chart-orange-boldest-hovered: #FCE4A6;
    --ds-chart-purple-bold: #AF59E1;
    --ds-chart-purple-bold-hovered: #BF63F3;
    --ds-chart-purple-bolder: #BF63F3;
    --ds-chart-purple-bolder-hovered: #C97CF4;
    --ds-chart-purple-boldest: #D8A0F7;
    --ds-chart-purple-boldest-hovered: #EED7FC;
    --ds-chart-red-bold: #E2483D;
    --ds-chart-red-bold-hovered: #F15B50;
    --ds-chart-red-bolder: #F15B50;
    --ds-chart-red-bolder-hovered: #F87168;
    --ds-chart-red-boldest: #FD9891;
    --ds-chart-red-boldest-hovered: #FFD5D2;
    --ds-chart-success-bold: #B3DF72;
    --ds-chart-success-bold-hovered: #D3F1A7;
    --ds-chart-success-hovered: #94C748;
    --ds-chart-teal-bold: #42B2D7;
    --ds-chart-teal-bold-hovered: #6CC3E0;
    --ds-chart-teal-bolder: #6CC3E0;
    --ds-chart-teal-bolder-hovered: #9DD9EE;
    --ds-chart-teal-boldest: #9DD9EE;
    --ds-chart-teal-boldest-hovered: #C6EDFB;
    --ds-chart-warning-bold: #FBC828;
    --ds-chart-warning-bold-hovered: #FCE4A6;
    --ds-chart-warning-hovered: #FCA700;
    --ds-chart-yellow-bold: #CF9F02;
    --ds-chart-yellow-bold-hovered: #DDB30E;
    --ds-chart-yellow-bolder: #DDB30E;
    --ds-chart-yellow-bolder-hovered: #EED12B;
    --ds-chart-yellow-boldest: #EED12B;
    --ds-chart-yellow-boldest-hovered: #F5E989;
    --ds-elevation-surface-current: #1F1F21;
    --ds-icon: #CECFD2;
    --ds-icon-accent-blue: #4688EC;
    --ds-icon-accent-gray: #7E8188;
    --ds-icon-accent-green: #2ABB7F;
    --ds-icon-accent-lime: #82B536;
    --ds-icon-accent-magenta: #DA62AC;
    --ds-icon-accent-orange: #F68909;
    --ds-icon-accent-purple: #BF63F3;
    --ds-icon-accent-red: #E2483D;
    --ds-icon-accent-teal: #42B2D7;
    --ds-icon-accent-yellow: #EED12B;
    --ds-icon-brand: #669DF1;
    --ds-icon-danger: #F15B50;
    --ds-icon-disabled: #E5E9F640;
    --ds-icon-discovery: #BF63F3;
    --ds-icon-information: #4688EC;
    --ds-icon-inverse: #1F1F21;
    --ds-icon-selected: #669DF1;
    --ds-icon-subtle: #A9ABAF;
    --ds-icon-subtlest: #96999E;
    --ds-icon-success: #82B536;
    --ds-icon-warning: #FBC828;
    --ds-icon-warning-inverse: #1F1F21;
    --ds-interaction-hovered: #ffffff33;
    --ds-interaction-pressed: #ffffff5c;
    --ds-link: #669DF1;
    --ds-link-pressed: #8FB8F6;
    --ds-link-visited: #D8A0F7;
    --ds-link-visited-pressed: #EED7FC;
    --ds-rovo-background-brand-bold: #FFFFFF;
    --ds-rovo-background-brand-bold-hovered: #E2E3E4;
    --ds-rovo-background-brand-bold-pressed: #CECFD2;
    --ds-rovo-border-blue: #357DE8;
    --ds-rovo-border-lime: #82B536;
    --ds-rovo-border-purple: #BF63F3;
    --ds-rovo-icon-blue: #357DE8;
    --ds-rovo-icon-lime: #82B536;
    --ds-rovo-icon-purple: #BF63F3;
    --ds-rovo-surface-overlay: #242528;
    --ds-rovo-surface-overlay-hovered: #2B2C2F;
    --ds-rovo-surface-overlay-pressed: #303134;
    --ds-shadow-overflow-perimeter: #01040480;
    --ds-shadow-overflow-spread: #0104048f;
    --ds-skeleton: #CECED912;
    --ds-skeleton-subtle: #BDBDBD0A;
    --ds-surface: #1F1F21;
    --ds-surface-container: #BDBDBD0A;
    --ds-surface-container-hovered: #CECED912;
    --ds-surface-container-pressed: #D9DAE71A;
    --ds-surface-hovered: #242528;
    --ds-surface-overlay: #2B2C2F;
    --ds-surface-overlay-hovered: #303134;
    --ds-surface-overlay-pressed: #3D3F43;
    --ds-surface-pressed: #2B2C2F;
    --ds-surface-raised: #242528;
    --ds-surface-raised-hovered: #2B2C2F;
    --ds-surface-raised-pressed: #303134;
    --ds-surface-sunken: #18191A;
    --ds-text: #CECFD2;
    --ds-text-accent-blue: #8FB8F6;
    --ds-text-accent-blue-bolder: #CFE1FD;
    --ds-text-accent-gray: #A9ABAF;
    --ds-text-accent-gray-bolder: #E2E3E4;
    --ds-text-accent-green: #7EE2B8;
    --ds-text-accent-green-bolder: #BAF3DB;
    --ds-text-accent-lime: #B3DF72;
    --ds-text-accent-lime-bolder: #D3F1A7;
    --ds-text-accent-magenta: #F797D2;
    --ds-text-accent-magenta-bolder: #FDD0EC;
    --ds-text-accent-orange: #FBC828;
    --ds-text-accent-orange-bolder: #FCE4A6;
    --ds-text-accent-purple: #D8A0F7;
    --ds-text-accent-purple-bolder: #EED7FC;
    --ds-text-accent-red: #FD9891;
    --ds-text-accent-red-bolder: #FFD5D2;
    --ds-text-accent-teal: #9DD9EE;
    --ds-text-accent-teal-bolder: #C6EDFB;
    --ds-text-accent-yellow: #EED12B;
    --ds-text-accent-yellow-bolder: #F5E989;
    --ds-text-brand: #669DF1;
    --ds-text-code-accent-1: #F797D2;
    --ds-text-code-accent-2: #8FB8F6;
    --ds-text-code-comments: #A9ABAF;
    --ds-text-code-default: #A9ABAF;
    --ds-text-code-functions: #7EE2B8;
    --ds-text-code-gutter: #96999E;
    --ds-text-code-keywords: #FD9891;
    --ds-text-code-numbers: #EED12B;
    --ds-text-code-operators: #CECFD2;
    --ds-text-code-strings: #B3DF72;
    --ds-text-code-tags: #FCA700;
    --ds-text-danger: #FD9891;
    --ds-text-danger-bolder: #FFD5D2;
    --ds-text-disabled: #E5E9F640;
    --ds-text-discovery: #D8A0F7;
    --ds-text-discovery-bolder: #EED7FC;
    --ds-text-information: #8FB8F6;
    --ds-text-information-bolder: #CFE1FD;
    --ds-text-inverse: #1F1F21;
    --ds-text-selected: #669DF1;
    --ds-text-subtle: #A9ABAF;
    --ds-text-subtlest: #96999E;
    --ds-text-success: #B3DF72;
    --ds-text-success-bolder: #D3F1A7;
    --ds-text-warning: #FBC828;
    --ds-text-warning-bolder: #FCE4A6;
    --ds-text-warning-inverse: #1F1F21;
  }

  :root[data-bj-override="on"][data-bj-theme="light"] {
    --ds-background-accent-blue-bolder: #1868DB;
    --ds-background-accent-blue-bolder-hovered: #1558BC;
    --ds-background-accent-blue-bolder-pressed: #144794;
    --ds-background-accent-blue-subtle: #669DF1;
    --ds-background-accent-blue-subtle-hovered: #8FB8F6;
    --ds-background-accent-blue-subtle-pressed: #ADCBFB;
    --ds-background-accent-blue-subtler: #CFE1FD;
    --ds-background-accent-blue-subtler-hovered: #ADCBFB;
    --ds-background-accent-blue-subtler-pressed: #8FB8F6;
    --ds-background-accent-blue-subtlest: #E9F2FE;
    --ds-background-accent-blue-subtlest-hovered: #CFE1FD;
    --ds-background-accent-blue-subtlest-pressed: #ADCBFB;
    --ds-background-accent-gray-bolder: #6B6E76;
    --ds-background-accent-gray-bolder-hovered: #505258;
    --ds-background-accent-gray-bolder-pressed: #3B3D42;
    --ds-background-accent-gray-subtle: #8C8F97;
    --ds-background-accent-gray-subtle-hovered: #B7B9BE;
    --ds-background-accent-gray-subtle-pressed: #DDDEE1;
    --ds-background-accent-gray-subtler: #DDDEE1;
    --ds-background-accent-gray-subtler-hovered: #B7B9BE;
    --ds-background-accent-gray-subtler-pressed: #8C8F97;
    --ds-background-accent-gray-subtlest: #F0F1F2;
    --ds-background-accent-gray-subtlest-hovered: #DDDEE1;
    --ds-background-accent-gray-subtlest-pressed: #B7B9BE;
    --ds-background-accent-green-bolder: #1F845A;
    --ds-background-accent-green-bolder-hovered: #216E4E;
    --ds-background-accent-green-bolder-pressed: #19573D;
    --ds-background-accent-green-subtle: #4BCE97;
    --ds-background-accent-green-subtle-hovered: #7EE2B8;
    --ds-background-accent-green-subtle-pressed: #97EDC9;
    --ds-background-accent-green-subtler: #BAF3DB;
    --ds-background-accent-green-subtler-hovered: #97EDC9;
    --ds-background-accent-green-subtler-pressed: #7EE2B8;
    --ds-background-accent-green-subtlest: #DCFFF1;
    --ds-background-accent-green-subtlest-hovered: #BAF3DB;
    --ds-background-accent-green-subtlest-pressed: #97EDC9;
    --ds-background-accent-lime-bolder: #5B7F24;
    --ds-background-accent-lime-bolder-hovered: #4C6B1F;
    --ds-background-accent-lime-bolder-pressed: #3F5224;
    --ds-background-accent-lime-subtle: #94C748;
    --ds-background-accent-lime-subtle-hovered: #B3DF72;
    --ds-background-accent-lime-subtle-pressed: #BDE97C;
    --ds-background-accent-lime-subtler: #D3F1A7;
    --ds-background-accent-lime-subtler-hovered: #BDE97C;
    --ds-background-accent-lime-subtler-pressed: #B3DF72;
    --ds-background-accent-lime-subtlest: #EFFFD6;
    --ds-background-accent-lime-subtlest-hovered: #D3F1A7;
    --ds-background-accent-lime-subtlest-pressed: #BDE97C;
    --ds-background-accent-magenta-bolder: #AE4787;
    --ds-background-accent-magenta-bolder-hovered: #943D73;
    --ds-background-accent-magenta-bolder-pressed: #77325B;
    --ds-background-accent-magenta-subtle: #E774BB;
    --ds-background-accent-magenta-subtle-hovered: #F797D2;
    --ds-background-accent-magenta-subtle-pressed: #FCB6E1;
    --ds-background-accent-magenta-subtler: #FDD0EC;
    --ds-background-accent-magenta-subtler-hovered: #FCB6E1;
    --ds-background-accent-magenta-subtler-pressed: #F797D2;
    --ds-background-accent-magenta-subtlest: #FFECF8;
    --ds-background-accent-magenta-subtlest-hovered: #FDD0EC;
    --ds-background-accent-magenta-subtlest-pressed: #FCB6E1;
    --ds-background-accent-orange-bolder: #BD5B00;
    --ds-background-accent-orange-bolder-hovered: #9E4C00;
    --ds-background-accent-orange-bolder-pressed: #7A3B00;
    --ds-background-accent-orange-subtle: #FCA700;
    --ds-background-accent-orange-subtle-hovered: #FBC828;
    --ds-background-accent-orange-subtle-pressed: #FBD779;
    --ds-background-accent-orange-subtler: #FCE4A6;
    --ds-background-accent-orange-subtler-hovered: #FBD779;
    --ds-background-accent-orange-subtler-pressed: #FBC828;
    --ds-background-accent-orange-subtlest: #FFF5DB;
    --ds-background-accent-orange-subtlest-hovered: #FCE4A6;
    --ds-background-accent-orange-subtlest-pressed: #FBD779;
    --ds-background-accent-purple-bolder: #964AC0;
    --ds-background-accent-purple-bolder-hovered: #803FA5;
    --ds-background-accent-purple-bolder-pressed: #673286;
    --ds-background-accent-purple-subtle: #C97CF4;
    --ds-background-accent-purple-subtle-hovered: #D8A0F7;
    --ds-background-accent-purple-subtle-pressed: #E3BDFA;
    --ds-background-accent-purple-subtler: #EED7FC;
    --ds-background-accent-purple-subtler-hovered: #E3BDFA;
    --ds-background-accent-purple-subtler-pressed: #D8A0F7;
    --ds-background-accent-purple-subtlest: #F8EEFE;
    --ds-background-accent-purple-subtlest-hovered: #EED7FC;
    --ds-background-accent-purple-subtlest-pressed: #E3BDFA;
    --ds-background-accent-red-bolder: #C9372C;
    --ds-background-accent-red-bolder-hovered: #AE2E24;
    --ds-background-accent-red-bolder-pressed: #872821;
    --ds-background-accent-red-subtle: #F87168;
    --ds-background-accent-red-subtle-hovered: #FD9891;
    --ds-background-accent-red-subtle-pressed: #FFB8B2;
    --ds-background-accent-red-subtler: #FFD5D2;
    --ds-background-accent-red-subtler-hovered: #FFB8B2;
    --ds-background-accent-red-subtler-pressed: #FD9891;
    --ds-background-accent-red-subtlest: #FFECEB;
    --ds-background-accent-red-subtlest-hovered: #FFD5D2;
    --ds-background-accent-red-subtlest-pressed: #FFB8B2;
    --ds-background-accent-teal-bolder: #227D9B;
    --ds-background-accent-teal-bolder-hovered: #206A83;
    --ds-background-accent-teal-bolder-pressed: #1A5265;
    --ds-background-accent-teal-subtle: #6CC3E0;
    --ds-background-accent-teal-subtle-hovered: #9DD9EE;
    --ds-background-accent-teal-subtle-pressed: #B1E4F7;
    --ds-background-accent-teal-subtler: #C6EDFB;
    --ds-background-accent-teal-subtler-hovered: #B1E4F7;
    --ds-background-accent-teal-subtler-pressed: #9DD9EE;
    --ds-background-accent-teal-subtlest: #E7F9FF;
    --ds-background-accent-teal-subtlest-hovered: #C6EDFB;
    --ds-background-accent-teal-subtlest-pressed: #B1E4F7;
    --ds-background-accent-yellow-bolder: #946F00;
    --ds-background-accent-yellow-bolder-hovered: #7F5F01;
    --ds-background-accent-yellow-bolder-pressed: #614A05;
    --ds-background-accent-yellow-subtle: #EED12B;
    --ds-background-accent-yellow-subtle-hovered: #DDB30E;
    --ds-background-accent-yellow-subtle-pressed: #EFDD4E;
    --ds-background-accent-yellow-subtler: #F5E989;
    --ds-background-accent-yellow-subtler-hovered: #EFDD4E;
    --ds-background-accent-yellow-subtler-pressed: #EED12B;
    --ds-background-accent-yellow-subtlest: #FEF7C8;
    --ds-background-accent-yellow-subtlest-hovered: #F5E989;
    --ds-background-accent-yellow-subtlest-pressed: #EFDD4E;
    --ds-background-brand-bold: #1868DB;
    --ds-background-brand-bold-hovered: #1558BC;
    --ds-background-brand-bold-pressed: #144794;
    --ds-background-brand-boldest: #1C2B42;
    --ds-background-brand-boldest-hovered: #123263;
    --ds-background-brand-boldest-pressed: #144794;
    --ds-background-brand-subtlest: #E9F2FE;
    --ds-background-brand-subtlest-hovered: #CFE1FD;
    --ds-background-brand-subtlest-pressed: #ADCBFB;
    --ds-background-code-added-highlight: #DCFFF1;
    --ds-background-code-added-line: #BAF3DB66;
    --ds-background-code-default: #FFFFFF;
    --ds-background-code-gutter: #F0F1F2;
    --ds-background-code-highlight: #F0F1F2;
    --ds-background-code-removed-highlight: #FFECEB;
    --ds-background-code-removed-line: #FFD5D266;
    --ds-background-danger: #FFECEB;
    --ds-background-danger-bold: #C9372C;
    --ds-background-danger-bold-hovered: #AE2E24;
    --ds-background-danger-bold-pressed: #872821;
    --ds-background-danger-hovered: #FFD5D2;
    --ds-background-danger-pressed: #FFB8B2;
    --ds-background-danger-subtle: #FD9891;
    --ds-background-danger-subtler: #FFD5D2;
    --ds-background-danger-subtler-hovered: #FFB8B2;
    --ds-background-danger-subtler-pressed: #FD9891;
    --ds-background-disabled: #0515240F;
    --ds-background-discovery: #F8EEFE;
    --ds-background-discovery-bold: #964AC0;
    --ds-background-discovery-bold-hovered: #803FA5;
    --ds-background-discovery-bold-pressed: #673286;
    --ds-background-discovery-hovered: #EED7FC;
    --ds-background-discovery-pressed: #E3BDFA;
    --ds-background-discovery-subtle: #D8A0F7;
    --ds-background-discovery-subtler: #EED7FC;
    --ds-background-discovery-subtler-hovered: #E3BDFA;
    --ds-background-discovery-subtler-pressed: #D8A0F7;
    --ds-background-draghandle: #1868DB;
    --ds-background-droptarget: #E9F2FE;
    --ds-background-droptarget-hovered: #CFE1FD;
    --ds-background-information: #E9F2FE;
    --ds-background-information-bold: #1868DB;
    --ds-background-information-bold-hovered: #1558BC;
    --ds-background-information-bold-pressed: #144794;
    --ds-background-information-hovered: #CFE1FD;
    --ds-background-information-pressed: #ADCBFB;
    --ds-background-information-subtle: #8FB8F6;
    --ds-background-information-subtler: #CFE1FD;
    --ds-background-information-subtler-hovered: #ADCBFB;
    --ds-background-information-subtler-pressed: #8FB8F6;
    --ds-background-input: #FFFFFF;
    --ds-background-input-hovered: #F8F8F8;
    --ds-background-input-pressed: #FFFFFF;
    --ds-background-inverse-subtle: #00000029;
    --ds-background-inverse-subtle-hovered: #0000003D;
    --ds-background-inverse-subtle-pressed: #00000052;
    --ds-background-neutral: #0515240F;
    --ds-background-neutral-bold: #292A2E;
    --ds-background-neutral-bold-hovered: #3B3D42;
    --ds-background-neutral-bold-pressed: #505258;
    --ds-background-neutral-hovered: #0B120E24;
    --ds-background-neutral-pressed: #080F214A;
    --ds-background-neutral-subtle-hovered: #0515240F;
    --ds-background-neutral-subtle-pressed: #0B120E24;
    --ds-background-selected: #E9F2FE;
    --ds-background-selected-bold: #1868DB;
    --ds-background-selected-bold-hovered: #1558BC;
    --ds-background-selected-bold-pressed: #123263;
    --ds-background-selected-hovered: #CFE1FD;
    --ds-background-selected-pressed: #8FB8F6;
    --ds-background-success: #EFFFD6;
    --ds-background-success-bold: #5B7F24;
    --ds-background-success-bold-hovered: #4C6B1F;
    --ds-background-success-bold-pressed: #3F5224;
    --ds-background-success-hovered: #D3F1A7;
    --ds-background-success-pressed: #BDE97C;
    --ds-background-success-subtle: #B3DF72;
    --ds-background-success-subtler: #D3F1A7;
    --ds-background-success-subtler-hovered: #BDE97C;
    --ds-background-success-subtler-pressed: #B3DF72;
    --ds-background-warning: #FFF5DB;
    --ds-background-warning-hovered: #FCE4A6;
    --ds-background-warning-pressed: #FBD779;
    --ds-background-warning-subtle: #FBD779;
    --ds-background-warning-subtler: #FCE4A6;
    --ds-background-warning-subtler-hovered: #FBD779;
    --ds-background-warning-subtler-pressed: #FBC828;
    --ds-blanket: #050C1F75;
    --ds-blanket-danger: #EF5C4814;
    --ds-blanket-selected: #388BFF14;
    --ds-border: #0B120E24;
    --ds-border-accent-blue: #357DE8;
    --ds-border-accent-blue-subtle: #8FB8F6;
    --ds-border-accent-gray: #7D818A;
    --ds-border-accent-gray-subtle: #B7B9BE;
    --ds-border-accent-green: #22A06B;
    --ds-border-accent-green-subtle: #7EE2B8;
    --ds-border-accent-lime: #6A9A23;
    --ds-border-accent-lime-subtle: #B3DF72;
    --ds-border-accent-magenta: #CD519D;
    --ds-border-accent-magenta-subtle: #F797D2;
    --ds-border-accent-orange: #E06C00;
    --ds-border-accent-orange-subtle: #FBC828;
    --ds-border-accent-purple: #AF59E1;
    --ds-border-accent-purple-subtle: #D8A0F7;
    --ds-border-accent-red: #E2483D;
    --ds-border-accent-red-subtle: #FD9891;
    --ds-border-accent-teal: #2898BD;
    --ds-border-accent-teal-subtle: #9DD9EE;
    --ds-border-accent-yellow: #B38600;
    --ds-border-accent-yellow-subtle: #EED12B;
    --ds-border-bold: #7D818A;
    --ds-border-brand: #1868DB;
    --ds-border-code: #0B120E24;
    --ds-border-danger: #E2483D;
    --ds-border-danger-subtle: #FD9891;
    --ds-border-disabled: #0515240F;
    --ds-border-discovery: #AF59E1;
    --ds-border-discovery-subtle: #D8A0F7;
    --ds-border-dropindicator: #357DE8;
    --ds-border-dropindicator-warning: #E06C00;
    --ds-border-focused: #4688EC;
    --ds-border-information: #357DE8;
    --ds-border-information-subtle: #8FB8F6;
    --ds-border-input: #8C8F97;
    --ds-border-input-search: #0B120E24;
    --ds-border-inverse: #FFFFFF;
    --ds-border-selected: #1868DB;
    --ds-border-success: #6A9A23;
    --ds-border-success-subtle: #B3DF72;
    --ds-border-warning: #E06C00;
    --ds-border-warning-subtle: #FBC828;
    --ds-chart-blue-bold: #4688EC;
    --ds-chart-blue-bold-hovered: #357DE8;
    --ds-chart-blue-bolder: #357DE8;
    --ds-chart-blue-bolder-hovered: #1868DB;
    --ds-chart-blue-boldest: #1558BC;
    --ds-chart-blue-boldest-hovered: #123263;
    --ds-chart-brand: #357DE8;
    --ds-chart-brand-hovered: #1868DB;
    --ds-chart-categorical-1: #357DE8;
    --ds-chart-categorical-1-hovered: #1868DB;
    --ds-chart-categorical-2: #82B536;
    --ds-chart-categorical-2-hovered: #6A9A23;
    --ds-chart-categorical-3: #BF63F3;
    --ds-chart-categorical-3-hovered: #AF59E1;
    --ds-chart-categorical-4: #F68909;
    --ds-chart-categorical-4-hovered: #E06C00;
    --ds-chart-categorical-5-hovered: #123263;
    --ds-chart-categorical-6-hovered: #803FA5;
    --ds-chart-categorical-7-hovered: #2898BD;
    --ds-chart-categorical-8: #BD5B00;
    --ds-chart-categorical-8-hovered: #7A3B00;
    --ds-chart-danger-bold: #872821;
    --ds-chart-danger-bold-hovered: #5D1F1A;
    --ds-chart-danger-hovered: #C9372C;
    --ds-chart-discovery-bold: #803FA5;
    --ds-chart-discovery-bold-hovered: #964AC0;
    --ds-chart-discovery-hovered: #AF59E1;
    --ds-chart-gray-bold: #8C8F97;
    --ds-chart-gray-bold-hovered: #7D818A;
    --ds-chart-gray-bolder: #7D818A;
    --ds-chart-gray-bolder-hovered: #6B6E76;
    --ds-chart-gray-boldest: #505258;
    --ds-chart-gray-boldest-hovered: #3B3D42;
    --ds-chart-green-bold: #22A06B;
    --ds-chart-green-bold-hovered: #1F845A;
    --ds-chart-green-bolder: #1F845A;
    --ds-chart-green-bolder-hovered: #216E4E;
    --ds-chart-green-boldest: #216E4E;
    --ds-chart-green-boldest-hovered: #164B35;
    --ds-chart-information: #357DE8;
    --ds-chart-information-bold: #1558BC;
    --ds-chart-information-bold-hovered: #123263;
    --ds-chart-information-hovered: #1868DB;
    --ds-chart-lime-bold: #6A9A23;
    --ds-chart-lime-bold-hovered: #5B7F24;
    --ds-chart-lime-bolder: #5B7F24;
    --ds-chart-lime-bolder-hovered: #4C6B1F;
    --ds-chart-lime-boldest: #4C6B1F;
    --ds-chart-lime-boldest-hovered: #37471F;
    --ds-chart-magenta-bold: #DA62AC;
    --ds-chart-magenta-bold-hovered: #CD519D;
    --ds-chart-magenta-bolder: #CD519D;
    --ds-chart-magenta-bolder-hovered: #AE4787;
    --ds-chart-magenta-boldest: #943D73;
    --ds-chart-magenta-boldest-hovered: #50253F;
    --ds-chart-neutral: #8C8F97;
    --ds-chart-neutral-hovered: #7D818A;
    --ds-chart-orange-bold: #E06C00;
    --ds-chart-orange-bold-hovered: #BD5B00;
    --ds-chart-orange-bolder: #BD5B00;
    --ds-chart-orange-bolder-hovered: #9E4C00;
    --ds-chart-orange-boldest: #7A3B00;
    --ds-chart-orange-boldest-hovered: #693200;
    --ds-chart-purple-bold: #BF63F3;
    --ds-chart-purple-bold-hovered: #AF59E1;
    --ds-chart-purple-bolder: #AF59E1;
    --ds-chart-purple-bolder-hovered: #964AC0;
    --ds-chart-purple-boldest: #803FA5;
    --ds-chart-purple-boldest-hovered: #48245D;
    --ds-chart-red-bold: #F15B50;
    --ds-chart-red-bold-hovered: #E2483D;
    --ds-chart-red-bolder: #E2483D;
    --ds-chart-red-bolder-hovered: #C9372C;
    --ds-chart-red-boldest: #AE2E24;
    --ds-chart-red-boldest-hovered: #5D1F1A;
    --ds-chart-success-bold: #5B7F24;
    --ds-chart-success-bold-hovered: #4C6B1F;
    --ds-chart-success-hovered: #6A9A23;
    --ds-chart-teal-bold: #2898BD;
    --ds-chart-teal-bold-hovered: #227D9B;
    --ds-chart-teal-bolder: #227D9B;
    --ds-chart-teal-bolder-hovered: #206A83;
    --ds-chart-teal-boldest: #206A83;
    --ds-chart-teal-boldest-hovered: #164555;
    --ds-chart-warning-bold: #BD5B00;
    --ds-chart-warning-bold-hovered: #9E4C00;
    --ds-chart-warning-hovered: #E06C00;
    --ds-chart-yellow-bold: #B38600;
    --ds-chart-yellow-bold-hovered: #946F00;
    --ds-chart-yellow-bolder: #946F00;
    --ds-chart-yellow-bolder-hovered: #7F5F01;
    --ds-chart-yellow-boldest: #7F5F01;
    --ds-chart-yellow-boldest-hovered: #533F04;
    --ds-elevation-surface-current: #FFFFFF;
    --ds-icon: #292A2E;
    --ds-icon-accent-blue: #357DE8;
    --ds-icon-accent-gray: #7D818A;
    --ds-icon-accent-green: #22A06B;
    --ds-icon-accent-lime: #6A9A23;
    --ds-icon-accent-magenta: #CD519D;
    --ds-icon-accent-orange: #E06C00;
    --ds-icon-accent-purple: #AF59E1;
    --ds-icon-accent-red: #C9372C;
    --ds-icon-accent-teal: #2898BD;
    --ds-icon-accent-yellow: #B38600;
    --ds-icon-brand: #1868DB;
    --ds-icon-danger: #C9372C;
    --ds-icon-disabled: #080F214A;
    --ds-icon-discovery: #AF59E1;
    --ds-icon-information: #357DE8;
    --ds-icon-inverse: #FFFFFF;
    --ds-icon-selected: #1868DB;
    --ds-icon-subtle: #505258;
    --ds-icon-subtlest: #6B6E76;
    --ds-icon-success: #6A9A23;
    --ds-icon-warning: #E06C00;
    --ds-icon-warning-inverse: #292A2E;
    --ds-interaction-hovered: #00000029;
    --ds-interaction-pressed: #00000052;
    --ds-link: #1868DB;
    --ds-link-pressed: #1558BC;
    --ds-link-visited: #803FA5;
    --ds-link-visited-pressed: #48245D;
    --ds-rovo-background-brand-bold: #000000;
    --ds-rovo-background-brand-bold-hovered: #1E1F21;
    --ds-rovo-background-brand-bold-pressed: #292A2E;
    --ds-rovo-border-blue: #1868DB;
    --ds-rovo-border-lime: #6A9A23;
    --ds-rovo-border-purple: #AF59E1;
    --ds-rovo-icon-blue: #1868DB;
    --ds-rovo-icon-lime: #6A9A23;
    --ds-rovo-icon-purple: #AF59E1;
    --ds-rovo-surface-overlay: #F8F8F8;
    --ds-rovo-surface-overlay-hovered: #F0F1F2;
    --ds-rovo-surface-overlay-pressed: #DDDEE1;
    --ds-shadow-overflow-perimeter: #1E1F211f;
    --ds-shadow-overflow-spread: #1E1F2129;
    --ds-skeleton: #0515240F;
    --ds-skeleton-subtle: #17171708;
    --ds-surface: #FFFFFF;
    --ds-surface-container: #17171708;
    --ds-surface-container-hovered: #0515240F;
    --ds-surface-container-pressed: #0B120E24;
    --ds-surface-hovered: #F0F1F2;
    --ds-surface-overlay: #FFFFFF;
    --ds-surface-overlay-hovered: #F0F1F2;
    --ds-surface-overlay-pressed: #DDDEE1;
    --ds-surface-pressed: #DDDEE1;
    --ds-surface-raised: #FFFFFF;
    --ds-surface-raised-hovered: #F0F1F2;
    --ds-surface-raised-pressed: #DDDEE1;
    --ds-surface-sunken: #F8F8F8;
    --ds-text: #292A2E;
    --ds-text-accent-blue: #1558BC;
    --ds-text-accent-blue-bolder: #123263;
    --ds-text-accent-gray: #505258;
    --ds-text-accent-gray-bolder: #1E1F21;
    --ds-text-accent-green: #216E4E;
    --ds-text-accent-green-bolder: #164B35;
    --ds-text-accent-lime: #4C6B1F;
    --ds-text-accent-lime-bolder: #37471F;
    --ds-text-accent-magenta: #943D73;
    --ds-text-accent-magenta-bolder: #50253F;
    --ds-text-accent-orange: #9E4C00;
    --ds-text-accent-orange-bolder: #693200;
    --ds-text-accent-purple: #803FA5;
    --ds-text-accent-purple-bolder: #48245D;
    --ds-text-accent-red: #AE2E24;
    --ds-text-accent-red-bolder: #5D1F1A;
    --ds-text-accent-teal: #206A83;
    --ds-text-accent-teal-bolder: #164555;
    --ds-text-accent-yellow: #7F5F01;
    --ds-text-accent-yellow-bolder: #533F04;
    --ds-text-brand: #1868DB;
    --ds-text-code-accent-1: #943D73;
    --ds-text-code-accent-2: #1558BC;
    --ds-text-code-comments: #505258;
    --ds-text-code-default: #505258;
    --ds-text-code-functions: #216E4E;
    --ds-text-code-gutter: #6B6E76;
    --ds-text-code-keywords: #AE2E24;
    --ds-text-code-numbers: #7F5F01;
    --ds-text-code-operators: #292A2E;
    --ds-text-code-strings: #4C6B1F;
    --ds-text-code-tags: #9E4C00;
    --ds-text-danger: #AE2E24;
    --ds-text-danger-bolder: #5D1F1A;
    --ds-text-disabled: #080F214A;
    --ds-text-discovery: #803FA5;
    --ds-text-discovery-bolder: #48245D;
    --ds-text-information: #1558BC;
    --ds-text-information-bolder: #123263;
    --ds-text-inverse: #FFFFFF;
    --ds-text-selected: #1868DB;
    --ds-text-subtle: #505258;
    --ds-text-subtlest: #6B6E76;
    --ds-text-success: #4C6B1F;
    --ds-text-success-bolder: #37471F;
    --ds-text-warning: #9E4C00;
    --ds-text-warning-bolder: #693200;
    --ds-text-warning-inverse: #292A2E;
  }
  `;

  const styleEl = document.createElement('style');
  styleEl.id = 'bj-style';
  styleEl.textContent = CSS;
  document.head.appendChild(styleEl);

  /* ----------------------------------------------------------- field marking */

  // Climb to the outermost element still describing the same field, so the
  // label and the value are dimmed together rather than just the value.
  const outermostFor = (el, keyMatch) => {
    let best = el, n = el;
    for (let i = 0; i < 8 && n && n !== document.body; i++) {
      const tid = n.getAttribute && n.getAttribute('data-testid');
      if (tid && keyMatch && tid.includes(keyMatch)) best = n;
      n = n.parentElement;
    }
    return best;
  };

  const fieldKeyOf = tid => {
    if (!tid) return null;
    const cf = tid.match(/customfield_\d+/);
    return cf ? cf[0] : null;
  };

  let counts = { empty: 0, filled: 0, prose: 0 };
  let splitFailed = false;

  const mark = () => {
    const seen = new Set();
    // Counted as fields, not as placeholder elements: one field can hold
    // several of those, and its label gets marked too, which is how the button
    // came to claim 37 empty fields where 73 elements were marked.
    const emptyFields = new Set();
    counts = { empty: 0, filled: 0, prose: 0 };

    // 1. empty fields, found by their placeholder text
    document.querySelectorAll('span, div, button, a').forEach(el => {
      if (el.children.length) return;
      const text = (el.textContent || '').trim();
      if (!PLACEHOLDERS.has(text)) return;
      const wrapper = el.closest(FIELD_WRAPPER);
      if (!wrapper) return;
      const testid = wrapper.getAttribute('data-testid') || '';
      if (NEVER_HIDE.some(name => testid.indexOf(name) !== -1)) return;
      const key = fieldKeyOf(testid);
      const block = key ? outermostFor(wrapper, key) : wrapper;
      block.setAttribute('data-bj-field', 'empty');
      if (key) {
        // the label often sits outside the value's wrapper
        document.querySelectorAll(`[data-testid*="${key}"]`).forEach(sib => {
          if (sib.matches(LABELS)) sib.setAttribute('data-bj-field', 'empty');
        });
        seen.add(key);
      }
      emptyFields.add(key || block);
    });
    counts.empty = emptyFields.size;

    // 2. filled fields and written-out (rich text) fields
    // The spine marks genuine prose. A rich-text field holding a single short
    // line is not prose - a terracotta bar beside six words reads as a mistake -
    // so it is left plain and the length rule below puts it in one column like
    // any other short value.
    document.querySelectorAll('[data-testid^="issue.views.field.rich-text."]').forEach(el => {
      const text = (el.textContent || '').trim();
      if (!text || PLACEHOLDERS.has(text)) { el.removeAttribute('data-bj-prose'); return; }
      if (text.length < 120) { el.removeAttribute('data-bj-prose'); return; }
      el.setAttribute('data-bj-prose', '1');
      counts.prose++;
    });

    document.querySelectorAll('[data-testid^="issue.issue-view-layout.issue-view-"]').forEach(el => {
      if (el.getAttribute('data-bj-field') === 'empty') return;
      const key = fieldKeyOf(el.getAttribute('data-testid'));
      if (key && seen.has(key)) return;
      el.setAttribute('data-bj-field', 'filled');
      counts.filled++;
    });

    tagGrid();
    if (state.enabled && state.grid) { splitZones(); placeQuickAdd(); }
    else { restoreZones(); restoreQuickAdd(); }
    tagEmptyCells();
    tagLines();
    tagAgent();
    tagAiControls();
    tagPanelFills();
    tagDashboard();
    collapseGadgets();
    applyTheme();
    placeControls();
    applyClasses();
    renderPanel();
  };

  // The field list's own container, found by structure rather than by class
  // name: of all the ancestors the fields pass through, the one with the most
  // field-bearing children is the list. Anything higher funnels every field
  // through a single child, so it scores 1 and loses.
  const tagGrid = () => {
    // Stick with the container already chosen while it is still on the page.
    // Choosing again after the fields have been moved would pick the left-hand
    // zone - it is the thing with the most field children by then - and then
    // split that, and split the result, and so on. Third time this script has
    // had to learn that it must not re-read what it has itself rearranged.
    const chosen = document.querySelector('[data-bj-grid]');
    if (chosen && chosen.isConnected) return;
    // Only the main column. The right-hand context column also holds fields,
    // and on a ticket without a custom field panel it holds MORE of them - so
    // an unscoped search picks a 223px column and splits that, which was never
    // what the two zones were for. The context column has its own treatment.
    const scope = document.querySelector('[data-testid="issue.views.issue-details.issue-layout.container-left"]');
    if (!scope) return;
    const fields = scope.querySelectorAll('[data-bj-field]');
    if (!fields.length) return;
    const score = new Map();
    fields.forEach(f => {
      let n = f;
      for (let i = 0; i < 12 && n && n !== scope && n !== document.body; i++) {
        const parent = n.parentElement;
        if (!parent) break;
        let kids = score.get(parent);
        if (!kids) { kids = new Set(); score.set(parent, kids); }
        kids.add(n);
        n = parent;
      }
    });
    let best = null, bestCount = 0;
    score.forEach((kids, el) => { if (kids.size > bestCount) { bestCount = kids.size; best = el; } });
    if (!best || bestCount < 5) return;
    document.querySelectorAll('[data-bj-grid]').forEach(el => {
      if (el !== best) el.removeAttribute('data-bj-grid');
    });
    best.setAttribute('data-bj-grid', String(bestCount));
  };

  // Which zone a field belongs in. Decided from what Jira says the field is,
  // not from how it looks: a dropdown holding one short word and a paragraph
  // holding one short word are the same size on screen and belong in different
  // places. Anything unrecognised goes left, where there is room for it.
  const zoneOf = (cell) => {
    const has = sel => !!cell.querySelector(sel);
    if (has('[data-testid^="issue.views.field.rich-text."]')) return 'text';
    if (has('[data-testid*="single-line-text"]')) return 'text';
    if (has('[data-testid*="select-inline-edit"], [data-testid*="single-select-field"], [data-testid*="multi-select"]')) return 'choice';
    if (has('[data-testid*="date-inline-edit"], [data-testid*="date-field"]')) return 'choice';
    if (has('[data-testid*="radio"], [data-testid*="checkbox"]')) return 'choice';
    if (has('[data-testid*="option-tag"], [data-testid*="field-tag"]')) return 'choice';
    return 'text';
  };

  // The order the fields were in before anything was moved, so the page can be
  // handed back to Jira exactly as it was built.
  let originalOrder = null;

  // A field needs about 620px to show its label and its widest value side by
  // side - measured on a real ticket, not chosen. Under 700px the two zones
  // stack.
  //
  // 700 confirmed by Michele on 2026-12-18 against how he actually works: a 34"
  // screen with the window at 60% or 40% of it. Measured on his laptop, Jira's
  // own furniture takes 673px of the viewport before the ticket gets any - a
  // 320px left sidebar and a 313px context column - so the main column comes to
  // roughly 1245px at 60% and 557px at 40%. At 557px a split would leave the
  // dropdown column about 155px, too narrow for a value like "BU / Department
  // Priority" without ugly wrapping, so stacking is the better layout there.
  // The lever for columns at 40% is collapsing Jira's sidebar, which hands those
  // 320px straight to the main column - not lowering this number. Safe to measure: making this element a grid changes how its children
  // are laid out, never its own width, so reading it cannot be upset by the
  // script's own output.
  const SPLIT_NEEDS = 700;

  const splitZones = () => {
    const grid = document.querySelector('[data-bj-grid]');
    if (!grid) return;
    if (grid.getBoundingClientRect().width < SPLIT_NEEDS) grid.setAttribute('data-bj-narrow', '1');
    else grid.removeAttribute('data-bj-narrow');
    const zoneEls = () => ({
      text: grid.querySelector(':scope > [data-bj-zone="text"]'),
      choice: grid.querySelector(':scope > [data-bj-zone="choice"]')
    });
    let { text, choice } = zoneEls();
    if (!originalOrder) {
      originalOrder = Array.from(grid.children).filter(c => !c.hasAttribute('data-bj-zone'));
    }
    if (!text) {
      text = document.createElement('div');
      text.setAttribute('data-bj-zone', 'text');
      grid.appendChild(text);
    }
    if (!choice) {
      choice = document.createElement('div');
      choice.setAttribute('data-bj-zone', 'choice');
      grid.appendChild(choice);
    }
    Array.from(grid.children).forEach(cell => {
      if (cell === text || cell === choice) return;
      (zoneOf(cell) === 'choice' ? choice : text).appendChild(cell);
    });
  };

  const restoreZones = () => {
    const grid = document.querySelector('[data-bj-grid]');
    if (!grid || !originalOrder) return;
    originalOrder.filter(cell => cell.isConnected).forEach(cell => grid.appendChild(cell));
    grid.querySelectorAll(':scope > [data-bj-zone]').forEach(zone => zone.remove());
  };

  // The right column should carry no lines. Its panel outlines and row rules
  // are handled by selector above, but Jira draws a few more as plain unnamed
  // divs with nothing to aim at, so those are found by the colour they are
  // actually drawn in and tagged.
  //
  // Only ever adds the tag, never removes it: the rule it switches on makes the
  // border transparent, so a second look would see no line, untag it, and the
  // line would come back - on every mutation, for ever. Stale tags are not a
  // problem because Jira replaces these nodes outright when it re-renders.
  const tagLines = () => {
    const right = document.querySelector('[data-testid="issue.views.issue-details.issue-layout.container-right"]');
    if (!right) return;
    right.querySelectorAll('div:not([data-testid])').forEach(el => {
      if (el.hasAttribute('data-bj-noline')) return;
      if (el.closest('button, a, input, [role="button"], [role="textbox"]')) return;
      if (el.getBoundingClientRect().width < 200) return;
      const style = getComputedStyle(el);
      const drawn = (width, colour) =>
        width > 0 && width < 3 && colour !== 'rgba(0, 0, 0, 0)' && colour !== 'transparent';
      // All four sides. Checking only top and bottom is how the vertical lines
      // survived two rounds of being told to go.
      const lined = ['Top', 'Bottom', 'Left', 'Right'].some(side =>
        drawn(parseFloat(style['border' + side + 'Width']) || 0, style['border' + side + 'Color']));
      if (lined) el.setAttribute('data-bj-noline', '1');
    });
  };

  // Tag the small group holding the icon buttons, found as the lowest element
  // that contains all of them.
  //
  // This used to climb until it found something at least 900px wide, which was
  // a trap of the worst kind: taking it out of the flow shrank it below 900px,
  // so the next pass climbed higher and tagged a bigger ancestor, and the pass
  // after that higher still, until it had tagged the whole main column and
  // positioned it absolutely on top of the right-hand column. Nothing here may
  // depend on a measurement this script's own styling changes.
  //
  // The two guards below are the backstop: the group is a handful of buttons,
  // so anything holding the title or more than 40 elements is not it, whatever
  // the climb says.
  const placeQuickAdd = () => {
    const buttons = Array.from(document.querySelectorAll('[data-testid^="issue-view-foundation.quick-add"]'));
    if (!buttons.length) return;
    let group = buttons[0].parentElement;
    for (let i = 0; i < 8 && group && group !== document.body; i++) {
      if (buttons.every(b => group.contains(b))) break;
      group = group.parentElement;
    }
    // The header row: the first flex container above the breadcrumbs that is as
    // wide as the card. Measured on elements this script does not restyle, so
    // reading them cannot be upset by its own output.
    const crumb = document.querySelector('[data-testid="issue.views.issue-base.foundation.breadcrumbs.current-issue.item"]');
    const card = document.querySelector('[data-testid="issue.views.issue-details.issue-layout.left-most-column"]');
    let list = null;
    if (crumb && card) {
      const cardWidth = card.getBoundingClientRect().width;
      let n = crumb.closest('nav');
      for (let i = 0; i < 6 && n; i++) {
        const style = getComputedStyle(n);
        if (style.display.indexOf('flex') !== -1 && n.getBoundingClientRect().width > cardWidth * 0.8) { list = n; break; }
        n = n.parentElement;
      }
    }
    const unusable = !group || group === document.body ||
      group.querySelector('h1') ||
      group.querySelectorAll('*').length > 40 ||
      (group.getAttribute('data-testid') || '').startsWith('issue.views.issue-details');
    document.querySelectorAll('[data-bj-quickadd]').forEach(el => {
      if (unusable || el !== group) el.removeAttribute('data-bj-quickadd');
    });
    if (unusable) return;
    group.setAttribute('data-bj-quickadd', '1');

    // Into a slot of its own at the end of the header row.
    if (!list) return;
    let slot = list.querySelector(':scope > [data-bj-crumb-slot]');
    if (!slot) {
      slot = document.createElement('div');
      slot.setAttribute('data-bj-crumb-slot', '1');
      list.appendChild(slot);
    }
    if (group.parentElement !== slot) {
      if (!quickAddHome) quickAddHome = { parent: group.parentElement, next: group.nextSibling };
      slot.appendChild(group);
    }
  };

  // A cell holding nothing but empty fields is itself empty. Marked separately
  // because hiding the fields alone left three cells drawing 18px of nothing.
  const tagEmptyCells = () => {
    const cells = document.querySelectorAll('[data-bj-zone] > *, [data-bj-grid] > *:not([data-bj-zone])');
    cells.forEach(cell => {
      if (!cell.querySelector('[data-bj-field]')) { cell.removeAttribute('data-bj-cell-state'); return; }
      const hasContent = cell.querySelector('[data-bj-field="filled"], [data-bj-prose]');
      if (hasContent) cell.removeAttribute('data-bj-cell-state');
      else cell.setAttribute('data-bj-cell-state', 'empty');
    });
  };

  // Where the icon buttons were before they were moved, so they can go back.
  let quickAddHome = null;

  const restoreQuickAdd = () => {
    const group = document.querySelector('[data-bj-quickadd]');
    if (group && quickAddHome && quickAddHome.parent && quickAddHome.parent.isConnected) {
      const next = quickAddHome.next && quickAddHome.next.isConnected ? quickAddHome.next : null;
      quickAddHome.parent.insertBefore(group, next);
    }
    document.querySelectorAll('[data-bj-crumb-slot]').forEach(slot => slot.remove());
  };

  // The Agent sessions panel. Found from its own heading, then up to the first
  // ancestor that also holds the disclaimer or the Start work button, so the
  // whole block goes rather than leaving its padding behind.
  // The AI controls: Agents, Improve Change Request, both Summarise buttons and
  // the floating Rovo button. Those with a testid are found by it; "Summarise
  // work item" has none, so it is found by its words.
  const AI_CONTROLS = [
    '[data-testid="ai-agents-button.button"]',
    '[data-testid^="issue-improve-issue-dropdown"]',
    '[data-testid^="issue-smart-request-summary-trigger"]',
    '[data-testid="platform-ai-button"]',
    '[data-testid^="rovo-button-quick-input"]',
    // The whole corner, not just the button: hiding the button on its own left
    // the dark shape it sits in behind, which is the shadow Michele saw.
    '[data-testid^="layout-controller.ui.bottom-right-corner"]'
  ].join(', ');

  const tagAiControls = () => {
    document.querySelectorAll(AI_CONTROLS).forEach(el => el.setAttribute('data-bj-hide', '1'));
    document.querySelectorAll('button, a, [role="button"]').forEach(el => {
      if (el.hasAttribute('data-bj-hide')) return;
      const label = (el.textContent || '').trim();
      if (/^summarise work item/i.test(label)) el.setAttribute('data-bj-hide', '1');
      // Ask Rovo has no testid of its own; hiding it is what frees the slot in
      // the top bar that the controls now use.
      if (/^ask rovo$/i.test(label)) el.setAttribute('data-bj-hide', '1');
    });
    // The floating button sits in a fixed wrapper of its own; hiding the button
    // alone would leave its circle of backdrop behind.
    const floating = document.querySelector('[data-testid="platform-ai-button"]');
    if (floating) {
      let n = floating;
      for (let i = 0; i < 6 && n && n !== document.body; i++) {
        if (getComputedStyle(n).position === 'fixed') { n.setAttribute('data-bj-hide', '1'); break; }
        n = n.parentElement;
      }
    }
  };

  // The panel titles sit on a div with no attribute of its own, painted in
  // Jira's surface colour. Walk up from each title and clear whatever is
  // painted, so the card is one colour.
  //
  // Only ever adds the tag: the rule it switches on makes the background
  // transparent, so looking again would find nothing to tag and the colour
  // would come back on every pass.
  const tagPanelFills = () => {
    const right = document.querySelector('[data-testid="issue.views.issue-details.issue-layout.container-right"]');
    if (!right) return;
    right.querySelectorAll('[data-testid="issue-view-layout-group.common.ui.collapsible-group-factory.title"]').forEach(title => {
      let n = title;
      // Eight, not five: the div that paints the bar is the sixth element above
      // the title, so a five-step climb never reached it.
      for (let i = 0; i < 8 && n && n !== right; i++) {
        if (!n.hasAttribute('data-bj-flat')) {
          const bg = getComputedStyle(n).backgroundColor;
          if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') n.setAttribute('data-bj-flat', '1');
        }
        n = n.parentElement;
      }
    });
  };

  // A dashboard's sheet and a gadget's card are both plain divs with nothing to
  // aim at, and they are painted the same colour. They are told apart by what
  // they hold: the innermost painted element above a gadget's own markup is
  // that gadget's card, and a painted element that merely contains those cards
  // is the sheet behind them.
  //
  // Only ever adds a tag. Both rules it switches on change the backgrounds this
  // reads, so looking again would see something different - the mistake made
  // three times earlier in this script.
  const tagDashboard = () => {
    const root = document.querySelector('[data-testid="dashboard-internal-common.ui.container.div"]');
    if (!root) return;
    const painted = el => {
      const bg = getComputedStyle(el).backgroundColor;
      return bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent';
    };
    const cards = new Set();
    root.querySelectorAll('[data-testid^="dashboard-internal-common.ui.gadget"]').forEach(gadget => {
      let n = gadget;
      for (let i = 0; i < 8 && n && n !== root; i++) {
        if (n.hasAttribute('data-bj-gadget')) { cards.add(n); break; }
        if (painted(n)) { n.setAttribute('data-bj-gadget', '1'); cards.add(n); break; }
        n = n.parentElement;
      }
    });
    if (!cards.size) return;
    root.querySelectorAll('div').forEach(el => {
      if (cards.has(el) || el.hasAttribute('data-bj-gadget') || el.hasAttribute('data-bj-sheet')) return;
      const r = el.getBoundingClientRect();
      if (r.width < 600 || r.height < 150) return;
      if (!painted(el)) return;
      if (el.querySelector('[data-bj-gadget]')) el.setAttribute('data-bj-sheet', '1');
    });
  };

  // Close the gadgets named above, once per page load.
  //
  // Once, not every pass: the gadget is opened again by a second click, so a
  // re-render must not trigger one. The title goes into the handled list BEFORE
  // the click for the same reason - clicking makes Jira re-render, which runs
  // this again. Opening one by hand therefore sticks, which is the point: the
  // script sets the starting state and then leaves it alone.
  const collapsedGadgets = new Set();

  const collapseGadgets = () => {
    if (!COLLAPSE_ON_LOAD.length) return;
    document.querySelectorAll('[data-testid^="dashboard-internal-common.ui.gadget.title"]').forEach(titleEl => {
      const title = (titleEl.textContent || '').trim();
      if (!COLLAPSE_ON_LOAD.some(wanted => wanted.toLowerCase() === title.toLowerCase())) return;
      if (collapsedGadgets.has(title)) return;
      const card = titleEl.closest('[data-bj-gadget]') || titleEl.closest('div[class]');
      if (!card) return;
      const button = card.querySelector('[data-testid$="minimize-restore-button"]');
      if (!button) return;
      collapsedGadgets.add(title);
      // Already closed - nothing to do, and clicking would open it.
      if (card.getBoundingClientRect().height < 140) return;
      button.click();
    });
  };

  const tagAgent = () => {
    const title = document.querySelector('[data-testid="ai-agent-sessions.title-container"]');
    if (!title) return;
    let n = title.parentElement;
    for (let i = 0; i < 4 && n && n !== document.body; i++) {
      if (n.querySelector('[data-testid^="ai-agent-sessions.start-work"], [data-testid^="ai-agent-sessions.agent-panel"], [data-testid^="ai-agent-sessions.ui.disclaimer"]')) {
        n.setAttribute('data-bj-agent', '1');
        return;
      }
      n = n.parentElement;
    }
    title.setAttribute('data-bj-agent', '1');
  };

  // Light, dark, follow the Mac, or leave Jira alone.
  //
  // This writes Jira's own colour mode, which Jira keeps - and saves to the
  // account, so it follows you to other pages and other machines. That is why
  // the default is to touch nothing until asked: changing somebody's account
  // setting is not something a stylesheet should do uninvited.
  const THEME_ORDER = ['jira', 'auto', 'light', 'dark'];

  const resolvedTheme = () => state.theme === 'auto'
    ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    : state.theme;

  const applyTheme = () => {
    const root = document.documentElement;
    const leaveAlone = state.theme === 'jira';
    // Which theme is actually in force: Jira's own when it is left alone,
    // otherwise the chosen one. Everything in this script's palette keys off
    // this, so the two stay in step either way.
    const effective = leaveAlone
      ? (root.getAttribute('data-color-mode') || 'light')
      : resolvedTheme();
    if (root.getAttribute('data-bj-theme') !== effective) root.setAttribute('data-bj-theme', effective);
    const override = leaveAlone ? 'off' : 'on';
    if (root.getAttribute('data-bj-override') !== override) root.setAttribute('data-bj-override', override);
  };

  try {
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (state.theme === 'auto') { applyTheme(); renderPanel(); }
    });
  } catch (e) { /* older browsers: the other three choices still work */ }

  const applyClasses = () => {
    const r = document.documentElement.classList;
    // Off means off: not one class left on the page, so Jira looks exactly as
    // it would without this script.
    if (!state.enabled) {
      ['bj-quiet', 'bj-cards', 'bj-grid', 'bj-readable', 'bj-hide-empty', 'bj-no-agent', 'bj-focus', 'bj-known']
        .forEach(c => r.remove(c));
      restoreZones();
      restoreQuickAdd();
      document.documentElement.removeAttribute('data-bj-override');
      return;
    }
    if (!state.grid) { restoreZones(); restoreQuickAdd(); }
    r.toggle('bj-quiet', !!state.quiet);
    r.toggle('bj-cards', !!state.cards);
    r.toggle('bj-grid', !!state.grid);
    r.toggle('bj-readable', !!state.readable);
    r.toggle('bj-hide-empty', !!state.hideEmpty);
    r.toggle('bj-known', onKnownPage());
    r.toggle('bj-no-agent', !!state.hideAgent);
    r.toggle('bj-focus', !!state.focus);
  };

  // Which page is this? The warning below only means anything on a ticket: on a
  // dashboard there are no issue fields and nothing has gone wrong, so saying
  // "Jira has changed" there was simply untrue.
  const onIssueView = () =>
    !!document.querySelector('[data-testid^="issue.views.issue-details.issue-layout"]');
  const onDashboard = () =>
    !!document.querySelector('[data-testid="dashboard-internal-common.ui.container.div"]');
  // A page this script has something to say about. Anything else is left as
  // Jira built it, rather than half-painted.
  const onKnownPage = () => onIssueView() || onDashboard();

  // Did Jira move the furniture? Only asked where the answer means something.
  const healthy = () => document.querySelectorAll(FIELD_WRAPPER).length > 0;

  /* ------------------------------------------------------------------ panel */

  const host = document.createElement('div');
  host.id = 'bj-host';
  const shadow = host.attachShadow({ mode: 'open' });
  shadow.innerHTML = `
    <style>
      /* Docked into Jira's own top bar, so it takes a slot there and the bar's
         other items lay out around it. Falls back to the bottom-right corner
         only if that bar cannot be found. */
      :host {
        all: initial;
        position: fixed; right: 18px; bottom: 18px; z-index: 99999;
      }
      :host([data-docked]) {
        position: relative; right: auto; bottom: auto;
        display: inline-flex; align-items: center; margin: 0 8px;
      }
      .bar { display: inline-flex; align-items: center; gap: 6px; }
      /* The second button in the bar: show or hide the empty fields, which is
         the one thing worth a click of its own rather than a trip to a menu. */
      button.docked {
        height: 32px; padding: 0 11px; border-radius: 8px;
        border: 1px solid var(--bj-rule, #DCD5CA);
        background: var(--bj-platform, #FBFAF7);
        color: var(--ds-text, #2A2622);
        font-size: 13px; font-weight: 500; cursor: pointer; white-space: nowrap;
      }
      button.docked:hover { border-color: var(--bj-accent, #A2543C); }
      button.docked[disabled] { opacity: .5; cursor: default; }
      * { box-sizing: border-box; font-family: "Atlassian Sans", ui-sans-serif, system-ui, sans-serif; }

      /* Colours come from the palette, which is defined on the page and
         inherits through the shadow boundary, so this follows light and dark. */
      button.trigger {
        display: inline-flex; align-items: center; gap: 7px;
        height: 32px; padding: 0 10px; border-radius: 8px;
        border: 1px solid var(--bj-rule, #DCD5CA);
        background: var(--bj-platform, #FBFAF7);
        color: var(--ds-text, #2A2622);
        font-size: 13px; font-weight: 500; cursor: pointer; white-space: nowrap;
      }
      button.trigger:hover { border-color: var(--bj-accent, #A2543C); }
      .mark { color: var(--bj-accent, #A2543C); font-size: 14px; line-height: 1; }
      .state { color: var(--ds-text-subtlest, #8A8178); font-size: 12px; }

      .menu {
        position: absolute; top: 38px; left: 0; width: 272px;
        background: var(--bj-platform, #FBFAF7); color: var(--ds-text, #2A2622);
        border: 1px solid var(--bj-rule, #DCD5CA); border-radius: 12px;
        padding: 12px 14px 13px; box-shadow: 0 14px 34px -12px rgba(0, 0, 0, .45);
        font-size: 13px; line-height: 1.45;
      }
      .menu[hidden] { display: none; }
      h2 { font-size: 11px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase;
           color: var(--ds-text-subtlest, #8A8178); margin: 0 0 7px; }
      h2 + h2, .group { margin-top: 12px; }
      .row { display: flex; gap: 5px; }
      .row button {
        flex: 1; height: 28px; border-radius: 7px; cursor: pointer; font-size: 12px;
        border: 1px solid var(--bj-rule, #DCD5CA); background: transparent;
        color: var(--ds-text, #2A2622);
      }
      .row button:hover { border-color: var(--bj-accent, #A2543C); }
      .row button[aria-pressed="true"] {
        background: var(--bj-accent, #A2543C);
        border-color: var(--bj-accent, #A2543C);
        color: #FFFFFF;
      }
      button.wide {
        width: 100%; height: 32px; border-radius: 8px; cursor: pointer; font-size: 13px;
        border: 1px solid var(--bj-rule, #DCD5CA); background: transparent;
        color: var(--ds-text, #2A2622);
      }
      button.wide:hover { border-color: var(--bj-accent, #A2543C); }
      button.wide[disabled] { opacity: .5; cursor: default; }
      label { display: flex; align-items: center; gap: 8px; padding: 3px 0; cursor: pointer; }
      input { accent-color: var(--bj-accent, #A2543C); margin: 0; }
      .count { margin-top: 10px; padding-top: 9px; border-top: 1px solid var(--bj-rule, #DCD5CA);
               font-size: 12px; color: var(--ds-text-subtlest, #8A8178); }
      .version { margin-top: 6px; font-size: 11px; color: var(--ds-text-subtlest, #8A8178); }
      .warn { color: #D4603F; }
    </style>
    <div class="bar">
      <button class="trigger" type="button" title="Better Jira">
        <span class="mark">&#10022;</span><span class="state"></span>
      </button>
      <button class="docked" type="button" data-act="empty">Hide empty fields</button>
    </div>
    <div class="menu" hidden>
      <h2>Theme</h2>
      <div class="row">
        <button type="button" data-theme="jira" title="Leave Jira's own setting alone">Jira's</button>
        <button type="button" data-theme="auto" title="Follow the Mac">Auto</button>
        <button type="button" data-theme="light">Light</button>
        <button type="button" data-theme="dark">Dark</button>
      </div>
      <h2 class="group">Fields</h2>
      <label><input type="checkbox" data-opt="quiet"> Quiet the field list</label>
      <label><input type="checkbox" data-opt="cards"> Cards and background</label>
      <label><input type="checkbox" data-opt="grid"> Two columns by field type</label>
      <label><input type="checkbox" data-opt="readable"> Readable text width</label>
      <label><input type="checkbox" data-opt="hideAgent"> Hide the AI buttons</label>
      <label><input type="checkbox" data-opt="focus"> Hide the sidebar</label>
      <h2 class="group">All of it</h2>
      <button class="wide" type="button" data-act="enabled">Turn theme off</button>
      <div class="count"></div>
      <div class="version"></div>
    </div>
  `;

  const panel = shadow.querySelector('.menu');
  const trigger = shadow.querySelector('button.trigger');
  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    panel.hidden = !panel.hidden;
  });
  // A menu that will not close is worse than no menu.
  addEventListener('click', () => { if (!panel.hidden) panel.hidden = true; });
  shadow.addEventListener('click', (e) => e.stopPropagation());
  addEventListener('keydown', (e) => { if (e.key === 'Escape') panel.hidden = true; });

  const flip = (key) => {
    state[key] = !state[key];
    save(state);
    applyClasses();
    renderPanel();
  };
  shadow.querySelector('button.docked[data-act="empty"]').addEventListener('click', () => flip('hideEmpty'));
  // Turning the theme off and on again needs a reload to put Jira's own layout
  // back properly, so the button does it rather than leaving it to be done by
  // hand. The choice is saved first, so the page comes back in the new state.
  shadow.querySelector('button[data-act="enabled"]').addEventListener('click', () => {
    state.enabled = !state.enabled;
    save(state);
    location.reload();
  });
  shadow.querySelectorAll('button[data-theme]').forEach(button => {
    button.addEventListener('click', () => {
      state.theme = button.dataset.theme;
      save(state);
      applyTheme();
      renderPanel();
    });
  });
  shadow.querySelectorAll('input[data-opt]').forEach(input => {
    input.addEventListener('change', () => {
      state[input.dataset.opt] = input.checked;
      save(state);
      applyClasses();
      renderPanel();
    });
  });

  const THEME_SHORT = { jira: "Jira's", auto: 'Auto', light: 'Light', dark: 'Dark' };

  const renderPanel = () => {
    shadow.querySelectorAll('input[data-opt]').forEach(i => { i.checked = !!state[i.dataset.opt]; });
    const box = shadow.querySelector('.count');
    const emptyButton = shadow.querySelector('button.docked[data-act="empty"]');
    const master = shadow.querySelector('button[data-act="enabled"]');
    const stateLabel = shadow.querySelector('.state');
    shadow.querySelector('.version').textContent = 'Better Jira v' + VERSION;

    // The trigger shows the theme in force, so the state is readable without
    // opening the menu - the one thing four icon circles would have given.
    stateLabel.textContent = THEME_SHORT[state.theme] || THEME_SHORT.jira;
    shadow.querySelectorAll('button[data-theme]').forEach(b => {
      b.setAttribute('aria-pressed', String(b.dataset.theme === state.theme));
    });

    master.textContent = state.enabled ? 'Turn theme off' : 'Turn theme on';

    if (!state.enabled) {
      emptyButton.disabled = true;
      emptyButton.textContent = 'Theme is off';
      box.textContent = 'Theme off - this is plain Jira.';
      return;
    }
    emptyButton.disabled = false;

    if (!onIssueView()) {
      emptyButton.disabled = true;
      emptyButton.textContent = 'No ticket here';
      box.textContent = onDashboard()
        ? 'A dashboard. Colours, theme and the gadget cards apply; the field tidying needs a ticket.'
        : 'Not a ticket page. Colours and the theme still apply.';
      return;
    }

    if (!healthy()) {
      emptyButton.disabled = true;
      emptyButton.textContent = 'Jira has changed';
      box.innerHTML = '<span class="warn">Jira\'s layout has changed, so nothing could be restyled. Worth telling Claude.</span>';
      return;
    }

    if (splitFailed) {
      box.innerHTML = '<span class="warn">The two-column split upset the page, so it was undone. ' +
        'Everything else still works. Worth telling Claude.</span>';
      return;
    }

    if (!counts.empty) {
      emptyButton.disabled = true;
      emptyButton.textContent = 'No empty fields';
    } else {
      emptyButton.textContent = (state.hideEmpty ? 'Show ' : 'Hide ') + counts.empty + ' empty fields';
    }

    const verb = state.hideEmpty ? 'hidden' : (state.quiet ? 'dimmed' : 'shown in full');
    box.textContent = `${counts.empty} empty fields ${verb} \u00b7 ${counts.filled} filled \u00b7 ${counts.prose} written out`;
  };

  // Into Jira's own top bar, in the flex group beside the Jira logo, so the
  // control takes a slot of its own and the bar's other items lay out around
  // it. Floating over the page is what put it on top of the search field, and
  // later made a 511px slab in the corner.
  const placeControls = () => {
    const logo = document.querySelector('a[aria-label*="Jira"], [data-testid*="product-home"]');
    const bar = logo && logo.parentElement;
    if (bar && getComputedStyle(bar).display.indexOf('flex') !== -1) {
      if (host.parentElement !== bar) {
        bar.appendChild(host);
        host.setAttribute('data-docked', '1');
      }
      return;
    }
    if (!host.isConnected) {
      host.removeAttribute('data-docked');
      document.body.appendChild(host);
    }
  };

  placeControls();

  /* --------------------------------------------------------------- keep up */

  let queued = false;
  const schedule = () => {
    if (queued) return;
    queued = true;
    const run = () => { queued = false; mark(); };
    ('requestIdleCallback' in window)
      ? requestIdleCallback(run, { timeout: 600 })
      : setTimeout(run, 180);
  };

  new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });

  // Jira is a single-page app: moving to another ticket does not reload.
  let lastPath = location.pathname;
  setInterval(() => {
    if (location.pathname !== lastPath) { lastPath = location.pathname; schedule(); }
  }, 700);

  // Moving a field is the one thing here that could upset Jira rather than
  // just look wrong, so if the page throws the kind of error a moved node
  // causes, the move is undone at once and the panel says so. Better a plain
  // field list than a broken ticket.
  addEventListener('error', (e) => {
    const message = (e && e.message) || '';
    if (!/not a child|NotFoundError|removeChild|insertBefore/i.test(message)) return;
    if (!state.grid) return;
    state.grid = false;
    splitFailed = true;
    save(state);
    restoreZones();
    applyClasses();
    renderPanel();
  });

  // Alt+Shift+J: sidebar on or off, for when you want the width.
  // Alt+Shift+B: the whole theme on or off, for comparing with plain Jira.
  addEventListener('keydown', e => {
    if (!e.altKey || !e.shiftKey) return;
    const key = (e.key || '').toLowerCase();
    if (key === 'j') flip('focus');
    else if (key === 'b') flip('enabled');
  });

  mark();
})();
