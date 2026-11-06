# Architecture Decision Records

This directory records the technical decisions made for the
`workspace-switcher-popup` extension, using a lightweight ADR format
(Context / Decision / Consequences).

## Index

| ID                                     | Title                                        | Status             |
| -------------------------------------- | -------------------------------------------- | ------------------ |
| [0001](0001-override-display.md)       | Override `display()` to control popup timing | Accepted           |
| [0002](0002-single-integer-setting.md) | Single integer setting, `0` means hidden     | Accepted           |
| [0003](0003-reuse-timeout-id.md)       | Reuse the popup's `_timeoutId` for cleanup   | Accepted           |
| [0004](0004-uuid-namespace.md)         | Use `@VitalyOstanin` as the uuid namespace   | Accepted           |
| [0005](0005-support-gnome-45-to-50.md) | Declare and verify support for GNOME 45-50   | Superseded by 0006 |
| [0006](0006-support-gnome-45-to-51.md) | Declare and verify support for GNOME 45-51   | Accepted           |
