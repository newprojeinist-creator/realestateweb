// Builds the static, search-friendly pages: one per project in content/ and one project list, per language.
// Also writes the sitemap, robots.txt, llms.txt and the project links in the footer of index.html.
// Run `npm run build:pages` after changing data/projects.json or content/*.json.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = p => readFileSync(new URL(p, root), 'utf8');
const write = (p, s) => { const u = new URL(p, root); mkdirSync(new URL('./', u), { recursive: true }); writeFileSync(u, s); };
const SITE = 'https://newprojeist.com/', UP = '../../../', WA = '905369220402';
const css = read('index.html').match(/assets\/styles\.css\?v=\w+/)[0];
const { projects } = JSON.parse(read('data/projects.json'));

const esc = v => String(v ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Unit types such as 2+1 are isolated so that Arabic text does not reverse them.
const iso = s => s.replace(/\d+(?:\.\d+)?\+\d+/g, '\u2066$&\u2069').replace(/ · /g, '\u200f · ');

const T = {
  ar: { home: 'الرئيسية', projects: 'المشاريع', shortlist: 'القائمة المجانية', why: 'لماذا نحن', contact: 'تواصل', other: 'EN', skip: 'تخطَّ إلى المحتوى', menu: 'القائمة',
    facts: 'معلومات سريعة', about: 'عن المشروع', units: ['أنواع الشقق ومساحاتها', 'مساحات المشروع'], type: 'النوع', size: 'المساحة', prices: 'الأسعار وخطة الدفع', amen: 'المرافق داخل المجمع', loc: 'الموقع والقرب من الخدمات', map: 'افتح الموقع على الخريطة', plans: 'مخططات الشقق', gallery: 'صور المشروع', progress: 'مرحلة البناء', faq: 'أسئلة شائعة', docs: 'البروشور', zoom: 'تكبير', close: 'إغلاق',
    wa: 'اطلب سعر اليوم على واتساب', form: 'أو املأ نموذج الطلب', waHello: 'مرحباً، أريد قائمة مختصرة مجانية بمشاريع إسطنبول المناسبة لي.', waText: n => `مرحباً، أريد سعر اليوم والوحدات المتاحة وخطة الدفع لمشروع ${n}.`, updated: d => `آخر تحديث للمعلومات: ${d}`,
    f: { price: 'السعر يبدأ من', place: 'الموقع', units: 'الوحدات', status: 'الحالة', pay: 'الدفع', deed: 'الطابو' }, 'under-construction': 'قيد الإنشاء', handover: 'التسليم',
    residential: 'سكني', commercial: 'تجاري', mixed: 'سكني وتجاري', european: 'الجانب الأوروبي', asian: 'الجانب الآسيوي', completed: 'جاهز', conflict: 'نؤكد الحالة مع المطوّر', from: 'ابتداءً من', perM2: 'للمتر المربع من', ask: 'اطلب سعر اليوم', onReq: 'عند الطلب', usd: n => `${n} دولار`, lira: n => `${n} ليرة تركية`, getPrice: 'سعر اليوم', related: 'مشاريع مشابهة', all: 'كل المشاريع', image: n => `صورة ${n}`,
    planNote: 'المخططات توضيحية من المطوّر وقد تختلف حسب الوحدة.', unitsIntro: 'الرقم الأول هو عدد غرف النوم والثاني هو الصالة، فالشقة 2+1 تعني غرفتي نوم وصالة.', unitsCom: 'مساحات المشروع كما نشرها المطوّر.',
    priceOf: (v, d) => `${v}، بحسب آخر معلومات لدينا بتاريخ ${d}. يتغير السعر حسب الوحدة وتاريخ الشراء، لذلك نرسل لك سعر اليوم قبل أي قرار.`, priceFrom: v => `يبدأ السعر من ${v}`, priceM2: v => `يبدأ سعر المتر المربع من ${v}`, priceAsk: 'لا ننشر سعراً لهذا المشروع حالياً لأنه يختلف حسب الوحدة. أرسل لنا ما تبحث عنه على واتساب، ونرسل لك سعر اليوم والوحدات المتاحة.',
    qPrice: n => `كم الأسعار في مشروع ${n}؟`, qReady: n => `هل مشروع ${n} جاهز للتسليم؟`, qCit: 'هل يمكن التقديم على الجنسية التركية عند الشراء في المشروع؟',
    citizen: { above: v => `يبدأ السعر من ${v}، وهو أعلى من الحد القانوني البالغ 400,000 دولار.`, below: v => `يبدأ السعر من ${v}، وهو أقل من الحد القانوني البالغ 400,000 دولار، لذلك تحتاج إلى وحدة أعلى سعراً أو إلى جمع أكثر من عقار.`, unknown: () => 'يعتمد ذلك على سعر الوحدة، فالحد القانوني هو 400,000 دولار، ويمكن جمع أكثر من عقار لبلوغه.' }, citizenLaw: 'يشترط القانون أيضاً تقرير تقييم رسمياً والاحتفاظ بالعقار 3 سنوات. لا نعد بالأهلية، فالقرار بيد الجهات التركية، ونراجع معك شروط الوحدة عبر استشارة قانونية قبل الدفع.',
    ctaHead: 'اطلب سعر اليوم والوحدات المتاحة', cta: 'أرسل لنا ما تبحث عنه وميزانيتك على واتساب، ونرد عليك بالوحدات المتاحة وأسعارها وخطة الدفع. نرد عادةً خلال يوم عمل واحد.',
    list: { title: 'شقق للبيع في إسطنبول | مشاريع وأسعار 2026', description: n => `قارن ${n} مشروعاً عقارياً في إسطنبول: شقق للبيع في باشاك شهير وبيليك دوزو ومسلك وأتاشهير وكارتال، ومكاتب ومحلات، مع الأسعار والمخططات والتقسيط.`, h1: 'شقق ومشاريع عقارية للبيع في إسطنبول',
      lead: n => `هذه قائمة المشاريع التي نعرضها حالياً في إسطنبول، وعددها ${n}: شقق جاهزة وأخرى قيد الإنشاء، وفلل ومكاتب ومحلات ومستودعات، على الجانبين الأوروبي والآسيوي. افتح أي مشروع لترى أسعاره ومساحاته وموقعه وصوره.`,
      groups: ['شقق للبيع في إسطنبول الأوروبية', 'شقق للبيع في إسطنبول الآسيوية', 'وحدات تجارية وصناعية للبيع'],
      faq: [['كيف أختار المنطقة المناسبة في إسطنبول؟', 'ابدأ بما يهمك يومياً. مسلك وليفنت وشيشلي قريبة من المكاتب، وباشاك شهير وكاياشهير أنسب للعائلات التي تريد مجمعات حديثة، وبيليك دوزو قريبة من البحر، وأتاشهير وكارتال على الجانب الآسيوي. أخبرنا بميزانيتك ونختصر لك الخيارات.'], ['هل يوجد شقق بالتقسيط في إسطنبول؟', 'نعم. بعض المشاريع في هذه القائمة ينشر خطة تقسيط واضحة، مثل 60 شهراً في كاياشهير و40 قسطاً في إبرولي باشاك شهير. في المشاريع الأخرى نرسل لك الخطة الحالية عند الطلب.'], ['كم يجب أن يكون سعر العقار للحصول على الجنسية التركية؟', 'الحد القانوني حالياً 400,000 دولار على الأقل، مع تقرير تقييم رسمي والاحتفاظ بالعقار 3 سنوات، ويمكن جمع أكثر من عقار. القرار بيد الجهات التركية، لذلك راجع حالتك مع محامٍ قبل الدفع.'], ['هل يمكنني الشراء وأنا خارج تركيا؟', 'يمكنك المقارنة واختيار المشاريع معنا عن بعد على واتساب بالعربية أو الإنجليزية، ثم ننسق لك الزيارة والاستشارة القانونية قبل التوقيع.']] },
    privacy: 'سياسة الخصوصية', legal: 'الأسعار والتوفر وشروط البيع قد تتغير. المعلومات المنشورة للمقارنة فقط وليست عرضاً ملزماً. لا نعد بعائد أو ارتفاع في القيمة أو أهلية للجنسية.', bar: 'واتساب', bar2: 'نموذج الطلب', tag: 'إرشاد عقاري في إسطنبول للمشترين الدوليين.', city: 'إسطنبول', agency: 'استشارات عقارية في إسطنبول للمشترين الدوليين', m2: 'م²' },
  en: { home: 'Home', projects: 'Projects', shortlist: 'Free shortlist', why: 'Why us', contact: 'Contact', other: 'عربي', skip: 'Skip to content', menu: 'Menu',
    facts: 'Quick facts', about: 'About the project', units: ['Apartment types and sizes', 'Project areas'], type: 'Type', size: 'Area', prices: 'Prices and payment plan', amen: 'Facilities in the complex', loc: 'Location and nearby', map: 'Open on Google Maps', plans: 'Floor plans', gallery: 'Project images', progress: 'Construction status', faq: 'Common questions', docs: 'Brochure', zoom: 'Enlarge', close: 'Close',
    wa: "Get today's price on WhatsApp", form: 'Or fill in the request form', waHello: 'Hello, I would like a free shortlist of Istanbul projects that suit me.', waText: n => `Hello, I would like today's price, available units and the payment plan for ${n}.`, updated: d => `Information last updated: ${d}`,
    f: { price: 'Price from', place: 'Location', units: 'Units', status: 'Status', pay: 'Payment', deed: 'Title deed' }, 'under-construction': 'Under construction', handover: 'Handover',
    residential: 'Residential', commercial: 'Commercial', mixed: 'Residential + commercial', european: 'European side', asian: 'Asian side', completed: 'Completed', conflict: 'Being confirmed with the developer', from: 'From', perM2: 'Per m² from', ask: "Ask for today's price", onReq: 'On request', usd: n => `USD ${n}`, lira: n => `TRY ${n}`, getPrice: "Today's price", related: 'Similar projects', all: 'All projects', image: n => `image ${n}`,
    planNote: 'Plans are illustrative, from the developer, and may vary by unit.', unitsIntro: 'The first number is the bedrooms and the second is the living room, so a 2+1 has two bedrooms and a living room.', unitsCom: 'Project areas as published by the developer.',
    priceOf: (v, d) => `${v}, according to our latest information of ${d}. The price depends on the unit and the date you buy, so we send you today's price before you decide.`, priceFrom: v => `Prices start from ${v}`, priceM2: v => `Prices start from ${v} per m²`, priceAsk: "We do not publish a price for this project at the moment because it depends on the unit. Tell us what you are looking for on WhatsApp and we send you today's price and the available units.",
    qPrice: n => `How much does it cost to buy in ${n}?`, qReady: n => `Is ${n} ready?`, qCit: 'Can I apply for Turkish citizenship by buying here?',
    citizen: { above: v => `Prices start from ${v}, which is above the legal minimum of USD 400,000.`, below: v => `Prices start from ${v}, which is below the legal minimum of USD 400,000, so you would need a higher-priced unit or more than one property.`, unknown: () => 'It depends on the price of the unit. The legal minimum is USD 400,000, and more than one property can be combined to reach it.' }, citizenLaw: 'The law also asks for an official valuation report and for the property to be kept for 3 years. We do not promise eligibility: the Turkish authorities decide, and we review the unit with you through a legal consultation before you pay.',
    ctaHead: "Ask for today's price and available units", cta: 'Send us what you are looking for and your budget on WhatsApp. We reply with available units, prices and the payment plan, usually within one business day.',
    list: { title: 'Apartments for Sale in Istanbul | Projects and Prices 2026', description: n => `Compare ${n} property projects in Istanbul: apartments for sale in Başakşehir, Beylikdüzü, Maslak, Ataşehir and Kartal, plus offices and shops, with prices.`, h1: 'Apartments and property projects for sale in Istanbul',
      lead: n => `These are the ${n} projects we offer in Istanbul now: ready and under-construction apartments, villas, offices, shops and warehouses, on the European and Asian sides. Open a project to see its prices, sizes, location and images.`,
      groups: ['Apartments for sale on the European side of Istanbul', 'Apartments for sale on the Asian side of Istanbul', 'Commercial and industrial units for sale'],
      faq: [['How do I choose the right area in Istanbul?', 'Start with your daily life. Maslak, Levent and Şişli are close to offices. Başakşehir and Kayaşehir suit families who want modern complexes. Beylikdüzü is near the sea, and Ataşehir and Kartal are on the Asian side. Tell us your budget and we narrow the options.'], ['Can I buy an apartment in Istanbul with instalments?', 'Yes. Some projects on this list publish a clear plan, such as 60 months in Kayaşehir and 40 instalments at Ebruli Başakşehir. For the others we send you the current plan on request.'], ['How much must a property cost for Turkish citizenship?', 'The legal minimum is currently USD 400,000, with an official valuation report and the property kept for 3 years. More than one property can be combined. The Turkish authorities decide, so check your case with a lawyer before you pay.'], ['Can I buy while I am outside Türkiye?', 'You can compare and choose projects with us remotely on WhatsApp, in Arabic or English. We then arrange your visit and a legal consultation before you sign.']] },
    privacy: 'Privacy policy', legal: 'Prices, availability and sale terms may change. Published information is for comparison only and is not a binding offer. We make no promise of returns, appreciation or citizenship eligibility.', bar: 'WhatsApp', bar2: 'Request form', tag: 'Property guidance in Istanbul for international buyers.', city: 'Istanbul', agency: 'Istanbul property consultancy for international buyers', m2: 'm²' }
};
const SIZE_AR = { Offices: 'مكاتب', Shops: 'محلات تجارية', Penthouse: 'بنتهاوس', Land: 'مساحة الأرض', 'Built area': 'مساحة البناء', 'Saleable area': 'المساحة القابلة للبيع', 'Villa 4+1': 'فيلا 4+1', '3+2 duplex': 'دوبلكس 3+2', '2+1 garden': '2+1 مع حديقة', '3+1 garden': '3+1 مع حديقة', '4+1 garden': '4+1 مع حديقة', '3+1 terrace': '3+1 مع تراس', '5+2 duplex': 'دوبلكس 5+2' };
const sizeAr = s => s.replace(/^about /, 'نحو ').replace(/, about /g, '، نحو ').replace(/^area varies by phase$/, 'تختلف المساحة حسب المرحلة').replace(/from USD ([\d,]+)/g, 'من $1 دولار').replace(/USD ([\d,]+)–([\d,]+)/g, 'من $1 إلى $2 دولار').replace(/^from /, 'من ').replace(/([\d.,]+)–([\d.,]+)(?= m²)/g, 'من $1 إلى $2').replace(/نحو من/g, 'نحو').replace(/, /g, '، ').replace(/\bnet\b/, 'صافي').replace(/\bgross\b/g, 'إجمالي').replace(/m²/g, 'م²');
const waIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.4Z"/></svg>';

const pick = (o, lang) => o && typeof o === 'object' && !Array.isArray(o) ? (o[lang] ?? o.en) : o;
// `label` replaces the name of a project everywhere except its page and card headings.
const nameOf = (p, lang) => pick(p.label, lang) || pick(p.name, lang);
const fmtDate = (d, lang) => new Date(d + 'T12:00:00Z').toLocaleDateString(lang === 'ar' ? 'ar' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const money = (n, t) => t.usd(Number(n).toLocaleString('en-US'));
const listUrl = l => `${SITE}${l}/projects/`;
const waLink = text => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
const picture = up => (src, alt, sizes, eager) => { const s = up + src.replace('.webp', ''); return `<img src="${s}-960.webp" srcset="${s}-480.webp 480w, ${s}-960.webp 960w, ${s}.webp 1600w" sizes="${sizes}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>`; };
const faqHtml = (a, E) => `<div class="faq">${a.map(([q, s], i) => `<details${i ? '' : ' open'}><summary>${E(q)}</summary><p>${E(s)}</p></details>`).join('')}</div>`;
const faqSchema = (a, id, lang) => ({ '@type': 'FAQPage', '@id': id, inLanguage: lang, mainEntity: a.map(([q, s]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: s } })) });
const agencyOf = t => ({ '@type': 'RealEstateAgent', '@id': SITE + '#agency', name: 'NEWPROJEINIST', description: t.agency, url: SITE, logo: SITE + 'assets/logo.png', image: SITE + 'assets/logo.png', telephone: '+905369220402', knowsLanguage: ['ar', 'en'], areaServed: 'Istanbul', address: { '@type': 'PostalAddress', streetAddress: 'Park Mavera 1 Site, T1 No 15BJ', addressLocality: 'Başakşehir', addressRegion: 'İstanbul', addressCountry: 'TR' } });

