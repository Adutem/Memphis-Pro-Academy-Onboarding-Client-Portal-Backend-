// tsc only emits .ts files, so the handlebars templates are copied next to the build output.
const { cpSync } = require("fs");
const { resolve } = require("path");

cpSync(resolve(__dirname, "../src/emails"), resolve(__dirname, "../dist/emails"), {
  recursive: true,
});
console.log("Copied src/emails -> dist/emails");
