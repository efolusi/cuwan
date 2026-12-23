#!/bin/sh
# live-commit.sh: prints the commit live now, for scripts/check-deploy.sh --live-file.
# Usage: sh scripts/live-commit.sh <healthz address>   (stdout: one line, the commit; nothing when it is not known)
#   It reads "release" from the site's /healthz. LIVE_COMMIT (the workflow's live_commit input) counts only when
#   /healthz cannot be read and the run was started by hand (GITHUB_EVENT_NAME workflow_dispatch). When /healthz
#   answers and LIVE_COMMIT names another commit, it refuses: two answers that disagree must not open the gate.
#   It prints nothing when neither is known, and check-deploy.sh then refuses the empty file.
# Needs: curl, sed. Exit: 0 printed (or nothing known), 1 the two answers disagree.
set -u
url=${1:?usage: sh scripts/live-commit.sh <healthz address>}
live=$(curl -fsS --retry 3 "$url" 2>/dev/null | sed -n 's/.*"release":"\([^"]*\)".*/\1/p') || live=
if [ -n "$live" ]; then
  if [ -n "${LIVE_COMMIT:-}" ] && [ "$LIVE_COMMIT" != "$live" ]; then
    echo "live-commit.sh: live_commit $LIVE_COMMIT is not the commit $url reports ($live): no deploy" >&2
    exit 1
  fi
  printf '%s\n' "$live"
elif [ -n "${LIVE_COMMIT:-}" ] && [ "${GITHUB_EVENT_NAME:-}" = workflow_dispatch ]; then
  printf '%s\n' "$LIVE_COMMIT"
fi
exit 0
