import { defineConfig } from "wxt";

// See https://wxt.dev/api/config.html
export default defineConfig({
  modules: ["@wxt-dev/module-react"],
  manifest: {
    name: "GitHub Review Context",
    description: "Copy clean GitHub pull request review context as markdown.",
    icons: {
      16: "/icon-16.png",
      24: "/icon-24.png",
      32: "/icon-32.png",
      48: "/icon-48.png",
      96: "/icon-96.png",
      128: "/icon-128.png",
    },
    permissions: ["storage"],
    browser_specific_settings: {
      gecko: {
        id: "github-review-context@schattgen.nl",
        data_collection_permissions: {
          required: ["technicalAndInteraction"],
          optional: [],
        },
      },
    },
  },
});
