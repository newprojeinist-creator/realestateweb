import { validate, dedupeKey } from './validate.mjs';

const WA = '905369220402', PHONE = '+90 536 922 0402';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const track = (event, data = {}) => { (window.dataLayer = window.dataLayer || []).push({ event, ...data }); };
const utm = {}; try { const sp = new URLSearchParams(location.search); for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content']) if (sp.get(k)) utm[k] = sp.get(k); } catch {}

// ?lang=en or ?lang=ar in a shared link opens the site in that language.
const urlLang = new URLSearchParams(location.search).get('lang');
let lang = ['ar', 'en'].includes(urlLang) ? urlLang : store.get('np-lang', 'ar');
let projects = [];
let filter = 'all';
let current = null;

const T = {
  ar: {
    residential: 'سكني', commercial: 'تجاري', mixed: 'سكني وتجاري', all: 'الكل', european: 'الجانب الأوروبي', asian: 'الجانب الآسيوي',
    completed: 'جاهز للسكن', 'under-construction': 'قيد الإنشاء',
    from: 'ابتداءً من', perM2: 'للمتر المربع من', ask: 'اطلب سعر اليوم', confirm: 'اطلب سعر اليوم',
    getPrice: 'سعر اليوم', details: 'التفاصيل', chipAll: 'كل المشاريع', chipRes: 'سكني', chipCom: 'تجاري ومختلط', chipEu: 'أوروبي', chipAs: 'آسيوي',
    tileH: 'لا تعرف أي مشروع يناسبك؟', tileP: 'أخبرنا بميزانيتك وهدفك، ونرسل لك أفضل 3 خيارات مع أسعار اليوم، مجاناً.', tileB: 'اختاروا لي',
    units: 'الوحدات', delivery: 'التسليم', payment: 'خطة الدفع', onReq: 'عند الطلب', location: 'الموقع', developer: 'المطوّر', sizes: 'المساحات', type: 'النوع', size: 'المساحة',
    hl: 'أبرز المزايا', nearby: 'القرب من الخدمات والمواصلات', amen: 'المرافق والمزايا', plans: 'مخططات الوحدات', openMap: 'افتح الموقع على الخريطة', catalog: 'الكتالوج', about: 'عن المشروع', priceInfo: 'معلومات السعر', zoom: 'اضغط للتكبير', close: 'إغلاق', gallery: 'صور المشروع', faqH: 'أسئلة شائعة عن المشروع', guide: 'اقرأ دليل المشروع الكامل', related: 'مشاريع قد تعجبك', verified: d => `البيانات من موقعنا الحالي، تم التحقق منها في ${d}. الأسعار والتوفر قد تتغير.`,
    verifiedOwner: d => `البيانات من فريق NEWPROJEINIST بتاريخ ${d}. الأسعار والتوفر قد تتغير.`,
    verifiedDev: d => `البيانات من ملفات المطوّر المحدّثة في ${d}. الأسعار والتوفر قد تتغير.`,
    conflict: 'نؤكد حالياً أحدث سعر وحالة لهذا المشروع مع المطوّر. اطلب السعر وسنرسله لك.',
    statusConfirm: 'الحالة قيد التأكيد', home: 'الرئيسية', projects: 'المشاريع',
    pBoxH: 'احصل على سعر اليوم وخطة الدفع', pBoxP: p => `نرسل لك أحدث سعر ووحدات ${p} المتاحة على واتساب.`,
    waAbout: p => `مرحباً، أريد سعر اليوم والوحدات المتاحة وخطة الدفع لمشروع ${p}.`, waHello: 'مرحباً، أريد قائمة مختصرة مجانية بمشاريع إسطنبول المناسبة لي.',
    // quiz
    qStep: (a, b) => `السؤال ${a} من ${b}`, q1: 'ما الذي تبحث عنه؟', q2: 'ما ميزانيتك التقريبية؟', q3: 'متى تخطط للشراء؟', q4: 'أين نرسل قائمتك؟',
    g: { live: 'بيت للسكن', invest: 'عقار للاستثمار', commercial: 'محل أو وحدة تجارية', unsure: 'لم أقرر بعد' },
    b: { lt250: 'أقل من 250 ألف دولار', '250-400': '250 – 400 ألف دولار', '400-700': '400 – 700 ألف دولار', gt700: 'أكثر من 700 ألف دولار' },
    w: { now: 'خلال 3 أشهر', soon: 'خلال 3 – 12 شهراً', research: 'أجمع المعلومات الآن' },
    waFirst: 'أرسل إجاباتي على واتساب', waFirstP: 'الأسرع: تفتح محادثة جاهزة مع فريقنا، وتصلك القائمة على نفس المحادثة.',
    orCall: 'أو اترك اسمك ورقمك ونتواصل معك', name: 'الاسم', phone: 'رقم واتساب أو الهاتف مع رمز الدولة', policy: 'سياسة الخصوصية', consent: 'أوافق على أن تتواصل معي نيو بروجه إن إست بخصوص طلبي وفق سياسة الخصوصية.',
    send: 'أرسلوا لي القائمة', back: 'رجوع', ctx: p => `بخصوص: ${p}`,
    trust: ['مجاني', 'دون التزام', 'رد خلال يوم عمل عادةً'],
    doneH: 'وصلنا طلبك', doneP: 'سيتواصل معك أحد مستشارينا. إذا أردت رداً أسرع، تابع على واتساب.', demoH: 'هذه نسخة معاينة', demoP: 'لم يُرسل الطلب. في الموقع المنشور يصل إلى الفريق مباشرة.', sendErr: 'لم نتمكن من إرسال طلبك. حاول مرة أخرى أو راسلنا على واتساب.', dupH: 'طلبك وصلنا قبل قليل', dupP: 'لا داعي لإرساله مجدداً. يمكنك متابعة المحادثة على واتساب الآن.',
    cont: 'تابع على واتساب', again: 'ابدأ من جديد',
    errs: { name: 'اكتب اسمك.', phone: 'اكتب رقماً صحيحاً مع رمز الدولة.', consent: 'نحتاج موافقتك للتواصل معك.' },
    sumG: 'أبحث عن', sumB: 'الميزانية', sumW: 'التوقيت', sumP: 'المشروع',
    stack: [['3 إلى 5 مشاريع تناسبك', 'مختارة حسب ميزانيتك وهدفك والمنطقة التي تفضلها.'], ['أسعار اليوم والوحدات المتاحة', 'من المطوّرين مباشرة، لأن الأسعار تتغير باستمرار.'], ['خطط الدفع جنباً إلى جنب', 'الدفعة الأولى والأقساط وموعد التسليم لكل مشروع.'], ['إجابات على أسئلتك', 'على واتساب أو مكالمة، بالعربية أو الإنجليزية.'], ['تنسيق زيارة المواقع', 'عندما تكون في إسطنبول، نرتب لك الزيارات التي اخترتها.']],
    svc: [['compare', 'مقارنة المشاريع', 'نضع لك المشاريع المناسبة جنباً إلى جنب: الموقع والمساحات والأسعار وحالة البناء.'], ['visit', 'تنسيق الزيارات', 'نرتّب لك زيارات المواقع ونرافقك فيها.'], ['legal', 'تنسيق الاستشارة القانونية', 'نربطك بالاستشارة القانونية لمراجعة العقد قبل التوقيع.'], ['doc', 'الترجمة وتصديق الوثائق', 'نساعدك في ترجمة الوثائق وتصديقها.'], ['deed', 'متابعة سند الملكية (الطابو)', 'نتابع معك إجراءات نقل الملكية حتى اكتمالها.'], ['after', 'خدمات ما بعد البيع', 'نبقى معك بعد الشراء للاستلام وأي سؤال لاحق.']],
    steps: [['حدّد احتياجك', 'المنطقة ونوع العقار والميزانية والمخطط المناسب. يكفي أن تجيب عن 3 أسئلة.'], ['قارن الخيارات', 'نرسل لك قائمة مختصرة بالمشاريع وأسعارها وخطط الدفع، لتقارن براحتك.'], ['استفسر وزُر المشروع', 'نجيب عن أسئلتك وننسق زيارة الموقع حين تكون جاهزاً.']],
    stepBtn: 'ابدأ الآن',
    faq: [['هل أحتاج أن أكون في إسطنبول؟', 'لا. نقارن لك المشاريع ونرسل الأسعار والتفاصيل على واتساب، وتزور المشاريع التي اخترتها عندما تكون جاهزاً.'], ['هل الأسعار المعروضة نهائية؟', 'لا. الأسعار والتوفر وشروط البيع تتغير، والمعلومات المنشورة للمقارنة فقط. لذلك نرسل لك أسعار اليوم قبل أي قرار.'], ['هل تساعدون في الإجراءات القانونية وسند الملكية؟', 'نعم. ننسق الاستشارة القانونية والترجمة وتصديق الوثائق، ونتابع معك سند الملكية (الطابو) وخدمات ما بعد البيع.'], ['هل يمكنني التحدث بالعربية؟', 'نعم، نتواصل معك بالعربية أو الإنجليزية.'], ['كم يستغرق الرد؟', 'نرد عادةً خلال يوم عمل واحد.']],
    office: 'المكتب', officeV: 'إسطنبول، باشاك شهير، مجمع بارك مافيرا 1، T1 رقم 15BJ', phoneL: 'الهاتف وواتساب', reply: 'نرد عادةً خلال يوم عمل واحد'
  },
  en: {
    residential: 'Residential', commercial: 'Commercial', mixed: 'Residential + commercial', all: 'All', european: 'European side', asian: 'Asian side',
    completed: 'Ready to move in', 'under-construction': 'Under construction',
    from: 'From', perM2: 'Per m² from', ask: "Ask for today's price", confirm: "Ask for today's price",
    getPrice: "Today's price", details: 'Details', chipAll: 'All projects', chipRes: 'Residential', chipCom: 'Commercial & mixed', chipEu: 'European side', chipAs: 'Asian side',
    tileH: 'Not sure which project fits?', tileP: "Tell us your budget and goal and we send you the best 3 options with today's prices, free.", tileB: 'Pick for me',
    units: 'Units', delivery: 'Delivery', payment: 'Payment plan', onReq: 'On request', location: 'Location', developer: 'Developer', sizes: 'Sizes', type: 'Type', size: 'Size',
    hl: 'Highlights', nearby: 'Nearby and transport', amen: 'Facilities and features', plans: 'Floor plans', openMap: 'Open on Google Maps', catalog: 'Catalogue', about: 'About the project', priceInfo: 'Price details', zoom: 'Tap to enlarge', close: 'Close', gallery: 'Project images', faqH: 'Questions about this project', guide: 'Read the full project guide', related: 'You may also like', verified: d => `Data from our current site, checked on ${d}. Prices and availability may change.`,
    verifiedOwner: d => `Data from the NEWPROJEINIST team, ${d}. Prices and availability may change.`,
    verifiedDev: d => `Data from the developer's files, updated on ${d}. Prices and availability may change.`,
    conflict: "We are confirming this project's latest price and status with the developer. Ask for the price and we will send it to you.",
    statusConfirm: 'Status being confirmed', home: 'Home', projects: 'Projects',
    pBoxH: "Get today's price and payment plan", pBoxP: p => `We send you the latest price and available units at ${p} on WhatsApp.`,
    waAbout: p => `Hello, I would like today's price, available units and the payment plan for ${p}.`, waHello: 'Hello, I would like a free shortlist of Istanbul projects that suit me.',
    qStep: (a, b) => `Question ${a} of ${b}`, q1: 'What are you looking for?', q2: 'What is your rough budget?', q3: 'When do you plan to buy?', q4: 'Where should we send your shortlist?',
    g: { live: 'A home to live in', invest: 'A property to invest in', commercial: 'A shop or commercial unit', unsure: "I haven't decided" },
    b: { lt250: 'Under USD 250,000', '250-400': 'USD 250,000 – 400,000', '400-700': 'USD 400,000 – 700,000', gt700: 'Over USD 700,000' },
    w: { now: 'Within 3 months', soon: 'In 3 – 12 months', research: "I'm researching for now" },
    waFirst: 'Send my answers on WhatsApp', waFirstP: 'Fastest: it opens a ready chat with our team, and your shortlist arrives in the same chat.',
    orCall: 'Or leave your name and number and we will contact you', name: 'Name', phone: 'WhatsApp or phone number with country code', policy: 'privacy policy', consent: 'I agree that NEWPROJEINIST may contact me about my request, under the privacy policy.',
    send: 'Send me my shortlist', back: 'Back', ctx: p => `About: ${p}`,
    trust: ['Free', 'No obligation', 'Usually a reply within one business day'],
    doneH: 'We have your request', doneP: 'One of our consultants will contact you. For a faster reply, continue on WhatsApp.', demoH: 'This is a preview', demoP: 'The request was not sent. On the live site it goes straight to the team.', sendErr: 'We could not send your request. Try again or message us on WhatsApp.', dupH: 'We already have your request', dupP: 'No need to send it again. You can continue on WhatsApp now.',
    cont: 'Continue on WhatsApp', again: 'Start again',
    errs: { name: 'Please enter your name.', phone: 'Please enter a valid number with country code.', consent: 'We need your consent to contact you.' },
    sumG: 'Looking for', sumB: 'Budget', sumW: 'Timing', sumP: 'Project',
    stack: [['3 to 5 projects that fit you', 'Chosen for your budget, your goal and the area you prefer.'], ["Today's prices and available units", 'From the developers, because prices change often.'], ['Payment plans side by side', 'Down payment, instalments and handover date for each project.'], ['Answers to your questions', 'On WhatsApp or a call, in Arabic or English.'], ['Site visits arranged', 'When you are in Istanbul, we arrange visits to the projects you chose.']],
    svc: [['compare', 'Project comparison', 'We set suitable projects side by side: location, sizes, prices and construction status.'], ['visit', 'Visit coordination', 'We arrange site visits and go with you.'], ['legal', 'Legal-consultation coordination', 'We connect you with legal consultation to review the contract before you sign.'], ['doc', 'Translation and attestation', 'We help translate and attest your documents.'], ['deed', 'Title deed (tapu) follow-up', 'We follow the ownership transfer with you until it is complete.'], ['after', 'After-sales support', 'We stay with you after purchase for handover and any later question.']],
    steps: [['Define your needs', 'Area, property type, budget and layout. Answering 3 questions is enough.'], ['Compare options', 'We send a shortlist of projects with prices and payment plans, so you can compare at your own pace.'], ['Inquire and visit', 'We answer your questions and arrange a site visit when you are ready.']],
    stepBtn: 'Start now',
    faq: [['Do I need to be in Istanbul?', 'No. We compare projects for you and send prices and details on WhatsApp, and you visit the ones you chose when you are ready.'], ['Are the prices shown final?', 'No. Prices, availability and sale terms change, and published information is for comparison only. That is why we send you today\'s prices before any decision.'], ['Do you help with legal steps and the title deed?', 'Yes. We coordinate legal consultation, translation and document attestation, and follow the title deed (tapu) and after-sales with you.'], ['Can I speak Arabic with you?', 'Yes, we talk with you in Arabic or English.'], ['How fast do you reply?', 'We usually reply within one business day.']],
    office: 'Office', officeV: 'İstanbul, Başakşehir, Park Mavera 1 Site, T1 No 15BJ', phoneL: 'Phone and WhatsApp', reply: 'Usually replies within one business day'
  }
};
const t = k => T[lang][k];
// Inside Arabic text the browser would show "5+1" as "1+5", so unit types are isolated as left-to-right.
// The mark before " · " keeps a Latin code and the number after it in Arabic reading order.
const ltrUnits = v => Array.isArray(v) ? v.map(ltrUnits) : typeof v === 'string' ? v.replace(/\d+(?:\.\d+)?\+\d+/g, '\u2066$&\u2069').replace(/ · /g, '\u200f · ') : v;
const L = o => { const v = o && typeof o === 'object' && !Array.isArray(o) ? (o[lang] ?? o.en) : o; return lang === 'ar' ? ltrUnits(v) : v; };
const arCount = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : `${n} ${n < 11 ? few : many}`;
// Some projects show their name once only: `label` replaces it everywhere except the card and page headings.
const nm = p => L(p.label) || L(p.name);
const lira = n => lang === 'ar' ? `${Number(n).toLocaleString('en-US')} ليرة` : 'TRY ' + Number(n).toLocaleString('en-US');
const usd = n => 'USD ' + Number(n).toLocaleString('en-US');
const waLink = text => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
const fmtDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(lang === 'ar' ? 'ar' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); };
const SIZE_AR = { Offices: 'مكاتب', Shops: 'محلات تجارية', Penthouse: 'بنتهاوس', Land: 'مساحة الأرض', 'Built area': 'مساحة البناء', 'Saleable area': 'المساحة القابلة للبيع', 'Villa 4+1': 'فيلا 4+1', '3+2 duplex': 'دوبلكس 3+2', '2+1 garden': '2+1 مع حديقة', '3+1 garden': '3+1 مع حديقة', '4+1 garden': '4+1 مع حديقة', '3+1 terrace': '3+1 مع تراس', '5+2 duplex': 'دوبلكس 5+2' };
const sizeLabel = s => L((lang === 'ar' && SIZE_AR[s]) || s);
const sizeVal = s => s === 'on-request' ? t('onReq') : lang === 'ar' ? s.replace(/^about /, 'نحو ').replace(/, about /g, '، نحو ').replace(/^area varies by phase$/, 'تختلف المساحة حسب المرحلة').replace(/from USD ([\d,]+)/g, 'من $1 دولار').replace(/USD ([\d,]+)–([\d,]+)/g, 'من $1 إلى $2 دولار').replace(/^from /, 'من ').replace(/, /g, '، ').replace(/\bnet\b/, 'صافي').replace(/\bgross\b/, 'إجمالي').replace(/m²/g, 'م²') : s;

