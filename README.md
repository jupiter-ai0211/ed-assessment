# JSON Dog-to-Cat Replacer

HTTP service that accepts arbitrary valid JSON and returns the same structure with every string value exactly equal to `"dog"` replaced by `"cat"`.

## Overview

`POST /replace` walks a JSON payload recursively, replaces eligible string values, and returns both the transformed payload and replacement metadata.

## Running Locally

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
npm start
```

Environment variables:

```env
DEFAULT_MAX_REPLACEMENTS=1000
MAX_ALLOWED_REPLACEMENTS=100000
MAX_PAYLOAD_SIZE=1mb
PORT=3000
HOST=0.0.0.0
```

## Running Tests

```bash
npm test
```

Other commands:

```bash
npm run lint
npm run build
```

## Endpoint

```http
POST /replace?maxReplacements=number
Content-Type: application/json
```

If `maxReplacements` is omitted, the service uses `DEFAULT_MAX_REPLACEMENTS`.

## Example Request

```json
{
  "animal": "dog",
  "nested": {
    "pet": "dog"
  },
  "list": ["dog", "bird"]
}
```

## Example Response

```json
{
  "data": {
    "animal": "cat",
    "nested": {
      "pet": "cat"
    },
    "list": ["cat", "bird"]
  },
  "replacements": 3,
  "maxReplacements": 1000
}
```

## Assumptions

- Only **string values** are replaced.
- Object keys are never replaced.
- Replacement happens only when the entire string equals `"dog"`.
- Strings like `"hotdog"`, `"Dog"`, `"DOG"`, or `"my dog"` are left unchanged.
- The maximum replacement count applies per request.
- Once the cap is reached, traversal continues to preserve response shape, but no further replacements occur.
- Invalid JSON returns `400 Bad Request`.
- Payloads larger than `MAX_PAYLOAD_SIZE` return `413 Payload Too Large`.
- Invalid `maxReplacements` values return `400 Bad Request`.

## Trade-offs

### Exact match vs substring replacement

Exact match was chosen because the requirement refers to the string value `"dog"`. This avoids surprising transformations such as turning `"hotdog"` into `"hotcat"`.

### Copy vs mutation

The transformer returns a new structure instead of mutating the parsed request body. This is safer and easier to test, at the cost of extra memory for large payloads.

### Recursive traversal vs iterative traversal

The transformer uses recursive traversal for clarity. This is sufficient for typical payloads, but very deeply nested JSON could hit stack limits. An iterative stack-based traversal would be the next step for production hardening.

### Standard JSON parsing vs streaming

The service uses Fastify's built-in JSON parser. This keeps the implementation simple and works well for normal payload sizes, but very large payloads would benefit from streaming parsing and transformation.

## Test Coverage

Implemented tests cover:

- Unit tests for the pure transformer, including nested objects/arrays, primitives, max limits, key preservation, and non-mutation.
- Integration tests for successful requests, default config, invalid `maxReplacements`, malformed JSON, empty object/array, top-level primitives, and payload size limits.

Additional cases worth covering with more time:

- Concurrent requests to verify no shared replacement state.
- Deeply nested payloads near recursion limits.
- Load testing with tools such as `autocannon` or `k6`.

## What I Would Do With More Time

- Add streaming JSON parsing for very large payloads.
- Add request rate limiting and timeouts.
- Add structured logging and metrics.
- Add OpenAPI documentation.
- Add worker-thread support for CPU-heavy transformations.
- Add Docker and CI for linting, tests, and type checks.
- Add configurable source/target replacement strings.
- Add benchmark scripts and load tests.

## High-Traffic Notes

Current design choices for concurrency safety:

- Replacement count is local to each request.
- No shared mutable transformation state.
- Payload size limits are enforced at the server level.

For production scale, I would also add horizontal scaling, rate limiting, observability, and optional worker threads for large CPU-bound payloads.
