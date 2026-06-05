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

    // gnome-shell creates a fresh WorkspaceSwitcherPopup on every workspace
    // switch and calls display() to show it; display() also schedules the
    // popup's own removal after the hard-coded DISPLAY_TIMEOUT (600 ms). We
    // override display() to honour the configured on-screen time:
    //   - time <= 0: never show the popup, destroy it immediately;
    //   - time > 0: let the original display() show it, then replace its
    //     removal timeout with one of the configured duration.
    // The popup's _onDestroy clears this._timeoutId, so reusing that field
    // keeps the upstream cleanup path intact and avoids leaking a source.
    // Setting is read on each call, so changes apply without a reload.
    // InjectionManager is used (instead of a manual prototype swap) so the
    // override is tracked and removed correctly in disable().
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

          // originalDisplay schedules the popup's own removal via
          // this._timeoutId. Its presence means the popup is shown and alive;
          // absence means the original did not display it (or already tore it
          // down), so we must not attach our own timeout to a possibly
          // already-destroyed object.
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
    // InjectionManager.clear() restores the original method, leaving no trace
    // when disabled (also required by the lock-screen session mode rules).
    this._injectionManager.clear();
    this._injectionManager = null;
    this._settings = null;
  }
}
