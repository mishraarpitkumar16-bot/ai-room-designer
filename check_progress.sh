#!/bin/bash
echo "🔍 Monitoring AI Model Download Progress..."
echo "------------------------------------------"
while true; do
  SIZE=$(du -sh /Users/arpitkumarmishra/.cache/huggingface/hub 2>/dev/null | cut -f1)
  if [ -z "$SIZE" ]; then SIZE="0B"; fi
  echo -e "\rCurrent Cache Size: \033[1;32m$SIZE\033[0m / ~4.0GB (Target)"
  sleep 10
done
