-- A stable set of dashboard rows. Other tests create their own recordings.
INSERT INTO "RecordingSession" (id, "durationMs", events, "createdAt", "updatedAt")
SELECT 'example-' || n, 12450,
  '[{"id":"start","type":"view","view":"product","timestampMs":0},
    {"id":"add","type":"click","target":"add-to-cart","timestampMs":2050},
    {"id":"count","type":"observation","target":"cart-count","previousValue":"0","currentValue":"1","timestampMs":2060}]'::jsonb,
  timestamp '2026-01-01' + n * interval '1 day', now()
FROM generate_series(1, 8) n ORDER BY n;

INSERT INTO "BugReport" (id, "sessionId", title, "observedBehavior", "expectedBehavior", "updatedAt")
SELECT id, id, 'Example ' || "sessionNumber", 'The tote disappeared.', 'Keep the tote.', now()
FROM "RecordingSession";

INSERT INTO "TestVersion" (id, "sessionId", version, name, description, specification, "compiledCode")
SELECT id, id, 1, 'Cart check', '', '{}', '' FROM "RecordingSession" WHERE "sessionNumber" >= 5;

INSERT INTO "ExecutionResult" (id, "testVersionId", "durationMs", outcome, steps, "completedAt")
VALUES ('first', 'example-8', 100, 'NOT_REPRODUCED', '[]', '2026-01-01'),
       ('latest', 'example-8', 100, 'BUG_REPRODUCED', '[]', '2026-01-02'),
       ('error', 'example-7', 100, 'EXECUTION_ERROR', '[]', now()),
       ('pass', 'example-6', 100, 'NOT_REPRODUCED', '[]', now()),
       ('older', 'example-5', 100, 'BUG_REPRODUCED', '[]', now());

INSERT INTO "TestVersion" (id, "sessionId", version, name, description, specification, "compiledCode")
VALUES ('new-version', 'example-5', 2, 'Revised test', '', '{}', '');

INSERT INTO "GenerationAttempt" (id, "sessionId", model, "promptVersion", "inputSnapshot", error)
VALUES ('failed', 'example-4', 'example', '1', '{}', 'Generation failed');

INSERT INTO "RecordingSession" (id, "durationMs", events, "updatedAt")
VALUES ('cart regression', 500, '[{"id":"start","type":"view","view":"product","timestampMs":0}]', now());
