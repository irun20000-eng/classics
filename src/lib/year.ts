// 음수는 기원전이다. 기원전의 초연 연도는 대개 추정이라 '경'을 붙인다.
export const yearLabel = (year: number) => (year < 0 ? `기원전 ${-year}년경` : `${year}년`);
