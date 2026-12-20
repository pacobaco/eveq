# Docker

```bash
docker build -t eveq .
docker run --rm -p 3000:3000 --env-file .env.local eveq
```

The image uses Next.js standalone output. JSON fallback files live under `/app/data` unless you set a database URL.

Schedule archive and going-live with your host’s cron, calling the API with the bearer secret.
