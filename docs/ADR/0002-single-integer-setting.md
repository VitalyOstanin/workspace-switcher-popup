# 0002 - Single integer setting, `0` means hidden

Status: Accepted

## Context

Two user needs were identified: hide the workspace switcher popup entirely, or
keep it but make it disappear faster than the stock 600 ms. These could be
modeled as either:

1. Two settings — a boolean `enabled` plus an integer `duration`; or
2. One integer where a sentinel value means "hidden".

## Decision

Use a single integer key `display-time-ms`:

- `0` — the popup is not shown at all (the "hide" need);
- `N > 0` — the popup is shown for `N` milliseconds (the "faster" need).

The default is `600`, matching the stock GNOME `DISPLAY_TIMEOUT`, so enabling
the extension with default settings reproduces stock behavior and changes
nothing until the user adjusts the value. The schema range is `0-2000`.

## Consequences

- One control covers both needs with no redundant boolean; the preferences UI is
  a single spin row.
- The default-equals-stock choice makes the extension safe to enable before
  configuring it.
- `0` as a sentinel is documented in the schema description and the prefs
  subtitle so its meaning is discoverable.
