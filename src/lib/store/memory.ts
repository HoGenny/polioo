import { randomUUID } from "node:crypto";
import type { Portfolio, PortfolioInput } from "@/lib/portfolio";
import { DuplicateError, type Store, type User } from "./types";

/** 개발·테스트용 메모리 저장소. MONGODB_URI가 없을 때 쓰며, 서버를 다시 켜면 비워진다. */
export class MemoryStore implements Store {
  private users = new Map<string, User>();
  private portfolios = new Map<string, Portfolio>();

  async createUser(data: Pick<User, "username" | "name" | "passwordHash">) {
    if (await this.findUserByUsername(data.username)) throw new DuplicateError("username");
    const user: User = { ...data, id: randomUUID(), createdAt: new Date().toISOString() };
    this.users.set(user.id, user);
    return user;
  }

  async findUserByUsername(username: string) {
    for (const u of this.users.values()) if (u.username === username) return u;
    return null;
  }

  async findUserById(id: string) {
    return this.users.get(id) ?? null;
  }

  async listPortfolios(ownerId: string) {
    return [...this.portfolios.values()]
      .filter((p) => p.ownerId === ownerId)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .map(clone);
  }

  async getPortfolio(id: string) {
    const p = this.portfolios.get(id);
    return p ? clone(p) : null;
  }

  async getPortfolioBySlug(slug: string) {
    for (const p of this.portfolios.values()) if (p.slug === slug) return clone(p);
    return null;
  }

  async slugExists(slug: string) {
    return (await this.getPortfolioBySlug(slug)) !== null;
  }

  async createPortfolio(ownerId: string, slug: string, input: PortfolioInput) {
    if (await this.slugExists(slug)) throw new DuplicateError("slug");
    const now = new Date().toISOString();
    const p: Portfolio = { ...clone(input), id: randomUUID(), ownerId, slug, createdAt: now, updatedAt: now };
    this.portfolios.set(p.id, p);
    return clone(p);
  }

  async updatePortfolio(id: string, input: PortfolioInput) {
    const prev = this.portfolios.get(id);
    if (!prev) return null;
    const next: Portfolio = { ...prev, ...clone(input), updatedAt: new Date().toISOString() };
    this.portfolios.set(id, next);
    return clone(next);
  }

  async deletePortfolio(id: string) {
    return this.portfolios.delete(id);
  }
}

const clone = <T>(v: T): T => structuredClone(v);
