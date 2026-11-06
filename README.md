# Workspace Switcher Popup

A minimal GNOME Shell extension that controls the on-screen time of the
workspace switcher popup — the small row of dots shown when switching
workspaces. One setting sets the display time in milliseconds; `0` hides the
popup entirely.

## Table of Contents

- [What it does](#what-it-does)
- [Why override display()](#why-override-display)
- [Settings](#settings)
- [Compatibility](#compatibility)
- [Installation](#installation)
- [Development](#development)
- [How it works](#how-it-works)
- [Limitations](#limitations)
- [License](#license)

## What it does

GNOME shows a popup with a row of workspace indicators every time the active
workspace changes, on screen for a fixed 600 ms. This extension makes that
duration configurable through a single setting:

- `display-time-ms = 0` — the popup is never shown.
- `display-time-ms = N` (N > 0) — the popup is shown for N milliseconds.

The default is `600`, which reproduces stock GNOME behavior, so enabling the
extension changes nothing until the value is adjusted.

## Why override display()

The popup duration is the module constant `DISPLAY_TIMEOUT = 600` in
`js/ui/workspaceSwitcherPopup.js`; it is not exposed through GSettings and the
constant cannot be reassigned from an extension. The popup object itself is
created fresh by `Main.wm` on every workspace switch, and its `display()`
method is what shows it and schedules its removal. Overriding `display()` is
therefore the supported seam for both hiding the popup and changing how long it
stays. See [docs/ADR/0001-override-display.md](docs/ADR/0001-override-display.md).

## Settings

| Key               | Type | Default | Meaning                                              |
| ----------------- | ---- | ------- | ---------------------------------------------------- |
| `display-time-ms` | int  | 600     | Popup on-screen time in ms; `0` hides it entirely.   |

Open the preferences with:

```sh
gnome-extensions prefs workspace-switcher-popup@VitalyOstanin
```

## Compatibility

GNOME Shell 45-51.

The override targets `WorkspaceSwitcherPopup.prototype.display` and reuses the
popup's `this._timeoutId` field; both are verified present and unchanged across
all declared versions (see [CLAUDE.md](CLAUDE.md)).

## Installation

### From source

```sh
git clone https://github.com/VitalyOstanin/workspace-switcher-popup.git
ln -s "$(pwd)/workspace-switcher-popup" \
  ~/.local/share/gnome-shell/extensions/workspace-switcher-popup@VitalyOstanin
glib-compile-schemas \
  ~/.local/share/gnome-shell/extensions/workspace-switcher-popup@VitalyOstanin/schemas
```

Restart GNOME Shell:

- X11: press `Alt+F2`, type `r`, press Enter.
- Wayland: log out and log back in.

Enable it:

```sh
gnome-extensions enable workspace-switcher-popup@VitalyOstanin
```

## Development

The repository itself can live anywhere (for example
`~/devel/workspace-switcher-popup`); a symlink under
`~/.local/share/gnome-shell/extensions/` makes GNOME Shell pick it up.

Compile the schema after any change to it, and check the JS syntax without
loading the extension:

```sh
glib-compile-schemas schemas/
node --check extension.js
node --check prefs.js
```

See [CLAUDE.md](CLAUDE.md) for the procedure to verify the extension against new
GNOME Shell versions.

## How it works

- `enable()` reads the extension's GSettings and replaces
  `WorkspaceSwitcherPopup.prototype.display` with a wrapper.
- The wrapper reads `display-time-ms` on each call (so changes apply without a
  reload). For `0` it destroys the popup immediately; otherwise it calls the
  original `display()` to show the popup, then replaces the popup's removal
  timeout with one of the configured duration.
- The wrapper reuses the popup's own `this._timeoutId` field, so the upstream
  `_onDestroy` clears the source and no timer is leaked.
- `disable()` restores the original `display()` method.

## Limitations

- The maximum configurable time is 2000 ms (the schema range). The visible
  duration also includes the popup's short fade-in/out animation.
- The extension only changes timing/visibility of the popup; it does not change
  its content, position, or appearance.

## License

[GPL-2.0-or-later](LICENSE). GNOME Shell is GPL-2.0-or-later, and extensions are
derived works that must use compatible terms.