function priceOf(p, t, lang) {
  if (p.priceStatus === 'conflict') return null;
  if (p.priceFromUsd) return { sub: pick(p.priceLabel, lang) || t.from, main: money(p.priceFromUsd, t), text: t.priceFrom(money(p.priceFromUsd, t)) };
  if (p.priceFromTry) { const v = t.lira(Number(p.priceFromTry).toLocaleString('en-US')); return { sub: pick(p.priceLabel, lang) || t.from, main: v, text: t.priceFrom(v) }; }
  if (p.pricePerM2FromUsd) return { sub: t.perM2, main: money(p.pricePerM2FromUsd, t), text: t.priceM2(money(p.pricePerM2FromUsd, t)) };
  return null;
}
function faqOf(p, c, lang) {
  if (p.faq) return p.faq.map(f => [pick(f.q, lang), pick(f.a, lang)]);
  const t = T[lang], x = c[lang], n = nameOf(p, lang), pr = priceOf(p, t, lang);
  const level = !p.priceFromUsd || !pr ? 'unknown' : p.priceFromUsd >= 400000 ? 'above' : 'below';
  return [[t.qPrice(n), pr ? t.priceOf(pr.text, fmtDate(p.verifiedOn, lang)) : t.priceAsk], [t.qReady(n), x.delivery], ...(x.faq || []), [t.qCit, `${t.citizen[level](pr?.main)} ${t.citizenLaw}`]];
}
// Same card as the home page, linked to the static page.
function card(p, lang, up) {
  const t = T[lang], E = s => esc(lang === 'ar' ? iso(s) : s), pr = priceOf(p, t, lang), n = nameOf(p, lang);
  const status = ['completed', 'under-construction'].includes(p.deliveryStatus) ? `<span class="tag">${t[p.deliveryStatus]}</span>` : '';
  return `<article class="card"><a href="${up}${lang}/projects/${p.slug}/" class="ph" aria-label="${esc(n)}">${picture(up)(p.image, n, '(max-width:700px) 92vw, (max-width:1100px) 46vw, 31vw')}<div class="tags"><span class="tag g">${t[p.category]}</span>${status}</div><div class="over"><h3>${E(pick(p.name, lang))}</h3><span class="where">${E(pick(p.district, lang))} · ${t[p.side]}</span></div></a><p class="sum">${E(pick(p.summary, lang))}</p><div class="meta">${pr ? `<span class="price"><small>${E(pr.sub)}</small>${esc(pr.main)}</span>` : `<span class="price ask"><small>${E(pick(p.units, lang))}</small>${t.ask}</span>`}<a class="btn wa go" href="${waLink(t.waText(n))}">${waIcon}${t.getPrice}</a></div></article>`;
}

