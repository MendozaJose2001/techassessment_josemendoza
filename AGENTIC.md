# AGENTIC.md — AI-Assisted Development Process

## 1. Tools Used

**Claude (Anthropic)**
Primary development assistant. Used for: generating boilerplate and component code, reviewing architecture decisions, suggesting corrections after manual code review, explaining unfamiliar concepts (Docker, FastAPI lifespan, sklearn conventions), and supporting documentation writing. Claude was always presented with the existing codebase before generating any new code — it never scaffolded from zero.

**DeepSeek**
Used specifically for deep debugging sessions where the root cause was not obvious after multiple manual review rounds. Its strength was exhaustive code analysis with precise line-level diagnosis.

---

## 2. Approach

The project started from a clear personal plan: defined infrastructure, endpoints, technology stack, and UI templates before any AI was involved. The backend base was written manually first, then presented to Claude for review and suggestions.

AI was never asked to generate the entire project at once. Every piece of AI-generated code was studied, reviewed, and consciously applied — or rejected — by the developer. When Claude generated code that had issues (wrong layout order, missing CSS class, incorrect port mapping), those issues were caught through manual analysis before applying the fix.

Prompt iteration was especially necessary in frontend development. The UI was built against an existing design reference (a prior project called Synapse), so getting the visual details right required multiple rounds of refinement — describing layout proportions, component hierarchy, and interaction patterns precisely.

---

## 3. Key Prompts

### Example 1 — Debugging the KNN classifier pipeline

**The problem:** The prediction endpoint was failing with:
```
RuntimeError: [PREDICTION ERROR]: This Pipeline instance is not fitted yet.
Call 'fit' with appropriate arguments before using this estimator.
```
This happened even though the health check reported `classifier: "ok"` and the logs showed the model had been recreated successfully. Multiple manual review rounds could not identify the cause.

**The prompt (sent to DeepSeek with full backend source code attached):**
```
I have a FastAPI backend with a scikit-learn KNN classifier for Iris flower
classification. The model is wrapped in a custom Pipeline and persisted with joblib.
I'm getting this error when calling the prediction endpoint:
  RuntimeError: [PREDICTION ERROR]: This Pipeline instance is not fitted yet.

This happens EVEN THOUGH:
1. The health check endpoint reports classifier status as "ok" (is_trained = True)
2. Deleting iris_classifier.pkl and restarting does NOT fix the problem
3. The logs show "[SUCESS]: Model recreated and ready" on startup

Please analyze exhaustively focusing on:
1. IrisClassifier.load(), train(), save(), predict() — can is_trained be True
   but the pipeline not actually fitted?
2. KnnIris — does it correctly implement BaseEstimator and ClassifierMixin?
3. joblib serialization — is KnnIris serialized correctly?
4. app.state.classifier pattern — could the instance passed to the service
   differ from the one that was trained?
5. Any other subtle bug causing is_trained=True but predict() to fail.
Be exhaustive. Show the exact lines causing the bug and propose a fix.
```

**What DeepSeek generated:**
DeepSeek identified that `KnnIris` stored fitted state as `self.model` and `self.is_fitted` —
both without trailing underscore. sklearn's `check_is_fitted()` only recognizes attributes
ending in `_` as fitted state indicators. It proposed renaming them to `self.model_` and
replacing the manual guard with `check_is_fitted(self, attributes=["model_"])`.

**Cross-validation prompt (sent to Claude):**
```
The diagnosis from DeepSeek is:

Root Cause: KnnIris stores fitted attributes as self.model and self.is_fitted —
both without trailing underscore. sklearn's check_is_fitted() looks for attributes
ending in '_'. Since none exist, it raises NotFittedError even though the model
was trained correctly.

Proposed fix: rename self.model to self.model_ and replace the manual guard
with check_is_fitted(self, attributes=["model_"]).

Does this diagnosis seem correct to you?
```

**Claude's response:**
```
Yes, and DeepSeek's diagnosis is solid and well-argued. The fix is surgical —
only knn_model.py needs to be touched.
```

**What was done with it:**
The diagnosis was cross-validated against sklearn's official documentation and community
forums before applying it. The fix was then applied with one intentional modification —
the original exception handling structure of `KnnIris` was preserved, since DeepSeek's
proposed version removed the `try/except` blocks that were part of the planned error
management logic.

---

### Example 2 — Generating docker-compose.yml

**Context:** First time using Docker Compose. The Dockerfiles for backend and frontend
already existed. Claude was asked to generate the orchestration file considering both.

**The prompt:**
```
Let's move on to docker-compose.yml. This goes in the project root, right?
We need three services: a MySQL 8 database, the FastAPI backend, and the
React frontend. The backend must wait for the database to be healthy before
starting. All services should share a private internal network. MySQL data
must persist across container restarts.
```

**What Claude generated:**
A complete `docker-compose.yml` with three services, a named network, a persistent volume
for MySQL, and a healthcheck on the `db` service with `condition: service_healthy` on the
backend's `depends_on`. The key design decisions explained were: using the service name
`db` instead of `localhost` for internal container communication, and the volume ensuring
MySQL data persists across container restarts.

