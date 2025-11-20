"use strict";

const policy = require("@pulumi/policy");
const gcp = require("@pulumi/gcp");
const docker = require("@pulumi/docker");

function artifactRegistryPolicies() {
  return [
    // 1. Artifact Registry repositories must use DOCKER format
    {
      name: "artifactregistry-must-use-docker-format",
      description: "Artifact Registry repositories must use DOCKER format for container images.",
      enforcementLevel: "mandatory",
      validateResource: policy.validateResourceOfType(
        gcp.artifactregistry.Repository,
        (resource, args, reportViolation) => {
          const format = resource.format;

          if (format !== "DOCKER") {
            reportViolation(
              `Artifact Registry repository '${resource.name}' is using format '${format}'. Expected format is 'DOCKER'.`
            );
          }
        }
      )
    },

    // 2. Artifact Registry repositories should have a descriptive text
    {
      name: "artifactregistry-should-have-description",
      description: "Artifact Registry repositories should have a non-empty description.",
      enforcementLevel: "advisory",
      validateResource: policy.validateResourceOfType(
        gcp.artifactregistry.Repository,
        (resource, args, reportViolation) => {
          const desc = resource.description;

          if (!desc || desc.trim().length === 0) {
            reportViolation(
              `Artifact Registry repository '${resource.name}' has no description. Add a short description explaining its purpose.`
            );
          }
        }
      )
    },

    // 3. Docker images must target linux/amd64 for Cloud Run compatibility
    {
      name: "dockerimage-must-target-linux-amd64",
      description: "Docker images built for Cloud Run must target the linux/amd64 platform.",
      enforcementLevel: "mandatory",
      validateResource: policy.validateResourceOfType(docker.Image, (resource, args, reportViolation) => {
        const build = resource.build || {};
        const platform = build.platform;

        if (platform !== "linux/amd64") {
          reportViolation(
            `Docker image '${resource.name}' is built for platform '${platform}'. Expected platform is 'linux/amd64' for Cloud Run.`
          );
        }
      })
    },

    // 4. Docker images should be stored in Artifact Registry (not Docker Hub)
    {
      name: "dockerimage-should-use-artifactregistry",
      description:
        "Docker images should be stored in Google Artifact Registry (e.g. '<region>-docker.pkg.dev/...'), not public Docker Hub.",
      enforcementLevel: "advisory",
      validateResource: policy.validateResourceOfType(docker.Image, (resource, args, reportViolation) => {
        const imageName = resource.imageName;

        if (!imageName) {
          return;
        }

        // Basic check: enforce use of Artifact Registry hostname
        if (!imageName.includes("-docker.pkg.dev/")) {
          reportViolation(
            `Docker image '${resource.name}' is pushed to '${imageName}'. Recommended registry is Google Artifact Registry ('<region>-docker.pkg.dev/...').`
          );
        }
      })
    }
  ];
}

module.exports = { artifactRegistryPolicies };