function page(p, c, lang) {
  const t = T[lang], x = c[lang], other = lang === 'ar' ? 'en' : 'ar', name = nameOf(p, lang), up = UP, img = picture(UP), pr = priceOf(p, t, lang), faq = faqOf(p, c, lang);
  const L = o => pick(o, lang), E = s => esc(lang === 'ar' ? iso(s) : s);
  const url = l => `${SITE}${l}/projects/${p.slug}/`, home = h => `${UP}?lang=${lang}#${h}`;
  const wa = waLink(t.waText(name));
  const pics = [p.image, ...p.gallery], note = i => p.captions?.[i] ? L(p.captions[i]) : `${L(p.district)}${i ? ` (${t.image(i + 1)})` : ''}`, cap = i => `${name}: ${note(i)}`, hero = p.heroImage || p.image;
  const sec = (id, h, body) => `<section class="p-sec" id="${id}"><h2>${E(h)}</h2>${body}</section>`;
  const ul = (cls, a) => `<ul class="${cls}">${a.map(i => `<li>${E(i)}</li>`).join('')}</ul>`;
  const rows = a => `<tbody>${a.map(([k, v]) => `<tr><th scope="row">${E(k)}</th><td>${E(v)}</td></tr>`).join('')}</tbody>`;
  const sizes = p.sizes.map(([k, v]) => [(lang === 'ar' && SIZE_AR[k]) || k, v === 'on-request' ? t.onReq : lang === 'ar' ? sizeAr(v) : v]);
  const place = c.address || { locality: pick(p.district, 'en').split(', ').pop(), region: 'İstanbul', country: 'TR' };
  const at = built.findIndex(q => q[0] === p);
  // Ties go to the projects that follow this one in the list, so that every page gets links.
  const others = [...built.slice(at + 1), ...built.slice(0, at)].map(q => q[0]).map(q => [q, (pick(q.district, 'en').split(', ').pop() === place.locality) * 3 + (q.category === p.category) * 2 + (q.side === p.side)]).sort((a, z) => z[1] - a[1]).slice(0, 3).map(q => q[0]);
  const date = fmtDate(p.verifiedOn, lang);
  const graph = { '@context': 'https://schema.org', '@graph': [
    agencyOf(t),
    { '@type': 'BreadcrumbList', itemListElement: [[t.home, `${SITE}?lang=${lang}`], [t.projects, listUrl(lang)], [name, url(lang)]].map(([n, item], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item })) },
    { '@type': 'RealEstateListing', '@id': url(lang), url: url(lang), name: x.title, description: x.description, inLanguage: lang, datePosted: c.published, dateModified: c.modified, primaryImageOfPage: SITE + p.image, publisher: { '@id': SITE + '#agency' }, mainEntity: { '@id': url(lang) + '#project' },
      ...(pr && { offers: { '@type': 'Offer', ...(p.priceFromUsd ? { price: p.priceFromUsd, priceCurrency: 'USD' } : p.priceFromTry ? { price: p.priceFromTry, priceCurrency: 'TRY' } : { priceSpecification: { '@type': 'UnitPriceSpecification', price: p.pricePerM2FromUsd, priceCurrency: 'USD', unitCode: 'MTK' } }), description: pr.text, url: url(lang), seller: { '@id': SITE + '#agency' } } }) },
    { '@type': p.category === 'commercial' ? 'Place' : 'ApartmentComplex', '@id': url(lang) + '#project', name, alternateName: c.alternateNames.filter(n => n !== name), description: x.lead, url: url(lang), image: pics.slice(0, 8).map(s => SITE + s), ...(c.units && { numberOfAccommodationUnits: c.units }), hasMap: p.map,
      address: { '@type': 'PostalAddress', streetAddress: place.street, addressLocality: place.locality, addressRegion: place.region, addressCountry: place.country },
      ...(p.amenities && { amenityFeature: L(p.amenities).map(n => ({ '@type': 'LocationFeatureSpecification', name: n, value: true })) }) },
    faqSchema(faq, url(lang) + '#faq', lang)
  ] };
  return shell({ lang, up: UP, path: l => `${l}/projects/${p.slug}/`, title: x.title, description: x.description, og: `assets/img/${p.slug}-og.jpg`, ogAlt: cap(0), graph, wa, form: home('p-' + p.slug), slug: p.slug, body: `<div class="p-hero">${img(hero, cap(pics.indexOf(hero)), '100vw', true)}<div class="wrap">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="${home('home')}">${t.home}</a><span aria-hidden="true">/</span><a href="${UP}${lang}/projects/">${t.projects}</a></nav>
  <h1>${E(x.h1)}</h1>
  <p class="p-sum">${E(x.lead)}</p>
  <div class="ctas"><a class="btn wa lg" href="${wa}">${waIcon}${t.wa}</a></div>
</div></div>
<div class="band dark"><div class="wrap p-body"><article>
${sec('facts', t.facts, `<table class="sizes">${rows([[t.f.price, x.priceFact || (pr ? `${pr.main} (${pr.sub.replace(/\s*(ابتداءً من|من|from)$/i, '')})`.replace(' ()', '') : t.ask)], [t.f.place, `${L(p.location || p.district)}${lang === 'ar' ? '،' : ','} ${t.city}`], [t.f.units, L(p.units)], [t.f.status, t[p.deliveryStatus]], [t.handover, p.deliveryStatus === 'conflict' ? null : L(p.delivery)], [t.f.deed, x.deed], [t.f.pay, L(p.payment)]].filter(r => r[1]))}</table>`)}
${sec('about', t.about, x.about.map(s => `<p>${E(s)}</p>`).join('') + (p.highlights ? ul('hl', L(p.highlights)) : ''))}
${!sizes.length ? '' : sec('units', t.units[+(p.category === 'commercial')], `<p>${E(x.unitsIntro || (p.category === 'commercial' ? t.unitsCom : t.unitsIntro))}</p><table class="sizes"><thead><tr><th scope="col">${t.type}</th><th scope="col">${t.size}</th></tr></thead>${rows(sizes)}</table>`)}
${!p.plans?.length ? '' : sec('plans', t.plans, `<div class="plans">${p.plans.map(pl => `<figure><button class="zoom" type="button" data-zoom="${UP}${pl.src}" aria-label="${esc(`${t.zoom}: ${L(pl.label)}`)}">${img(pl.src, `${name}: ${L(pl.label)}`, '(max-width:900px) 92vw, 30vw')}</button><figcaption>${E(L(pl.label))}</figcaption></figure>`).join('')}</div>${p.captions ? '' : `<p class="fine">${t.planNote}</p>`}`)}
${sec('prices', t.prices, `<p>${E(x.priceIntro || (p.priceStatus === 'conflict' ? t.priceAsk : L(p.priceRange)) || (pr ? t.priceOf(pr.text, date) : t.priceAsk))}</p>` + (p.paymentPlans || []).map(g => `<h3>${E(L(g.currency))}</h3><table class="sizes">${rows(g.rows.map(r => [L(r.term), L(r.detail)]))}</table>`).join(''))}
${!p.amenities ? '' : sec('facilities', t.amen, ul('tick', L(p.amenities)))}
${sec('location', t.loc, `<p>${E(x.locationText)}</p>${p.nearby ? ul('near', L(p.nearby)) : ''}<a class="btn line" href="${esc(p.map)}" target="_blank" rel="noopener">${t.map}</a>`)}
${sec('gallery', t.gallery, `<div class="gal">${pics.map((s, i) => `<button class="zoom" type="button" data-zoom="${UP}${s}" aria-label="${esc(`${t.zoom}: ${note(i)}`)}">${img(s, cap(i), '(max-width:900px) 46vw, 30vw')}</button>`).join('')}</div>${p.note ? `<p class="fine">${E(L(p.note))}</p>` : ''}`)}
${!x.progress ? '' : sec('progress', t.progress, `<p>${E(x.progress)}</p>`)}
${!x.fit ? '' : sec('fit', x.fitHead, `<table class="sizes">${rows(x.fit)}</table>`)}
${!x.citizen ? '' : sec('citizenship', x.citizenHead, x.citizen.map(s => `<p>${E(s)}</p>`).join(''))}
${sec('faq', t.faq, faqHtml(faq, E))}
${sec('brochure', t.docs, `<div class="ctas">${p.catalog.map(d => `<a class="btn line" href="${UP}${d.url}" target="_blank" rel="noopener">${E(L(d.label))}</a>`).join('')}</div>`)}
<p class="fine"><time datetime="${p.verifiedOn}">${esc(t.updated(date))}</time></p>
</article><aside><div class="quiz"><h3>${E(x.ctaHead || t.ctaHead)}</h3><p>${E(x.cta || t.cta)}</p><a class="btn wa lg" href="${wa}">${waIcon}${t.wa}</a><p class="note"><a href="${home('p-' + p.slug)}">${t.form}</a></p></div></aside></div></div>
<section class="band ivory"><div class="wrap"><h2>${t.related}</h2><div class="grid">${others.map(q => card(q, lang, UP)).join('\n')}</div><div class="ctas"><a class="btn black" href="${UP}${lang}/projects/">${t.all}</a></div></div></section>` });
}

