import { z } from "zod";

/** 템플릿 목록. 미리보기와 공개 페이지가 같은 목록을 쓴다. */
export const TEMPLATE_IDS = ["minimal", "bold", "editorial"] as const;
export type TemplateId = (typeof TEMPLATE_IDS)[number];

export const ACCENTS = ["#4f46e5", "#0ea5e9", "#10b981", "#f97316", "#e11d48", "#18181b"] as const;

const text = (max: number) => z.string().trim().max(max);
const optionalUrl = z
  .string()
  .trim()
  .max(300)
  .refine((v) => v === "" || /^https?:\/\/\S+$/.test(v), "http:// 또는 https://로 시작하는 주소를 넣어 주세요.");

export const projectSchema = z.object({
  title: text(80).min(1, "프로젝트 이름을 넣어 주세요."),
  period: text(40),
  role: text(60),
  description: text(600),
  tags: z.array(text(24).min(1)).max(8),
  link: optionalUrl,
});

export const activitySchema = z.object({
  title: text(80).min(1, "활동 이름을 넣어 주세요."),
  period: text(40),
  description: text(300),
});

export const contentSchema = z.object({
  name: text(40).min(1, "이름을 넣어 주세요."),
  headline: text(80),
  about: text(800),
  skills: z.array(text(30).min(1)).max(20),
  projects: z.array(projectSchema).max(8),
  activities: z.array(activitySchema).max(8),
  contact: z.object({
    email: z.union([z.literal(""), z.string().trim().email("이메일 형식을 확인해 주세요.").max(120)]),
    github: optionalUrl,
    blog: optionalUrl,
  }),
});

export const portfolioInputSchema = z.object({
  title: text(60).min(1, "포트폴리오 이름을 넣어 주세요."),
  templateId: z.enum(TEMPLATE_IDS),
  accent: z.enum(ACCENTS),
  published: z.boolean(),
  content: contentSchema,
});

export type PortfolioContent = z.infer<typeof contentSchema>;
export type PortfolioInput = z.infer<typeof portfolioInputSchema>;
export type Project = z.infer<typeof projectSchema>;
export type Activity = z.infer<typeof activitySchema>;

export type Portfolio = PortfolioInput & {
  id: string;
  ownerId: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
};

export const emptyContent = (): PortfolioContent => ({
  name: "",
  headline: "",
  about: "",
  skills: [],
  projects: [],
  activities: [],
  contact: { email: "", github: "", blog: "" },
});

export const emptyInput = (): PortfolioInput => ({
  title: "내 포트폴리오",
  templateId: "minimal",
  accent: ACCENTS[0],
  published: false,
  content: emptyContent(),
});

/** 랜딩 미리보기와 "예시로 채우기"에 쓰는 샘플. 실제 인물이 아닌 가상의 내용이다. */
export const sampleContent: PortfolioContent = {
  name: "김하늘",
  headline: "사용자의 하루를 덜 번거롭게 만드는 프론트엔드 개발자",
  about:
    "작은 불편을 오래 붙잡고 끝까지 고치는 편입니다. 학교 동아리에서 시간표 공유 서비스를 만들며 사용자 300명의 피드백을 직접 받아 개선했고, 지금은 접근성과 성능을 함께 챙기는 화면을 만드는 데 관심이 많습니다.",
  skills: ["TypeScript", "React", "Next.js", "Tailwind CSS", "Figma", "Node.js"],
  projects: [
    {
      title: "모아 시간표",
      period: "2025.03 – 2025.06",
      role: "프론트엔드 · 4인 팀",
      description:
        "친구와 시간표를 겹쳐 보고 빈 시간을 바로 찾는 웹 서비스입니다. 드래그로 일정을 고치는 편집기를 만들고, 첫 화면 로딩을 2.4초에서 0.9초로 줄였습니다.",
      tags: ["Next.js", "Zustand", "PWA"],
      link: "",
    },
    {
      title: "오늘의 레시피",
      period: "2024.09 – 2024.12",
      role: "개인 프로젝트",
      description:
        "냉장고에 있는 재료를 고르면 만들 수 있는 요리를 추천합니다. 재료 조합 검색을 미리 계산해 응답을 빠르게 했습니다.",
      tags: ["React", "Express", "MongoDB"],
      link: "",
    },
  ],
  activities: [
    { title: "교내 해커톤 우수상", period: "2025.05", description: "24시간 동안 분실물 찾기 서비스를 만들었습니다." },
    {
      title: "웹 개발 동아리 운영진",
      period: "2024.03 – 2025.02",
      description: "신입 부원 대상 React 스터디를 진행했습니다.",
    },
  ],
  contact: { email: "haneul@example.com", github: "https://github.com/example", blog: "" },
};
