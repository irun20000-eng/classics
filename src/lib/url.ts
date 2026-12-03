// 내부 링크는 모두 이 함수를 거친다. base가 '/classics'든 '/classics/'든 같은 결과를 낸다.
export function withBase(path = ''): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  return `${base}/${path.replace(/^\/+/, '')}`;
}
