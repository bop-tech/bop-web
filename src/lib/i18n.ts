/**
 * Site copy in English and Korean.
 * Stored values (mode, interests, sex, age range) stay in English in Firestore whatever the visitor's language,
 * so the sign-up list sorts and counts the same; only what people see is translated.
 */

import type { Mode } from "@/lib/presignup";

export type Locale = "en" | "ko";
export const LOCALES: Locale[] = ["en", "ko"];

export function isLocale(v: unknown): v is Locale {
  return v === "en" || v === "ko";
}

type Plan = [title: string, time: string, place: string, kind: "b" | "p" | "both"];
type Copy = {
  pill: string;
  /** Headline: first line, then "or" + the bold last word. */
  h1: [line1: string, or: string, both: string];
  find: { before: string; after: string };
  words: [text: string, kind: "b" | "p"][];
  sub: [string, string];
  cta: string;
  hint: string;
  privacy: { href: string; label: string };
  meta: { title: string; description: string };
  night: { cityName: string; labels: [string, string]; plans: Plan[] | null };
  form: {
    title: string;
    lead: string;
    close: string;
    step: (n: number, of: number) => string;
    email: { q: string; hint: string; label: string };
    mode: { q: string };
    tags: {
      q: string;
      hint: string;
      picked: (n: number) => string;
      /** Placeholder of the "Other" box under each group. */
      other: { b: string; p: string };
    };
    about: {
      q: string;
      name: string;
      namePlaceholder: string;
      nationality: string;
      nationalityPlaceholder: string;
      based: string;
      basedPlaceholder: string;
      sex: string;
      age: string;
      agePlaceholder: string;
    };
    consent: {
      required: string;
      optional: string;
      privacy: string;
      covers: string;
      items: [dt: string, dd: string][];
      fullPolicy: string;
      adult: string;
      marketing: string;
    };
    back: string;
    next: string;
    submit: string;
    saving: string;
    done: { title: (name: string) => string; hint: (email: string) => string; updated: string; button: string };
    offline: string;
  };
  modes: Record<Mode, { title: string; blurb: string }>;
  groups: { b: string; p: string; both: string };
  interests: Record<string, string>;
  /** Labels for sex and age-range options. */
  pills: Record<string, string>;
  errors: {
    email: string;
    mode: string;
    tagsNone: string;
    otherLong: (max: number) => string;
    name: string;
    nameLong: string;
    nationality: string;
    based: string;
    basedLong: (max: number) => string;
    sex: string;
    age: string;
    privacy: string;
    adult: string;
    generic: string;
    refresh: string;
    saveFailed: string;
  };
};

