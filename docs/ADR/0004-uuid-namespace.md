# 0004 - Use `@VitalyOstanin` as the uuid namespace

Status: Accepted

## Context

A uuid has the form `name@namespace`, where the namespace is conventionally a
domain the author controls or the author's username. The author's other
extensions (`maximize-new-windows@VitalyOstanin`,
`force-english-on-lock@VitalyOstanin`) use the GitHub username `@VitalyOstanin`,
which is accurate and consistent.

## Decision

Use the uuid `workspace-switcher-popup@VitalyOstanin`. The uuid is the extension
identifier, so the installation directory name and the
`org.gnome.shell enabled-extensions` GSettings entry must match it exactly.

## Consequences

- The namespace is honest (a username the author owns) and consistent with the
  author's other extensions.
- For publication on extensions.gnome.org, the uuid is fixed from the first
  submission, so settling it before publishing avoids a later migration.
