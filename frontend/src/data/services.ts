import type { Service } from '@/types'
import { seedMeta, t3 } from './helpers'
import { IMG } from './images'

export const serviceSeed: Service[] = [
  {
    ...seedMeta('srv-manufacturing'),
    slug: 'custom-glass-manufacturing',
    icon: 'factory',
    order: 1,
    status: 'published',
    image: IMG.factory,
    name: t3('Custom Glass Manufacturing', 'Özel Cam Üretimi', 'تصنيع الزجاج حسب الطلب'),
    summary: t3(
      'Tempered, laminated and insulated glass produced to your exact specification.',
      'Şartnamenize birebir uygun temperli, lamine ve ısıcam üretimi.',
      'زجاج مقسّى ومصفّح وعازل يُنتج وفق مواصفاتك بدقة.',
    ),
    description: t3(
      'Our production lines handle everything from a single tempered pane to thousands of square metres of insulated facade units. Every order is planned by our engineering team, produced in-house and checked against your drawings before dispatch.',
      'Üretim hatlarımız tek bir temperli camdan binlerce metrekarelik cephe ısıcam ünitesine kadar her işi üstlenir. Her sipariş mühendislik ekibimizce planlanır, tesisimizde üretilir ve sevkiyattan önce çizimlerinize göre kontrol edilir.',
      'تتولى خطوط إنتاجنا كل شيء من لوح مقسّى واحد إلى آلاف الأمتار المربعة من وحدات الواجهات العازلة. يخطط فريقنا الهندسي لكل طلب، ويُنتج داخل منشأتنا ويُفحص وفق مخططاتك قبل الشحن.',
    ),
    capabilities: [
      t3('Horizontal tempering up to 3210 × 6000 mm', '3210 × 6000 mm’ye kadar yatay temperleme', 'تقسية أفقية حتى 3210 × 6000 مم'),
      t3('PVB and SGP lamination', 'PVB ve SGP laminasyon', 'تصفيح PVB وSGP'),
      t3('Double and triple insulated units', 'Çift ve üçlü ısıcam üniteleri', 'وحدات عازلة مزدوجة وثلاثية'),
      t3('Heat-soak testing to EN 14179', 'EN 14179’a göre heat-soak testi', 'اختبار النقع الحراري وفق EN 14179'),
    ],
  },
  {
    ...seedMeta('srv-processing'),
    slug: 'glass-cutting-and-processing',
    icon: 'scissors',
    order: 2,
    status: 'published',
    image: IMG.workshop,
    name: t3('Glass Cutting & Processing', 'Cam Kesim ve İşleme', 'قص الزجاج ومعالجته'),
    summary: t3(
      'CNC cutting, edging, drilling and notching with ±0.5 mm tolerance.',
      '±0,5 mm toleransla CNC kesim, rodaj, delme ve kertik açma.',
      'قص وتشطيب حواف وثقب وتجويف بتقنية CNC بدقة ±0.5 مم.',
    ),
    description: t3(
      'Automated cutting tables, CNC machining centres and waterjet cutting allow complex shapes, cut-outs and edge profiles. Ideal for fabricators, furniture makers and contractors who need processed glass ready to install.',
      'Otomatik kesim masaları, CNC işleme merkezleri ve su jeti kesim; karmaşık şekiller, oyuklar ve kenar profilleri sağlar. Montaja hazır işlenmiş cama ihtiyaç duyan imalatçılar, mobilyacılar ve müteahhitler için idealdir.',
      'تتيح طاولات القص الآلية ومراكز التشغيل CNC والقص بالماء أشكالًا معقدة وفتحات وملامح حواف. مثالية للمصنّعين وصانعي الأثاث والمقاولين الذين يحتاجون زجاجًا معالجًا جاهزًا للتركيب.',
    ),
    capabilities: [
      t3('CNC edging: flat, pencil, bevel, mitre', 'CNC rodaj: düz, yuvarlak, bizote, gönye', 'تشطيب حواف CNC: مستقيم، مدوّر، مشطوف، مائل'),
      t3('Waterjet shapes and cut-outs', 'Su jeti ile şekil ve oyuklar', 'أشكال وفتحات بالقص المائي'),
      t3('Drilling and hardware notches', 'Delme ve aksesuar kertikleri', 'ثقب وتجاويف للإكسسوارات'),
      t3('Sandblasting and digital printing', 'Kumlama ve dijital baskı', 'السفع الرملي والطباعة الرقمية'),
    ],
  },
  {
    ...seedMeta('srv-installation'),
    slug: 'installation',
    icon: 'hard-hat',
    order: 3,
    status: 'published',
    image: IMG.installer,
    name: t3('Installation', 'Montaj', 'التركيب'),
    summary: t3(
      'Certified in-house teams for residential, commercial and high-rise work.',
      'Konut, ticari ve yüksek yapılar için sertifikalı kendi montaj ekiplerimiz.',
      'فرق داخلية معتمدة للأعمال السكنية والتجارية والأبراج.',
    ),
    description: t3(
      'From shower enclosures to structural glass walls, our installers work to manufacturer guidelines and health and safety standards. Vacuum lifters, cranes and access equipment are managed by our own logistics team.',
      'Duşakabinlerden yapısal cam duvarlara kadar montajcılarımız üretici talimatlarına ve iş sağlığı ve güvenliği standartlarına göre çalışır. Vakum kaldırıcılar, vinçler ve erişim ekipmanları kendi lojistik ekibimizce yönetilir.',
      'من كبائن الاستحمام إلى الجدران الزجاجية الإنشائية، يعمل فنيّو التركيب لدينا وفق تعليمات المصنّعين ومعايير الصحة والسلامة. ويدير فريق الخدمات اللوجستية لدينا رافعات الشفط والرافعات ومعدات الوصول.',
    ),
    capabilities: [
      t3('Laser site survey and measurement', 'Lazerle keşif ve ölçüm', 'معاينة وقياس الموقع بالليزر'),
      t3('Structural and point-fixed glazing', 'Yapısal ve nokta tutucu cam montajı', 'تزجيج إنشائي ونقطي'),
      t3('Balustrades, partitions and showers', 'Korkuluk, bölme ve duşakabinler', 'الدرابزين والفواصل وكبائن الاستحمام'),
      t3('Aftercare and maintenance', 'Satış sonrası bakım', 'خدمة ما بعد البيع والصيانة'),
    ],
  },
  {
    ...seedMeta('srv-architectural'),
    slug: 'architectural-glass-solutions',
    icon: 'building',
    order: 4,
    status: 'published',
    image: IMG.glassAtrium,
    name: t3('Architectural Glass Solutions', 'Mimari Cam Çözümleri', 'حلول الزجاج المعماري'),
    summary: t3(
      'Facades, skylights, canopies and structural glass engineered per project.',
      'Projeye özel tasarlanan cepheler, ışıklıklar, sundurmalar ve yapısal cam.',
      'واجهات ومناور ومظلات وزجاج إنشائي مصمّم لكل مشروع.',
    ),
    description: t3(
      'We partner with architects and facade consultants from concept stage, providing glass build-ups, performance calculations, samples and mock-ups — then supply and install the complete system.',
      'Konsept aşamasından itibaren mimarlar ve cephe danışmanlarıyla birlikte çalışır; cam kompozisyonları, performans hesapları, numuneler ve maketler sunar — ardından sistemin tamamını tedarik edip monte ederiz.',
      'نتعاون مع المعماريين واستشاريي الواجهات منذ مرحلة الفكرة، فنقدّم تركيبات الزجاج وحسابات الأداء والعينات والنماذج — ثم نورّد النظام كاملًا ونركّبه.',
    ),
    capabilities: [
      t3('Glass build-up and performance calculations', 'Cam kompozisyonu ve performans hesapları', 'تركيبات الزجاج وحسابات الأداء'),
      t3('Structural glass fins and beams', 'Yapısal cam kanatlar ve kirişler', 'زعانف وعوارض زجاجية إنشائية'),
      t3('Skylights and walk-on glass', 'Işıklıklar ve üzerinde yürünebilen cam', 'المناور والأرضيات الزجاجية'),
      t3('Visual mock-ups and samples', 'Görsel maket ve numuneler', 'نماذج بصرية وعينات'),
    ],
  },
  {
    ...seedMeta('srv-consultation'),
    slug: 'technical-consultation',
    icon: 'compass',
    order: 5,
    status: 'published',
    image: IMG.drawing,
    name: t3('Technical Consultation', 'Teknik Danışmanlık', 'الاستشارات الفنية'),
    summary: t3(
      'Specification support, load calculations and compliance advice.',
      'Şartname desteği, yük hesapları ve mevzuat danışmanlığı.',
      'دعم المواصفات وحسابات الأحمال والمشورة في الامتثال.',
    ),
    description: t3(
      'Not sure which glass you need? Our engineers help you choose the right build-up for safety, thermal, acoustic and aesthetic requirements, and prepare the documentation your project needs for approval.',
      'Hangi cama ihtiyacınız olduğundan emin değil misiniz? Mühendislerimiz güvenlik, ısı, akustik ve estetik gereksinimler için doğru kompozisyonu seçmenize yardımcı olur ve projenizin onayı için gerekli belgeleri hazırlar.',
      'لست متأكدًا من نوع الزجاج الذي تحتاجه؟ يساعدك مهندسونا على اختيار التركيبة المناسبة لمتطلبات السلامة والعزل الحراري والصوتي والجمالية، ويُعدّون الوثائق التي يحتاجها مشروعك للموافقة.',
    ),
    capabilities: [
      t3('Glass thickness and load calculations', 'Cam kalınlığı ve yük hesapları', 'حسابات سماكة الزجاج والأحمال'),
      t3('Thermal and acoustic simulations', 'Isı ve akustik simülasyonlar', 'محاكاة حرارية وصوتية'),
      t3('Standards and code compliance', 'Standart ve yönetmelik uyumu', 'الامتثال للمعايير والأنظمة'),
      t3('Shop drawings and technical submittals', 'İmalat çizimleri ve teknik dosyalar', 'مخططات تنفيذية وملفات فنية'),
    ],
  },
]
