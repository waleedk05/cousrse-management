# AI Bootcamp Design System

This library provides enterprise-grade UI primitives and patterns for future feature milestones.

## Folder Placement

- `components/ui/buttons/`: Button variants, icon/loading actions.
- `components/ui/cards/`: Dashboard/statistics/feature/info/announcement/timeline/progress cards.
- `components/ui/forms/`: Inputs, textareas, select, checkbox/radio/switch, date-time placeholders, field wrappers.
- `components/ui/tables/`: Professional table shell with sticky header and pagination/filter placeholders.
- `components/ui/navigation/`: Breadcrumbs, tabs, accordion, collapsible, popover, scroll-to-top.
- `components/ui/dialogs/`: Confirm/delete/alert/success dialogs.
- `components/ui/drawers/`: Right, bottom, and sidebar drawer wrappers.
- `components/ui/feedback/`: Tags, status badges, avatar, progress, timeline, chart/calendar placeholders, toast helpers, empty presets.
- `components/ui/loaders/`: Dashboard/table/form/card skeleton presets.

## Usage Guidance

- Prefer importing from `@/components/ui` to leverage centralized exports.
- Keep feature pages server-rendered by default; isolate interactivity into focused client components.
- Reuse `lib/constants`, `lib/animations`, and tokenized classes before adding new ad-hoc styles.
- Use preset empty states and skeletons to keep UX consistent across modules.

## Integration Strategy

- Milestone 2+: connect table/search/pagination placeholders to feature data.
- Milestone 2+: wire form wrappers to `react-hook-form` and validation adapters.
- Milestone 3+: map status and progress components to real attendance/session/reporting metrics.
