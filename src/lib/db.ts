import { type Db, MongoClient, type MongoClientOptions } from "mongodb";

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error("MONGODB_URI is not set. Add it to the .env.local file.");
}

const mongoUri = uri;
const dbName = process.env.DB_NAME || "caresync";

const options: MongoClientOptions = {
  serverSelectionTimeoutMS: 10000,
  maxIdleTimeMS: 60000,
};

type Connection = { client: MongoClient; closed: boolean };

const store = globalThis as typeof globalThis & {
  caresyncMongo?: Connection;
};

function getClient() {
  const current = store.caresyncMongo;

  if (current && !current.closed) {
    return current.client;
  }

  const next: Connection = {
    client: new MongoClient(mongoUri, options),
    closed: false,
  };
  next.client.on("topologyClosed", () => {
    next.closed = true;
  });
  store.caresyncMongo = next;

  return next.client;
}

function liveProxy<T extends object>(getTarget: () => T): T {
  return new Proxy({} as T, {
    get(_, property) {
      const target = getTarget();
      const value = Reflect.get(target, property, target);
      return typeof value === "function" ? value.bind(target) : value;
    },
  });
}

export const client = liveProxy<MongoClient>(getClient);
export const db = liveProxy<Db>(() => getClient().db(dbName));
