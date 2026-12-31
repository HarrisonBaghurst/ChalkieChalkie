# Component Map

## Component Structure

```
components/
  ui/                     ← shared shadcn primitives, restyled onto the tokens
  styleGuide/             ← the admin style guide page (see Design System)
  Workspace.tsx           ← root canvas component; owns CanvasState ref, tool state, pan/zoom
    ├─ BoardHeader.tsx    ← host identity + inline-editable workspace title
    ├─ Toolbar.tsx        ← left toolbar (tools, colour fans via ToolbarButton/ColourSelector,
    │                       undo/redo, and the hidden image/PDF input behind Add image)
    ├─ ParticipantRoster  ← who's in the room (from Presence/others)
    ├─ CursorLayer.tsx    ← renders other users' cursors from Presence, through
    │                       RemoteCursor.tsx (pointer + UserPill), which the home
    │                       page's MockStrokes and StepIllustrations also render
    ├─ SelectionActions   ← delete button pinned under the selection box; the
    │                       only route to delete without a keyboard
    └─ FullscreenLoader   ← shown until the room's first init completes
  UserAvatar.tsx          ← the only way to draw a person, board and dashboard alike.
                            The person's blobatar from `getUserBlobatar`, keyed on
                            the Clerk userId; transparent, no initials;
                            optional `expression`, default `thinking`
  ConnectionNotice        ← held-open toast while the socket is down; strokes
                            keep committing locally behind it
  dashboard/
    DashboardClient.tsx   ← /dashboard; data via useDashboardWorkspaces, filters via
                            useDashboardFilters (both shared with calendar/), role gating
      └─ DashboardShell   ← Sidebar (md+) / Navbar + TabBar swap, and the content column
           ├─ Sidebar.tsx      ← navigation only: wordmark, Navigation, Account pinned to the
           │                     foot, and the edge collapse button
           ├─ PageAction.tsx   ← the page's one action at md+ (see Dashboard Actions); mounts
           │                     whichever modal that action needs
           ├─ PageCrumbs.tsx   ← the small crumb trail naming the page, from the shell's
           │                     required `crumbs` prop; also exports ROOT_CRUMB, the
           │                     brand root the shell prepends. No page draws its own
           │                     heading (see Page Crumbs in Dashboard)
           ├─ cardSurface.ts   ← PANEL_SURFACE / ACTIVE_SURFACE, the two dashboard card
           │                     fills
           ├─ DashboardHero    ← the gradient banner topping /dashboard: greeting, next
           │                     lesson and Join, and a strip for
           │                     a plan warning (see Dashboard Hero in Dashboard)
           ├─ GettingStarted   ← the onboarding step breadcrumbs under the hero (and atop
           │                     connections) until the first lesson runs (see
           │                     Getting-started Steps in Dashboard)
           ├─ Filters.tsx      ← the collaborator popover on its own; the bar it
           │                     sits in is WorkspaceControls (tabs, search,
           │                     clear, DensityMenu), rendered twice — once for
           │                     the mobile list, once as DataTable's toolbar
           ├─ WorkspaceLists   ← upcoming/past tabs
           │    └─ WorkspaceTable + WorkspaceTableRow (+ RowActionsMenu, HoldMenuItem); the
           │       sheet and its dialogs come from hooks/useWorkspaceDetails
           ├─ ClearFiltersButton ← the Clear filters pill, shared by WorkspaceControls and
           │                     CalendarControls; ToolbarReveal is its grow-in animation
           ├─ SearchField.tsx  ← the toolbar search: icon, width sized from its placeholder
           ├─ calendar/        ← app/dashboard/calendar: CalendarClient, CalendarControls,
           │                     CalendarGrid, CalendarDay (one cell, scroll cue),
           │                     CalendarLesson (one chip, opens useWorkspaceDetails)
           ├─ DataTable.tsx    ← the one table shell (see Data Table below), with
           │                     DataTableRow; used by both tables and both skeletons
           ├─ WorkspaceModal   ← create/edit, steps in workspaceModalSteps/ (Details, When,
           │                     Who, Feedback); delete is HoldButton (see Workspace Modal)
           ├─ mobile/          ← the sub-md surface: TabBar (bottom nav + a floating button
           │                     carrying the same one action), WorkspaceList/WorkspaceRow
           │                     + WorkspaceDetailSheet, ConnectionsList/ConnectionRow,
           │                     FiltersSheet
           ├─ connections/     ← app/dashboard/connections: ConnectionsClient, ConnectionsTable +
           │                     ConnectionRow, LinkCodeDialog (generate/redeem tabs), InviteCountdown
           ├─ settings/        ← app/dashboard/settings: SettingsClient, SettingsSection (section,
           │                     row and action primitives plus date helpers), CancelPlanDialog,
           │                     DeleteAccountDialog
           └─ skeletons/       ← loading states mirroring the real layouts, mobile and desktop
  forms/StepperFormDialog ← the one multi-step form dialog, driven by a FormSpec from
                            lib/forms/ (betaRequest, bugReport). Replaced
                            SendMessage.tsx, whose two modes were an if/else through
                            every step, field, validator and review list — add a form by
                            writing a config, never by adding a branch here
  ReportConcernDialog     ← the one Report a concern form, posting to /api/report. Opened
                            from the board roster's flag button, the workspace row menu
                            and mobile detail sheet (all pass workspaceId + members), the
                            Settings Help card (chooseWorkspace) and the Footer (signed
                            out it asks for an email instead). Deliberately not a
                            FormSpec: it needs the member and workspace pickers and must
                            stay one short screen a 13-year-old can use
  Footer.tsx              ← full-bleed bg-background-second band that owns its own
                            padding and max-w-332 column; render it bare at the
                            bottom of a page, never inside a padded wrapper
  home/                   ← Navbar (shared with dashboard/legal; the same
                            wordmark for everyone, with Login + Get started
                            signed out and a Logout that redirects to /
                            signed in, so the mobile dashboard header has no
                            avatar or account menu; on / only it
                            gets a bg-background bar plus two concave
                            radial-gradient corners at the radius-4xl of the
                            hero panel, inset by the navbar's own px, so content
                            scrolling under it keeps a rounded top), Hero (an
                            inset rounded shader-gradient.webp panel filling
                            at least the viewport below the navbar, holding the
                            centred h1 wrapped in SelectionFrame (a
                            border-2 foreground/50 box with solid foreground
                            corner squares, so it reads as selected on the
                            board, with a static "Chalkie Chalkie"
                            RemoteCursor gripping its bottom-right handle),
                            HeroEquation (a static foreground SVG of
                            hand-traced strokes from data/heroEquations.json:
                            pythagoras top-left, euler bottom-right),
                            subheading and CTA above
                            HeroThumbnailWall: one bordered frame clipping a
                            static grid of board thumbnails rotated -12° in
                            plane; below the panel, on the frame colour, a
                            centred h2, body, rule and HERO_TAGS row), hero CTAs,
                            WhatIsSection, HowItWorksSection (server component:
                            a header below a border-t hairline, label on the
                            left and, on the right, an h2 plus an intro
                            paragraph, then
                            three full-width cards,
                            a row on lg and stacked
                            below, each its own rounded tile from STEPS.texture
                            (shader-gradient-grey.webp turned 180° by
                            STEPS.backdrop, or its pre-rotated -cw/-ccw portrait
                            copies, so nothing is zoomed; served unoptimized
                            so Next does not re-encode the gradient into
                            blocks), with the StepIllustrations mock on top and the
                            title and body under it; on lg each card is a
                            two-row subgrid so all three titles line up —
                            demo tutor and student ids are chosen for their
                            blobatar colours, amber and teal; Highlighter, used
                            by the other sections' eyebrow labels, is an SVG
                            stroke in a HIGHLIGHT_COLOURS pastel sized in em so
                            it tracks whatever text it wraps),
                            FeaturesSection (a five-column bento of
                            features/ tiles: LiveTogether 3×2, ToolsDemo,
                            MaterialDemo, PencilDemo, LinkedStudents 3 wide.
                            Each is a FeatureTile, an @container card whose
                            top plays its own strokeTimeline once on scroll-in
                            via usePlayback, then shows Replay. Grid paper only where
                            the top is the board itself (gridded={false} on
                            PencilDemo and LinkedStudents); never animate a
                            tool the board does not have.
                            Handwriting lives in data/featureStrokes.json.
                            ToolsDemo reuses MockBoard's MockToolbar and swaps
                            the active tool from step reveals. LinkedStudents
                            works in a 0–100 view and measures its cursor
                            targets with elementPoint, mapping the tick drawn
                            inside the new row back to that view),
                            PlansSection (on the grey band like
                            HowItWorksSection; cards read PLAN_COPY and
                            PLAN_LABELS, Plus is brand-border and raised;
                            every button links into /pricing#plans or
                            #comparison),
                            FAQSection (after PlansSection on the plain
                            background; intro column beside a single
                            ui/accordion of five QUESTIONS, first open by
                            default. Each item sets --faq-colour from
                            HIGHLIGHT_COLOURS by index, used only while open:
                            left accent bar, number and divider. Contact us
                            and More FAQs are unwired placeholders),
                            FounderNoteSection (after FAQSection; a single
                            centred letter column: photo byline from
                            imgs/founder-image.jpeg, the note verbatim —
                            never edit its wording — principles on brand
                            checks and an unwired Send a message button, then
                            a full-width GetStartedButton (DashboardLinkButton
                            when signed in) as the page's closing CTA),
                            MockBoard (the
                            fake workspace frame: header, Live badge, avatars,
                            toolbar, grid-paper body), HeroBoard (the hero's
                            MockBoard: the tutor writes data/heroEquation.json
                            stroke by stroke, then the student highlights the
                            answer), WhatIsMockups (one MockBoard over
                            imgs/worksheet-linear-graphs.webp and one timeline
                            started on scroll-in: the tutor's working from
                            data/whatIsWorking.json is pre-drawn, the student
                            writes the next line, the tutor highlights the
                            marks, then the card crossfades to a dashboard
                            layer, the student opens Previous and the lesson
                            row, and back on the board writes the answer;
                            cursor targets on the dashboard are measured from
                            the DOM at start).
                            Both animate through lib/strokeTimeline.ts
                            (hold / lift / draw steps on one linear clock,
                            final frame under reduced motion; each start runs
                            every step's reveal at 0 in reverse to reset the
                            board) and MockStrokes.tsx, and show MockBoard's
                            ReplayButton in the header once finished (never
                            under reduced motion). SketchStroke draws the
                            hand-drawn arrow by the hero CTA and between the
                            How it works steps: data/sketchArrow.json, placed
                            by lib/sketchArrow.ts, smoothed by
                            lib/strokePath.ts with the board's midpoint curves
  policy/PolicyDocument   ← renders data/policies/*.json
  changelog/ChangelogDocument ← renders data/changelog.json
  inlineMarkup.tsx        ← the [label](url) / **bold** / {{CONTACT_EMAIL}} pass
                            both of the above share
```

Keyboard shortcuts (undo/redo, delete selection, etc.) live in `hooks/useKeybinds.tsx`.
