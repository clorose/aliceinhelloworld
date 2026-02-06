# Compact Summary - Alice in HelloWorld

> **Last Updated:** 2026-12-02 (Lighthouse 점수는 2026-01-13 측정)

---

## 프로젝트 개요

macOS 스타일 데스크톱 환경의 개인 블로그 + TRPG 도구. Next.js 16 + TypeScript + Tailwind CSS 4.

---

## 핵심 아키텍처

### MDX Dual-Pipeline (중요!)

```
Pipeline 1: 메타데이터 (서버)
lib/posts.ts → gray-matter + zod → BlogPost[]

Pipeline 2: 컴포넌트 렌더링 (빌드타임)
scripts/generate-post-map.ts → lib/post-map.ts (자동생성, 수정금지!)
```

**규칙:**
- MDX 파일 추가/이동/이름변경 후 → `pnpm run generate:posts`
- `lib/post-map.ts` 직접 수정 금지

### 상태 관리 (Zustand + LocalStorage)

| Store | 파일 | 용도 |
|-------|------|------|
| Desktop | `lib/stores/desktop-store.ts` | Window 관리 |
| Settings | `lib/stores/settings-store.ts` | 사용자 설정 |

### 주요 컴포넌트

```
components/
├── blog/
│   ├── BlogShell.tsx       # 글꼴·blog.css·헤더 (블로그 레이아웃과 404 공용)
│   ├── BlogHeader.tsx      # 블로그 상단 바 (검색, 글꼴, 테마)
│   ├── BlogSidebar.tsx     # 카테고리 트리
│   └── PostToc.tsx 등      # 목차, 페이지 번호, ←/→ 이동
├── finder/
│   ├── PostReader.tsx      # MDX 렌더링
│   └── PostList.tsx        # Finder 앱용
├── desktop/
│   ├── Desktop.tsx         # 데스크톱 모드 (/desktop)
│   ├── Window.tsx          # 드래그/리사이즈 윈도우
│   └── Dock.tsx            # 하단 Dock (magnification)
├── terminal/
│   └── TerminalApp.tsx     # 터미널 앱
└── quick-search/
    └── QuickSearch.tsx     # Cmd+K 검색
```

---

## 폰트 설정 (최적화 완료)

```
public/fonts/
├── Pretendard-Regular.subset.woff2  (267KB, 한글 포함)
├── hack-regular.woff2               (106KB)
├── hack-bold.woff2                  (108KB)
├── hack-italic.woff2                (111KB)
└── hack-bolditalic.woff2            (114KB)
```

- **Pretendard**: Regular subset만 사용 (Bold는 시스템 폰트 fallback)
- **블로그 화면 예외**: `app/(blog)/layout.tsx`가 Pretendard Variable dynamic subset(jsdelivr, 필요한 글자 조각만 받음)과 Noto Serif KR·Gowun Batang(`next/font/google`)을 추가로 불러온다. 이후 Lighthouse는 다시 재지 않았다
- **이유**: Variable 폰트(2.1MB)가 LCP 15초 유발 → subset으로 6.5초로 개선

---

## Lighthouse 점수 (2026-01-13)

| 카테고리 | 점수 |
|---------|------|
| Performance | 77 |
| Accessibility | 92 |
| Best Practices | 96 |
| SEO | 100 |

**LCP 6.5초인 이유**: Lighthouse는 느린 모바일(1.5Mbps) 시뮬레이션. 한글 폰트(267KB) 로딩 시간.

---

## 자주 발생하는 문제 & 해결

### 1. 포스트 안 보임
```bash
pnpm run generate:posts
```

### 2. 빌드 캐시 문제
```bash
rm -rf .next && pnpm build
```

### 3. 포트 충돌
```bash
lsof -ti:3000 | xargs kill -9
```

### 4. Hydration 에러
```typescript
const [mounted, setMounted] = useState(false);
useEffect(() => setMounted(true), []);
if (!mounted) return null;
```

---

## 코딩 규칙

1. **컴포넌트**: CVA (class-variance-authority) 사용
2. **상태 관리**: Zustand
3. **애니메이션**: Framer Motion
4. **색상**: Tailwind 기본 색상 (커스텀 최소화)
5. **MDX**: Server에서 직접 import, Client에서는 POST_MAP 사용
6. **접근성**: 아이콘 버튼에 aria-label 필수

---

## 환경

- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS 4
- **Fonts**: Pretendard Regular subset (267KB) + Hack
- **Deploy**: Vercel

---

## 남은 할 일

### P1 (다음 우선순위)
- [ ] 테스트 프레임워크 (Jest + RTL)
- [ ] CI/CD (GitHub Actions)

### P2 (나중에)
- [ ] 댓글 시스템 (Giscus)
- [ ] RSS 피드
- [ ] Google Analytics

---

## 참고 문서

- `CLAUDE.md` - AI 컨텍스트 (프로젝트 전체 가이드)
- `docs/plan.md` - 상세 개발 계획
- `docs/roadmap.md` - 장기 로드맵
- `docs/architecture.md` - 아키텍처 상세
- `docs/glossary.md` - 용어 사전 (Finder vs Folder 등)