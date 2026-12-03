import { getCollection, type CollectionEntry } from 'astro:content';

// 파일 이름이 _로 시작하는 fixture와 draft는 개발 서버에서만 보인다.
export async function getVisibleWorks(): Promise<CollectionEntry<'works'>[]> {
  const dev = import.meta.env.DEV;
  const works = await getCollection(
    'works',
    ({ id, data }) => dev || (!id.startsWith('_') && data.status === 'published'),
  );
  return works.sort(
    (a, b) => b.data.addedOn.valueOf() - a.data.addedOn.valueOf() || a.id.localeCompare(b.id),
  );
}
