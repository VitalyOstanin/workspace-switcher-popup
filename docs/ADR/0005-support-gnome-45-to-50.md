# 0005 - Declare and verify support for GNOME 45-50

Status: Superseded by [0006](0006-support-gnome-45-to-51.md)

## Context

The extension overrides one method and reuses one field of an internal
gnome-shell class (`WorkspaceSwitcherPopup`). Internal APIs are not guaranteed
stable across GNOME major versions, so the supported range must be verified
against the actual source of each branch rather than assumed.

## Decision

Declare `shell-version` `["45", "46", "47", "48", "49", "50"]` in
`metadata.json`, and verify the override seam against every branch before
declaring it. Verification was done by fetching
`js/ui/workspaceSwitcherPopup.js` from each `gnome-XX` branch and confirming:

- `WorkspaceSwitcherPopup` is exported and registered with
  `GObject.registerClass`;
- the method `display(activeWorkspaceIndex)` is present;
- `this._timeoutId` is the removal source field and is cleared on destroy.

All three held on branches 45 through 50.

## Consequences

- A single code base, with no per-version branching, covers all declared
  versions because the seam is identical across them.
- The verification procedure is recorded in [CLAUDE.md](../../CLAUDE.md) and must
  be re-run when adding a new version. If the method or field is renamed in a
  future release, the wrapper must be updated and this decision revised.