function price(p) {
  if (p.priceStatus === 'conflict') return null;
  if (p.priceFromUsd) return { sub: L(p.priceLabel) || t('from'), main: usd(p.priceFromUsd) };
  if (p.priceFromTry) return { sub: L(p.priceLabel) || t('from'), main: lira(p.priceFromTry) };
  if (p.pricePerM2FromUsd) return { sub: t('perM2'), main: usd(p.pricePerM2FromUsd) };
  return null;
}
const SIZES = { card: '(max-width:700px) 92vw, (max-width:1100px) 46vw, 31vw', gal: '(max-width:900px) 46vw, 30vw', spot: '(max-width:900px) 80vw, 42vw', full: '100vw' };
const srcset = src => /\.webp$/.test(src) ? `${src.replace(/\.webp$/, '-480.webp')} 480w, ${src.replace(/\.webp$/, '-960.webp')} 960w, ${src} 1440w` : '';
const img = (src, alt, cls = '', lazy = true, sizes = SIZES.card) => `<img src="${esc(src.replace(/\.webp$/, '-960.webp'))}" srcset="${esc(srcset(src))}" sizes="${sizes}" alt="${esc(alt)}"${cls ? ` class="${cls}"` : ''}${lazy ? ' loading="lazy" decoding="async"' : ' fetchpriority="high"'} onerror="this.style.visibility='hidden'">`;

