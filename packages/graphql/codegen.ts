import type { CodegenConfig } from "@graphql-codegen/cli";

const config: CodegenConfig = {
  schema: "../../apps/api/src/schema.graphql",
  documents: ["../../apps/web/src/**/*.{ts,tsx}", "../../apps/mobile/**/*.{ts,tsx}"],
  generates: {
    "./src/generated/": {
      preset: "client",
    },
  },
};

export default config;
