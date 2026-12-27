// Ingredient quantities are per person. Fruit amounts are in grams.
export const recipes = [
  {
    id: 'pink', title: 'اسموتی توت‌فرنگی و موز', type: 'نوشیدنی', minutes: 5,
    fruit: { strawberry: 125, banana: 100 }, extras: [['شیر', 120, 'میلی‌لیتر']],
    steps: ['توت‌فرنگی‌ها را بشویید و برگ‌ها را جدا کنید.', 'موز را حلقه کنید و همراه توت‌فرنگی و شیر سرد در مخلوط‌کن بریزید.', 'تا یکدست شدن مخلوط کنید و با چند برش میوه سرو کنید.']
  },
  {
    id: 'sun', title: 'لیموناد پرتقال و نعنا', type: 'نوشیدنی', minutes: 7,
    fruit: { orange: 300, lemon: 60 }, extras: [['برگ نعنا', 5, 'عدد'], ['آب خنک', 80, 'میلی‌لیتر']],
    steps: ['پرتقال و لیمو را از وسط نصف کنید و آب بگیرید.', 'برگ‌های نعنا را با پشت قاشق کمی فشار دهید تا عطرشان آزاد شود.', 'آب مرکبات را با نعنا و آب خنک هم بزنید و روی یخ بریزید.']
  },
  {
    id: 'yogurt', title: 'کاسه صبحانه با سیب و گلابی', type: 'صبحانه', minutes: 8,
    fruit: { apple: 100, pear: 100, blueberry: 30 }, extras: [['ماست یونانی', 150, 'گرم'], ['مغز گردو', 15, 'گرم']],
    steps: ['سیب و گلابی را بشویید و هسته‌ها را جدا کنید.', 'سیب را به شکل مکعب و گلابی را به صورت ورقه‌ای برش دهید.', 'میوه‌ها را روی ماست بچینید و گردوی خردشده و بلوبری را اضافه کنید.']
  },
  {
    id: 'gold', title: 'کاسه استوایی انبه و آناناس', type: 'صبحانه', minutes: 10,
    fruit: { mango: 180, pineapple: 100 }, extras: [['ماست', 80, 'گرم'], ['پودر نارگیل', 5, 'گرم']],
    steps: ['پوست میوه‌ها را بگیرید و گوشتشان را خرد کنید.', 'یک‌سوم میوه را کنار بگذارید و باقی را با ماست مخلوط کنید.', 'پوره را در کاسه بریزید و با تکه‌های میوه و نارگیل تزیین کنید.']
  },
  {
    id: 'ruby', title: 'سالاد هندوانه و انار', type: 'سالاد', minutes: 10,
    fruit: { watermelon: 300, pomegranate: 60 }, extras: [['پنیر سفید', 30, 'گرم'], ['نعنا', 4, 'برگ']],
    steps: ['هندوانه را مکعبی برش دهید و هسته‌های آن را بگیرید.', 'دانه‌های انار را روی هندوانه بپاشید.', 'پنیر را خرد کنید و همراه برگ‌های نعنا درست پیش از سرو اضافه کنید.']
  },
  {
    id: 'green', title: 'سالاد سبز کیوی و انگور', type: 'سالاد', minutes: 6,
    fruit: { kiwi: 100, grape: 120, lemon: 20 }, extras: [['نعنا', 3, 'برگ']],
    steps: ['کیوی را پوست بگیرید و حلقه کنید.', 'دانه‌های انگور را از خوشه جدا کنید و همراه کیوی در کاسه بریزید.', 'آب لیمو را روی میوه‌ها بچکانید و با برگ نعنا سرو کنید.']
  }
]

// Whole-fruit package equivalents are estimates for the class demo.
const packGrams = { strawberry: 500, blueberry: 125, watermelon: 4000, lemon: 500, pineapple: 800, cherry: 500 }
export function shoppingList(recipe, guests, stock) {
  return Object.entries(recipe.fruit).map(([id, amount]) => {
    const grams = amount * guests
    const packs = Math.ceil(grams / (packGrams[id] || 1000))
    return { id, grams, packs, missing: Math.max(0, packs - (stock[id] || 0)) }
  })
}