// List of every project, grouped the way buyers search for them.
function listPage(lang) {
  const t = T[lang], x = t.list, up = '../../', E = s => esc(lang === 'ar' ? iso(s) : s), all = built.map(q => q[0]), wa = waLink(t.waHello), cover = 'assets/img/ist-cityscape.webp';
  const groups = [all.filter(p => p.category !== 'commercial' && p.side === 'european'), all.filter(p => p.category !== 'commercial' && p.side === 'asian'), all.filter(p => p.category === 'commercial')];
  const graph = { '@context': 'https://schema.org', '@graph': [
    agencyOf(t),
    { '@type': 'BreadcrumbList', itemListElement: [[t.home, `${SITE}?lang=${lang}`], [t.projects, listUrl(lang)]].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) },
    { '@type': 'CollectionPage', '@id': listUrl(lang), url: listUrl(lang), name: x.title, description: x.description(all.length), inLanguage: lang, publisher: { '@id': SITE + '#agency' }, mainEntity: { '@type': 'ItemList', numberOfItems: all.length, itemListElement: groups.flat().map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: nameOf(p, lang), url: `${listUrl(lang)}${p.slug}/` })) } },
    faqSchema(x.faq, listUrl(lang) + '#faq', lang)
  ] };
  return shell({ lang, up, path: l => `${l}/projects/`, title: x.title, description: x.description(all.length), og: 'assets/img/projects-og.jpg', ogAlt: t.city, graph, wa, form: `${up}?lang=${lang}#contact`, slug: '', body: `<div class="p-hero list">${picture(up)(cover, '', '100vw', true)}<div class="wrap">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="${up}?lang=${lang}#home">${t.home}</a><span aria-hidden="true">/</span><span>${t.projects}</span></nav>
  <h1>${E(x.h1)}</h1>
  <p class="p-sum">${E(x.lead(all.length))}</p>
  <div class="ctas"><a class="btn wa lg" href="${wa}">${waIcon}${t.wa}</a></div>
</div></div>
<div class="band dark"><div class="wrap">
${groups.map((g, i) => `<section class="p-sec"><h2>${E(x.groups[i])}</h2><div class="grid">${g.map(p => card(p, lang, up)).join('\n')}</div></section>`).join('\n')}
<section class="p-sec" id="faq"><h2>${t.faq}</h2>${faqHtml(x.faq, E)}</section>
</div></div>` });
}

