# CampusFind on Kubernetes — AIDE 501 Assignment 3

CampusFind is a campus **lost & found** web application (from Assignments 1 and 2), taken here
through the whole DevOps lifecycle: Git → Docker → Kubernetes (minikube) → K3s → Helm → GitHub Actions.

| Layer    | Technology                          | Image                              |
| -------- | ----------------------------------- | ---------------------------------- |
| Frontend | React 19 + Vite, served by nginx    | `109140/campusfind-frontend:1.1`   |
| Backend  | Node.js 22 + Express 5 (REST API)   | `109140/campusfind-backend:1.1`    |
| Database | MySQL 8.4                           | `mysql:8.4`                        |

```
Browser ──► Ingress (campusfind.local) ──► frontend Service ──► nginx Pods (x3)
                                                                   │  /api/*
                                                                   ▼
                                           backend Service ──► Express Pods (x3)
                                                                   │
                                                                   ▼
                                            mysql Service ──► MySQL Pod ──► PersistentVolumeClaim (1Gi)
```

A status bar at the top of every page shows the **frontend version, API version, environment
(from the ConfigMap) and the name of the backend Pod** that answered. It refreshes every 5 seconds,
so load balancing, scaling, self-healing and rolling updates are visible in the browser.

## Repository layout

```
campusfind-k8s/
├── backend/                 Express API + Dockerfile + db/init.sql, seed.sql
├── frontend/                React app + Dockerfile + nginx/default.conf.template
├── docker-compose.yml       3 services, 2 networks, 1 volume
├── .env.example             settings for Docker Compose (copy to .env)
├── k8s/                     plain Kubernetes manifests (namespace m2-project)
│   ├── 00-namespace.yaml
│   ├── 01-configmap.yaml
│   ├── secret.yaml.example  template only - the real Secret is never committed
│   ├── 03-mysql-initdb.yaml SQL scripts as a ConfigMap
│   ├── 04-mysql.yaml        PVC + Deployment + Service
│   ├── 05-backend.yaml      Deployment (3 replicas) + Service
│   ├── 06-frontend.yaml     Deployment (3 replicas) + Service (NodePort 30080)
│   └── 07-ingress.yaml      host campusfind.local
├── helm/campusfind/         Helm chart (Chart.yaml, values.yaml, charts/, templates/)
└── .github/workflows/ci-cd.yml   GitHub Actions: build → test on kind → push → deploy to K3s
```

## Git workflow

* `main` is the integration branch; every task was done on its own branch and merged with a Pull Request:
  `feature/app-status-bar`, `feature/docker`, `feature/k8s-manifests`, `feature/helm-chart`, `feature/github-actions`, `docs/readme`.
* Commits are small and describe *why* (`feat:`, `fix:`, `docs:`, `ci:` prefixes).
* `.gitignore` keeps `node_modules/`, `dist/`, `.env` and `k8s/02-secret.yaml` out of Git.

---

## 1. Run locally with Docker Compose

```powershell
Copy-Item .env.example .env          # then choose your own passwords in .env
docker compose up -d --build         # builds both images, starts db -> backend -> frontend
docker compose ps                    # all three "healthy"
start http://localhost:8080
```

* **Communication:** the frontend's nginx forwards `/api/*` to `backend:5000`; the backend connects to
  `db:3306`. Two networks: `frontend-net` (frontend ↔ backend) and `backend-net` (backend ↔ db), so the
  frontend can never reach the database.
* **Persistence:** MySQL data lives in the named volume `db_data` (survives `docker compose down`).
* **Environment variables:** passwords and settings come from `.env`; nothing secret is baked into an image.

### Push the images to Docker Hub

```powershell
docker login                                      # Docker Hub account 109140
docker compose push                               # pushes :1.1
$env:APP_VERSION="2.0"; docker compose build; docker compose push   # 2.0 for the rolling-update demo
Remove-Item Env:APP_VERSION
```

---

## 2. Kubernetes environment (Docker Desktop + kubectl + minikube)