// ---------- cards ----------
function card(p) {
  const pr = price(p);
  const status = ['completed', 'under-construction'].includes(p.deliveryStatus) ? `<span class="tag">${esc(t(p.deliveryStatus))}</span>` : '';
  return `<article class="card rv">
    <a href="#p-${esc(p.slug)}" class="ph" aria-label="${esc(nm(p))}">${img(p.image, nm(p))}<div class="tags"><span class="tag g">${esc(t(p.category))}</span>${status}</div>
      <div class="over"><h3>${esc(L(p.name))}</h3><span class="where">${esc(L(p.district))} · ${esc(t(p.side))}</span></div></a>
    ${p.summary ? `<p class="sum">${esc(L(p.summary))}</p>` : ''}
    <div class="facts">${p.plans && p.plans.length ? `<span>${esc(lang === 'ar' ? arCount(p.plans.length, 'مخطط واحد', 'مخططان', 'مخططات', 'مخططاً') : p.plans.length + ' floor plans')}</span>` : ''}${(p.gallery || []).length ? `<span>${esc(lang === 'ar' ? arCount(p.gallery.length + 1, 'صورة واحدة', 'صورتان', 'صور', 'صورة') : (p.gallery.length + 1) + ' photos')}</span>` : ''}${p.nearby ? `<span>${esc(lang === 'ar' ? 'المواصلات' : 'Transport')}</span>` : ''}${p.amenities ? `<span>${esc(lang === 'ar' ? 'المرافق' : 'Facilities')}</span>` : ''}</div>
    <div class="meta">
      ${pr ? `<span class="price"><small>${esc(pr.sub)}</small>${esc(pr.main)}</span>` : `<span class="price ask"><small>${esc(L(p.units))}</small>${esc(t('ask'))}</span>`}
      <a class="btn wa go" data-track="wa_card" data-project="${esc(p.slug)}" href="${esc(waLink(t('waAbout')(nm(p))))}"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-wa"/></svg>${esc(t('getPrice'))}</a>
    </div></article>`;
}
const tile = () => `<div class="cta-tile rv"><div><h3>${esc(t('tileH'))}</h3><p>${esc(t('tileP'))}</p></div><button class="btn gold" type="button" data-quiz>${esc(t('tileB'))}<i class="arr" aria-hidden="true"></i></button></div>`;

