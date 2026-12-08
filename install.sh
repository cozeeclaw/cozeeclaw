#!/bin/sh
# Cozeeclaw installer. Two ways to run it:
#   - from a copy you cloned yourself (GitHub Desktop or git):   sh install.sh   inside that folder. Cozeeclaw runs from there.
#   - for the public copy, paste into Terminal:   curl -fsSL https://raw.githubusercontent.com/cozeeclaw/cozeeclaw/main/install.sh | sh
# Run it again any time. Your projects, chats and settings are never touched.
set -e

REPO="${COZEECLAW_REPO:-https://github.com/cozeeclaw/cozeeclaw.git}"
APP="$HOME/.cozeeclaw"                       # Cozeeclaw itself
HOMEDIR="$HOME/Cozeeclaw"                    # your projects
FIRST="$HOMEDIR/My first project"
LABEL="com.cozeeclaw.helper"                 # the helper's name for macOS (the Mac app restarts it by this name)
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"

say()  { printf '\033[32m✿\033[0m %s\n' "$1"; }
stop() { printf '\033[31m✗\033[0m %s\n' "$1"; exit 1; }

[ "$(uname)" = "Darwin" ] || stop "Cozeeclaw runs on a Mac."
command -v git >/dev/null 2>&1 && python3 -c 'import sys' >/dev/null 2>&1 \
  || stop "Cozeeclaw needs Apple's Command Line Tools. Run   xcode-select --install   then paste the install line again."

# 1. Cozeeclaw itself
HERE="$(cd "$(dirname "$0")" 2>/dev/null && pwd || true)"
if [ -n "$HERE" ] && [ -f "$HERE/serve.py" ] && [ "$HERE" != "$APP" ]; then      # run from a clone: Cozeeclaw lives there, and ~/.cozeeclaw points to it
  if [ -e "$APP" ] && [ ! -L "$APP" ]; then stop "$APP already holds another copy of Cozeeclaw. Move it away first, then run this again."; fi
  ln -sfn "$HERE" "$APP"; say "Using your copy in $HERE"
elif [ -L "$APP" ]; then
  say "Using your copy in $(cd "$APP" && pwd -P)"
elif [ -d "$APP/.git" ]; then
  say "Updating Cozeeclaw…"; git -C "$APP" pull --ff-only -q
else
  say "Downloading Cozeeclaw…"; git clone -q --depth 1 "$REPO" "$APP"
fi

# 2. your first project (made once, never overwritten)
mkdir -p "$HOMEDIR"
if [ ! -d "$FIRST" ]; then
  cp -R "$APP/starter-project" "$FIRST"
  say "Made your first project: $FIRST"
fi
mkdir -p "$APP/logs" "$APP/data"
# two example chats in the first project (a mushroom with a prototype, a flower with a link), for the welcome tour; made once
[ -f "$APP/data/first.json" ] || [ ! -f "$APP/tools/starter-chats.json" ] || cp "$APP/tools/starter-chats.json" "$APP/data/first.json"

# 3. settings (made once; yours to edit after that)
if [ ! -f "$APP/settings.json" ]; then
  cat > "$APP/settings.json" <<'JSON'
{
 "_about": "Cozeeclaw's settings for this Mac. Add a project by adding an entry to projects, then restart Cozeeclaw (run sh install.sh again in this folder).",
 "projects": [
  { "key": "first", "name": "My first project", "short": "First project", "folder": "~/Cozeeclaw/My first project", "world": "meadow" }
 ],
 "files_root": "~/Cozeeclaw",
 "starter": true
}
JSON
fi

# 4. Claude Code: Cozeeclaw hands every message to the `claude` command
CLAUDE_BIN="$(command -v claude 2>/dev/null || true)"
[ -z "$CLAUDE_BIN" ] && [ -x "$HOME/.local/bin/claude" ] && CLAUDE_BIN="$HOME/.local/bin/claude"
[ -z "$CLAUDE_BIN" ] && printf '\033[33m!\033[0m %s\n' "Claude Code is not installed yet, so Cozeeclaw's chats won't answer. Install it with   curl -fsSL https://claude.ai/install.sh | bash   then type claude once to sign in."

# 5. the helper: a small local server for Cozeeclaw, kept running by macOS (and started again after a restart)
if [ -n "$COZEECLAW_TEST_PORT" ]; then      # for testing a fresh copy: run the helper here, on another port, without touching macOS
  cd "$APP" && exec python3 serve.py "$COZEECLAW_TEST_PORT"
fi
# the Mac app (links open beside the chat only there): built here from app/, nothing downloaded
if [ ! -d "$HOME/Applications/Cozeeclaw.app" ] && command -v swiftc >/dev/null 2>&1; then
  say "Building the Cozeeclaw app…"
  if sh "$APP/app/build.sh" >/dev/null 2>&1; then mkdir -p "$HOME/Applications"; ditto "$APP/app/build/Cozeeclaw.app" "$HOME/Applications/Cozeeclaw.app"; say "The app is in your Applications folder (in your home folder)."; else printf '\033[33m!\033[0m %s\n' "Could not build the Mac app; Cozeeclaw still works in your browser."; fi
fi
PY="$(command -v python3)"
mkdir -p "$HOME/Library/LaunchAgents"
cat > "$PLIST" <<PL
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>$LABEL</string>
  <key>ProgramArguments</key><array><string>$PY</string><string>$APP/serve.py</string><string>8600</string></array>
  <key>WorkingDirectory</key><string>$APP</string>
  <key>EnvironmentVariables</key><dict>
    <key>PATH</key><string>$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin</string>
    <key>HOME</key><string>$HOME</string>
  </dict>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>StandardOutPath</key><string>$APP/logs/helper.out.log</string>
  <key>StandardErrorPath</key><string>$APP/logs/helper.err.log</string>
</dict></plist>
PL
launchctl bootout "gui/$(id -u)/$LABEL" >/dev/null 2>&1 || true
launchctl bootstrap "gui/$(id -u)" "$PLIST"
say "Starting Cozeeclaw…"
i=0; until curl -fs http://localhost:8600/api/projects >/dev/null 2>&1; do i=$((i+1)); [ $i -gt 30 ] && stop "Cozeeclaw's helper did not start. Look in $APP/logs/helper.err.log"; sleep 0.5; done

if [ -d "$HOME/Applications/Cozeeclaw.app" ]; then      # the Mac app when there is one (links from chats open beside the chat only there), else the browser
  open "$HOME/Applications/Cozeeclaw.app"; say "Cozeeclaw is open. Next time, open it from the Applications folder in your home folder."
else
  open "http://localhost:8600/cozeeclaw/"; say "Cozeeclaw is open at http://localhost:8600/cozeeclaw/"
fi
say "Your projects live in $HOMEDIR. Settings: $APP/settings.json"
