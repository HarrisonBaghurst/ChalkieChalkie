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
    DashboardClient.tsx   ← data fetching, filter state, role gating
      └─ DashboardShell   ← Sidebar (md+) / Navbar + TabBar swap, and the content column;
         │                  takes an `overlay` slot rendered inside that column
           ├─ Sidebar.tsx      ← identity, Menu, then a one-button Actions section (see Dashboard
           │                     Actions below); mounts whichever modal that action needs
           ├─ PageCrumbs.tsx   ← the small crumb trail naming the page, from the shell's
           │                     required `crumbs` prop; also exports ROOT_CRUMB, the
           │                     brand root the shell prepends. No page draws its own
           │                     heading (see Page Crumbs in Dashboard)
           ├─ cardSurface.ts   ← PANEL_SURFACE / ACTIVE_SURFACE, the two dashboard card
           │                     fills. Lives apart from both callers because
           │                     GettingStarted already imports from Next
           ├─ Next.tsx         ← the next upcoming lesson; also owns nextCardWidth and
           │                     dashboardCardRow, the widths GettingStarted pairs against
           ├─ GettingStarted   ← the onboarding checklist (see Getting-started Checklist in
           │                     Dashboard); page/card/hidden, derived from three counts.
           │                     Also exports GettingStartedTakeover, the dimmed `page`
           │                     overlay that goes into DashboardShell's overlay slot
           ├─ DashboardCardRow ← the flex row pairing Next with GettingStarted; exists only
           │                     because DashboardClient sits above the collapse context
           ├─ Filters.tsx      ← the collaborator popover on its own; the bar it
           │                     sits in is WorkspaceControls (tabs, search,
           │                     clear, DensityMenu), rendered twice — once for
           │                     the mobile list, once as DataTable's toolbar
           ├─ WorkspaceLists   ← upcoming/past tabs
           │    └─ WorkspaceTable + WorkspaceTableRow (+ RowActionsMenu, PeopleStack)
           ├─ DataTable.tsx    ← the one table shell (see Data Table below), with
           │                     DataTableRow; used by both tables and both skeletons
           ├─ WorkspaceModal   ← create/edit, steps in workspaceModalSteps/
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
  home/                   ← Navbar (shared with dashboard/legal), hero CTAs,
                            WhatIsSection, HowItWorksSection (three step cards,
                            each topped by a static mock of the real UI from
                            StepIllustrations — demo tutor and student ids are
                            chosen for their blobatar colours, amber and teal,
                            which also colour the static SketchStroke arrows
                            between cards; its eyebrow label sits on Highlighter,
                            an SVG stroke in a HIGHLIGHT_COLOURS pastel sized in
                            em so it tracks whatever text it wraps),
                            FeaturesSection (a five-column bento of
                            features/ tiles: LiveTogether 3×2, ToolsDemo,
                            MaterialDemo, PencilDemo, LinkedStudents 3 wide.
                            Each is a FeatureTile, an @container card whose
                            top plays its own strokeTimeline once on scroll-in
                            via usePlayback, then shows Replay. Dots only where
                            the top is the board itself (dotted={false} on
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
                            toolbar, dotted body), HeroBoard (the hero's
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
