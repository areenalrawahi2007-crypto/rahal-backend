import { Store } from './data-store.types';

// نسخة أولية (Seed) — نفس بيانات data.js الأصلية بموقع rahal-website، تُستخدم أول مرة فقط
// لإنشاء ملف التخزين. بعد أول تشغيل، كل التعديلات تصير عبر لوحة الإدارة وتُحفظ بملف store.json.
export const SEED_DATA: Store = {
  categories: [
    { id: 'trips', page: 'trips.html', name: 'الرحلات المجهزة', desc: 'حزم جاهزة تجمع كل اللي تحتاجه من معدات ومركبات وطعام', icon: 'trips' },
    { id: 'equipment', page: 'equipment.html', name: 'المعدات', desc: 'معدات غوص وتخييم ورحلات براً وبحراً', icon: 'equipment' },
    { id: 'vehicles', page: 'vehicles.html', name: 'المركبات', desc: 'دفع رباعي، دراجات، وقوارب للإيجار', icon: 'vehicles' },
    { id: 'food', page: 'food.html', name: 'التموين والطعام', desc: 'وجبات ومؤن جاهزة لرحلات الغوص والبر', icon: 'food' },
  ],
  categorySvg: {
    trips: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M20 7h-3V5a2 2 0 0 0-2-2h-6a2 2 0 0 0-2 2v2H4a1 1 0 0 0-1 1v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8a1 1 0 0 0-1-1z"/><path d="M9 5h6M3 12h18"/></svg>`,
    equipment: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M20.4 14.5L16 10.1a2 2 0 0 0-2.8 0l-.7.7a2 2 0 0 0 0 2.8l4.4 4.4"/><path d="M3.6 9.5L8 13.9a2 2 0 0 0 2.8 0l.7-.7a2 2 0 0 0 0-2.8L7.1 6"/><path d="M14 5l5 5M5 14l5 5"/></svg>`,
    vehicles: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 13l1.6-4.8A2 2 0 0 1 6.5 7h11a2 2 0 0 1 1.9 1.2L21 13"/><path d="M3 13h18v4a1 1 0 0 1-1 1h-1a2 2 0 1 1-4 0H8a2 2 0 1 1-4 0H3a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1z"/></svg>`,
    food: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 2v6a2 2 0 0 0 2 2v12M6 2v10M10 2v6a2 2 0 0 1-2 2M18 2c-2 0-3 2-3 5v4a2 2 0 0 0 2 2h1v9"/></svg>`,
  },
  products: [
    { id: 'e1', category: 'equipment', name: 'قناع غوص + شنركل احترافي', desc: 'رؤية واسعة وزجاج مقاوم للبخار، مناسب للغوص السطحي والعميق.', price: 8, unit: 'القطعة', emoji: '🤿', tags: ['غوص', 'معدات سلامة'] },
    { id: 'e2', category: 'equipment', name: 'بدلة غوص 3mm', desc: 'تحافظ على دفء الجسم في مياه عُمان طوال العام.', price: 12, unit: 'القطعة', emoji: '🥽', tags: ['غوص', 'بدلات'] },
    { id: 'e3', category: 'equipment', name: 'اسطوانة أكسجين + منظم', desc: 'اسطوانة مفحوصة مع منظم غوص معتمد.', price: 18, unit: 'القطعة', emoji: '🫧', tags: ['غوص', 'معدات سلامة'] },
    { id: 'e4', category: 'equipment', name: 'خيمة تخييم 4 أشخاص', desc: 'مقاومة للرياح والمطر، تركيب خلال دقائق.', price: 15, unit: 'القطعة', emoji: '⛺', tags: ['تخييم'] },
    { id: 'e5', category: 'equipment', name: 'كيس نوم صحراوي', desc: 'مناسب لدرجات الحرارة الباردة ليلاً في الصحراء والجبال.', price: 6, unit: 'القطعة', emoji: '🛌', tags: ['تخييم'] },
    { id: 'e6', category: 'equipment', name: 'موقد غاز محمول + وقود', desc: 'طبخ سريع أثناء الرحلة، يشمل أسطوانة غاز واحدة.', price: 7, unit: 'القطعة', emoji: '🔥', tags: ['تخييم', 'طبخ'] },
    { id: 'e7', category: 'equipment', name: 'حبل تسلق معتمد 30م', desc: 'شهادة فحص سلامة سارية، مناسب لتسلق الجبال.', price: 10, unit: 'القطعة', emoji: '🧗', tags: ['تسلق', 'معدات سلامة'] },
    { id: 'e8', category: 'equipment', name: 'حزام أمان + خوذة تسلق', desc: 'طقم كامل معتمد لأمان التسلق.', price: 9, unit: 'القطعة', emoji: '⛑️', tags: ['تسلق', 'معدات سلامة'] },
    { id: 'e9', category: 'equipment', name: 'عدة صيد بحري كاملة', desc: 'سنارة، خيط، وطعم صناعي لرحلات الصيد الساحلي.', price: 11, unit: 'القطعة', emoji: '🎣', tags: ['صيد'] },
    { id: 'e10', category: 'equipment', name: 'كشاف رأس LED', desc: 'إضاءة قوية بدون استخدام اليدين، بطارية تدوم 20 ساعة.', price: 4, unit: 'القطعة', emoji: '🔦', tags: ['تخييم', 'معدات سلامة'] },
    { id: 'e11', category: 'equipment', name: 'حقيبة ظهر رحلات 60L', desc: 'مقاومة للماء مع دعم للظهر لرحلات المشي الطويلة.', price: 9, unit: 'القطعة', emoji: '🎒', tags: ['مشي', 'تخييم'] },
    { id: 'e12', category: 'equipment', name: 'زعانف غوص احترافية', desc: 'دفع أقوى وجهد أقل تحت الماء.', price: 6, unit: 'القطعة', emoji: '🦶', tags: ['غوص'] },
    { id: 'v1', category: 'vehicles', name: 'جيب دفع رباعي 4x4', desc: 'مناسب للكثبان الرملية والطرق الجبلية الوعرة.', price: 45, unit: 'اليوم', emoji: '🚙', tags: ['صحراء', 'دفع رباعي'] },
    { id: 'v2', category: 'vehicles', name: 'دراجة نارية جبلية', desc: 'خفيفة وسريعة لمسارات الجبال الضيقة.', price: 30, unit: 'اليوم', emoji: '🏍️', tags: ['جبال', 'دراجات'] },
    { id: 'v3', category: 'vehicles', name: 'قارب صيد صغير', desc: 'يتسع لـ4 أشخاص، مناسب للصيد والرحلات الساحلية القصيرة.', price: 55, unit: 'اليوم', emoji: '🚤', tags: ['بحر', 'قوارب'] },
    { id: 'v4', category: 'vehicles', name: 'جت سكي', desc: 'متعة سرعة على الشاطئ، يشمل سترة نجاة.', price: 35, unit: 'الساعة', emoji: '🛥️', tags: ['بحر'] },
    { id: 'v5', category: 'vehicles', name: 'فان كرافان مجهز', desc: 'يشمل أسرّة وتجهيزات مطبخ صغيرة، مناسب للرحلات الطويلة.', price: 60, unit: 'اليوم', emoji: '🚐', tags: ['طرق برية', 'عائلي'] },
    { id: 'v6', category: 'vehicles', name: 'دراجة جبلية هوائية', desc: 'مناسبة لمسارات الطبيعة والمحميات.', price: 12, unit: 'اليوم', emoji: '🚵', tags: ['جبال', 'دراجات'] },
    { id: 'v7', category: 'vehicles', name: 'كاياك فردي', desc: 'خفيف وسهل التحكم للأنهار الهادئة والسواحل.', price: 14, unit: 'اليوم', emoji: '🛶', tags: ['بحر', 'قوارب'] },
    { id: 'v8', category: 'vehicles', name: 'سكوتر كهربائي للطرق', desc: 'مناسب للتنقل داخل المخيمات والمناطق السياحية.', price: 10, unit: 'اليوم', emoji: '🛴', tags: ['طرق برية'] },
    { id: 'f1', category: 'food', name: 'وجبة مخيم عشاء فاخر', desc: 'مشاوي وأطباق عمانية جاهزة للتقديم بالمخيم.', price: 9, unit: 'الشخص', emoji: '🍖', tags: ['مخيم'] },
    { id: 'f2', category: 'food', name: 'صندوق مؤن رحلة 3 أيام', desc: 'وجبات معلبة وجافة مجهزة لرحلات الصحراء والجبال.', price: 25, unit: 'الصندوق', emoji: '📦', tags: ['مؤن'] },
    { id: 'f3', category: 'food', name: 'بوفيه إفطار مخيم', desc: 'إفطار عماني تقليدي كامل يوصّل لموقع المخيم.', price: 7, unit: 'الشخص', emoji: '🥙', tags: ['مخيم', 'إفطار'] },
    { id: 'f4', category: 'food', name: 'صندوق ماء وعصائر', desc: '24 عبوة مياه + عصائر طبيعية للرحلة.', price: 6, unit: 'الصندوق', emoji: '🧃', tags: ['مؤن'] },
    { id: 'f5', category: 'food', name: 'وجبة غوص خفيفة', desc: 'سناكات وطاقة سريعة مناسبة بين جلسات الغوص.', price: 5, unit: 'الشخص', emoji: '🥪', tags: ['غوص', 'مؤن'] },
    { id: 'f6', category: 'food', name: 'شواء بحري طازج', desc: 'أسماك طازجة مشوية على الفحم، تُحضّر عند الطلب.', price: 14, unit: 'الشخص', emoji: '🐟', tags: ['بحر', 'مخيم'] },
  ],
  suppliers: [
    { id: 's1', name: 'مغامرات ظفار', category: 'equipment', initials: 'مظ', rating: 4.8, city: 'صلالة', tags: ['تسلق', 'تخييم'], verified: true },
    { id: 's2', name: 'بحّار للمغامرات', category: 'equipment', initials: 'بم', rating: 4.7, city: 'مسقط', tags: ['غوص'], verified: true },
    { id: 's3', name: 'مارين رنتال', category: 'vehicles', initials: 'مر', rating: 4.6, city: 'مسقط', tags: ['قوارب', 'بحر'], verified: true },
    { id: 's4', name: 'رحلات الرمال', category: 'vehicles', initials: 'رر', rating: 4.9, city: 'الشرقية', tags: ['صحراء', 'دفع رباعي'], verified: true },
    { id: 's5', name: 'طاسة للتموين', category: 'food', initials: 'طت', rating: 4.5, city: 'مسقط', tags: ['مخيم', 'مؤن'], verified: true },
    { id: 's6', name: 'زاد الرحّالة', category: 'food', initials: 'زر', rating: 4.7, city: 'نزوى', tags: ['مؤن'], verified: true },
  ],
  trips: [
    {
      id: 't1', name: 'رحلة تخييم صحراوية', days: 3, emoji: '🏜️',
      desc: 'خيمة، مبيت، مركبة دفع رباعي، ومؤن جاهزة لثلاثة أيام في الصحراء.',
      items: [{ id: 'e4', qty: 1 }, { id: 'e5', qty: 2 }, { id: 'e6', qty: 1 }, { id: 'e10', qty: 1 }, { id: 'v1', qty: 1 }, { id: 'f2', qty: 1 }, { id: 'f4', qty: 1 }],
    },
    {
      id: 't2', name: 'رحلة غوص ساحل مسقط', days: 1, emoji: '🤿',
      desc: 'معدات غوص كاملة لشخصين مع قارب وسناكات طاقة بين الجلسات.',
      items: [{ id: 'e1', qty: 2 }, { id: 'e2', qty: 2 }, { id: 'e3', qty: 2 }, { id: 'e12', qty: 2 }, { id: 'v3', qty: 1 }, { id: 'f5', qty: 2 }],
    },
    {
      id: 't3', name: 'رحلة تسلق جبال الحجر', days: 2, emoji: '🧗',
      desc: 'معدات تسلق آمنة لشخصين مع وجبات عشاء مخيم لليلتين.',
      items: [{ id: 'e7', qty: 1 }, { id: 'e8', qty: 2 }, { id: 'e11', qty: 2 }, { id: 'e10', qty: 2 }, { id: 'f1', qty: 2 }],
    },
    {
      id: 't4', name: 'رحلة صيد وشواء بحري', days: 1, emoji: '🎣',
      desc: 'يوم صيد كامل بقارب مع عدة صيد وشواء بحري طازج على الشاطئ.',
      items: [{ id: 'e9', qty: 2 }, { id: 'v3', qty: 1 }, { id: 'f6', qty: 2 }],
    },
  ],
};
