import { getVisibleWorks } from '../lib/works';
import { withBase } from '../lib/url';

// 서비스 워커가 미리 받아 둘 페이지 주소 목록. v는 빌드마다 바뀌어, 고친 글을 다시 받게 한다.
export async function GET() {
  const works = await getVisibleWorks();
  const urls = [withBase('/'), ...works.map((w) => withBase(`works/${w.id}/`))];
  return new Response(JSON.stringify({ v: Date.now(), urls }), { headers: { 'Content-Type': 'application/json' } });
}
