import type { Accessory } from '@/types'
import { seedMeta, t3 } from './helpers'
import { IMG } from './images'

// Line drawings are served from public/hardware, so the same short path works
// in demo mode, in the database and on the deployed site
const hw = (name: string) => `/hardware/${name}.svg`
const hingeSvg = hw('hinge')
const handleSvg = hw('handle')
const knobSvg = hw('knob')
const clampSvg = hw('clamp')
const profileSvg = hw('profile')
const slidingSvg = hw('sliding')
const showerSvg = hw('shower')
const mountingSvg = hw('mounting')

type AccessorySeed = Omit<Accessory, 'id' | 'createdAt' | 'updatedAt' | 'kind' | 'status'> & { age: number }

const accessory = ({ age, ...seed }: AccessorySeed): Accessory => ({
  ...seedMeta(`acc-${seed.slug}`, age),
  kind: 'accessory',
  status: 'published',
  ...seed,
})

const FOUR_FINISHES = ['satin-stainless', 'polished-chrome', 'matte-black', 'brushed-brass']

export const accessorySeed: Accessory[] = [
  accessory({
    age: 260,
    slug: 'wall-to-glass-shower-hinge',
    sku: 'VA-HNG-110',
    category: 'hinges',
    featured: true,
    images: [hingeSvg, IMG.bathroomDark],
    name: t3('Wall-to-Glass Shower Hinge 90°', 'Duvar-Cam Duş Menteşesi 90°', 'مفصلة استحمام جدار-زجاج 90°'),
    summary: t3(
      'Self-centring hinge for frameless shower doors up to 45 kg.',
      '45 kg’a kadar çerçevesiz duş kapıları için kendinden merkezlemeli menteşe.',
      'مفصلة ذاتية التمركز لأبواب الاستحمام بدون إطار حتى 45 كغ.',
    ),
    description: t3(
      'Solid marine-grade stainless steel body with a cam-action return to 0° and adjustable ±5° alignment. Supplied with clear gaskets and concealed fixings.',
      'Deniz sınıfı masif paslanmaz çelik gövde; 0°’ye geri dönüş mekanizması ve ±5° ayar imkânı. Şeffaf contalar ve gizli bağlantılarla sunulur.',
      'جسم من الستانلس ستيل البحري الصلب مع آلية عودة إلى 0° وضبط ±5°. يُورَّد مع حشوات شفافة ومثبتات مخفية.',
    ),
    materials: ['stainless-316', 'brass'],
    finishes: FOUR_FINISHES,
    glassThicknesses: [8, 10, 12],
    specs: [
      { key: 'material', value: 'AISI 316' },
      { key: 'loadCapacity', value: '45 kg' },
      { key: 'glassThickness', value: '8 – 12 mm' },
      { key: 'openingAngle', value: '±90°' },
      { key: 'testedCycles', value: '100,000' },
    ],
  }),
  accessory({
    age: 180,
    slug: 'glass-to-glass-hinge-180',
    sku: 'VA-HNG-130',
    category: 'hinges',
    featured: false,
    images: [hingeSvg, IMG.showerEnclosure],
    name: t3('Glass-to-Glass Hinge 180°', 'Cam-Cam Menteşe 180°', 'مفصلة زجاج-زجاج 180°'),
    summary: t3(
      'Inline hinge for doors hung from fixed glass panels.',
      'Sabit cam panellere asılan kapılar için düz menteşe.',
      'مفصلة مستقيمة للأبواب المعلّقة على ألواح زجاج ثابتة.',
    ),
    description: t3(
      'Connects a hinged door directly to a fixed glass return for a fully frameless enclosure. Rising-free design with soft hold-open positions at 0° and 90°.',
      'Menteşeli kapıyı doğrudan sabit cam panele bağlayarak tamamen çerçevesiz bir kabin sağlar. 0° ve 90°’de yumuşak tutma pozisyonları.',
      'يربط الباب المفصلي مباشرة بلوح زجاجي ثابت لكابينة بدون إطار بالكامل، مع وضعيات تثبيت ناعمة عند 0° و90°.',
    ),
    materials: ['stainless-316'],
    finishes: FOUR_FINISHES,
    glassThicknesses: [8, 10],
    specs: [
      { key: 'material', value: 'AISI 316' },
      { key: 'loadCapacity', value: '40 kg' },
      { key: 'glassThickness', value: '8 – 10 mm' },
      { key: 'openingAngle', value: '±90°' },
    ],
  }),
  accessory({
    age: 230,
    slug: 'back-to-back-pull-handle',
    sku: 'VA-HDL-210',
    category: 'handles',
    featured: true,
    images: [handleSvg, IMG.interiorBlackDoor],
    name: t3('Back-to-Back Pull Handle', 'Karşılıklı Çekme Kulp', 'مقبض سحب مزدوج'),
    summary: t3(
      'Tubular pull handle for entrance and partition doors.',
      'Giriş ve bölme kapıları için boru çekme kulp.',
      'مقبض سحب أنبوبي لأبواب المداخل والفواصل.',
    ),
    description: t3(
      'Ø32 mm tubular handle in 300, 600, 900 and 1200 mm lengths, fixed through the glass with concealed bolts and nylon sleeves to protect the drilled hole.',
      '300, 600, 900 ve 1200 mm uzunluklarda Ø32 mm boru kulp; gizli cıvatalar ve delik koruyucu naylon burçlarla cama sabitlenir.',
      'مقبض أنبوبي بقطر 32 مم بأطوال 300 و600 و900 و1200 مم، يُثبَّت عبر الزجاج ببراغٍ مخفية وجلب نايلون لحماية الثقب.',
    ),
    materials: ['stainless-304', 'stainless-316'],
    finishes: ['satin-stainless', 'polished-chrome', 'matte-black', 'brushed-brass'],
    glassThicknesses: [8, 10, 12],
    specs: [
      { key: 'material', value: 'AISI 304 / 316' },
      { key: 'length', value: '300 / 600 / 900 / 1200 mm' },
      { key: 'glassThickness', value: '8 – 12 mm' },
    ],
  }),
  accessory({
    age: 90,
    slug: 'round-knob-handle',
    sku: 'VA-HDL-240',
    category: 'handles',
    featured: false,
    images: [knobSvg, IMG.bathroomWhite],
    name: t3('Round Knob Handle', 'Yuvarlak Topuz Kulp', 'مقبض دائري'),
    summary: t3(
      'Compact knob for shower doors and cabinet glass.',
      'Duş kapıları ve dolap camları için kompakt topuz.',
      'مقبض صغير لأبواب الاستحمام وزجاج الخزائن.',
    ),
    description: t3(
      'A minimal Ø50 mm knob, fixed back-to-back through a single 12 mm hole. Ideal where a pull handle would be too dominant.',
      'Tek bir 12 mm delikten karşılıklı sabitlenen minimal Ø50 mm topuz. Çekme kulpun fazla baskın olacağı yerler için idealdir.',
      'مقبض بسيط بقطر 50 مم يُثبَّت من الجهتين عبر ثقب واحد بقطر 12 مم. مثالي حيث يكون مقبض السحب بارزًا أكثر من اللازم.',
    ),
    materials: ['brass', 'zamak'],
    finishes: FOUR_FINISHES,
    glassThicknesses: [6, 8, 10],
    specs: [
      { key: 'material', value: 'CuZn39Pb3' },
      { key: 'glassThickness', value: '6 – 10 mm' },
    ],
  }),
  accessory({
    age: 210,
    slug: 'balustrade-glass-clamp',
    sku: 'VA-CLP-310',
    category: 'clamps',
    featured: true,
    images: [clampSvg, IMG.staircase],
    name: t3('Balustrade Glass Clamp', 'Korkuluk Cam Kıskacı', 'مشبك زجاج للدرابزين'),
    summary: t3(
      'Square post clamp for stair and terrace balustrades.',
      'Merdiven ve teras korkulukları için kare dikme kıskacı.',
      'مشبك مربّع للدرابزين على السلالم والشرفات.',
    ),
    description: t3(
      'Flat or round-post backs with rubber inserts for 8–12 mm glass. Tested for domestic and light-commercial line loads when used in pairs.',
      '8–12 mm cam için kauçuk iç contalı düz veya yuvarlak dikme arkalıkları. Çift kullanımda konut ve hafif ticari hat yükleri için test edilmiştir.',
      'ظهر مسطح أو دائري مع حشوات مطاطية لزجاج 8–12 مم. مختبر لأحمال الاستخدام السكني والتجاري الخفيف عند استخدامه بشكل مزدوج.',
    ),
    materials: ['stainless-304', 'stainless-316'],
    finishes: ['satin-stainless', 'polished-chrome', 'matte-black'],
    glassThicknesses: [8, 10, 12],
    specs: [
      { key: 'material', value: 'AISI 316' },
      { key: 'glassThickness', value: '8 – 12 mm' },
      { key: 'loadCapacity', value: '0.74 kN/m' },
    ],
  }),
  accessory({
    age: 120,
    slug: 'glass-shelf-clamp',
    sku: 'VA-CLP-330',
    category: 'clamps',
    featured: false,
    images: [clampSvg, IMG.livingStair],
    name: t3('Glass Shelf Clamp', 'Cam Raf Kıskacı', 'مشبك رف زجاجي'),
    summary: t3(
      'Wall-mounted clamp for glass shelving and splash panels.',
      'Cam raflar ve sıçrama panelleri için duvara monte kıskaç.',
      'مشبك جداري للرفوف الزجاجية وألواح الحماية.',
    ),
    description: t3(
      'Compact clamp with a hidden wall plate and adjustable grub screw. Suitable for bathroom shelves, display niches and splash panels.',
      'Gizli duvar plakası ve ayarlanabilir setuskur vidalı kompakt kıskaç. Banyo rafları, sergi nişleri ve sıçrama panelleri için uygundur.',
      'مشبك صغير بلوحة جدارية مخفية وبرغي ضبط. مناسب لرفوف الحمامات وتجاويف العرض وألواح الحماية.',
    ),
    materials: ['zamak', 'stainless-304'],
    finishes: ['polished-chrome', 'matte-black', 'satin-stainless'],
    glassThicknesses: [6, 8, 10],
    specs: [
      { key: 'glassThickness', value: '6 – 10 mm' },
      { key: 'loadCapacity', value: '15 kg' },
    ],
  }),
  accessory({
    age: 160,
    slug: 'balustrade-base-shoe-profile',
    sku: 'VA-PRF-410',
    category: 'profiles',
    featured: true,
    images: [profileSvg, IMG.villaBalustrade],
    name: t3('Frameless Balustrade Base Shoe', 'Çerçevesiz Korkuluk Taban Profili', 'قاعدة درابزين زجاجي بدون إطار'),
    summary: t3(
      'Floor-fixed aluminium channel for cantilevered glass balustrades.',
      'Konsol cam korkuluklar için zemine sabitlenen alüminyum kanal.',
      'قناة ألومنيوم مثبتة بالأرض للدرابزين الزجاجي المعلّق.',
    ),
    description: t3(
      'Extruded aluminium base shoe with a dry-glaze wedge system — no grout required. Certified with 17.52 and 21.52 laminated glass for line loads up to 1.5 kN/m.',
      'Kama sistemli ekstrüde alüminyum taban profili — harç gerektirmez. 17.52 ve 21.52 lamine cam ile 1,5 kN/m’ye kadar hat yükleri için sertifikalıdır.',
      'قاعدة ألومنيوم مبثوقة بنظام أسافين جاف — دون حاجة إلى ملاط. معتمدة مع زجاج مصفّح 17.52 و21.52 لأحمال حتى 1.5 كيلونيوتن/م.',
    ),
    materials: ['aluminium'],
    finishes: ['anodised-silver', 'matte-black', 'powder-white'],
    glassThicknesses: [16, 20],
    specs: [
      { key: 'material', value: 'EN AW-6063 T6' },
      { key: 'loadCapacity', value: '1.5 kN/m' },
      { key: 'glassThickness', value: '17.52 / 21.52' },
      { key: 'length', value: '3000 / 6000 mm' },
    ],
  }),
  accessory({
    age: 80,
    slug: 'aluminium-u-channel',
    sku: 'VA-PRF-430',
    category: 'profiles',
    featured: false,
    images: [profileSvg, IMG.officeCorridor],
    name: t3('Aluminium U-Channel', 'Alüminyum U Profil', 'قناة ألومنيوم U'),
    summary: t3(
      'Slim floor, wall and ceiling channel for glass partitions.',
      'Cam bölmeler için ince zemin, duvar ve tavan profili.',
      'قناة رفيعة للأرضية والجدار والسقف للفواصل الزجاجية.',
    ),
    description: t3(
      'A 20 × 20 mm channel that holds fixed glass panels with clip-in gaskets, used in office partitions and shower walk-in panels.',
      'Ofis bölmelerinde ve walk-in duş panellerinde kullanılan, sabit camları geçmeli contalarla tutan 20 × 20 mm profil.',
      'قناة 20 × 20 مم تثبّت الألواح الزجاجية الثابتة بحشوات قابلة للتركيب، تُستخدم في الفواصل المكتبية وألواح الاستحمام المفتوحة.',
    ),
    materials: ['aluminium'],
    finishes: ['anodised-silver', 'matte-black', 'powder-white', 'brushed-brass'],
    glassThicknesses: [8, 10, 12],
    specs: [
      { key: 'material', value: 'EN AW-6063 T5' },
      { key: 'length', value: '3000 mm' },
      { key: 'glassThickness', value: '8 – 12 mm' },
    ],
  }),
  accessory({
    age: 140,
    slug: 'top-hung-sliding-system',
    sku: 'VA-SLD-510',
    category: 'sliding',
    featured: true,
    images: [slidingSvg, IMG.livingTerrace],
    name: t3('Top-Hung Sliding System', 'Üstten Askılı Sürgü Sistemi', 'نظام انزلاق معلّق'),
    summary: t3(
      'Wall- or ceiling-mounted track for glass doors up to 100 kg.',
      '100 kg’a kadar cam kapılar için duvar veya tavana monte ray.',
      'سكة مثبتة على الجدار أو السقف لأبواب زجاجية حتى 100 كغ.',
    ),
    description: t3(
      'Anodised aluminium track with sealed-bearing rollers, dual soft-close dampers and a floor guide. Glass fixing by clamp — no drilling required.',
      'Kapalı rulmanlı makaralar, çift yavaşlatıcı ve zemin kılavuzlu eloksal alüminyum ray. Cam bağlantısı kıskaçla yapılır — delme gerekmez.',
      'سكة ألومنيوم مؤكسد مع بكرات بمحامل محكمة ومخمِّدات إغلاق هادئ مزدوجة ودليل أرضي. يُثبَّت الزجاج بالمشابك — دون ثقب.',
    ),
    materials: ['aluminium', 'stainless-304'],
    finishes: ['anodised-silver', 'matte-black'],
    glassThicknesses: [8, 10, 12],
    specs: [
      { key: 'loadCapacity', value: '100 kg' },
      { key: 'length', value: '2000 / 3000 mm' },
      { key: 'glassThickness', value: '8 – 12 mm' },
      { key: 'testedCycles', value: '50,000' },
    ],
  }),
  accessory({
    age: 50,
    slug: 'exposed-barn-sliding-kit',
    sku: 'VA-SLD-530',
    category: 'sliding',
    featured: false,
    images: [slidingSvg, IMG.livingSliding],
    name: t3('Exposed Sliding Door Kit', 'Açık Raylı Sürgü Kapı Seti', 'طقم باب منزلق ظاهر'),
    summary: t3(
      'Architectural flat-bar track with exposed wheels.',
      'Açık tekerlekli mimari lama ray.',
      'سكة معمارية مسطحة بعجلات ظاهرة.',
    ),
    description: t3(
      'A statement track in solid stainless steel for interior glass doors. Includes stand-off wall brackets, stops and an anti-jump device.',
      'İç mekân cam kapıları için masif paslanmaz çelikten iddialı bir ray. Duvar braketleri, stoperler ve atlama önleyici dahildir.',
      'سكة لافتة من الستانلس ستيل الصلب للأبواب الزجاجية الداخلية. تشمل حوامل جدارية ومصدّات وأداة منع القفز.',
    ),
    materials: ['stainless-304'],
    finishes: ['satin-stainless', 'matte-black'],
    glassThicknesses: [8, 10],
    specs: [
      { key: 'loadCapacity', value: '80 kg' },
      { key: 'length', value: '2000 mm' },
      { key: 'glassThickness', value: '8 – 10 mm' },
    ],
  }),
  accessory({
    age: 190,
    slug: 'shower-stabiliser-bar',
    sku: 'VA-SHW-610',
    category: 'shower-accessories',
    featured: false,
    images: [showerSvg, IMG.bathtub],
    name: t3('Shower Stabiliser Bar', 'Duş Destek Barı', 'قضيب تثبيت الاستحمام'),
    summary: t3(
      'Wall-to-glass support bar, cut to length on site.',
      'Sahada ölçüye kesilen duvar-cam destek barı.',
      'قضيب دعم جدار-زجاج يُقص حسب الطول في الموقع.',
    ),
    description: t3(
      'Round or square Ø19 mm bar with a pivoting glass clamp and wall flange, keeping fixed panels rigid in walk-in showers.',
      'Döner cam kıskacı ve duvar flanşına sahip yuvarlak veya kare Ø19 mm bar; walk-in duşlarda sabit panelleri sağlam tutar.',
      'قضيب دائري أو مربع بقطر 19 مم مع مشبك زجاج دوّار وشفة جدارية، يحافظ على صلابة الألواح الثابتة في الاستحمام المفتوح.',
    ),
    materials: ['stainless-304', 'brass'],
    finishes: FOUR_FINISHES,
    glassThicknesses: [8, 10],
    specs: [
      { key: 'length', value: '1000 mm' },
      { key: 'glassThickness', value: '8 – 10 mm' },
      { key: 'material', value: 'AISI 304' },
    ],
  }),
  accessory({
    age: 70,
    slug: 'magnetic-seal-profile',
    sku: 'VA-SHW-640',
    category: 'shower-accessories',
    featured: false,
    images: [showerSvg, IMG.showerEnclosure],
    name: t3('Magnetic Seal Profile Set', 'Mıknatıslı Fitil Seti', 'طقم موانع تسرّب مغناطيسية'),
    summary: t3(
      'Clear PVC seals with magnetic closing for 180° and 90° doors.',
      '180° ve 90° kapılar için mıknatıslı şeffaf PVC fitiller.',
      'موانع تسرّب PVC شفافة بإغلاق مغناطيسي لأبواب 180° و90°.',
    ),
    description: t3(
      'Co-extruded clear seals with integrated magnets and drip-deflector bottom seals, supplied in 2200 mm lengths.',
      'Entegre mıknatıslı ve damlalıklı alt fitilli, 2200 mm boyda ko-ekstrüde şeffaf fitiller.',
      'موانع تسرّب شفافة مبثوقة مع مغناطيس مدمج وموانع سفلية لصرف الماء، بطول 2200 مم.',
    ),
    materials: ['aluminium'],
    finishes: ['anodised-silver'],
    glassThicknesses: [8, 10],
    specs: [
      { key: 'length', value: '2200 mm' },
      { key: 'glassThickness', value: '8 / 10 mm' },
    ],
  }),
  accessory({
    age: 110,
    slug: 'four-arm-spider-fitting',
    sku: 'VA-MNT-710',
    category: 'mounting',
    featured: false,
    images: [mountingSvg, IMG.glassAtrium],
    name: t3('Four-Arm Spider Fitting', 'Dört Kollu Örümcek Bağlantı', 'وصلة عنكبوتية رباعية'),
    summary: t3(
      'Point-fixing system for structural glass facades and canopies.',
      'Yapısal cam cepheler ve sundurmalar için nokta tutucu sistem.',
      'نظام تثبيت نقطي للواجهات الزجاجية الإنشائية والمظلات.',
    ),
    description: t3(
      'Cast duplex stainless spider with articulated countersunk bolts that allow the glass to flex under wind load. Engineered per project with structural calculations.',
      'Rüzgâr yükü altında camın esnemesine izin veren mafsallı havşa cıvatalı, döküm dubleks paslanmaz örümcek. Proje bazında statik hesaplarla tasarlanır.',
      'وصلة عنكبوتية مصبوبة من الستانلس الدوبلكس مع براغٍ مفصلية غاطسة تسمح للزجاج بالانثناء تحت حمل الرياح. تُصمَّم لكل مشروع مع حسابات إنشائية.',
    ),
    materials: ['stainless-316'],
    finishes: ['satin-stainless'],
    glassThicknesses: [12, 16, 20],
    specs: [
      { key: 'material', value: 'AISI 316 / 2205' },
      { key: 'glassThickness', value: '12 – 25 mm' },
      { key: 'loadCapacity', value: '≈ 3.0 kN' },
    ],
  }),
  accessory({
    age: 40,
    slug: 'glass-standoff-fixing',
    sku: 'VA-MNT-730',
    category: 'mounting',
    featured: false,
    images: [mountingSvg, IMG.officeLounge],
    name: t3('Glass Stand-Off Fixing', 'Cam Mesafe Tutucu', 'مثبت مسافة للزجاج'),
    summary: t3(
      'Wall stand-offs for glass signage, cladding and balustrade panels.',
      'Cam tabela, kaplama ve korkuluk panelleri için duvar mesafe tutucuları.',
      'مثبتات مسافة جدارية للافتات الزجاجية والتكسية وألواح الدرابزين.',
    ),
    description: t3(
      'Ø25 – 50 mm stand-offs in 20 – 60 mm projections. For side-fixed balustrades choose the heavy-duty Ø50 version with load certification.',
      '20 – 60 mm çıkıntılı Ø25 – 50 mm mesafe tutucular. Yandan sabitlemeli korkuluklar için yük sertifikalı ağır hizmet Ø50 versiyonunu seçin.',
      'مثبتات بقطر 25 – 50 مم وببروز 20 – 60 مم. للدرابزين المثبّت جانبيًا اختر النسخة الثقيلة بقطر 50 مم المعتمدة للأحمال.',
    ),
    materials: ['stainless-304', 'stainless-316'],
    finishes: ['satin-stainless', 'polished-chrome', 'matte-black'],
    glassThicknesses: [6, 8, 10, 12, 16, 20],
    specs: [
      { key: 'material', value: 'AISI 304 / 316' },
      { key: 'glassThickness', value: '6 – 21.5 mm' },
    ],
  }),
]
