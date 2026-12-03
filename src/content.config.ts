import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const hex = z.string().regex(/^#[0-9A-Fa-f]{6}$/, '#RRGGBB 형식이어야 합니다');

const view = z.object({
  name: z.string(),
  whose: z.string(),
  body: z.string(),
  weakness: z.string(),
});

const question = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, '영문 소문자·숫자·하이픈만 쓸 수 있습니다'),
  ask: z.string(),
  pairing: z.string(),
  setup: z.string(),
  scenes: z.array(z.object({ name: z.string(), where: z.string(), text: z.string() })).min(1).max(4),
  views: z.tuple([view, view]),
  third: z.object({ title: z.string(), body: z.string(), choice: z.string() }).optional(),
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
      });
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
