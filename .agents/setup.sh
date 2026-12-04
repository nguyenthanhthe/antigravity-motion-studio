#!/usr/bin/env bash
set -euo pipefail

npm ci --no-audit --no-fund

command -v hyperframes >/dev/null 2>&1 || npm install -g hyperframes --no-audit --no-fund
command -v skills >/dev/null 2>&1 || npm install -g skills --no-audit --no-fund
command -v ffmpeg >/dev/null 2>&1 || (sudo apt-get update -qq && sudo DEBIAN_FRONTEND=noninteractive apt-get install -y -qq ffmpeg)

SKILL_PACKS=(
  "Nutlope/hallmark:hallmark"
  "nextlevelbuilder/ui-ux-pro-max-skill:ui-ux-pro-max"
  "Leonxlnx/taste-skill:design-taste-frontend"
  "oso95/scroll-world:scroll-world"
  "jakubkrehel/skills:better-ui"
  "zarazhangrui/frontend-slides:frontend-slides"
  "cathrynlavery/diagram-design:diagram-design"
  "tt-a1i/archify:archify"
  "JCodesMore/ai-website-cloner-template:clone-website"
  "google-labs-code/stitch-skills:design-md"
)

for entry in "${SKILL_PACKS[@]}"; do
  repo="${entry%%:*}"
  sentinel="${entry#*:}"
  if [ "${FORCE_SKILLS_UPDATE:-0}" != "1" ] \
    && [ -f "$HOME/.gemini/config/skills/$sentinel/SKILL.md" ] \
    && [ -f "$HOME/.agents/skills/$sentinel/SKILL.md" ]; then
    continue
  fi
  skills add "$repo" -g -a antigravity -s '*' -y
done

mkdir -p "$HOME/.agents/skills"
for d in "$HOME/.gemini/config/skills"/*/; do
  [ -d "$d" ] || continue
  name="$(basename "$d")"
  target="$HOME/.agents/skills/$name"
  if [ -L "$target" ] || [ ! -e "$target" ]; then
    ln -sfn "${d%/}" "$target"
  fi
done
