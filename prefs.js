// SPDX-License-Identifier: GPL-2.0-or-later

import Adw from "gi://Adw";
import Gio from "gi://Gio";
import Gtk from "gi://Gtk";
import { ExtensionPreferences } from "resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js";

export default class WorkspaceSwitcherPopupPrefs extends ExtensionPreferences {
  fillPreferencesWindow(window) {
    const settings = this.getSettings();

    const page = new Adw.PreferencesPage();
    const group = new Adw.PreferencesGroup({
      title: "Workspace switcher popup",
      description:
        "On-screen time of the popup shown when switching workspaces. " +
        "Set to 0 to hide the popup entirely.",
    });
    page.add(group);

    const row = new Adw.SpinRow({
      title: "Display time (ms)",
      subtitle: "0 = do not show the popup at all",
      adjustment: new Gtk.Adjustment({
        lower: 0,
        upper: 2000,
        step_increment: 50,
        page_increment: 100,
      }),
    });
    group.add(row);

    settings.bind(
      "display-time-ms",
      row,
      "value",
      Gio.SettingsBindFlags.DEFAULT,
    );

    window.add(page);
  }
}
