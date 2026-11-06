# 0006 - Declare and verify support for GNOME 45-51

Status: Accepted

Supersedes [0005](0005-support-gnome-45-to-50.md).

## Context

GNOME 51 was released. The override seam is an internal gnome-shell class, so
the new version must be verified against its source before it is declared.

## Decision

Add `"51"` to `shell-version`. Verified against gnome-shell tags 51.0 and 51.1
(`js/ui/workspaceSwitcherPopup.js`):

- `WorkspaceSwitcherPopup` is still exported and registered with
  `GObject.registerClass`;
- `display(activeWorkspaceIndex)` is unchanged;
- `this._timeoutId` is still the removal source and is cleared in `_onDestroy`.

GNOME 51 only adds `vfunc_map()`/`vfunc_unmap()` that disable and re-enable
unredirection while the popup is mapped. When the configured time is `0`, the
popup is destroyed before it is ever mapped, so the pair stays balanced.

## Consequences

- The same code base covers 45-51 without per-version branching.
- The verification procedure in [CLAUDE.md](../../CLAUDE.md) must be re-run for
  the next GNOME release.