function renderGrid() {
  const chips = [['all', t('chipAll')], ['residential', t('chipRes')], ['commercial', t('chipCom')], ['european', t('chipEu')], ['asian', t('chipAs')]];
  $('#chips').innerHTML = chips.map(([v, l]) => `<button class="chip" type="button" data-f="${v}" aria-pressed="${filter === v}">${esc(l)}</button>`).join('');
  const list = projects.filter(p => filter === 'all' || p.side === filter || (filter === 'residential' ? p.category === 'residential' : filter === 'commercial' && p.category !== 'residential'));
  const html = list.map(card);
  html.splice(Math.min(5, html.length), 0, tile());
  $('#grid').innerHTML = html.join('');
  animateCards();
}

// ---------- static sections ----------
const ICONS = {
  compare: '<path d="M4 20V9m6 11V4m6 16v-7m4 7H2"/>', visit: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
  legal: '<path d="M12 3v18M5 7h14M7 7l-3 7a3 3 0 0 0 6 0Zm10 0-3 7a3 3 0 0 0 6 0Z"/>', doc: '<path d="M6 3h8l4 4v14H6Z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>',
  deed: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M8 10h8M8 14h5"/>', after: '<path d="M12 21a9 9 0 1 0-9-9"/><path d="M3 21v-6h6"/>',
  phone: '<path d="M5 3h4l2 5-3 2a11 11 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A18 18 0 0 1 3 5a2 2 0 0 1 2-2Z"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
};
function renderStatic() {
  $('#stack').innerHTML = t('stack').map(([h, d]) => `<li class="rv"><span class="ck"><svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg></span><div><b>${esc(h)}</b><span class="d">${esc(d)}</span></div></li>`).join('');
  $('#svc').innerHTML = t('svc').map(([i, h, d]) => `<li class="rv"><svg viewBox="0 0 24 24">${ICONS[i]}</svg><h3>${esc(h)}</h3><p>${esc(d)}</p></li>`).join('');
  $('#steps').innerHTML = t('steps').map(([h, d], i) => `<li class="rv"><span class="num">${i + 1}</span><h3>${esc(h)}</h3><p>${esc(d)}</p>${i === 0 ? `<button class="btn black sm" type="button" data-quiz>${esc(t('stepBtn'))}</button>` : ''}</li>`).join('');
  $('#faq-list').innerHTML = t('faq').map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
  const ic = k => `<svg viewBox="0 0 24 24">${ICONS[k]}</svg>`;
  $('#contact-lines').innerHTML = `<li>${ic('phone')}<span>${esc(t('phoneL'))}<b dir="ltr"><a href="tel:+905369220402">${PHONE}</a></b></span></li><li>${ic('visit')}<span>${esc(t('office'))}<b><a href="https://www.google.com/maps/search/?api=1&query=Park+Mavera+1+Ba%C5%9Fak%C5%9Fehir+Istanbul" target="_blank" rel="noopener">${esc(t('officeV'))}</a></b></span></li><li>${ic('clock')}<span>${esc(t('reply'))}</span></li>`;
  const ds = [...new Set(projects.map(p => L(p.district).split(/[،,]\s*/).pop()))];
  $('#marquee').innerHTML = [...ds, ...ds].map(d => `<span>${esc(d)}</span>`).join('');
  $('#spot-track').innerHTML = projects.filter(p => p.featured).map(p => `<a class="spot-card" href="#p-${esc(p.slug)}">${img(p.image, nm(p), '', true, SIZES.spot)}<div class="cap"><h3>${esc(nm(p))}</h3><span>${esc(L(p.district))}</span></div></a>`).join('');
  $('#n-proj').textContent = $('#n-proj-en').textContent = projects.length;
}

