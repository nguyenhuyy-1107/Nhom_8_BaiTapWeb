export const CITIES = { hn: 'Hà Nội', hcm: 'TP. Hồ Chí Minh' };
export const vnd = n => Number(n || 0).toLocaleString('vi-VN') + '₫';
export const stars = n => '★'.repeat(Math.round(n)) + '☆'.repeat(5 - Math.round(n));
export const dateVi = d => new Date(d).toLocaleDateString('vi-VN');
