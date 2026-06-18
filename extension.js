// SPDX-License-Identifier: GPL-2.0-or-later

import GLib from "gi://GLib";
import {
  Extension,
  InjectionManager,
} from "resource:///org/gnome/shell/extensions/extension.js";
import * as WorkspaceSwitcherPopup from "resource:///org/gnome/shell/ui/workspaceSwitcherPopup.js";

export default class WorkspaceSwitcherPopupExtension extends Extension {
  enable() {
    this._settings = this.getSettings();
    this._injectionManager = new InjectionManager();

    const settings = this._settings;

    // Override display() to honour the configured on-screen time instead of
    // the upstream hard-coded DISPLAY_TIMEOUT. Reusing this._timeoutId keeps the
    // popup's own _onDestroy cleanup intact and avoids leaking a source.
    // InjectionManager tracks the override so disable() removes it cleanly.
    this._injectionManager.overrideMethod(
      WorkspaceSwitcherPopup.WorkspaceSwitcherPopup.prototype,
      "display",
      (originalDisplay) =>
        function (activeWorkspaceIndex) {
          const ms = settings.get_int("display-time-ms");

          if (ms <= 0) {
            this.destroy();
            return;
          }

          originalDisplay.call(this, activeWorkspaceIndex);

          // No _timeoutId means originalDisplay did not show the popup (or
          // already destroyed it); do not attach a timeout to a dead object.
          if (!this._timeoutId) return;

          GLib.source_remove(this._timeoutId);
          this._timeoutId = GLib.timeout_add(GLib.PRIORITY_DEFAULT, ms, () => {
            this._timeoutId = 0;
            this.destroy();
            return GLib.SOURCE_REMOVE;
          });
          GLib.Source.set_name_by_id(
            this._timeoutId,
            "[workspace-switcher-popup] display timeout",
          );
        },
    );
  }

  disable() {
    // Restore the original method; required to leave no trace when disabled.
    this._injectionManager.clear();
    this._injectionManager = null;
    this._settings = null;
  }
}