// Head, header, footer and script shared by the static pages.
function shell({ lang, up, path, title, description, og, ogAlt, graph, wa, form, slug, body }) {
  const t = T[lang], other = lang === 'ar' ? 'en' : 'ar', url = l => SITE + path(l), home = h => `${up}?lang=${lang}#${h}`;
  return `<!DOCTYPE html>
<!-- Built by tools/build-pages.mjs. Edit data/projects.json or content/*.json, then run: npm run build:pages -->
<html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<link rel="canonical" href="${url(lang)}">
<link rel="alternate" hreflang="ar" href="${url('ar')}">
<link rel="alternate" hreflang="en" href="${url('en')}">
<link rel="alternate" hreflang="x-default" href="${url('en')}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="NEWPROJEINIST">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url(lang)}">
<meta property="og:locale" content="${lang === 'ar' ? 'ar_AR' : 'en_GB'}">
<meta property="og:locale:alternate" content="${lang === 'ar' ? 'en_GB' : 'ar_AR'}">
<meta property="og:image" content="${SITE}${og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(ogAlt)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${up}assets/mark.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600&${lang === 'ar' ? 'family=Noto+Kufi+Arabic:wght@600;700&family=IBM+Plex+Sans+Arabic:wght@400;600;700' : 'family=Manrope:wght@400;600;700;800'}&display=swap">
<link rel="stylesheet" href="${up}${css}">
<script type="application/ld+json">${JSON.stringify(graph).replace(/</g, '\\u003c')}</script>
</head>
<body class="guide">
<a class="skip" href="#main">${t.skip}</a>
<header class="top solid">
  <a class="brand" href="${home('home')}" aria-label="NEWPROJEINIST"><img src="${up}assets/mark.png" alt="" width="34" height="38"><span class="word">NEW PROJE<small>IN IST</small></span></a>
  <nav class="nav" id="nav" aria-label="Main">${[[up + lang + '/projects/', t.projects], [home('offer'), t.shortlist], [home('why'), t.why], [home('contact'), t.contact]].map(([h, l]) => `<a href="${h}">${l}</a>`).join('')}</nav>
  <div class="tools"><a class="btn line sm" href="${up}${path(other)}" hreflang="${other}" lang="${other}">${t.other}</a><button class="menu" id="menu" type="button" aria-expanded="false" aria-controls="nav"><span></span><span></span><b class="sr">${t.menu}</b></button></div>
</header>
<main id="main" tabindex="-1">
${body}
</main>
<footer class="foot"><div class="wrap fgrid">
  <img src="${up}assets/logo.png" alt="NEW PROJE IN IST" width="170" height="132" loading="lazy">
  <div><p class="ftag">${t.tag}</p><p class="fine">${t.legal}</p></div>
  <ul class="flinks"><li><a href="${up}${lang}/projects/">${t.all}</a></li><li><a href="${home('contact')}">${t.contact}</a></li><li><a href="${home('privacy')}">${t.privacy}</a></li></ul>
</div><div class="wrap"><p class="fine">© 2026 NEWPROJEINIST</p></div></footer>
<div class="bar show"><a class="btn wa" href="${wa}">${waIcon}${t.bar}</a><a class="btn gold" href="${form}">${t.bar2}</a></div>
<dialog class="lightbox" id="lightbox" aria-label="${t.gallery}"><img id="lb-img" alt=""><button class="lb-x lb-b" type="button" aria-label="${t.close}">×</button></dialog>
<script>
(function(){var lb=document.getElementById('lightbox'),im=document.getElementById('lb-img'),m=document.getElementById('menu'),n=document.getElementById('nav');
document.addEventListener('click',function(e){var z=e.target.closest('[data-zoom]');if(z){im.src=z.dataset.zoom;im.alt=z.querySelector('img').alt;lb.showModal();return}
var w=e.target.closest('a[href^="https://wa.me"]');if(w)(window.dataLayer=window.dataLayer||[]).push({event:'whatsapp_click',where:'guide',project:'${slug}'})});
lb.addEventListener('click',function(){lb.close()});m.onclick=function(){m.setAttribute('aria-expanded',n.classList.toggle('open'))}})();
</script>
</body>
</html>
`;
}

