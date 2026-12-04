import { getVisibleWorks } from '../lib/works';
import { withBase } from '../lib/url';

// 서비스 워커가 미리 받아 둘 페이지 주소 목록.
export async function GET() {
  const works = await getVisibleWorks();
  const urls = [withBase('/'), ...works.map((w) => withBase(`works/${w.id}/`))];
  return new Response(JSON.stringify(urls), { headers: { 'Content-Type': 'application/json' } });
}
