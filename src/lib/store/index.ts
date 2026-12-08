import "server-only";
import mongoose from "mongoose";
import { MemoryStore } from "./memory";
import { MongoStore } from "./mongo";
import type { Store } from "./types";

export { DuplicateError } from "./types";
export type { Store, User } from "./types";

// 개발 서버는 파일을 고칠 때마다 모듈을 다시 불러오므로, 연결과 메모리 데이터를 전역에 하나만 둔다.
const g = globalThis as unknown as { __polioStore?: Promise<Store> };

async function create(): Promise<Store> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    if (process.env.NODE_ENV === "production") throw new Error("MONGODB_URI가 설정되지 않았습니다.");
    console.warn("[polioo] MONGODB_URI가 없어 메모리 저장소를 씁니다. 서버를 다시 켜면 데이터가 사라집니다.");
    return new MemoryStore();
  }
  const conn = await mongoose.createConnection(uri, { serverSelectionTimeoutMS: 8000 }).asPromise();
  const store = new MongoStore(conn);
  await store.init();
  return store;
}

export function getStore(): Promise<Store> {
  if (!g.__polioStore) {
    g.__polioStore = create().catch((e) => {
      g.__polioStore = undefined; // 다음 요청에서 다시 연결을 시도한다.
      throw e;
    });
  }
  return g.__polioStore;
}
