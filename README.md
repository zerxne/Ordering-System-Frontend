# TSMC Corporate Meal Platform

Next.js App Router frontend for the employee meal ordering flow, with shared entry points for:

- Employee: `/employee`
- Vendor: `/vendor`
- Committee: `/committee`

The public portal is `/`. Authentication uses the IAM service through local Next.js route handlers so the JWT can stay in an HttpOnly cookie.

## Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Microservice URLs

Defaults are wired to the API tester services:

- IAM: `http://140.113.62.166:3001`
- Notification: `http://140.113.62.166:3002`
- Recommendation: `http://140.113.62.166:3003`
- Billing: `http://140.113.62.166:3004`
- Appeal: `http://140.113.62.166:3005`

Use `.env.local` or Kubernetes `ConfigMap` values to override them. `VENDOR_URL` and `ORDER_URL` are optional until those services are available; local mock fallbacks keep the UI usable during development.

## Docker

```bash
docker build -t employee-frontend:latest .
docker run --rm -p 3000:3000 --env-file .env.local employee-frontend:latest
```

## Kubernetes

Skeleton manifests live in `k8s/`:

```bash
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/deployment.yaml
kubectl apply -f k8s/service.yaml
```
