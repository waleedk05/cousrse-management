import path from "node:path";

const drizzleConfig = {
  schema: "./db/schema/*.js",
  out: "./db/migrations",
  dialect: "sqlite",
  dbCredentials: {
    url: path.resolve(process.cwd(), "db/data/abms.sqlite"),
  },
  strict: true,
  verbose: true,
};

export default drizzleConfig;
