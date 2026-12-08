import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { z } from "zod";

export const SESSION_COOKIE = "polioo_session";
export const SESSION_DAYS = 7;

export const signupSchema = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_]{4,20}$/, "아이디는 영문 소문자, 숫자, 밑줄로 4~20자입니다."),
  name: z.string().trim().min(1, "이름을 넣어 주세요.").max(40),
  password: z
    .string()
    .min(8, "비밀번호는 8자 이상입니다.")
    .max(72, "비밀번호는 72자 이하입니다.")
    .regex(/[A-Za-z]/, "비밀번호에 영문을 넣어 주세요.")
    .regex(/\d/, "비밀번호에 숫자를 넣어 주세요."),
});

export const loginSchema = z.object({
  username: z.string().trim().toLowerCase().min(1, "아이디를 넣어 주세요."),
  password: z.string().min(1, "비밀번호를 넣어 주세요."),
});

export const hashPassword = (password: string) => bcrypt.hash(password, 12);
export const verifyPassword = (password: string, hash: string) => bcrypt.compare(password, hash);

function secret() {
  const s = process.env.AUTH_SECRET;
  if (s && s.length >= 32) return new TextEncoder().encode(s);
  if (process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET을 32자 이상으로 설정해 주세요.");
  return new TextEncoder().encode("polioo-dev-only-secret-do-not-use-in-production");
}

export async function signSession(userId: string) {
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(secret());
}

/** 올바른 토큰이면 사용자 ID를, 아니면 null을 돌려준다. */
export async function readSession(token: string | undefined): Promise<string | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ["HS256"] });
    return payload.sub ?? null;
  } catch {
    return null;
  }
}
