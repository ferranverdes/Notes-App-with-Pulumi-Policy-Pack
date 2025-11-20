"use strict";

const policy = require("@pulumi/policy");
const gcp = require("@pulumi/gcp");

function cloudRunPolicies({ env }) {
  return [
    // 1. Non-prod must not be public
    {
      name: "cloudrun-no-public-nonprod",
      description: "Cloud Run services must not be publicly accessible outside production.",
      enforcementLevel: "mandatory",
      validateResource: policy.validateResourceOfType(
        gcp.cloudrunv2.ServiceIamMember,
        (resource, args, reportViolation) => {
          const isPublic = resource.member === "allUsers" && resource.role === "roles/run.invoker";

          if (isPublic && env !== "production") {
            reportViolation(
              `Cloud Run IAM member makes a service public in '${env}'. Only the production environment may be public.`
            );
          }
        }
      )
    },

    // 2. Cloud Run services must use a dedicated service account
    {
      name: "cloudrun-must-use-dedicated-sa",
      description: "Cloud Run services must use a dedicated (non-default) service account.",
      enforcementLevel: "mandatory",
      validateResource: policy.validateResourceOfType(gcp.cloudrunv2.Service, (resource, args, reportViolation) => {
        const template = resource.template || {};
        const sa = template.serviceAccount;

        if (!sa) {
          reportViolation(
            `Cloud Run service in '${env}' does not specify a serviceAccount. A dedicated service account is required.`
          );
          return;
        }

        if (sa.includes("compute@developer.gserviceaccount.com")) {
          reportViolation(
            `Cloud Run service in '${env}' uses the default compute service account (${sa}). A dedicated service account is required.`
          );
        }
      })
    },

    // 3. Cloud Run service should run in europe-southwest1
    {
      name: "cloudrun-region-should-be-europe-southwest1",
      description: "Cloud Run services should run in the 'europe-southwest1' region unless explicitly overridden.",
      enforcementLevel: "advisory",
      validateResource: policy.validateResourceOfType(gcp.cloudrunv2.Service, (resource, args, reportViolation) => {
        const region = resource.location;

        if (region && region !== "europe-southwest1") {
          reportViolation(
            `Cloud Run service is deployed in region '${region}'. Recommended region is 'europe-southwest1'.`
          );
        }
      })
    }
  ];
}

module.exports = { cloudRunPolicies };