const en: Copy = {
  pill: "Launching in Seoul",
  h1: ["Work , Fun", "or", "Both"],
  find: { before: "Find someone for", after: "" },
  words: [
    ["a football match at the pub", "p"],
    ["a coffee chat", "b"],
    ["a quick run", "p"],
    ["a brunch on Sunday", "p"],
    ["a workout session", "p"],
    ["a basketball game", "p"],
    ["a creative collaboration", "b"],
  ],
  sub: ["Find people who share your interests", "or ambitions, and actually meet them."],
  cta: "Pre-sign up",
  hint: "Tap and see",
  privacy: { href: "/privacy", label: "Privacy" },
  meta: {
    title: "BoP — Work, fun, or both.",
    description:
      "Find people who share your interests or ambitions, and actually meet them. Pre-sign up for the BoP launch in Seoul.",
  },
  night: { cityName: "Seoul", labels: ["a founder in Seongsu", "a producer in Hongdae"], plans: null },
  form: {
    title: "Get BoP’d.",
    lead: "Pre-sign up for the Seoul launch. It takes about a minute.",
    close: "Close",
    step: (n, of) => `Step ${n} of ${of}`,
    email: { q: "What’s your email?", hint: "We’ll use it to let you in when BoP opens.", label: "Email" },
    mode: { q: "What are you here for?" },
    tags: {
      q: "What are you into?",
      hint: "Pick as many as you like, or add your own under Other. We’ll use these for your first plans.",
      picked: (n) => `${n} picked`,
      other: { b: "Other — e.g. Fundraising, UX research", p: "Other — e.g. Climbing, Jazz" },
    },
    about: {
      q: "A bit about you.",
      name: "Name",
      namePlaceholder: "Jane Doe",
      nationality: "Nationality",
      nationalityPlaceholder: "Choose a country",
      based: "Where are you mostly based?",
      basedPlaceholder: "e.g. Seongsu, Gangnam, Busan",
      sex: "Sex",
      age: "Age range",
      agePlaceholder: "Choose your age range",
    },
    consent: {
      required: "Required",
      optional: "Optional",
      privacy: "I agree to the collection and use of my personal information.",
      covers: "What this covers",
      items: [
        ["What we collect", "Your email, name, what you’re here for, interests, nationality, where you’re mostly based, sex, age range, and that you’re 19 or older."],
        ["Why", "To manage the pre-sign-up list, tell you when BoP launches, and prepare your first meet-ups."],
        ["How long we keep it", "Until you create a BoP account or one year after launch, whichever comes first."],
        ["Your choice", "You can say no, but then we can’t add you to the pre-sign-up list."],
      ],
      fullPolicy: "Read the full privacy policy",
      adult: "I’m 19 or older.",
      marketing: "Send me BoP news and events by email. You can unsubscribe anytime.",
    },
    back: "Back",
    next: "Continue",
    submit: "Pre-sign up",
    saving: "Saving…",
    done: {
      title: (name) => `You’re on the list, ${name}.`,
      hint: (email) => `We’ll email ${email} when BoP opens in Seoul.`,
      updated: "Signed up before? We’ve updated your details.",
      button: "Done",
    },
    offline: "We couldn’t reach BoP. Check your connection and try again.",
  },
  modes: {
    business: { title: "Business", blurb: "A shared ambition." },
    pleasure: { title: "Pleasure", blurb: "A shared interest." },
    both: { title: "Both", blurb: "See where it goes." },
  },
  groups: { b: "Business", p: "Pleasure", both: "Both" },
  interests: {},
  pills: {},
  errors: {
    email: "Enter a valid email address, like you@example.com.",
    mode: "Pick Business, Pleasure or Both.",
    tagsNone: "Pick at least one thing you’re into, or type your own under Other.",
    otherLong: (max) => `Keep “Other” to ${max} characters or fewer.`,
    name: "Add your name.",
    nameLong: "That name is a bit long. Try a shorter one.",
    nationality: "Choose your nationality.",
    based: "Tell us where you’re mostly based.",
    basedLong: (max) => `Keep “Where are you mostly based?” to ${max} characters or fewer.`,
    sex: "Choose your sex.",
    age: "Choose your age range.",
    privacy: "Please agree to the collection and use of your personal information to pre-sign up.",
    adult: "Please confirm you’re 19 or older.",
    generic: "Something went wrong. Please refresh and try again.",
    refresh: "Something went wrong. Please refresh the page and try again.",
    saveFailed: "We couldn’t save your pre-sign up just now. Please try again in a moment.",
  },
};

