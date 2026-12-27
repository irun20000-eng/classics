import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const hex = z.string().regex(/^#[0-9A-Fa-f]{6}$/, '#RRGGBB 형식이어야 합니다');

// 공통 색(global.css). 작품 색은 이 둘과의 대비를 지켜야 읽힌다.
const INK = '#1B2230';
const PAPER = '#EEF0EC';

// WCAG 2.x 대비(1~21)
function contrast(a: string, b: string): number {
  const lum = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const view = z.object({
  name: z.string(),
  whose: z.string(),
  body: z.string(),
  weakness: z.string(),
});

// 두 견해 밖의 가능한 답. id는 방문자의 선택(answer-<id>)으로 저장되므로 공개한 뒤 바꾸지 않는다.
const answer = view.extend({
  id: z.string().regex(/^[a-z0-9-]+$/, '영문 소문자·숫자·하이픈만 쓸 수 있습니다'),
});

const question = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, '영문 소문자·숫자·하이픈만 쓸 수 있습니다'),
  ask: z.string(),
  pairing: z.string(),
  setup: z.string(),
  scenes: z.array(z.object({ name: z.string(), where: z.string(), text: z.string() })).min(1).max(4),
  views: z.tuple([view, view]),
  third: z.object({ title: z.string(), body: z.string(), choice: z.string() }).optional(),
  answers: z.array(answer).max(4).default([]),
});

const works = defineCollection({
  // 파일 이름이 _로 시작하는 fixture도 불러온다. 패턴에 [^_]를 넣지 않는다.
  loader: glob({ pattern: '**/*.yaml', base: './src/content/works' }),
  schema: z
    .object({
      title: z.string(),
      originalTitle: z.string().optional(),
      author: z.string(),
      year: z.number(),
      country: z.string(),
      kind: z.enum(['novel', 'play', 'poem', 'essay', 'film']),
      gist: z.string(),
      color: z.object({ field: hex, text: hex, reason: z.string() }),
      status: z.enum(['draft', 'published']),
      addedOn: z.coerce.date(),
      cast: z
        .object({
          heading: z.string(),
          lede: z.string().optional(),
          groups: z.array(
            z.object({
              name: z.string(),
              people: z.array(z.object({ name: z.string(), note: z.string() })),
            }),
          ),
        })
        .optional(),
      plot: z.array(z.object({ stage: z.string(), text: z.string() })).min(1),
      commentary: z
        .object({
          basis: z.string(),
          parts: z.array(z.object({ heading: z.string(), where: z.string(), body: z.string() })).min(3).max(7),
        })
        .optional(),
      questions: z.array(question).min(3).max(8),
      context: z.array(z.object({ heading: z.string(), body: z.string() })),
      takeaways: z.array(z.object({ title: z.string(), body: z.string() })),
      sources: z.array(z.object({ label: z.string(), note: z.string().optional() })),
    })
    .superRefine((work, ctx) => {
      const seen = new Set<string>();
      work.questions.forEach((q, i) => {
        if (seen.has(q.id)) {
          ctx.addIssue({
            code: 'custom',
            path: ['questions', i, 'id'],
            message: `물음 id "${q.id}"가 작품 안에서 겹칩니다`,
          });
        }
        seen.add(q.id);
        if (new Set(q.answers.map((a) => a.id)).size < q.answers.length) {
          ctx.addIssue({
            code: 'custom',
            path: ['questions', i, 'answers'],
            message: `물음 "${q.id}" 안에서 답 id가 겹칩니다`,
          });
        }
        if (work.status === 'published' && q.answers.length + (q.third ? 1 : 0) < 2) {
          ctx.addIssue({
            code: 'custom',
            path: ['questions', i, 'answers'],
            message: `공개(published) 작품은 물음마다 두 견해 밖의 답이 2개 이상 있어야 합니다(third도 하나로 셉니다). 물음 "${q.id}"`,
          });
        }
        if (q.answers.length + (q.third ? 1 : 0) > 4) {
          ctx.addIssue({
            code: 'custom',
            path: ['questions', i, 'answers'],
            message: `두 견해 밖의 답은 third까지 합쳐 4개까지입니다. 물음 "${q.id}"`,
          });
        }
      });
      const onField = contrast(INK, work.color.field);
      if (onField < 4.5) {
        ctx.addIssue({
          code: 'custom',
          path: ['color', 'field'],
          message: `면 색 위의 잉크색 글자 대비가 ${onField.toFixed(2)}:1입니다. 4.5:1 이상이 되게 더 밝은 색을 고르세요`,
        });
      }
      const onPaper = contrast(work.color.text, PAPER);
      if (onPaper < 4.5) {
        ctx.addIssue({
          code: 'custom',
          path: ['color', 'text'],
          message: `종이색 위의 글자 색 대비가 ${onPaper.toFixed(2)}:1입니다. 4.5:1 이상이 되게 더 어두운 색을 고르세요`,
        });
      }
      if (work.status === 'published' && !work.commentary) {
        ctx.addIssue({
          code: 'custom',
          path: ['commentary'],
          message: '공개(published) 작품은 해설(commentary)이 있어야 합니다',
        });
      }
      if (work.status === 'published' && work.sources.length < 1) {
        ctx.addIssue({
          code: 'custom',
          path: ['sources'],
          message: '공개(published) 작품은 자료를 1개 이상 적어야 합니다',
        });
      }
    }),
});

export const collections = { works };
