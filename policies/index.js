"use strict";

const policy = require("@pulumi/policy");
const { cloudRunPolicies } = require("./cloud-run");
const { cloudSqlPolicies } = require("./cloud-sql");
const { artifactRegistryPolicies } = require("./artifact-registry");

const env = process.env.TARGET_ENV || "development";

new policy.PolicyPack("notes-grc-policies", {
  policies: [
    ...cloudRunPolicies({ env }),
    ...cloudSqlPolicies({ env }),
    ...artifactRegistryPolicies()
  ]
});
