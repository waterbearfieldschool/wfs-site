# scripts/

Utility scripts for the site.

## `wfs-edit`

Guarded git wrapper for safe pull/push on this repo across multiple
devices (laptop, Pi, Telegram-driven edits). Designed so multi-device
edits don't accidentally clobber each other.

Three commands:

```bash
wfs-edit pull              # fetch + fast-forward; aborts if working tree is dirty
wfs-edit push "<message>"  # commit -A + push; auto-rebases once if push is rejected
wfs-edit status            # ahead/behind + working-tree changes
```

**Setup on a fresh checkout:** symlink the script into your PATH so
`wfs-edit` is callable from anywhere:

```bash
ln -s "$(pwd)/scripts/wfs-edit" ~/.local/bin/wfs-edit
```

The canonical script lives in the repo so it travels with whatever
device pulls a fresh checkout. The symlink keeps the command-name
location stable across hosts.

## `wfs-confirm`

Sends the confirmation email for a new Field Day registration — the one that
carries the exact address, which the site deliberately withholds until someone
registers. Without this, registering tells a person nothing they can act on.

```bash
wfs-confirm --dry-run          # show what would be sent; send nothing, stamp nothing
wfs-confirm --test-to you@…    # one sample email, touches no registration
wfs-confirm --limit 1          # a cautious first live run
wfs-confirm                    # send, and stamp confirmation_sent_at
```

Session details (title, day, time, what to bring) are read live from
`src/_data/sessions.js` via node, so the email can't drift from the page
someone registered on. Addresses are merged from a private file — see
`wfs-addresses.example.json` below.

Needs the Supabase **secret** key, because anonymous select on `rsvps` is
revoked on purpose:

```bash
pass insert -e supabase/wfs-secret
```

Each row is stamped `confirmation_sent_at` once sent, so a rerun can never
double-send. Meant to run from cron on the Pi; sends via msmtp as
`info@waterbearfieldschool.org`.

## `wfs-roster`

Read-only view of who has registered for what. Uses the same secret key.

```bash
wfs-roster --today             # just today's Field Day — the morning-of view
wfs-roster                     # everything, grouped by day
wfs-roster --pending           # only those awaiting a confirmation email
wfs-roster --orphans           # rows with no session_date (legacy/imported)
wfs-roster --day 2026-08-19    # one day
wfs-roster --mask              # hide email addresses, for screenshots
```

Each row shows the party size, any take-home kits, the registration type and
what was paid; each day ends with a one-line total — how many people, how many
kits to prepare, how much was taken.

`--today` uses the Field Day's own date in Lincoln rather than the Pi's UTC
date. Those differ for five hours every evening, which is exactly when you
would be checking the next day's list.

Shows capacity beside each day, and flags any day missing from `session_caps` —
that combination makes a day look registerable while `register()` silently
refuses it, which is otherwise easy to miss.

## `wfs-check`

Catches drift between the sessions the site renders and the `session_caps`
table that `register()` enforces capacity from.

```bash
wfs-check          # report
wfs-check --quiet  # only complain; exits non-zero if anything is wrong
```

Two failures it exists for, both silent:

- **A session with no capacity row.** The page renders normally, "spots left"
  shows nothing, and `register()` refuses every attempt with
  `unknown_session`. Nobody finds out until someone tries to register.
- **A drifted label.** `register()` writes `rsvps.session` from
  `session_caps.label`, so renaming a project in `workshops.js` without
  updating the row leaves the roster describing the day differently from the
  site.

`deploy.sh` runs it and refuses to publish if it fails. `WFS_SKIP_CHECK=1`
overrides.

## `wfs-addresses.example.json`

Template for the real meeting points. Copy it and fill it in:

```bash
cp scripts/wfs-addresses.example.json ~/iris/private/wfs-addresses.json
chmod 600 ~/iris/private/wfs-addresses.json
```

The real file is kept **out of this repo on purpose** — the addresses are what
registration actually buys, and the public pages only ever say "exact address
sent when you register". The template is tracked so the expected shape survives.

Keys must match the `place` values in `src/_data/workshops.js` exactly, or
`wfs-confirm` refuses to send for that session rather than emailing a location
it isn't sure about.

## MeshCore node snapshot (moved)

The HHF mesh dashboard, its node snapshot and the scripts that refresh it
(`update-meshcore-nodes.sh`, `refresh-and-commit.sh`) moved to their own repo in
November 2026: [waterbearfieldschool/hhf-mesh](https://github.com/waterbearfieldschool/hhf-mesh),
published at https://waterbearfieldschool.org/hhf-mesh/.
