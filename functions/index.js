const functions = require("firebase-functions");
const next = require("next");

const app = next({
  dev: false,
  conf: { distDir: ".next" },
});

const handle = app.getRequestHandler();

exports.nextServer = functions
  .region("asia-south1")
  .https.onRequest(async (req, res) => {
    await app.prepare();
    return handle(req, res);
  });
