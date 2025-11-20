# Notes App with Pulumi and Lightweight GRC Policies

## ⚡ TLDR

This repository conceptually extends the original [Notes App][1] by adding:

* A **Pulumi Policy Pack** introduces lightweight governance over Cloud Run, Cloud SQL, and Artifact Registry.  
* The repository cleanly separates application code, infrastructure, and policies to keep the workflow organised.  
* A modified **GitLab CI/CD pipeline** that automatically validates all Pulumi deployments against the policy pack.

## 🏗️ Repository Layout

* `app/` — Express application.
* `environments/build/` — Pulumi layer for building and pushing Docker images.
* `environments/deploy/` — Pulumi layer for deploying Cloud Run + Cloud SQL.
* `policies/` — Pulumi GRC Policy Pack.
* `.gitlab-ci.yml` — CI/CD pipeline with policy validation.

## 🛡️ Pulumi Governance Policies

**All policy logic lives under:**

* `policies/cloud-run.js`  
* `policies/cloud-sql.js`  
* `policies/artifact.js`  
* `policies/index.js`  

Apply the full policy pack with:

```bash
pulumi up --policy-pack ./policies
```

*The policies defined are mere examples intended to demonstrate lightweight governance.*

### ✔️ Cloud Run Policies

| Type       | Rule |
|------------|------|
| Mandatory  | No public access outside production environment |
| Mandatory  | Dedicated service account required |
| Advisory   | Preferred EU regions |

### ✔️ Cloud SQL Policies

| Type       | Rule |
|------------|------|
| Mandatory  | No authorised networks allowed (must be unreachable externally) |
| Advisory   | Tier recommendations depending on environment (dev, stage, prod) |

### ✔️ Artifact Registry Policies

| Type       | Rule |
|------------|------|
| Mandatory  | Repository format `DOCKER` |
| Mandatory  | Platform must be `linux/amd64` |
| Advisory   | Repository should be located in EU regions |
| Advisory   | Prefer Artifact Registry over public registries |

## 🛠️ Pipeline Integration

Running the pipeline, GitLab:

1. Installs dependencies in the `policies` folder.  
2. Executes Pulumi with the Policy Pack.  
3. Blocks deployments on **mandatory** violations and warns on **advisories**:
    ![Pipeline policy warning][2]

This ensures consistent, validated infrastructure across environments.

## 🎯 Summary

This repository demonstrates:

* How to introduce Pulumi policies into an IaC workflow.
* How to validate Cloud Run, Cloud SQL, and Artifact Registry resources automatically.
* How to integrate governance checks into GitLab CI/CD with minimal overhead.

For environment behaviour, seeding logic, and DevSecOps workflow, see the [Notes-App-with-GitLab-SCA-SAST-and-DAST][1] repository.

[1]: https://github.com/ferranverdes/Notes-App-with-GitLab-SCA-SAST-and-DAST
[2]: https://gitlab.com/ferran.verdes/static/-/raw/main/images/notes-app-with-pulumi-policy-pack-piepline-policy-warning.png
