import type { Portfolio, PortfolioInput } from "@/lib/portfolio";

export type User = {
  id: string;
  username: string;
  name: string;
  passwordHash: string;
  createdAt: string;
};

/** 저장소 구현(메모리, MongoDB)이 따르는 계약. API는 이 인터페이스만 사용한다. */
export interface Store {
  createUser(data: Pick<User, "username" | "name" | "passwordHash">): Promise<User>;
  findUserByUsername(username: string): Promise<User | null>;
  findUserById(id: string): Promise<User | null>;

  listPortfolios(ownerId: string): Promise<Portfolio[]>;
  getPortfolio(id: string): Promise<Portfolio | null>;
  getPortfolioBySlug(slug: string): Promise<Portfolio | null>;
  slugExists(slug: string): Promise<boolean>;
  createPortfolio(ownerId: string, slug: string, input: PortfolioInput): Promise<Portfolio>;
  updatePortfolio(id: string, input: PortfolioInput): Promise<Portfolio | null>;
  deletePortfolio(id: string): Promise<boolean>;
}

export class DuplicateError extends Error {}
