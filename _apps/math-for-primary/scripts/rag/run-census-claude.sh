#!/bin/zsh
# All census levels (P1-P6) on Claude Sonnet at once, to use the whole plan window (user, 2026-11-12: "burn 100%").
# Same flow per level as run-p5-p6-claude.sh: generate (slim prompt) with promote every 5 min, regenerate rejected
# jobs, second --retry-failed pass. Caps are 100% and the in-flight reserve is 0, so jobs keep starting until a call
# reports the window full; the gate then waits for the reset and the run carries on into the next window.
# If the breaker trips (calls refused at the limit), wait 30 min and resume, up to 12 times per pass.
# Workers per level: W1..W6 (default 12 in all, weighted to the levels with the most work left).
# Headroom for your own Claude use instead: CAP=0.75 WCAP=0.85 SHARE=0.04 GAP=45.
cd "/Users/poriasoujanya/Documents/Math for Primary" || exit 1
B=scripts/census-build.py
G=(--engine claude --model sonnet --effort high --timeout 900 --breaker 4 --job-share ${SHARE:-0} --start-gap ${GAP:-15}
   --usage-cap ${CAP:-1.0} --weekly-cap ${WCAP:-1.0})
LOG=.generated/census-build-full-scope.log
log() { echo "$(date '+%m-%d %H:%M:%S') $*" >> $LOG; }

pass() {  # level workers logname
  local L=$1 W=$2 N=$3 D=.generated/census-build-p$1
  for try in {1..12}; do
    log "P$L generate --workers $W ${G[*]} --retry-failed ($N, try $try)"
    python3 -I $B --level $L generate --workers $W $G --retry-failed >> $D/$N.log 2>&1 &
    local P=$!
    while kill -0 $P 2>/dev/null; do sleep 300; python3 -I $B --level $L promote >> $D/promote-loop.log 2>&1; done
    wait $P; local rc=$?
    python3 -I $B --level $L promote >> $D/promote-loop.log 2>&1
    [ $rc -eq 3 ] || return 0
    log "P$L breaker tripped (usage limit?); waiting 30 min"; sleep 1800
  done
}

run_level() {  # level workers
  local L=$1 W=$2 D=.generated/census-build-p$1
  pass $L $W sonnet-1
  python3 -I $B --level $L regenerate >> $D/sonnet-regenerate.log 2>&1
  pass $L $W sonnet-2
  log "P$L full scope finished: $(python3 -I $B --level $L status | head -1)"
}

log "P1-P6 Sonnet run starting (workers P6 ${W6:-3} P5 ${W5:-3} P4 ${W4:-2} P3 ${W3:-2} P2 ${W2:-1} P1 ${W1:-1})"
run_level 6 ${W6:-3} & sleep 5
run_level 5 ${W5:-3} & sleep 5
run_level 4 ${W4:-2} & sleep 5
run_level 3 ${W3:-2} & sleep 5
run_level 2 ${W2:-1} & sleep 5
run_level 1 ${W1:-1} &
wait
log "P1-P6 Sonnet run done"
