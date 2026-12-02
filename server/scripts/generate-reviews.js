const fs = require('fs');
const path = require('path');

const MIN_REVIEWS = 2;
const MAX_REVIEWS = 5;
const FAKE_DOMAIN = '@review.hh.local';
const SEED = 20261202;

const NAMES = [
  'Nguyễn Văn Hùng', 'Trần Thị Mai', 'Lê Quang Huy', 'Phạm Thu Hà', 'Hoàng Minh Tuấn', 'Vũ Ngọc Anh',
  'Đặng Thanh Tùng', 'Bùi Khánh Linh', 'Đỗ Hải Nam', 'Ngô Bảo Châu', 'Dương Quốc Bảo', 'Lý Phương Thảo',
];

const COMMENTS = {
  common: {
    5: [
      'Sản phẩm rất tốt, đúng như mô tả. Giao hàng nhanh, đóng gói cẩn thận.',
      'Dùng vài tuần rồi vẫn rất ưng ý, đáng đồng tiền. Sẽ ủng hộ shop tiếp.',
      'Hàng chính hãng, nguyên seal, nhân viên tư vấn nhiệt tình.',
      'Mua tặng người thân, ai cũng khen. Rất hài lòng.',
      'Giá tốt hơn nhiều chỗ khác mà chất lượng vẫn như nhau. Năm sao!',
    ],
    4: [
      'Nhìn chung ổn, dùng mượt, chỉ có giao hàng hơi chậm một chút.',
      'Sản phẩm tốt, đúng mô tả. Trừ một sao vì hộp bị móp nhẹ khi nhận.',
      'Dùng khá ổn trong tầm giá, sẽ giới thiệu cho bạn bè.',
      'Hài lòng, chỉ mong shop thêm quà tặng kèm đi theo.',
    ],
    3: [
      'Tạm được so với giá tiền, không có gì quá nổi bật.',
      'Dùng bình thường, giao hàng ổn. Mong hãng cải thiện thêm.',
      'Cũng được, nhưng kỳ vọng ban đầu cao hơn một chút.',
    ],
  },
  phone: {
    5: [
      'Máy mượt, camera chụp đẹp, pin dùng thoải mái cả ngày.',
      'Màn hình sáng đẹp, chơi game không giật lag. Rất đáng mua.',
      'Cầm chắc tay, hoàn thiện tốt, sạc nhanh hơn mình nghĩ.',
    ],
    4: [
      'Camera đẹp, pin ổn. Máy hơi nóng khi chơi game lâu.',
      'Hiệu năng tốt, màn hình đẹp. Sạc hơi chậm so với đối thủ.',
    ],
    3: ['Máy dùng được, pin chỉ tầm trung, camera ban đêm chưa thật sự ấn tượng.'],
  },
  laptop: {
    5: [
      'Máy chạy nhanh, màn hình đẹp, bàn phím gõ êm. Làm việc cả ngày vẫn mát.',
      'Pin trâu, mỏng nhẹ, mang đi học đi làm rất tiện.',
      'Cấu hình mạnh, mở nhiều ứng dụng cùng lúc vẫn mượt.',
    ],
    4: [
      'Hiệu năng tốt, loa hơi nhỏ. Nhìn chung rất hài lòng.',
      'Máy đẹp, chạy ổn. Quạt kêu hơi to khi chạy tác vụ nặng.',
    ],
    3: ['Làm việc văn phòng ổn, pin dùng được khoảng 4–5 tiếng, hơi nặng.'],
  },
  watch: {
    5: [
      'Đồng hồ đẹp, theo dõi sức khỏe và giấc ngủ khá chính xác, pin dùng được vài ngày.',
      'Đeo thoải mái cả ngày, thông báo nhận đầy đủ, màn hình sáng rõ ngoài trời.',
    ],
    4: [
      'Dùng tốt, kết nối điện thoại ổn định. Dây đeo hơi cứng lúc đầu.',
      'Tính năng nhiều, pin ổn. Đo nhịp tim thỉnh thoảng lệch một chút.',
    ],
    3: ['Dùng được, pin không lâu như quảng cáo, một số tính năng ít dùng đến.'],
  },
  earphone: {
    5: [
      'Âm thanh hay, bass chắc, chống ồn tốt. Đeo lâu không đau tai.',
      'Kết nối nhanh, pin dùng cả ngày, micro gọi điện rõ.',
    ],
    4: [
      'Âm thanh ổn trong tầm giá, đeo vừa tai. Hộp sạc hơi to.',
      'Chống ồn khá tốt, thỉnh thoảng bị trễ nhẹ khi xem video.',
    ],
    3: ['Nghe nhạc ổn, chống ồn ở mức trung bình, pin xuống hơi nhanh.'],
  },
};

function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const random = mulberry32(SEED);
const randInt = (a, b) => a + Math.floor(random() * (b - a + 1));
const pick = arr => arr[Math.floor(random() * arr.length)];
const shuffle = arr => arr.map(v => [random(), v]).sort((a, b) => a[0] - b[0]).map(x => x[1]);

function rollRating() {
  const r = random();
  return r < 0.55 ? 5 : r < 0.9 ? 4 : 3;
}

function makeComment(categorySlug, rating, used) {
  const pool = [...(COMMENTS[categorySlug]?.[rating] || []), ...COMMENTS.common[rating]];
  const fresh = pool.filter(c => !used.has(c));
  const text = pick(fresh.length ? fresh : pool);
  used.add(text);
  return text;
}

const SLUGS = { phone: 'phone', laptop: 'laptop', watch: 'watch', earphone: 'earphone' };

const products = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'products.json'), 'utf8'));
const users = NAMES.map((name, i) => ({ name, email: `khach${i + 1}${FAKE_DOMAIN}` }));
const reviews = [];

for (const p of products) {
  const count = randInt(MIN_REVIEWS, MAX_REVIEWS);
  const used = new Set();
  for (const user of shuffle(users).slice(0, count)) {
    const rating = rollRating();
    reviews.push({
      code: p.id,
      user: user.email,
      rating,
      comment: makeComment(SLUGS[p.category], rating, used),
      daysAgo: randInt(1, 90),
    });
  }
}

const out = path.join(__dirname, '..', 'data', 'reviews.json');
fs.writeFileSync(out, JSON.stringify({ users, reviews }, null, 1) + '\n');
console.log(`Đã ghi ${reviews.length} đánh giá cho ${products.length} sản phẩm vào data/reviews.json`);