// ---------- quiz (WhatsApp-first lead capture) ----------
const Q = { step: 0, goal: '', budget: '', when: '', project: '' };
const BUD_MAP = { lt250: 'lt250', '250-400': '250-400', '400-700': '400-700', gt700: '700-1000' };
const GOAL_MAP = { live: 'apartment', invest: 'investment', commercial: 'commercial', unsure: 'other' };
const sent = new Map(store.get('np-sent', []));
function summary() {
  const p = projects.find(x => x.slug === Q.project);
  const rows = [[t('sumG'), t('g')[Q.goal]], [t('sumB'), t('b')[Q.budget]], [t('sumW'), t('w')[Q.when]], [t('sumP'), p && nm(p)]].filter(r => r[1]);
  return rows;
}
function waSummary() {
  const p = projects.find(x => x.slug === Q.project);
  return (p ? t('waAbout')(nm(p)) : t('waHello')) + '\n' + summary().filter(r => r[0] !== t('sumP')).map(([a, b]) => `${a}: ${b}`).join('\n');
}
function renderQuiz(slot) {
  const n = 4, s = Q.step, p = projects.find(x => x.slug === Q.project);
  const opts = (key, obj) => `<div class="opts">${Object.entries(obj).map(([v, l]) => `<button type="button" class="opt" data-k="${key}" data-v="${v}" aria-pressed="${Q[key] === v}">${esc(l)}<i class="arr" aria-hidden="true"></i></button>`).join('')}</div>`;
  let body = '';
  if (s === 0) body = `<h3>${esc(t('q1'))}</h3>${opts('goal', t('g'))}`;
  if (s === 1) body = `<h3>${esc(t('q2'))}</h3>${opts('budget', t('b'))}`;
  if (s === 2) body = `<h3>${esc(t('q3'))}</h3>${opts('when', t('w'))}`;
  if (s === 3) body = `<h3>${esc(t('q4'))}</h3><div class="sum">${summary().map(([a, b]) => `${esc(a)}: <b>${esc(b)}</b>`).join(' · ')}</div>
    <a class="btn wa lg" data-track="wa_quiz" href="${esc(waLink(waSummary()))}"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-wa"/></svg>${esc(t('waFirst'))}</a>
    <p class="note">${esc(t('waFirstP'))}</p>
    <details class="callback"><summary class="back">${esc(t('orCall'))}</summary>
      <form novalidate>
        <label class="f">${esc(t('name'))}<input type="text" name="name" autocomplete="name" maxlength="80"></label>
        <label class="f">${esc(t('phone'))}<input type="tel" name="phone" autocomplete="tel" inputmode="tel" dir="ltr" maxlength="30" placeholder="+971 50 123 4567"></label>
        <label class="consent"><input type="checkbox" name="consent"> <span>${esc(t('consent')).replace(t('policy'), `<a href="?lang=${lang}#privacy" target="_blank" rel="noopener">$&</a>`)}</span></label>
        <input type="text" name="company" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">
        <p class="err" role="alert"></p>
        <button class="btn black" type="submit">${esc(t('send'))}</button>
      </form></details>`;
  slot.innerHTML = `<div class="quiz">${p ? `<p class="ctx">${esc(t('ctx')(nm(p)))}</p>` : ''}<div class="prog"><i style="width:${((s + 1) / n) * 100}%"></i></div>
    <span class="step-n">${esc(t('qStep')(s + 1, n))}</span>${body}
    <div class="row">${s > 0 ? `<button type="button" class="back" data-back>${esc(t('back'))}</button>` : '<span></span>'}</div>
    <div class="trust">${t('trust').map(x => `<span>${esc(x)}</span>`).join('')}</div></div>`;
  const f = slot.querySelector('form');
  if (f) f.addEventListener('submit', e => submitLead(e, f, slot));
}
function renderAllQuizzes() { $$('[data-quiz-slot]').forEach(s => { if (!s.querySelector('.done')) renderQuiz(s); }); }
async function submitLead(e, f, slot) {
  e.preventDefault();
  const raw = { name: f.elements.name.value, phone: f.elements.phone.value, consent: f.elements.consent.checked, company: f.elements.company.value,
    interest: GOAL_MAP[Q.goal] || 'other', budget: BUD_MAP[Q.budget] || '', project: Q.project, message: `timing: ${Q.when}`, lang, page: location.hash || '#home', utm };
  const res = validate(raw);
  $$('[aria-invalid]', f).forEach(x => x.removeAttribute('aria-invalid'));
  if (!res.ok && !res.spam) {
    const keys = Object.keys(res.errors).filter(k => t('errs')[k]);
    keys.forEach(k => f.elements[k]?.setAttribute('aria-invalid', 'true'));
    f.querySelector('.err').textContent = keys.map(k => t('errs')[k]).join(' ');
    f.elements[keys[0]]?.focus();
    return;
  }
  const key = dedupeKey(res.data), now = Date.now(), dup = sent.has(key) && now - sent.get(key) < 600000;
  if (dup || res.spam) return showDone(slot, res.data, dup ? 'dup' : 'done');
  // Only the Netlify site can receive the form; any other host is a preview and says so.
  if (!/netlify\.app$|newproje/.test(location.hostname)) return showDone(slot, res.data, 'demo');
  const btn = f.querySelector('[type=submit]'), err = f.querySelector('.err');
  btn.disabled = true; err.textContent = '';
  try { await sendLead(res.data); } catch { btn.disabled = false; err.textContent = t('sendErr'); track('lead_error'); return; }
  sent.set(key, now); store.set('np-sent', [...sent].slice(-20));
  showDone(slot, res.data, 'done');
}
// Netlify Forms stores the request and emails it. The matching hidden form is in index.html.
async function sendLead(d) {
  const p = projects.find(x => x.slug === d.project);
  const body = new URLSearchParams({ 'form-name': 'inquiry', subject: `New website request: ${d.name}`, name: d.name, phone: d.phone, project: p ? p.name.en || p.name : 'Not chosen',
    goal: Q.goal, budget: Q.budget, timing: Q.when, language: lang, page: d.page, campaign: Object.values(d.utm).join(' / '), consent: 'yes', company: '' });
  const r = await fetch('/', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body });
  if (!r.ok) throw new Error(r.status);
}
function showDone(slot, data, kind) {
  track({ dup: 'lead_duplicate', done: 'lead_submit', demo: 'lead_preview' }[kind], { project: Q.project || null, goal: Q.goal, budget: Q.budget });
  slot.innerHTML = `<div class="quiz"><div class="done" role="status" tabindex="-1"><h3>${esc(t(kind + 'H'))}</h3><p>${esc(t(kind + 'P'))}</p>
    <div class="sum">${summary().map(([a, b]) => `${esc(a)}: <b>${esc(b)}</b>`).join(' · ')}</div>
    <a class="btn wa lg" href="${esc(waLink(waSummary() + '\n' + data.name))}"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-wa"/></svg>${esc(t('cont'))}</a>
    <div class="row"><button type="button" class="back" data-again>${esc(t('again'))}</button></div></div></div>`;
  slot.querySelector('.done').focus();
}
function openQuiz(project = '') {
  if (project) Q.project = project;
  if (Q.step === 3 || !Q.goal) Q.step = Q.goal ? 3 : 0;
  const d = $('#drawer'); renderQuiz($('[data-quiz-slot=drawer]'));
  if (d.showModal) d.showModal(); else d.setAttribute('open', '');
  track('quiz_open', { project: Q.project || null });
  $('#nudge').hidden = true; store.set('np-nudge', 1);
}

