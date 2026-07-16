import { defineConfig } from "wxt";

// See https://wxt.dev/api/config.html
export default defineConfig({
  modules: ["@wxt-dev/module-react"],
  manifest: {
    name: "GitHub Review Context",
    description: "Copy clean GitHub pull request review context as markdown.",
    permissions: ["storage"],
    browser_specific_settings: {
      gecko: {
        id: "github-review-context@schattgen.nl",
        data_collection_permissions: {
          required: [],
          optional: [],
        },
      },
    },
  },
});
