# 0001 - Override display() to control popup timing

Status: Accepted

## Context

The workspace switcher popup stays on screen for a fixed duration. That duration
is the module-private constant `DISPLAY_TIMEOUT = 600` (milliseconds) in
`js/ui/workspaceSwitcherPopup.js`. It is not exposed through GSettings, and an
extension cannot reassign a module-level `const`.

The popup object is not a long-lived singleton: `Main.wm` creates a fresh
`WorkspaceSwitcherPopup` on every workspace switch (when the overview is not
visible) and calls its `display(activeWorkspaceIndex)` method. `display()` is
what makes the popup visible and schedules its own removal via a `GLib` timeout.

Candidate seams considered:

1. Patch the `DISPLAY_TIMEOUT` constant — impossible, it is a private `const`.
2. Override `Main.wm._workspaceSwitcherPopup` creation in the window manager —
   touches more surface and risks breaking workspace switching.
3. Override `WorkspaceSwitcherPopup.prototype.display` — the narrowest seam that
   controls both whether the popup is shown and how long it stays.

## Decision

Override `WorkspaceSwitcherPopup.prototype.display` in `enable()` and restore
the original in `disable()`. The wrapper:

- reads `display-time-ms` from GSettings on each call;
- for a value `<= 0`, calls `this.destroy()` immediately and returns, so the
  popup is never shown;
- otherwise calls the original `display()` (which shows the popup) and then
  replaces the popup's removal timeout with one of the configured duration.

## Consequences

- A single, well-defined override controls both hiding and timing.
- The override depends on the method name `display` and its position on the
  prototype of the `GObject.registerClass`-ed `WorkspaceSwitcherPopup`. Both are
  verified across GNOME 45-50 (see ADR 0005); a future rename requires updating
  the wrapper.
- Because the setting is read per call, changes apply on the next workspace
  switch without reloading the extension.