```powershell
winget install Kubernetes.minikube ; winget install Helm.Helm   # kubectl ships with Docker Desktop
minikube start --driver=docker --cpus=4 --memory=4096
minikube status
kubectl cluster-info
kubectl get nodes -o wide
kubectl version                      # client + server version
minikube kubectl -- version          # same, with minikube's bundled kubectl
minikube addons enable ingress       # NGINX Ingress controller
minikube addons enable metrics-server
```

## 3. Deploy the application (namespace `m2-project`)

```powershell
kubectl apply -f k8s/00-namespace.yaml
kubectl create secret generic campusfind-secret -n m2-project `
  --from-literal=MYSQL_ROOT_PASSWORD=<root-password> `
  --from-literal=DB_USER=campusfind_user `
  --from-literal=DB_PASSWORD=<app-password>
kubectl apply -f k8s/                # ConfigMaps, PVC, MySQL, backend, frontend, Services, Ingress
kubectl get all,pvc,ingress -n m2-project
kubectl rollout status deployment/backend -n m2-project
```

Open the application — any one of:

| Method | Command | URL |
| ------ | ------- | --- |
| Ingress | `minikube tunnel` (keep it open, admin PowerShell) + hosts file line `127.0.0.1 campusfind.local` | http://campusfind.local |
| NodePort via minikube | `minikube service frontend -n m2-project` | opens the browser |
| Port-forward | `kubectl port-forward svc/frontend 8090:80 -n m2-project` | http://localhost:8090 |

Verify: `curl http://campusfind.local/api/health` → `{"status":"ok","database":"connected"}`; add an item
on **Report an Item**, delete the MySQL Pod, and the item is still there (persistent volume).

## 4. Scaling

```powershell
kubectl get deploy -n m2-project                                # backend 3/3
kubectl scale deployment/backend --replicas=5 -n m2-project
kubectl get pods -n m2-project -l app=backend                   # 5 Pods
kubectl scale deployment/backend --replicas=2 -n m2-project
kubectl get pods -n m2-project -l app=backend                   # 2 Pods
```

## 5. Self-healing

```powershell
kubectl get pods -n m2-project -l app=backend
kubectl delete pod <one-backend-pod> -n m2-project
kubectl get pods -n m2-project -l app=backend                   # a NEW pod (age a few seconds) replaces it
```

## 6. ConfigMaps and Secrets

```powershell
kubectl get configmap,secret -n m2-project
kubectl describe configmap campusfind-config -n m2-project
kubectl describe secret campusfind-secret -n m2-project         # shows sizes, not values
kubectl get secret campusfind-secret -n m2-project -o jsonpath="{.data.DB_USER}"   # base64
kubectl exec deploy/backend -n m2-project -- printenv APP_ENV WELCOME_MESSAGE DB_HOST DB_USER
```

The backend gets **all ConfigMap keys** through `envFrom.configMapRef`, and `DB_USER` / `DB_PASSWORD`
through `env.valueFrom.secretKeyRef`. Change the message without rebuilding anything:

```powershell
kubectl patch configmap campusfind-config -n m2-project --type merge -p '{\"data\":{\"WELCOME_MESSAGE\":\"Updated from a ConfigMap\"}}'
kubectl rollout restart deployment/backend -n m2-project       # env vars are read at Pod start
```

## 7. Rolling update and rollback

```powershell
kubectl set image deployment/frontend frontend=109140/campusfind-frontend:2.0 -n m2-project
kubectl annotate deployment/frontend kubernetes.io/change-cause="frontend 2.0" -n m2-project --overwrite
kubectl rollout status deployment/frontend -n m2-project       # watch Pods being replaced one by one
kubectl rollout history deployment/frontend -n m2-project
kubectl rollout undo deployment/frontend -n m2-project         # back to 1.1
kubectl rollout history deployment/frontend -n m2-project
```

The status bar changes from `Frontend v1.1` to `Frontend v2.0` and back.

## 8. K3s on Ubuntu (VirtualBox VM)

Inside the VM (Ubuntu, 3–4 GB RAM recommended):

