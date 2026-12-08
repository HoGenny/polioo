import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { readSession, signSession } from "@/lib/auth";
import { emptyInput, sampleContent, type PortfolioInput } from "@/lib/portfolio";
import * as svc from "@/lib/service";
import { MemoryStore } from "@/lib/store/memory";
import { MongoStore } from "@/lib/store/mongo";
import type { Store } from "@/lib/store/types";

const input = (patch: Partial<PortfolioInput> = {}): PortfolioInput => ({
  ...emptyInput(),
  content: structuredClone(sampleContent),
  ...patch,
});

async function signupAs(store: Store, username: string) {
  const r = await svc.signup(store, { username, name: "테스트", password: "password1" });
  expect(r.status).toBe(201);
  return (r.body as { user: { id: string; username: string } }).user;
}

// 같은 시나리오를 메모리 저장소와 실제 MongoDB(메모리 서버)에서 모두 돌린다.
let mongod: MongoMemoryServer;
let conn: mongoose.Connection;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  conn = await mongoose.createConnection(mongod.getUri()).asPromise();
});

afterAll(async () => {
  await conn?.close();
  await mongod?.stop();
});

const stores: [string, () => Promise<Store>][] = [
  ["MemoryStore", async () => new MemoryStore()],
  [
    "MongoStore",
    async () => {
      await conn.dropDatabase();
      const s = new MongoStore(conn);
      await s.init();
      return s;
    },
  ],
];

describe.each(stores)("%s", (_name, make) => {
  let store: Store;
  beforeEach(async () => {
    store = await make();
  });

  describe("회원가입·로그인", () => {
    it("비밀번호를 해시로 저장하고 로그인할 수 있다", async () => {
      await signupAs(store, "hojin");
      const saved = await store.findUserByUsername("hojin");
      expect(saved?.passwordHash).not.toBe("password1");
      expect(saved?.passwordHash.startsWith("$2")).toBe(true);

      const ok = await svc.login(store, { username: "HOJIN", password: "password1" });
      expect(ok.status).toBe(200);
    });

    it("틀린 비밀번호와 없는 아이디는 같은 메시지로 거절한다", async () => {
      await signupAs(store, "hojin");
      const wrong = await svc.login(store, { username: "hojin", password: "password2" });
      const missing = await svc.login(store, { username: "nobody", password: "password1" });
      expect(wrong.status).toBe(401);
      expect(missing).toEqual(wrong);
    });

    it("중복 아이디는 409, 약한 비밀번호는 400으로 거절한다", async () => {
      await signupAs(store, "hojin");
      const dup = await svc.signup(store, { username: "hojin", name: "다른 사람", password: "password1" });
      expect(dup.status).toBe(409);

      const weak = await svc.signup(store, { username: "weakpw", name: "약함", password: "onlyletters" });
      expect(weak.status).toBe(400);
      expect((weak.body as svc.ErrorBody).fields?.password).toBeDefined();
    });
  });

  describe("포트폴리오", () => {
    it("첫 포트폴리오는 아이디를, 다음부터는 번호 붙은 주소를 쓴다", async () => {
      const user = await signupAs(store, "hojin");
      const a = await svc.createPortfolio(store, user, input());
      const b = await svc.createPortfolio(store, user, input({ title: "두 번째" }));
      expect((a.body as { portfolio: { slug: string } }).portfolio.slug).toBe("hojin");
      expect((b.body as { portfolio: { slug: string } }).portfolio.slug).toBe("hojin-2");

      const list = await svc.listMine(store, user.id);
      expect(list.body.portfolios).toHaveLength(2);
    });

    it("잘못된 입력은 필드별 메시지와 함께 400으로 거절한다", async () => {
      const user = await signupAs(store, "hojin");
      const bad = input();
      bad.content.contact.github = "github.com/no-scheme";
      bad.content.projects[0].title = "";
      const r = await svc.createPortfolio(store, user, bad);
      expect(r.status).toBe(400);
      const fields = (r.body as svc.ErrorBody).fields!;
      expect(fields["content.contact.github"]).toBeDefined();
      expect(fields["content.projects.0.title"]).toBeDefined();
    });

    it("다른 사람의 포트폴리오는 읽기·수정·삭제할 수 없다", async () => {
      const owner = await signupAs(store, "owner");
      const other = await signupAs(store, "other");
      const created = await svc.createPortfolio(store, owner, input());
      const id = (created.body as { portfolio: { id: string } }).portfolio.id;

      expect((await svc.getMine(store, other.id, id)).status).toBe(404);
      expect((await svc.updatePortfolio(store, other.id, id, input({ title: "탈취" }))).status).toBe(404);
      expect((await svc.deletePortfolio(store, other.id, id)).status).toBe(404);
      expect((await store.getPortfolio(id))?.title).toBe("내 포트폴리오");
    });

    it("발행한 포트폴리오만 공개 주소로 볼 수 있다", async () => {
      const user = await signupAs(store, "hojin");
      const created = await svc.createPortfolio(store, user, input());
      const id = (created.body as { portfolio: { id: string } }).portfolio.id;
      expect(await svc.getPublished(store, "hojin")).toBeNull();

      const updated = await svc.updatePortfolio(store, user.id, id, input({ published: true, templateId: "bold" }));
      expect(updated.status).toBe(200);
      const pub = await svc.getPublished(store, "hojin");
      expect(pub?.templateId).toBe("bold");
      expect(pub?.content.name).toBe(sampleContent.name);
    });

    it("삭제하면 목록과 공개 주소에서 사라진다", async () => {
      const user = await signupAs(store, "hojin");
      const created = await svc.createPortfolio(store, user, input({ published: true }));
      const id = (created.body as { portfolio: { id: string } }).portfolio.id;
      expect((await svc.deletePortfolio(store, user.id, id)).status).toBe(204);
      expect((await svc.listMine(store, user.id)).body.portfolios).toHaveLength(0);
      expect(await svc.getPublished(store, "hojin")).toBeNull();
    });

    it("형식이 틀린 ID도 404로 답한다", async () => {
      const user = await signupAs(store, "hojin");
      expect((await svc.getMine(store, user.id, "not-an-id")).status).toBe(404);
    });
  });
});

describe("세션 토큰", () => {
  it("서명한 토큰에서 사용자 ID를 읽고, 변조된 토큰은 거절한다", async () => {
    const token = await signSession("user-1");
    expect(await readSession(token)).toBe("user-1");
    expect(await readSession(token.slice(0, -2) + "xx")).toBeNull();
    expect(await readSession(undefined)).toBeNull();
  });
});