// ---------- project page ----------
function renderProject(p) {
  const pr = price(p);
  const kv = (k, v, big) => `<div><dt>${esc(k)}</dt><dd${big ? ' class="big"' : ''}>${esc(v)}</dd></div>`;
  const delivery = p.deliveryStatus === 'conflict' ? t('statusConfirm') : (L(p.delivery) || t('onReq'));
  const rel = projects.filter(x => x !== p).map(x => [x, (x.category === p.category) * 2 + (x.side === p.side)]).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]);
  $('#project').innerHTML = `
  <section class="p-hero">${img(p.heroImage || p.image, nm(p), '', false, SIZES.full)}<div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="#home">${esc(t('home'))}</a><span aria-hidden="true">/</span><a href="#projects">${esc(t('projects'))}</a></nav>
    <h1>${esc(L(p.name))}</h1><p class="lede">${esc(p.location ? L(p.location) : L(p.district) + ' · ' + t(p.side))} · ${esc(t(p.category))}</p>${p.summary ? `<p class="p-sum">${esc(L(p.summary))}</p>` : ''}
    <dl class="kv">${kv(pr ? pr.sub : t('getPrice'), pr ? pr.main : t('ask'), true)}${kv(t('units'), L(p.units))}${kv(t('delivery'), delivery)}${kv(t('payment'), L(p.payment) || t('onReq'))}</dl>
    <div class="ctas"><a class="btn wa lg" data-track="wa_project" href="${esc(waLink(t('waAbout')(nm(p))))}"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-wa"/></svg>${esc(t('pBoxH'))}</a></div>
  </div></section>
  <section class="band dark"><div class="wrap p-body"><div>
    ${p.priceStatus === 'conflict' || p.deliveryStatus === 'conflict' ? `<div class="notice">${esc(t('conflict'))}</div>` : ''}
    ${p.developer ? `<div class="p-sec"><h2>${esc(t('developer'))}</h2><p>${esc(p.developer.value)}</p></div>` : ''}
    ${p.sizes.length ? `<div class="p-sec"><h2>${esc(t('sizes'))}</h2><table class="sizes"><thead><tr><th>${esc(t('type'))}</th><th>${esc(t('size'))}</th></tr></thead><tbody>${p.sizes.map(([a, b]) => `<tr><td>${esc(sizeLabel(a))}</td><td><bdi>${esc(sizeVal(b))}</bdi></td></tr>`).join('')}</tbody></table></div>` : ''}
    ${p.priceRange ? `<div class="p-sec"><h2>${esc(t('priceInfo'))}</h2><p>${esc(L(p.priceRange))}</p></div>` : ''}
    ${p.paymentPlans ? `<div class="p-sec"><h2>${esc(t('payment'))}</h2>${p.paymentPlans.map(g => `<h3>${esc(L(g.currency))}</h3><table class="sizes"><tbody>${g.rows.map(r => `<tr><td>${esc(L(r.term))}</td><td>${esc(L(r.detail))}</td></tr>`).join('')}</tbody></table>`).join('')}</div>` : ''}
    ${p.amenities ? `<div class="p-sec"><h2>${esc(t('amen'))}</h2><ul class="tick">${L(p.amenities).map(h => `<li>${esc(h)}</li>`).join('')}</ul></div>` : ''}
    ${p.highlights ? `<div class="p-sec"><h2>${esc(t('hl'))}</h2><ul class="hl">${L(p.highlights).map(h => `<li>${esc(h)}</li>`).join('')}</ul></div>` : ''}
    <div class="p-sec"><h2>${esc(t('gallery'))}</h2><div class="gal">${[p.image, ...(p.gallery || [])].map((s, i) => { const c = p.captions?.[i] ? L(p.captions[i]) : ''; return `<button class="zoom" data-zoom="${esc(s)}" aria-label="${esc((c ? c + '. ' : '') + t('zoom'))}">${img(s, c ? `${nm(p)}: ${c}` : nm(p), '', true, SIZES.gal)}</button>`; }).join('')}</div></div>
    ${p.plans && p.plans.length ? `<div class="p-sec"><h2>${esc(t('plans'))}</h2><div class="plans">${p.plans.map(pl => `<figure><button class="zoom" data-zoom="${esc(pl.src)}" aria-label="${esc(t('zoom'))}">${img(pl.src, L(pl.label), '', true, SIZES.gal)}</button><figcaption><bdi>${esc(L(pl.label))}</bdi></figcaption></figure>`).join('')}</div><p class="fine">${esc(lang === 'ar' ? 'المخططات توضيحية من المطوّر وقد تختلف حسب الوحدة.' : 'Plans are illustrative, from the developer, and may vary by unit.')}</p></div>` : ''}
    <div class="p-sec"><h2>${esc(t('location'))}</h2><p>${esc(p.location ? L(p.location) : L(p.district) + ' · ' + t(p.side))}, ${lang === 'ar' ? 'إسطنبول' : 'Istanbul'}</p>
      ${p.nearby ? `<h3>${esc(t('nearby'))}</h3><ul class="near">${L(p.nearby).map(h => `<li><bdi>${esc(h)}</bdi></li>`).join('')}</ul>` : ''}
      ${p.map ? `<a class="btn line" href="${esc(p.map)}" target="_blank" rel="noopener" data-track="map">${esc(t('openMap'))}</a>` : ''}</div>
    ${p.catalog ? `<div class="p-sec"><h2>${esc(t('catalog'))}</h2><div class="ctas">${p.catalog.map(c => `<a class="btn line" href="${esc(c.url)}" target="_blank" rel="noopener" data-track="catalog">${esc(L(c.label))}</a>`).join('')}</div></div>` : ''}
    ${p.faq ? `<div class="p-sec"><h2>${esc(t('faqH'))}</h2><div class="faq">${p.faq.map(f => `<details><summary>${esc(L(f.q))}</summary><p>${esc(L(f.a))}</p></details>`).join('')}</div></div>` : ''}
    <div class="p-sec"><a class="btn line" href="${lang}/projects/${esc(p.slug)}/" data-track="guide">${esc(t('guide'))}</a></div>
    ${p.note ? `<p class="fine">${esc(L(p.note))}</p>` : ''}
    <p class="fine">${esc(t({ developer: 'verifiedDev', owner: 'verifiedOwner' }[p.sourceType] || 'verified')(fmtDate(p.verifiedOn)))}</p>
  </div><aside><div data-quiz-slot="project"></div></aside></div></section>
  <section class="band ivory"><div class="wrap"><h2>${esc(t('related'))}</h2><div class="grid">${rel.map(card).join('')}</div></div></section>`;
}

// ---------- language & routing ----------
function applyLang() {
  const h = document.documentElement; h.lang = lang; h.dir = lang === 'ar' ? 'rtl' : 'ltr';
  $$('a[data-wa]').forEach(a => a.href = waLink(current ? t('waAbout')(nm(current)) : t('waHello')));
}
function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  const p = h.startsWith('p-') ? projects.find(x => x.slug === h.slice(2)) : null;
  const privacy = h === 'privacy';
  const wasAway = !!current || !$('[data-view=privacy]').hidden;
  current = p;
  $('[data-view=home]').hidden = !!p || privacy; $('[data-view=project]').hidden = !p; $('[data-view=privacy]').hidden = !privacy;
  if (p) { Q.project = p.slug; renderProject(p); toTop(); document.title = `${nm(p).replace(/^\w/, c => c.toUpperCase())} · NEWPROJEINIST`; }
  else if (privacy) { Q.project = ''; toTop(); document.title = (lang === 'ar' ? 'سياسة الخصوصية' : 'Privacy policy') + ' · NEWPROJEINIST'; }
  else {
    document.title = lang === 'ar' ? 'شقق للبيع في إسطنبول | مشاريع عقارية وأسعار | NEWPROJEINIST' : 'Apartments for sale in Istanbul | Projects and prices | NEWPROJEINIST';
    if (wasAway) { Q.project = ''; requestAnimationFrame(() => { const el = h && h !== 'home' && document.getElementById(h); el ? (window.__lenis ? window.__lenis.scrollTo(el, { offset: -70, immediate: true }) : el.scrollIntoView()) : toTop(); }); }
    if (h === 'home') toTop();
  }
  applyLang(); renderAllQuizzes(); refreshMotion();
  $('#nav').classList.remove('open'); $('#menu').setAttribute('aria-expanded', 'false');
}
function renderAll() { renderStatic(); renderGrid(); route(); }

