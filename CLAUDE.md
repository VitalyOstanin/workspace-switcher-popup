# CLAUDE.md

Guidance for AI agents and contributors working on this extension.

## Table of Contents

- [Project overview](#project-overview)
- [Hard constraint: GNOME 45-51](#hard-constraint-gnome-45-51)
- [API surface used](#api-surface-used)
- [Procedure: verify against a GNOME version](#procedure-verify-against-a-gnome-version)
- [Procedure: add support for a new GNOME version](#procedure-add-support-for-a-new-gnome-version)
- [Syntax and schema checks](#syntax-and-schema-checks)
- [Manual testing](#manual-testing)
- [Files](#files)

## Project overview

`workspace-switcher-popup` makes the on-screen time of the GNOME workspace
switcher popup configurable. The rationale (why override `display()` and why a
single integer setting with `0` meaning "hidden") is recorded in
[docs/ADR](docs/ADR). Read the ADRs before changing the override or the setting.

## Hard constraint: GNOME 45-51

`metadata.json` declares `shell-version` 45 through 51. Every change MUST keep
the extension working across all of them. GNOME's API is not stable across major
versions, so any use of a Shell/GLib symbol must be verified against each
declared version (see the procedure below). Do not assume a method or field
exists just because it works on the locally installed version.

## API surface used

The extension depends on the following symbols. When changing the code, keep
this list in sync and re-verify each entry against every declared version.

| Symbol                                                  | Source      | Notes                                                  |
| ------------------------------------------------------- | ----------- | ------------------------------------------------------ |
| `Extension` / `ExtensionPreferences` (ESM base classes) | gnome-shell | `js/extensions/`, since 45                             |
| `this.getSettings()`                                    | gnome-shell | reads `settings-schema` from `metadata.json`           |
| `WorkspaceSwitcherPopup` class                          | gnome-shell | `js/ui/workspaceSwitcherPopup.js`, `GObject.registerClass` |
| `WorkspaceSwitcherPopup.prototype.display(index)`       | gnome-shell | the override seam; signature `display(activeWorkspaceIndex)` |
| popup field `this._timeoutId`                           | gnome-shell | removal source; cleared by the popup's `_onDestroy`    |
| `this.destroy()` (Clutter actor)                        | clutter     | destroys the popup, emits `destroy`                    |
| `GLib.timeout_add` / `source_remove` / `PRIORITY_DEFAULT` / `SOURCE_REMOVE` / `Source.set_name_by_id` | GLib | stable |
| `Adw.PreferencesPage` / `PreferencesGroup` / `SpinRow`  | libadwaita  | `SpinRow` since Adw 1.4 (GNOME 45)                     |

The constant `DISPLAY_TIMEOUT = 600` is module-private and cannot be reassigned;
the extension does not depend on reading it, it only mirrors the value as the
schema default.

## Procedure: verify against a GNOME version

Do not rely on training knowledge for whether a symbol exists; check the actual
source of the target branch. The popup source is a single small file, so a raw
fetch per branch is enough (no clone needed):

```sh
for v in 45 46 47 48 49 50; do
  echo "=== gnome-$v ==="
  curl -s "https://raw.githubusercontent.com/GNOME/gnome-shell/gnome-$v/js/ui/workspaceSwitcherPopup.js" \
    | grep -nE 'WorkspaceSwitcherPopup = GObject.registerClass|display\(activeWorkspaceIndex\)|this\._timeoutId|DISPLAY_TIMEOUT'
done
```

Confirm for every branch that:

1. `WorkspaceSwitcherPopup` is exported and registered with `GObject.registerClass`.
2. `display(activeWorkspaceIndex)` is present on the class.
3. `this._timeoutId` is the field used for the removal source and is cleared on
   destroy (so reusing it does not leak).

If the override seam (the `display` method) or the `_timeoutId` field is
renamed in a future version, update the wrapper and add an ADR.

## Procedure: add support for a new GNOME version

1. Confirm the `gnome-XX` branch exists in `gnome-shell`.
2. Run the verification procedure above for every symbol in
   [API surface used](#api-surface-used).
3. For any symbol that changed, adapt the code and record the change in a new
   ADR.
4. Add the version to `shell-version` in `metadata.json`.
5. Run the syntax and schema checks and a manual test.

## Syntax and schema checks

```sh
glib-compile-schemas schemas/
node --check extension.js
node --check prefs.js
```

`node --check` validates ESM syntax without resolving `gi://` imports (Node
cannot load them, but `--check` does not execute the module).

## Manual testing

1. Symlink the repo into `~/.local/share/gnome-shell/extensions/` and compile
   the schema.
2. Restart GNOME Shell (X11: `Alt+F2`, `r`, Enter; Wayland: re-login).
3. `gnome-extensions enable workspace-switcher-popup@VitalyOstanin`.
4. Switch workspaces (`Ctrl+Alt+Up/Down` or `Super+PageUp/PageDown`) and confirm:
   - default 600: popup behaves like stock GNOME;
   - `0`: no popup appears;
   - e.g. `150`: popup appears briefly.
   Change the value in prefs and confirm it applies without a reload.
5. Check `journalctl -b /usr/bin/gnome-shell -p warning` for errors from the
   extension.

## Files

- `extension.js` — the `display()` override.
- `prefs.js` — the single-setting preferences UI.
- `schemas/` — GSettings schema (`display-time-ms`) and compiled output.
- `metadata.json` — uuid, name, description, `shell-version`, `settings-schema`,
  `version-name`.
- `stylesheet.css` — unused placeholder.
- `docs/ADR/` — architecture decision records.
