# reown-utils

AppKit helpers that depend on Reown's controllers but on no AppKit instance of their own, so an app
and the widget configurator — each of which creates its own `createAppKit()` — can share them.