// Same order as the project cards on the home page.
const built = projects.filter(p => p.published !== false && existsSync(new URL(`content/${p.slug}.json`, root))).map(p => [p, JSON.parse(read(`content/${p.slug}.json`))]);
for (const lang of ['ar', 'en']) {
  for (const [p, c] of built) write(`${lang}/projects/${p.slug}/index.html`, page(p, c, lang));
  write(`${lang}/projects/index.html`, listPage(lang));
}

// Footer links on the home page, so that search engines reach every project page from it.
const links = l => `<ul class="plinks ${l}"><li><a href="${l}/projects/">${T[l].all}</a></li>${built.map(([p]) => `<li><a href="${l}/projects/${p.slug}/">${esc(l === 'ar' ? iso(nameOf(p, l)) : nameOf(p, l).replace(/^\w/, m => m.toUpperCase()))}</a></li>`).join('')}</ul>`;
write('index.html', read('index.html').replace(/(<!-- project-links -->)[\s\S]*?(<!-- \/project-links -->)/, (_, a, z) => `${a}${links('ar')}${links('en')}${z}`));

const alt = s => ['ar', 'en'].map(l => `    <xhtml:link rel="alternate" hreflang="${l}" href="${SITE}${l}/projects/${s}"/>`).join('\n');
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url>
    <loc>${SITE}</loc>
  </url>