**What was modified:**
The frontend port mapping was changed from `80:80` to `8080:80`. Podman rootless mode
does not allow binding to privileged ports below 1024, so port 80 on the host was not
accessible. This was caught during the first `podman-compose up` attempt and corrected
immediately. The `ALLOWED_ORIGINS` variable in the backend also needed updating from
`http://localhost:80` to `http://localhost:8080` — a consequence of the same change that
was initially missed in the root `.env` file.

---

### Example 3 — Building RecordDetailView with flower images

**Context:** The detail view needed to display a flower image based on the classification
result, with the species label overlaid in the image corner, and the measurements displayed
below.

**First prompt:**
```
Now let's build the detail panel. It is divided horizontally: the upper part
shows the flower image (one of three possible images depending on the
classification result), with the species type label overlaid in the top-left
corner of the image area. The lower part shows the flower characteristics.
I have already downloaded three images: versicolor.jpg, setosa.jpg,
virginica.jpg. Does JPG format work?
```

**What Claude generated:**
A `RecordDetailView.tsx` component with the image section on top and characteristics
below — but with the layout inverted from what was requested, using abbreviated labels
(`Long. sépalo`, `Ancho sépalo`) instead of full readable names.

**Refinement prompt:**
```
The layout is inverted. Image goes on top, characteristics below. Also the
characteristic labels must be full readable names (not abbreviations) and
must include the unit cm at the end.
```

**Claude's response:**
Claude corrected the layout order and replaced abbreviations with full Spanish labels
(`Longitud del sépalo`, `Ancho del sépalo`, etc.) with the `cm` unit appended. This version
was reviewed and applied directly.

**Key takeaway:** The first generation was wrong in a way that only became apparent after
reading the code carefully — the component rendered but with the wrong visual hierarchy.
The developer caught this before applying it, not after.

---

## 4. Critical Evaluation

**Subject: docker-compose.yml (Example 2)**

**What the AI got right:**
The overall structure was correct and production-grade. The healthcheck pattern
(`mysqladmin ping` with `condition: service_healthy`) was the right solution to the MySQL
startup race condition — a problem that would have been hard to diagnose without prior
Docker experience. The internal network isolation, named volume, and service name
resolution (`db:3306` instead of `localhost:3306`) were all correct on first generation.

**What it got wrong:**
Claude generated `ports: "80:80"` for the frontend without accounting for Podman rootless
restrictions. This caused an immediate startup failure:
```
rootlessport cannot expose privileged port 80, you can add
'net.ipv4.ip_unprivileged_port_start=80' to /etc/sysctl.conf
```
The fix was straightforward once the error message was read, but it cascaded into a second
issue: the `ALLOWED_ORIGINS` environment variable also needed updating, which was missed
initially and caused a CORS error on the first functional test.

**How the code was verified:**
Running `podman-compose up --build` and observing the logs directly. The port error
surfaced immediately. The CORS issue surfaced when attempting to register through the UI —
the browser console showed the blocked preflight request. Both were resolved through direct
observation of runtime behavior, not static analysis.

**Security notes:**
No security issues were introduced. Sensitive values (passwords, JWT secret) were correctly
kept in environment variables and never hardcoded. MySQL was not exposed on a host port —
only the backend can reach it through the internal network, which is the correct pattern.

---

## 5. What I Learned

**sklearn's fitted state convention:**
Before this project, I was unaware that scikit-learn uses a naming convention — trailing
underscores on instance attributes — to determine whether an estimator has been fitted.
`check_is_fitted()` scans for these attributes, so a custom estimator that stores state as
`self.model` (no underscore) will always fail the check even if it was trained correctly. This
is documented in sklearn's developer guide but easy to miss when building a custom
estimator for the first time.

**Docker networking internals:**
I learned why `localhost` cannot be used for inter-container communication — each
container has its own network namespace, so `localhost` inside the backend container refers
to the backend itself, not MySQL. Service names defined in `docker-compose.yml` act as DNS
aliases within the shared network, which is why `db:3306` works. I also learned the practical
difference between `ARG` and `ENV` in a Dockerfile: `ARG` is only available during the build
phase, while `ENV` persists into the running container. This distinction matters for
`VITE_API_BASE_URL`, which Vite embeds at build time.

**Why `VITE_API_BASE_URL` points to the host, not the container network:**
A subtle but important concept — React is a client-side application. The browser making API
requests is running on the user's machine, not inside Docker. So `VITE_API_BASE_URL` must
be the address the browser can reach (`http://localhost:8000`), not the internal Docker
address (`http://backend:8000`). The frontend container only serves static files; all API calls
originate from the browser.

**FastAPI lifespan and application state:**
I learned how to use FastAPI's `lifespan` context manager to run setup code (loading the ML
model, creating database tables) before the application starts accepting requests, and how
to store shared state on `app.state` so it can be injected into route handlers via dependency
injection. This pattern keeps initialization logic separate from request handling and ensures
the model is loaded exactly once at startup.