# Planner training and evaluation

The planner keeps geometry in a deterministic compiler. The model chooses an allowlisted recipe and parameters through ordinary JSON assistant messages. Supervised fine-tuning teaches that action protocol; it does not replace the geometry validator or learn camera pose from video.

`frozen/manifest.json` identifies the immutable synthetic dataset and exact runtime prompt. The split unit is scene geometry: 24 training scenes, six development scenes and 12 held-out test scenes. Each scene has six intent tasks. The 238 training rows contain solver-selected compile actions and their validated finish actions, plus explicit abstentions where a fixed two-recipe, three-bearing search finds no matching candidate. These are programmatic geometry labels, not human ratings of cinematography. That search is not a proof that every possible path is infeasible.

`research-contract.json` defines the arms, settings, task membership, missingness and stopping rules. The initial qualification uses 12 tasks from two held-out scenes, with one trial per arm. It is smaller than the frozen 72-task full campaign. The final checkpoint from one predeclared training run is used without development-set selection. A positive optimizer result alone does not authorize replacing the baseline.

The completed campaign used planner v1. Its exact evaluated source is preserved in [`frozen/runtime.ts`](frozen/runtime.ts), with the original source and dependency hashes in [`frozen/runtime-manifest.json`](frozen/runtime-manifest.json). These original records remain unchanged.

Historical execution uses the isolated copies under [`frozen/sources`](frozen/sources). [`frozen/sources-manifest.json`](frozen/sources-manifest.json) records each original hash, copied hash and import rewrite. The loader reverses the listed rewrites and verifies that the original bytes are recovered before importing anything. The planner, domain, fixture generator and grader all come from this archive; none uses the live domain. The original `runtime.ts` is retained as evidence rather than imported for execution. Tests deliberately make the live modules fail to load and still reproduce every fixture byte, compile a candidate and grade it through the archived modules.

Product planner v1.1 added a shared total deadline for telemetry and inference. Planner v1.2 additionally isolates tracing failures and returns at most one candidate per recipe. Engine v1.1 rejects clipped product projections and includes its version in plan IDs; revision v1.1 rejects late responses and preserves orbit direction when shortening a reversed move. Optional telemetry initialization and flush each wait at most one second, within the remaining total budget. These changes have deterministic regression tests and no new model evaluation result.

The [live planner source list](live-planner-sources.ts) covers the planner, its HTTP parser, tools, telemetry, compiler and dependency lock. New dataset snapshots hash the exact source text they archive. A live evaluation records those same dependencies alongside its own grader and fixtures. Changing a shared dependency requires a new matching confirmation receipt. Historical v1 records retain their original source set.

Install the client environment and generate data with:

```sh
uv --no-config venv --python 3.12 training/.venv
uv --no-config pip install --python training/.venv/bin/python -r training/requirements.lock
npx tsx training/prepare.ts
```

The `--no-config` flag prevents a containing monorepo's unrelated uv version pin from affecting this independent repository. `prepare.ts` refuses to replace changed frozen files. A new experiment needs a new fixture version.

Set `WANDB_API_KEY`, `WANDB_ENTITY` and optionally `WANDB_PROJECT` in the environment or the ignored `.env.local`. Training uses the Forge endpoint, `https://forge.coreweave.com/api/training/v1`, through the pinned ART client. It submits at most 400 examples for one epoch. It does not retry a training POST. Run a new authorized attempt with:

```sh
training/.venv/bin/python training/train.py --train
```

`training/artifacts/` retains full local receipts and per-call records. If a client fails after submission, inspect the recorded job before doing anything else. Readback never creates a job:

```sh
training/.venv/bin/python training/readback.py training/artifacts/ATTEMPT.json
```

An independent completed-job event and positive checkpoint can recover a successful training receipt when final client telemetry failed. The original failure receipt remains intact. The supplied run used 30 optimizer updates; the server published checkpoint step 1. A checkpoint alias numbered zero is never used as an untrained control.

Evaluate the deterministic library, the product baseline, and the actual untrained base model separately. The original research contract predates the runtime selector; these commands select frozen v1 for historical reproduction:

```sh
node --env-file-if-exists=.env.local --import tsx scripts/evaluate.ts --runtime frozen-v1 --arm library
node --env-file-if-exists=.env.local --import tsx scripts/evaluate.ts --runtime frozen-v1 --arm baseline
node --env-file-if-exists=.env.local --import tsx scripts/evaluate.ts --runtime frozen-v1 --arm base --inference-url https://forge.coreweave.com/api/training/v1 --condition matched-before
node --env-file-if-exists=.env.local --import tsx scripts/evaluate.ts --runtime frozen-v1 --arm candidate --condition matched-after
```

`--runtime frozen-v1` verifies the archived source graph before running the historical protocol. Its manifest reports the original logical source hashes and the archive manifest hash. `--runtime product` (the default) evaluates the current product runtime and records its distinct version and source hash. Its results cannot be compared to the v1 campaign as a matched training effect. Both modes use the frozen fixture membership. The preparation script reproduces the existing dataset using frozen v1.

Candidate evaluation requires a verified positive checkpoint receipt. Both matched arms must use the same gateway, prompt, source hashes, fixture IDs, model settings and checker. `compare.ts` reports a mismatch instead of attributing a mixed-protocol difference to training:

```sh
npx tsx training/compare.ts training/artifacts/BEFORE training/artifacts/AFTER
node --env-file-if-exists=.env.local --import tsx training/read-traces.ts training/artifacts/AFTER
```

Infrastructure failures, malformed actor output, library fallback and unattempted tasks stay distinct. Model results never receive credit for fallback library candidates. Summary success counts are split into matching valid candidates and bounded-search abstentions. Token counts come from provider responses; billed dollar cost remains unknown unless independently available. Compact sanitized summaries and readbacks live in tracked `results/`; full synthetic conversations remain in ignored local artifacts.

Existing qualification results can be imported as native Weave evaluations without another model run. The importer validates source hashes and checks exact remote predictions, scores, and aggregates before recording a verified receipt. [Forge integration](../docs/forge-integration.md) documents the publication and readback commands, denominator choices, and historical checker differences. [Models and inference](../docs/models-inference.md) documents the verified native optimizer history and the separate recovered-dataset publication.

The completed qualification did **not** establish a useful planning improvement. The trained checkpoint returned an empty candidate list on all 12 tasks. Six counted as acceptable abstentions because the fixed recipe search found no candidate in that scene; the other six were failures on the scene with feasible recipes. Productive matching candidates remained zero for both matched base and candidate runs. The candidate was not promoted. [The results guide](results/README.md) links the receipts, exact comparison and trace readbacks; [the compact summary](results/summary.json) feeds the separate developer view.

The [next research campaign](experiments/next/README.md) preserves the original comparison, versions a new planner corpus, runs real-video diagnostics, and provides the prospective creator-study instrument.

## Controlled validation follow-up

The [controlled planner and tracking experiments](experiments/validation-planner/results/report.md) reuse the trained checkpoint on new synthetic room templates, wording changes, blocked-path alternatives and explicit equipment limits. Independent rendered masks expose a tracking-review failure. The report keeps service missingness, checked abstentions and plan success separate; it does not establish creator benefit.