const ko: Copy = {
  pill: "서울에서 곧 시작해요",
  h1: ["Work , Fun", "or", "Both"], // kept in English on purpose
  find: { before: "", after: "여기서 찾아요" },
  words: [
    ["펍에서 축구 같이 볼 사람", "p"],
    ["커피챗 할 사람", "b"],
    ["가볍게 같이 뛸 사람", "p"],
    ["일요일 브런치 같이 할 사람", "p"],
    ["같이 운동할 사람", "p"],
    ["농구 한 게임 할 사람", "p"],
    ["같이 작업할 크리에이터", "b"],
  ],
  sub: ["관심사나 목표가 통하는 사람들을", "온라인 말고, 진짜로 만나 보세요."],
  cta: "사전 등록하기",
  hint: "탭해 보세요",
  privacy: { href: "/privacy/ko", label: "개인정보 처리방침" },
  meta: {
    title: "BoP — 비즈니스부터 가벼운 만남까지, 원하는 대로",
    description: "비즈니스부터 가벼운 만남까지, 원하는 대로. 관심사나 목표가 통하는 사람들을 진짜로 만나 보세요. BoP 서울 런칭 사전 등록.",
  },
  night: {
    cityName: "서울",
    labels: ["성수의 창업자", "홍대의 프로듀서"],
    plans: [
      ["맥주 한잔하며 프리미어리그 보기", "토 오후 9:30", "이태원", "p"],
      ["일요일 브런치", "일 오전 11:30", "연남", "p"],
      ["크리에이티브 협업", "토 오후 2:00", "성수", "both"],
      ["카페 데이트", "토 오후 3:00", "서촌", "p"],
      ["농구 한 게임", "토 오후 4:00", "잠실", "p"],
      ["동네 축구 한 판", "일 오후 4:00", "상암", "p"],
      ["퇴근 후 헬스", "수 오후 7:00", "강남", "p"],
      ["DJ 공연", "금 오후 10:00", "홍대", "p"],
      ["여자들끼리 불금", "금 오후 8:00", "한남", "p"],
      ["주말 음악 페스티벌", "토 오후 2:00", "올림픽공원", "p"],
      ["작곡 세션", "토 새벽 1:00", "강남", "both"],
      ["한강에서 가볍게 5K", "토 오전 8:00", "여의도", "p"],
      ["창업자와 커피챗", "수 오후 4:00", "코엑스", "b"],
      ["노래방 가는 밤", "금 오후 9:00", "합정", "p"],
      ["디자인 크리틱", "목 오후 12:30", "을지로", "b"],
      ["보드게임 나이트", "일 오후 6:00", "홍대", "p"],
      ["비트 메이킹 세션", "토 오후 3:00", "망원", "both"],
      ["토요일 아침 필라테스", "토 오전 10:00", "성수", "p"],
      ["한강 요가", "일 오전 9:00", "여의도", "p"],
    ],
  },
  form: {
    title: "Get BoP’d.", // kept in English on purpose
    lead: "서울 런칭 사전 등록이에요. 1분이면 끝나요.",
    close: "닫기",
    step: (n, of) => `${of}단계 중 ${n}단계`,
    email: { q: "이메일 주소를 알려주세요.", hint: "BoP가 열리면 이 주소로 가장 먼저 알려드릴게요.", label: "이메일" },
    mode: { q: "어떤 만남을 찾고 있나요?" },
    tags: {
      q: "어떤 걸 좋아하세요?",
      hint: "원하는 만큼 고르거나, 기타에 직접 입력해 주세요. 첫 약속을 잡을 때 참고할게요.",
      picked: (n) => `${n}개 선택`,
      other: { b: "기타 — 예: 투자 유치, UX 리서치", p: "기타 — 예: 클라이밍, 재즈" },
    },
    about: {
      q: "간단히 알려주세요.",
      name: "이름",
      namePlaceholder: "홍길동",
      nationality: "국적",
      nationalityPlaceholder: "국가 선택",
      based: "주로 어디에서 지내세요?",
      basedPlaceholder: "예: 성수, 강남, 부산",
      sex: "성별",
      age: "연령대",
      agePlaceholder: "연령대 선택",
    },
    consent: {
      required: "필수",
      optional: "선택",
      privacy: "개인정보 수집·이용에 동의합니다.",
      covers: "자세히 보기",
      items: [
        ["수집 항목", "이메일 주소, 이름, 이용 목적, 관심사, 국적, 주로 지내는 지역, 성별, 연령대, 만 19세 이상 여부"],
        ["수집 목적", "사전 등록자 관리, BoP 출시 안내, 첫 만남 준비"],
        ["보유 기간", "BoP 회원 가입 시 또는 출시 후 1년 중 먼저 오는 시점까지"],
        ["동의 거부 권리", "동의를 거부할 수 있으나, 이 경우 사전 등록이 불가능합니다."],
      ],
      fullPolicy: "개인정보 처리방침 전체 보기",
      adult: "만 19세 이상입니다.",
      marketing: "BoP 소식·이벤트 등 광고성 정보를 이메일로 받겠습니다. 언제든 수신을 거부할 수 있어요.",
    },
    back: "이전",
    next: "다음",
    submit: "사전 등록하기",
    saving: "저장 중…",
    done: {
      title: (name) => `${name}님, 등록이 완료됐어요.`,
      hint: (email) => `BoP가 서울에서 열리면 ${email} 주소로 알려드릴게요.`,
      updated: "이전에 등록하셨다면, 새로 입력하신 정보로 업데이트했어요.",
      button: "완료",
    },
    offline: "BoP에 연결하지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.",
  },
  modes: {
    business: { title: "비즈니스", blurb: "같은 목표를 가진 사람." },
    pleasure: { title: "취미", blurb: "같은 관심사를 가진 사람." },
    both: { title: "둘 다", blurb: "어디로 이어질지 몰라요." },
  },
  groups: { b: "비즈니스", p: "취미", both: "둘 다" },
  interests: {
    Startup: "스타트업",
    "Product & Design": "프로덕트 디자인",
    Investment: "투자",
    Creative: "크리에이티브",
    "Engineering & AI": "AI & 개발",
    Career: "커리어",
    "Side projects": "사이드 프로젝트",
    Networking: "네트워킹",
    Medical: "의학",
    Entertainment: "엔터테인먼트",
    Running: "러닝",
    "Cafe & Food": "맛집 & 카페",
    "Live Sports": "스포츠 관람",
    Music: "음악",
    "Arts & Exhibition": "예술 & 전시회",
    Gaming: "게임",
    "Sports & Wellness": "운동 & 건강",
    Photography: "사진",
    "Language exchange": "언어교류",
    Volunteer: "봉사활동",
  },
  pills: {
    Male: "남성",
    Female: "여성",
    "60 and above": "60세 이상",
  },
  errors: {
    email: "올바른 이메일 주소를 입력해 주세요. (예: you@example.com)",
    mode: "비즈니스, 취미, 둘 다 중 하나를 골라주세요.",
    tagsNone: "좋아하는 것을 하나 이상 고르거나, 기타에 직접 입력해 주세요.",
    otherLong: (max) => `기타는 ${max}자 이내로 입력해 주세요.`,
    name: "이름을 입력해 주세요.",
    nameLong: "이름이 조금 길어요. 짧게 입력해 주세요.",
    nationality: "국적을 골라주세요.",
    based: "주로 지내는 곳을 입력해 주세요.",
    basedLong: (max) => `주로 지내는 곳은 ${max}자 이내로 입력해 주세요.`,
    sex: "성별을 골라주세요.",
    age: "연령대를 골라주세요.",
    privacy: "사전 등록을 하려면 개인정보 수집·이용에 동의해 주세요.",
    adult: "만 19세 이상인지 확인해 주세요.",
    generic: "문제가 생겼어요. 새로고침 후 다시 시도해 주세요.",
    refresh: "문제가 생겼어요. 페이지를 새로고침한 뒤 다시 시도해 주세요.",
    saveFailed: "지금은 사전 등록을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.",
  },
};

export const COPY: Record<Locale, Copy> = { en, ko };

/** Translate a stored English option (interest, sex or age range) for display. */
export function optionLabel(locale: Locale, value: string) {
  const t = COPY[locale];
  return t.interests[value] ?? t.pills[value] ?? value;
}
