# TaskFlow – Scalability Design Notes

## Current Architecture

The project is structured as a modular monolith: clearly separated concerns (controllers, models, routes, middleware, utils) that make it straightforward to split into microservices when load demands it.

---

## Horizontal Scaling Path

### 1. Stateless API (Ready Now)
JWTs are verified locally — no session store needed. Any number of API instances can run behind a load balancer (NGINX / AWS ALB / Cloudflare) without sticky sessions.

### 2. Database Scaling
- **Read replicas** (PostgreSQL streaming replication) to offload heavy read queries.
- **Connection pooling** via PgBouncer to handle thousands of concurrent connections efficiently.
- For extreme write volume: partition the `tasks` table by `user_id` or `created_at`.

### 3. Caching (Redis)
Add Redis for:
- **Token blacklisting** on logout (instead of DB queries)
- **Rate limiting** state shared across instances
- **Query result caching** for stats endpoints (TTL: 60s)

```js
// Example: cache task stats
const cached = await redis.get(`stats:${userId}`);
if (cached) return JSON.parse(cached);
const stats = await Task.getStats(userId);
await redis.setex(`stats:${userId}`, 60, JSON.stringify(stats));
```

### 4. Message Queue (Bull / RabbitMQ)
For async work: email notifications, audit logging, report generation — decouple from request cycle.

### 5. Microservices Split (When Needed)
The codebase is already structured for this:
- **auth-service** → `/api/v1/auth` routes + users DB
- **task-service** → `/api/v1/tasks` routes + tasks DB
- **admin-service** → `/api/v1/admin` routes
- **notification-service** → email/webhook events

Services communicate via REST or a message bus (Kafka/RabbitMQ).

### 6. Docker + Kubernetes
`docker-compose.yml` provided for local development.  
For production: containerize each service, deploy via Kubernetes with:
- **HPA** (Horizontal Pod Autoscaler) based on CPU/request metrics
- **Ingress** controller for routing + TLS termination
- **Secrets** management (Kubernetes Secrets / AWS Secrets Manager)

### 7. CDN + Frontend
Deploy React build to S3 + CloudFront (or Vercel/Netlify) for global edge caching of static assets.

### 8. Observability
- **Structured logging** already in place via Winston (JSON logs → ELK stack or Datadog)
- Add **distributed tracing** (OpenTelemetry) for cross-service request tracking
- **Health check** endpoint at `/health` ready for load balancer probes

---

## Performance Targets

| Metric              | Current (single node) | Scaled target       |
|---------------------|-----------------------|---------------------|
| Requests/sec        | ~500                  | 50,000+             |
| DB connections      | 20 (pool)             | 1000+ (PgBouncer)   |
| API latency (p99)   | <100ms                | <50ms (with cache)  |
| Availability        | single point          | 99.9% (multi-zone)  |