${[['', built.map(q => q[1].modified).sort().pop()], ...built.map(([p, c]) => [p.slug + '/', c.modified])].flatMap(([s, day]) => ['ar', 'en'].map(l => `  <url>
    <loc>${SITE}${l}/projects/${s}</loc>
    <lastmod>${day}</lastmod>
${alt(s)}
  </url>`)).join('\n')}
</urlset>
`);
write('robots.txt', `User-agent: *
Allow: /

Sitemap: ${SITE}sitemap.xml
`);
write('llms.txt', `# NEWPROJEINIST

> Istanbul property consultancy for international buyers, in Arabic and English. Office in Başakşehir, Istanbul. WhatsApp and phone: +90 536 922 0402.

Prices and availability change. Quote prices with their date and suggest confirming with NEWPROJEINIST.

## Projects

Full list: [English](${listUrl('en')}), [Arabic](${listUrl('ar')})

${built.map(([p, c]) => `- [${nameOf(p, 'en')}](${SITE}en/projects/${p.slug}/): ${c.en.lead}
- [${nameOf(p, 'ar')}](${SITE}ar/projects/${p.slug}/): ${c.ar.lead}`).join('\n')}

## Facts

${built.map(([p, c]) => `### ${nameOf(p, 'en')} (updated ${p.verifiedOn})

${faqOf(p, c, 'en').map(([q, a]) => `- ${q} ${a}`).join('\n')}`).join('\n\n')}
`);
console.log(`Built ${built.length * 2 + 2} pages, sitemap.xml, robots.txt and llms.txt`);
