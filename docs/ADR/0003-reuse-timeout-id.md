# 0003 - Reuse the popup's `_timeoutId` for cleanup

Status: Accepted

## Context

When the configured time is `> 0`, the wrapper lets the original `display()`
show the popup. The original `display()` schedules the popup's removal with
`this._timeoutId = GLib.timeout_add(..., DISPLAY_TIMEOUT, this._onTimeout)`. The
wrapper then needs to make the popup disappear after the configured duration
instead.

The popup's `_onDestroy` handler removes `this._timeoutId` if set. So any source
stored in that field is cleaned up automatically when the popup is destroyed
(including when gnome-shell destroys it for any other reason).

A separately tracked source (e.g. `this._customTimeoutId`) would have to be
removed explicitly and would leak if the popup were destroyed by some other code
path before our timeout fired.

## Decision

After calling the original `display()`, remove the source it stored and store
our own source in the same `this._timeoutId` field:

```js
if (this._timeoutId)
  GLib.source_remove(this._timeoutId);
this._timeoutId = GLib.timeout_add(GLib.PRIORITY_DEFAULT, ms, () => {
  this._timeoutId = 0;
  this.destroy();
  return GLib.SOURCE_REMOVE;
});
```

## Consequences

- No source is leaked: whichever path destroys the popup, `_onDestroy` clears
  `this._timeoutId`, and our callback also clears it before destroying.
- The wrapper depends on the field name `_timeoutId`. It is verified present
  across GNOME 45-50 (ADR 0005). If it is ever renamed, the original removal
  timeout would survive alongside ours; our shorter timeout still destroys the
  popup first, so the failure mode is "max effective time is 600 ms", not a
  crash — but the field should be re-verified per version regardless.
