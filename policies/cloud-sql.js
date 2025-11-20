"use strict";

const policy = require("@pulumi/policy");
const gcp = require("@pulumi/gcp");

function cloudSqlPolicies({ env }) {
  return [
    // 1. Recommend db-f1-micro in development, db-g1-small in staging/production
    {
      name: "cloudsql-recommend-tier-by-environment",
      description:
        "Cloud SQL instance tier should use 'db-f1-micro' in development and 'db-g1-small' in staging/production unless explicitly overridden.",
      enforcementLevel: "advisory",
      validateResource: policy.validateResourceOfType(gcp.sql.DatabaseInstance, (resource, args, reportViolation) => {
        const settings = resource.settings || {};
        const tier = settings.tier;

        let recommendedTier = "db-f1-micro";

        if (env === "staging" || env === "production") {
          recommendedTier = "db-g1-small";
        }

        if (tier && tier !== recommendedTier) {
          reportViolation(
            `Cloud SQL tier is '${tier}'. Recommended tier for the '${env}' environment is '${recommendedTier}'.`
          );
        }
      })
    },

    // 2. Instance must have a public IP but no accessible authorized networks
    {
      name: "cloudsql-public-ip-but-unreachable",
      description:
        "Cloud SQL must have ipv4Enabled=true (public IP) and authorizedNetworks must be empty so the instance is unreachable from the internet.",
      enforcementLevel: "mandatory",
      validateResource: policy.validateResourceOfType(gcp.sql.DatabaseInstance, (resource, args, reportViolation) => {
        const settings = resource.settings || {};
        const ipConfig = settings.ipConfiguration || {};

        const ipv4Enabled = ipConfig.ipv4Enabled;
        const networks = ipConfig.authorizedNetworks || [];

        // Must have public IP
        if (ipv4Enabled !== true) {
          reportViolation(
            "Cloud SQL instance must have 'ipv4Enabled=true' so Cloud Run can connect via Public IP connector."
          );
        }

        // Must NOT allow any inbound networks
        if (Array.isArray(networks) && networks.length > 0) {
          reportViolation(`Cloud SQL authorizedNetworks must be empty. Found ${networks.length} entries.`);
        }
      })
    }
  ];
}

module.exports = { cloudSqlPolicies };
