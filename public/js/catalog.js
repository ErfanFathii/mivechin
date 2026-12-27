// Prices are in tomans per package. A discount is a percentage of the list price.
export const deliveryFee = 45000
export const freeDeliveryAt = 600000

export const products = [
  {
    id: 'strawberry', name: 'توت‌فرنگی کاماروسا', category: 'berries',
    unit: 'بسته ۵۰۰ گرمی', price: 180000, discount: 20,
    description: 'توت‌فرنگی‌های رسیده و خوش‌عطر با بافت سفت و آبدار. برای صبحانه، دسر یا یک میان‌وعده‌ی تازه.'
  },
  {
    id: 'mango', name: 'انبه پاکستانی', category: 'tropical',
    unit: '۱ کیلوگرم', price: 285000, discount: 0,
    description: 'انبه‌ی شیرین با گوشت طلایی و کم‌الیاف. برای اسموتی یا سرو خنک در کنار بستنی وانیلی.'
  },
  {
    id: 'grape', name: 'انگور بی‌دانه سبز', category: 'seasonal',
    unit: '۱ کیلوگرم', price: 160000, discount: 15,
    description: 'خوشه‌های انگور با حبه‌های ترد و شیرین. تا پیش از مصرف، خوشه‌ها را خشک و خنک نگه دارید.'
  },
  {
    id: 'orange', name: 'پرتقال تامسون شمال', category: 'citrus',
    unit: '۱ کیلوگرم', price: 89000, discount: 0,
    description: 'پرتقال درشت با پوست نارنجی و طعم شیرین و کمی ترش. انتخابی خوش‌عطر برای پذیرایی.'
  },
  {
    id: 'banana', name: 'موز اکوادور', category: 'tropical',
    unit: '۱ کیلوگرم', price: 148000, discount: 0,
    description: 'موز زرد با بافت نرم و لطیف. برای شیرموز، کیک خانگی و میان‌وعده‌ی روزانه.'
  },
  {
    id: 'apple', name: 'سیب قرمز ارومیه', category: 'orchard',
    unit: '۱ کیلوگرم', price: 95000, discount: 10,
    description: 'سیب قرمز ترد و خوش‌رنگ با شیرینی ملایم. مناسب برای ظرف میوه و میان‌وعده‌ی مدرسه.'
  },
  {
    id: 'kiwi', name: 'کیوی سبز گیلان', category: 'tropical',
    unit: '۱ کیلوگرم', price: 114000, discount: 0,
    description: 'کیوی گوشتی با مزه‌ی ترش و شیرین. برای رسیدن بیشتر، کنار یک سیب در دمای اتاق بگذارید.'
  },
  {
    id: 'blueberry', name: 'بلوبری تازه', category: 'berries',
    unit: 'بسته ۱۲۵ گرمی', price: 240000, discount: 20,
    description: 'دانه‌های آبی و خوش‌طعم برای اضافه کردن به ماست، پنکیک و دسرهای میوه‌ای.'
  },
  {
    id: 'pomegranate', name: 'انار ملس ساوه', category: 'seasonal',
    unit: '۱ کیلوگرم', price: 139000, discount: 0,
    description: 'دانه‌های یاقوتی با تعادل دلپذیر ترشی و شیرینی. برای آب‌انار تازه و سالاد انار.'
  },
  {
    id: 'pineapple', name: 'آناناس طلایی', category: 'tropical',
    unit: '۱ عدد', price: 450000, discount: 10,
    description: 'آناناس رسیده و خوش‌بو با گوشت زرد و آبدار. برش‌های آن را خنک سرو کنید.'
  },
  {
    id: 'watermelon', name: 'هندوانه قرمز', category: 'seasonal',
    unit: '۱ عدد حدود ۴ کیلوگرم', price: 172000, discount: 0,
    description: 'هندوانه‌ی سرخ و شیرین با بافت ترد. برای یک دورهمی خانوادگی همراه با پنیر و نعنا.'
  },
  {
    id: 'lemon', name: 'لیموترش سنگی', category: 'citrus',
    unit: 'بسته ۵۰۰ گرمی', price: 65000, discount: 0,
    description: 'لیموی زرد پرآب با پوست معطر برای چاشنی غذا، شربت لیمو یا یک فنجان چای.'
  },
  {
    id: 'cherry', name: 'گیلاس تک‌دانه', category: 'seasonal',
    unit: 'بسته ۵۰۰ گرمی', price: 210000, discount: 15,
    description: 'گیلاس درشت و براق با طعم شیرین و بافت گوشتی. مناسب برای پذیرایی و تهیه‌ی کمپوت.'
  },
  {
    id: 'pear', name: 'گلابی شاه‌میوه', category: 'orchard',
    unit: '۱ کیلوگرم', price: 159000, discount: 0,
    description: 'گلابی آبدار و معطر با پوست نازک. کمی پیش از خوردن از یخچال بیرون بیاورید.'
  },
  {
    id: 'grapefruit', name: 'گریپ‌فروت توسرخ', category: 'citrus',
    unit: '۱ کیلوگرم', price: 105000, discount: 0,
    description: 'مرکبات صورتی با تلخی ملایم و عطر تازه. برای تهیه‌ی آبمیوه یا ترکیب با سالاد سبز.'
  },
  {
    id: 'peach', name: 'هلو زعفرانی', category: 'orchard',
    unit: '۱ کیلوگرم', price: 154000, discount: 0,
    description: 'هلوی زرد شیرین با پوست مخملی و عطر تابستان. برای دسر، مربا یا سرو به صورت تازه.'
  }
]

// Sample catalog data for planning. Portions and quality windows are estimates.
// Each row gives the growing region, taste, portions per pack and best-quality days.
const details = {
  strawberry: ['کردستان', 'ملس', 3, 2],
  mango: ['سند، پاکستان', 'شیرین', 5, 3],
  grape: ['تاکستان', 'شیرین', 6, 4],
  orange: ['تنکابن', 'ملس', 5, 9],
  banana: ['اکوادور', 'شیرین', 6, 4],
  apple: ['ارومیه', 'شیرین', 6, 12],
  kiwi: ['گیلان', 'ترش', 6, 6],
  blueberry: ['مازندران', 'ملس', 2, 3],
  pomegranate: ['ساوه', 'ملس', 5, 10],
  pineapple: ['فیلیپین', 'شیرین', 5, 4],
  watermelon: ['میناب', 'شیرین', 12, 6],
  lemon: ['جهرم', 'ترش', 1, 12],
  cherry: ['لواسان', 'شیرین', 3, 3],
  pear: ['نطنز', 'شیرین', 6, 5],
  grapefruit: ['دزفول', 'ترش', 4, 9],
  peach: ['شندآباد', 'شیرین', 6, 3]
}

for (const product of products) {
  const [origin, taste, portions, days] = details[product.id]
  Object.assign(product, { origin, taste, portions, days })
  product.salePrice = Math.round(product.price * (100 - product.discount) / 100)
}

export const byId = id => products.find(p => p.id === id)
export const shippingFor = subtotal => subtotal >= freeDeliveryAt ? 0 : deliveryFee

export function calculate(items) {
  let subtotal = 0
  let savings = 0
  for (const { id, quantity } of items) {
    const product = byId(id)
    subtotal += product.salePrice * quantity
    savings += (product.price - product.salePrice) * quantity
  }
  const shipping = items.length ? shippingFor(subtotal) : 0
  return { subtotal, savings, shipping, total: subtotal + shipping }
}