// ---------- motion ----------
const G = window.gsap, ST = window.ScrollTrigger;
const motionOn = !!(G && ST) && !reduced;
if (motionOn) G.registerPlugin(ST);
function animateCards() {
  if (!motionOn) return;
  ST.batch('#grid .rv:not(.done-rv)', {
    start: 'top 92%', once: true,
    onEnter: els => G.fromTo(els, { y: 60, clipPath: 'inset(18% 0 0 0 round 18px)' }, { y: 0, clipPath: 'inset(0% 0 0 0 round 18px)', duration: 1.1, ease: 'expo.out', stagger: .09, onComplete() { els.forEach(e => e.classList.add('done-rv')); } })
  });
  if (matchMedia('(min-width: 901px) and (pointer: fine)').matches) $$('#grid .ph img').forEach(im => G.fromTo(im, { yPercent: -8 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: im.closest('.card'), start: 'top bottom', end: 'bottom top', scrub: true } }));
  ST.refresh();
}
function splitWords(el) {
  $$('span.ar, span.en', el).forEach(s => {
    if (s.dataset.split) return; s.dataset.split = 1;
    const walk = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) { const frag = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) frag.append(w); else { const o = document.createElement('span'); o.className = 'w'; o.style.cssText = 'display:inline-block;overflow:hidden;vertical-align:top;padding-bottom:.08em'; const i = document.createElement('span'); i.style.display = 'inline-block'; i.textContent = w; o.append(i); frag.append(o); } }); c.replaceWith(frag); }
      else if (c.nodeType === 1) walk(c);
    });
    walk(s);
  });
}
let introDone = false;
function refreshMotion() {
  if (!motionOn) return;
  if (!introDone) {
    introDone = true;
    const h1 = $('.hero h1'); splitWords(h1);
    const tl = G.timeline({ defaults: { ease: 'expo.out' }, paused: true }); preDone.then(() => tl.play());
    tl.from('.hero .eyebrow', { y: 20, opacity: 0, duration: .9 })
      .from($$('.w > span', h1), { yPercent: 110, duration: 1.3, stagger: .05 }, '-=.6')
      .from('.hero .lede, .hero .ctas', { y: 30, opacity: 0, duration: 1, stagger: .12 }, '-=.9')
      .from('.hero .proof li', { y: 20, opacity: 0, duration: .8, stagger: .08 }, '-=.7');
    G.to('.slides', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    G.to('.hero-in', { y: -80, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    $$('.reveal-h').forEach(h => { splitWords(h); G.from($$('.w > span', h), { yPercent: 115, rotate: 4, duration: 1.25, ease: 'expo.out', stagger: .045, scrollTrigger: { trigger: h, start: 'top 88%', once: true } }); });
    immersive();
    ST.batch('#stack .rv, #svc .rv, #steps .rv', { start: 'top 90%', once: true, onEnter: els => G.from(els, { y: 40, opacity: 0, duration: 1, ease: 'expo.out', stagger: .08 }) });
    $$('.reveal-img').forEach(el => G.fromTo(el, { clipPath: 'inset(30% 10% 30% 10% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', ease: 'none', scrollTrigger: { trigger: el, start: 'top 90%', end: 'top 30%', scrub: true } }));
    G.fromTo('.final-bg img', { yPercent: -12 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.final', start: 'top bottom', end: 'bottom top', scrub: true } });
    $$('[data-count]').forEach(el => { const n = +el.dataset.count, o = { v: 0 }; G.to(o, { v: n, duration: 2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%', once: true }, onUpdate() { el.textContent = Math.round(o.v) + (el.dataset.suffix || ''); } }); });
    // pinned horizontal spotlight on wide screens
    ST.matchMedia({ '(min-width: 901px)': () => {
      const track = $('#spot-track'); const dist = () => Math.max(0, track.scrollWidth - innerWidth + 40);
      const tw = G.to(track, { x: () => (lang === 'ar' ? 1 : -1) * dist(), ease: 'none', scrollTrigger: { trigger: '#spot', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true } });
      return () => tw.scrollTrigger && tw.scrollTrigger.kill();
    } });
    // magnetic primary buttons
    if (matchMedia('(pointer:fine)').matches) $$('.btn.lg').forEach(b => { b.addEventListener('mousemove', e => { const r = b.getBoundingClientRect(); G.to(b, { x: (e.clientX - r.left - r.width / 2) * .18, y: (e.clientY - r.top - r.height / 2) * .3, duration: .4 }); }); b.addEventListener('mouseleave', () => G.to(b, { x: 0, y: 0, duration: .6, ease: 'elastic.out(1,.4)' })); });
  }
  if (current) {
    G.from('.p-hero h1, .p-hero .lede, .p-hero .kv, .p-hero .ctas', { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .1 });
    animateCards();
  }
  ST.refresh();
}

// ---------- interactions ----------
function bind() {
  $('#lang').onclick = () => { lang = lang === 'ar' ? 'en' : 'ar'; store.set('np-lang', lang); if (urlLang) { const u = new URL(location.href); u.searchParams.set('lang', lang); history.replaceState(history.state, '', u); } applyLang(); renderStatic(); renderGrid(); if (current) renderProject(current); renderAllQuizzes(); if (motionOn) { ST.getAll().forEach(s => s.vars.pin && s.refresh()); ST.refresh(); } };
  $('#menu').onclick = () => { const o = $('#nav').classList.toggle('open'); $('#menu').setAttribute('aria-expanded', o); };
  $('#drawer-x').onclick = () => $('#drawer').close();
  $('#lightbox').addEventListener('click', () => $('#lightbox').close());
  $('#drawer').addEventListener('click', e => { if (e.target === $('#drawer')) $('#drawer').close(); });
  $('#nudge-x').onclick = () => { $('#nudge').hidden = true; store.set('np-nudge', 1); };
  document.addEventListener('click', e => {
    const z = e.target.closest('[data-zoom]'); if (z) { const lb = $('#lightbox'); $('#lb-img').src = z.dataset.zoom; $('#lb-img').alt = z.querySelector('img')?.alt || ''; lb.showModal(); track('image_zoom', { project: current?.slug }); return; }
    const q = e.target.closest('[data-quiz]'); if (q) { e.preventDefault(); openQuiz(current?.slug || ''); return; }
    const c = e.target.closest('.chip'); if (c) { filter = c.dataset.f; renderGrid(); track('filter', { filter }); return; }
    const o = e.target.closest('.opt'); if (o) {
      Q[o.dataset.k] = o.dataset.v; Q.step = Math.min(3, Q.step + 1); track('quiz_step', { step: Q.step, [o.dataset.k]: o.dataset.v });
      renderQuiz(o.closest('[data-quiz-slot]')); $$('[data-quiz-slot]').forEach(s => { if (s !== o.closest('[data-quiz-slot]') && !s.querySelector('.done')) renderQuiz(s); }); return;
    }
    if (e.target.closest('[data-back]')) { Q.step = Math.max(0, Q.step - 1); renderQuiz(e.target.closest('[data-quiz-slot]')); return; }
    if (e.target.closest('[data-again]')) { Object.assign(Q, { step: 0, goal: '', budget: '', when: '' }); renderQuiz(e.target.closest('[data-quiz-slot]')); return; }
    const w = e.target.closest('a[href^="https://wa.me"]'); if (w) track('whatsapp_click', { where: w.dataset.track || 'other', project: w.dataset.project || current?.slug || null });
    const a = e.target.closest('a[href^="#"]'); if (a && current && !a.getAttribute('href').startsWith('#p-')) { /* leaving project view: route handles scroll */ }
  });
  addEventListener('hashchange', route);
  // header solid + mobile bar + nudge at ~55% depth
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const y = scrollY, depth = y / Math.max(1, document.body.scrollHeight - innerHeight);
      $('.top').classList.toggle('solid', y > 40);
      $('#bar').classList.toggle('show', y > innerHeight * .6);
      if (depth > .55 && y > innerHeight * 1.2 && !location.hash.startsWith('#p-') && location.hash !== '#privacy' && !store.get('np-nudge', 0) && !current && $('#nudge').hidden && !$('#drawer').open) { $('#nudge').hidden = false; store.set('np-nudge', 1); track('nudge_shown'); }
      ticking = false;
    });
  }, { passive: true });
  // hero slideshow
  const slides = $$('.slides img'); let i = 0;
  addEventListener('load', () => setTimeout(() => slides.forEach(im => { if (im.dataset.srcset) { im.srcset = im.dataset.srcset; im.src = im.dataset.src; } }), 1500));
  if (!reduced && slides.length > 1) setInterval(() => { if (document.hidden) return; slides[i].classList.remove('on'); i = (i + 1) % slides.length; slides[i].classList.add('on'); }, 6000);
}

// ---------- V3 immersive layer ----------
function toTop() { if (window.__lenis) window.__lenis.scrollTo(0, { immediate: true }); else window.scrollTo(0, 0); }
const fine = matchMedia('(pointer: fine)').matches && innerWidth > 900;
// preloader: logo fills with gold, then the curtain opens. Once per visit.
const preDone = new Promise(res => {
  const pre = $('#pre');
  if (!pre || document.documentElement.classList.contains('no-pre')) { pre && pre.classList.add('gone'); return res(); }
  try { sessionStorage.setItem('np-pre', 1); } catch {}
  const heroImg = $('.slides img.on'); let ready = !heroImg || heroImg.complete;
  heroImg && heroImg.addEventListener('load', () => ready = true, { once: true });
  const t0 = performance.now(), n = $('#pre-n'), mark = $('.pre-mark');
  (function step(now) {
    const el = now - t0, target = ready ? 100 : Math.min(90, el / 18);
    const p = Math.min(target, el / 11); n.textContent = Math.round(p); mark.style.setProperty('--p', p + '%');
    if ((p >= 100) || el > 2600) { pre.classList.add('out'); setTimeout(res, 350); setTimeout(() => pre.classList.add('gone'), 1100); }
    else requestAnimationFrame(step);
  })(t0);
});
function immersive() {
  // smooth scroll
  if (window.Lenis && !reduced) {
    const lenis = window.__lenis = new window.Lenis({ lerp: .085, smoothWheel: true });
    lenis.on('scroll', ST.update);
    G.ticker.add(t => lenis.raf(t * 1000)); G.ticker.lagSmoothing(0);
    // marquee leans with scroll speed
    const skew = G.quickTo('.track', 'skewX', { duration: .5, ease: 'power3' });
    lenis.on('scroll', e => skew(Math.max(-10, Math.min(10, e.velocity * -.5))));
  }
  // curtains: light sections open like a stage as they arrive
  $$('.view[data-view=home] > .band.ivory, .final').forEach(sec => G.fromTo(sec, { clipPath: 'inset(6% 4% 0% 4% round 48px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top 30%', scrub: true } }));
  // depth layers
  $$('.offer-img img').forEach(im => G.fromTo(im, { yPercent: -8, scale: 1.14 }, { yPercent: 8, scale: 1.14, ease: 'none', scrollTrigger: { trigger: im.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
  G.to('.hero-in', { yPercent: -12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  // 3D hero after first paint
  const cv = $('#hero3d');
  const go = () => import('./hero3d.js').then(m => {
    const small = innerWidth < 900 || (navigator.hardwareConcurrency || 8) <= 4;
    if (m.startHero3D(cv, { small })) $('.hero').classList.add('is-3d');
  }).catch(err => console.warn('3D hero off', err));
  if (cv) preDone.then(() => (window.requestIdleCallback || setTimeout)(go, { timeout: 800 }));
  if (fine) cursorAndTilt();
}
function cursorAndTilt() {
  document.documentElement.classList.add('has-cur');
  const cur = $('#cur'), dot = $('#cur-dot'), lab = $('#cur-l');
  const cx = G.quickTo(cur, 'x', { duration: .45, ease: 'power3' }), cy = G.quickTo(cur, 'y', { duration: .45, ease: 'power3' });
  const dx = G.quickTo(dot, 'x', { duration: .08 }), dy = G.quickTo(dot, 'y', { duration: .08 });
  let card = null;
  addEventListener('pointermove', e => {
    cx(e.clientX); cy(e.clientY); dx(e.clientX); dy(e.clientY);
    const c = e.target.closest('.card');
    if (card && card !== c) { card.classList.remove('tilt'); card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); }
    card = c;
    if (c) { const r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height; c.classList.add('tilt'); c.style.setProperty('--ry', ((px - .5) * 10).toFixed(2) + 'deg'); c.style.setProperty('--rx', ((.5 - py) * 8).toFixed(2) + 'deg'); c.style.setProperty('--mx', px * 100 + '%'); c.style.setProperty('--my', py * 100 + '%'); }
  }, { passive: true });
  document.addEventListener('pointerover', e => {
    const big = e.target.closest('.card .ph, .spot-card, .zoom'), link = e.target.closest('a, button, .chip, .opt, summary, input, label');
    cur.classList.toggle('big', !!big); cur.classList.toggle('link', !big && !!link);
    lab.textContent = big ? (e.target.closest('.zoom') ? (lang === 'ar' ? 'تكبير' : 'Zoom') : (lang === 'ar' ? 'عرض' : 'View')) : '';
  });
  document.addEventListener('pointerleave', () => { cur.classList.add('hide'); dot.classList.add('hide'); });
  document.addEventListener('pointerenter', () => { cur.classList.remove('hide'); dot.classList.remove('hide'); });
}

async function boot() {
  applyLang(); bind();
  try { projects = (await (await fetch('data/projects.json', { cache: 'no-cache' })).json()).projects.filter(p => p.published !== false); }
  catch (err) { console.warn('Project data failed to load', err); }
  renderAll();
}
boot();
