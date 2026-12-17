require("dotenv").config();

const { createApp } = require("./app");
const { connectDb } = require("./utils/db");
const { seedPrimaryAdmin } = require("./utils/seed");

async function main() {
  const port = Number(process.env.PORT || 4000);

  await connectDb(process.env.MONGODB_URI);
  await seedPrimaryAdmin();

  const app = createApp();
  app.listen(port, () => {
    console.log(`FASTBAG API listening on :${port}`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
