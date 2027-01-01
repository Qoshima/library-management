#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"

cd "$ROOT_DIR"

node data/generate_members.js

mongoimport \
    --uri="${MONGODB_URI:-mongodb://localhost:27017}" \
    --db=library_management \
    --collection=members \
    --file=data/members.json \
    --jsonArray \
    --mode=upsert \
    --upsertFields=_id \
    --stopOnError

echo "Members import completed."