```bash
curl -sfL https://get.k3s.io | sh -                       # installs K3s + Traefik ingress + local-path storage
sudo k3s kubectl get nodes
mkdir -p ~/.kube && sudo cp /etc/rancher/k3s/k3s.yaml ~/.kube/config && sudo chown $USER ~/.kube/config
kubectl get nodes -o wide && kubectl version
git clone https://github.com/<github-user>/campusfind-k8s.git && cd campusfind-k8s
kubectl apply -f k8s/00-namespace.yaml
kubectl create secret generic campusfind-secret -n m2-project --from-literal=MYSQL_ROOT_PASSWORD=... --from-literal=DB_USER=campusfind_user --from-literal=DB_PASSWORD=...
kubectl apply -f k8s/
kubectl get ns,deploy,svc,configmap,secret,pvc,ingress -n m2-project
```

From Windows (VirtualBox NAT port forwarding: host 8081 → guest 80, host 6443 → guest 6443):

* Browser: add `127.0.0.1 campusfind.local` to the hosts file, open **http://campusfind.local:8081**
* kubectl from Windows: copy `/etc/rancher/k3s/k3s.yaml` to `C:\Users\<you>\.kube\k3s.yaml`, then
  `kubectl --kubeconfig $HOME\.kube\k3s.yaml get nodes`

## 9. Helm

```powershell
helm lint ./helm/campusfind --set secret.dbPassword=x --set secret.rootPassword=x
helm upgrade --install campusfind ./helm/campusfind -n campusfind-helm --create-namespace `
  --set secret.dbPassword=<app-password> --set secret.rootPassword=<root-password>
helm list -A
kubectl get all,ingress -n campusfind-helm
helm upgrade campusfind ./helm/campusfind -n campusfind-helm --reuse-values --set backend.replicas=5 --set frontend.image.tag=2.0
helm history campusfind -n campusfind-helm
helm rollback campusfind 1 -n campusfind-helm
```

`values.yaml` controls: frontend/backend image + tag, replicas, Service types and ports, Ingress
hostname (`campusfind-helm.local`), environment variables (`extraEnv`) and application configuration
(`config` → ConfigMap). Passwords are never stored in `values.yaml`; they are passed with `--set`.

## 10. GitHub Actions (`.github/workflows/ci-cd.yml`)

| Job | When | What it does |
| --- | ---- | ------------ |
| `build-and-test` | every push and PR | builds both images, `helm lint`, creates a **kind** Kubernetes cluster in the runner, deploys the chart, smoke-tests `/api/health`, `/api/info`, `/api/items` and the website |
| `publish` | push to `main` | pushes `campusfind-frontend` / `campusfind-backend` to Docker Hub tagged `sha-<commit>` and `latest` |
| `deploy-k3s` | push to `main` and variable `DEPLOY_TO_K3S=true` | runs on a **self-hosted runner inside the K3s VM**: `helm upgrade` of release `campusfind` (namespace `campusfind-helm`) to the new `sha-<commit>` images, then a smoke test through the Traefik Ingress |

So merging a Pull Request into `main` builds, tests, publishes **and deploys to K3s** with no manual step:
the status bar at http://campusfind-helm.local:8081 then shows `API vsha-<commit>`.

Repository settings → Secrets and variables → Actions:
* secrets `DOCKERHUB_USERNAME`, `DOCKERHUB_TOKEN` (Docker Hub personal access token, Read & Write)
* secrets `K3S_DB_PASSWORD`, `K3S_ROOT_PASSWORD`: only used for the very first install. Upgrades keep the
  release's existing passwords, which must match the data already on the MySQL volume.
* variable `DEPLOY_TO_K3S=true`

Self-hosted runner (inside the VM, as user `campus`): Settings → Actions → Runners → New self-hosted runner → Linux,
then in `~/actions-runner`: `./config.sh --url https://github.com/<user>/campusfind-k8s --token <token> --labels k3s`
and `sudo ./svc.sh install campus && sudo ./svc.sh start`.

## Security notes

* Real passwords live only in `.env` (Compose), Kubernetes Secrets and GitHub Secrets — never in Git.
* Containers run as non-root where the image allows it (backend runs as `node`).
* MySQL has no NodePort/Ingress; only Pods inside the cluster reach it through its ClusterIP Service.
* Every container has CPU/memory requests and limits, plus readiness and liveness probes.

## Clean up

```powershell
kubectl delete namespace m2-project ; helm uninstall campusfind -n campusfind-helm
minikube stop                     # or: minikube delete
docker compose down               # add -v to also delete the database volume
```
