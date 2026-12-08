import mongoose, { Schema, type Connection, type Model } from "mongoose";
import type { Portfolio, PortfolioInput } from "@/lib/portfolio";
import { DuplicateError, type Store, type User } from "./types";

type UserDoc = Omit<User, "id" | "createdAt"> & { createdAt: Date };
type PortfolioDoc = Omit<Portfolio, "id" | "ownerId" | "createdAt" | "updatedAt"> & {
  ownerId: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

const userSchema = new Schema<UserDoc>(
  {
    username: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

const portfolioSchema = new Schema<PortfolioDoc>(
  {
    ownerId: { type: Schema.Types.ObjectId, required: true, index: true },
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    templateId: { type: String, required: true },
    accent: { type: String, required: true },
    published: { type: Boolean, required: true },
    // 내용은 zod로 검증한 뒤 저장하므로 DB에서는 하나의 문서로 둔다.
    content: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true, minimize: false },
);

const isDuplicate = (e: unknown) => typeof e === "object" && e !== null && (e as { code?: number }).code === 11000;
const isObjectId = (id: string) => mongoose.isValidObjectId(id);

function toUser(d: mongoose.HydratedDocument<UserDoc>): User {
  return {
    id: String(d._id),
    username: d.username,
    name: d.name,
    passwordHash: d.passwordHash,
    createdAt: d.createdAt.toISOString(),
  };
}

function toPortfolio(d: mongoose.HydratedDocument<PortfolioDoc>): Portfolio {
  return {
    id: String(d._id),
    ownerId: String(d.ownerId),
    slug: d.slug,
    title: d.title,
    templateId: d.templateId,
    accent: d.accent,
    published: d.published,
    content: structuredClone(d.content),
    createdAt: d.createdAt.toISOString(),
    updatedAt: d.updatedAt.toISOString(),
  };
}

export class MongoStore implements Store {
  private users: Model<UserDoc>;
  private portfolios: Model<PortfolioDoc>;

  constructor(conn: Connection) {
    this.users = conn.models.User ?? conn.model<UserDoc>("User", userSchema);
    this.portfolios = conn.models.Portfolio ?? conn.model<PortfolioDoc>("Portfolio", portfolioSchema);
  }

  /** 고유 인덱스를 만든다. 중복 아이디·주소 검사가 인덱스에 기대므로 시작할 때 한 번 부른다. */
  async init() {
    await Promise.all([this.users.syncIndexes(), this.portfolios.syncIndexes()]);
  }

  async createUser(data: Pick<User, "username" | "name" | "passwordHash">) {
    try {
      return toUser(await this.users.create(data));
    } catch (e) {
      if (isDuplicate(e)) throw new DuplicateError("username");
      throw e;
    }
  }

  async findUserByUsername(username: string) {
    const d = await this.users.findOne({ username });
    return d ? toUser(d) : null;
  }

  async findUserById(id: string) {
    if (!isObjectId(id)) return null;
    const d = await this.users.findById(id);
    return d ? toUser(d) : null;
  }

  async listPortfolios(ownerId: string) {
    if (!isObjectId(ownerId)) return [];
    const docs = await this.portfolios.find({ ownerId }).sort({ updatedAt: -1 });
    return docs.map(toPortfolio);
  }

  async getPortfolio(id: string) {
    if (!isObjectId(id)) return null;
    const d = await this.portfolios.findById(id);
    return d ? toPortfolio(d) : null;
  }

  async getPortfolioBySlug(slug: string) {
    const d = await this.portfolios.findOne({ slug });
    return d ? toPortfolio(d) : null;
  }

  async slugExists(slug: string) {
    return (await this.portfolios.exists({ slug })) !== null;
  }

  async createPortfolio(ownerId: string, slug: string, input: PortfolioInput) {
    try {
      return toPortfolio(await this.portfolios.create({ ...input, ownerId, slug }));
    } catch (e) {
      if (isDuplicate(e)) throw new DuplicateError("slug");
      throw e;
    }
  }

  async updatePortfolio(id: string, input: PortfolioInput) {
    if (!isObjectId(id)) return null;
    const d = await this.portfolios.findByIdAndUpdate(id, { $set: input }, { returnDocument: "after" });
    return d ? toPortfolio(d) : null;
  }

  async deletePortfolio(id: string) {
    if (!isObjectId(id)) return false;
    return (await this.portfolios.deleteOne({ _id: id })).deletedCount === 1;
  }
}
