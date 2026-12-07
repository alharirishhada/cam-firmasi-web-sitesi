import type { FaqItem } from '@/types'
import { t3 } from './helpers'

export const faqSeed: FaqItem[] = [
  {
    id: 'faq-1',
    group: 'products',
    question: t3(
      'What is the difference between tempered and laminated glass?',
      'Temperli cam ile lamine cam arasındaki fark nedir?',
      'ما الفرق بين الزجاج المقسّى والزجاج المصفّح؟',
    ),
    answer: t3(
      'Tempered glass is heat-treated to be four to five times stronger and breaks into small blunt pieces. Laminated glass bonds two or more panes with an interlayer, so fragments stay in place when broken. For overhead glazing and balustrades we usually combine both: tempered laminated glass.',
      'Temperli cam ısıl işlemle dört-beş kat dayanıklı hâle getirilir ve küçük, keskin olmayan parçalara ayrılır. Lamine cam iki veya daha fazla camı bir ara katmanla birleştirir; kırıldığında parçalar yerinde kalır. Tavan camları ve korkuluklarda genellikle ikisini birlikte kullanırız: temperli lamine cam.',
      'يُعالَج الزجاج المقسّى حراريًا ليصبح أقوى بأربع إلى خمس مرات ويتفتت إلى قطع صغيرة غير حادة. أما الزجاج المصفّح فيربط لوحين أو أكثر بطبقة وسيطة فتبقى الشظايا في مكانها عند الكسر. وللتزجيج العلوي والدرابزين نجمع عادةً بين الاثنين: زجاج مقسّى مصفّح.',
    ),
  },
  {
    id: 'faq-2',
    group: 'products',
    question: t3(
      'Can tempered glass be cut after production?',
      'Temperli cam üretimden sonra kesilebilir mi?',
      'هل يمكن قص الزجاج المقسّى بعد إنتاجه؟',
    ),
    answer: t3(
      'No. All cutting, drilling and edgework must be completed before tempering. That is why accurate measurements are essential — our surveyors can measure on site if needed.',
      'Hayır. Tüm kesim, delme ve kenar işlemleri temperlemeden önce yapılmalıdır. Bu nedenle doğru ölçü çok önemlidir — gerekirse keşif ekibimiz sahada ölçüm alır.',
      'لا. يجب إنجاز كل أعمال القص والثقب والحواف قبل التقسية. لذلك فإن دقة القياس ضرورية — ويمكن لمسّاحينا القياس في الموقع عند الحاجة.',
    ),
  },
  {
    id: 'faq-3',
    group: 'products',
    question: t3(
      'Which glass is best for thermal insulation?',
      'Isı yalıtımı için en iyi cam hangisidir?',
      'ما أفضل زجاج للعزل الحراري؟',
    ),
    answer: t3(
      'A double-glazed unit with a Low-E coating and argon fill achieves U-values around 1.0 W/m²K. For colder climates or passive-house targets, triple glazing reaches 0.5 – 0.7 W/m²K.',
      'Low-E kaplamalı ve argon dolgulu çift ısıcam ünitesi yaklaşık 1,0 W/m²K U değerine ulaşır. Daha soğuk iklimler veya pasif ev hedefleri için üçlü ısıcam 0,5 – 0,7 W/m²K değerlerine ulaşır.',
      'تحقق وحدة الزجاج المزدوج بطلاء Low-E وتعبئة الأرجون قيمة U تقارب 1.0 واط/م²كلفن. وللمناخات الأبرد أو أهداف البيوت السلبية يصل الزجاج الثلاثي إلى 0.5 – 0.7.',
    ),
  },
  {
    id: 'faq-4',
    group: 'orders',
    question: t3('How do I get a price?', 'Nasıl fiyat alabilirim?', 'كيف أحصل على السعر؟'),
    answer: t3(
      'Because every pane is produced to order, prices depend on dimensions, processing and quantity. Use our quote form or add products to your quote list — we reply with a detailed proposal within 48 hours.',
      'Her cam siparişe göre üretildiğinden fiyatlar ölçülere, işlemlere ve adede bağlıdır. Teklif formumuzu kullanın veya ürünleri teklif listenize ekleyin — 48 saat içinde ayrıntılı bir teklifle dönüyoruz.',
      'نظرًا لأن كل لوح يُنتج حسب الطلب، تعتمد الأسعار على المقاسات والمعالجة والكمية. استخدم نموذج طلب العرض أو أضف المنتجات إلى قائمتك — وسنرد بعرض مفصّل خلال 48 ساعة.',
    ),
  },
  {
    id: 'faq-5',
    group: 'orders',
    question: t3('What are your lead times?', 'Teslim süreleriniz nedir?', 'ما هي مدد التسليم لديكم؟'),
    answer: t3(
      'Standard tempered glass ships in 3 – 5 working days. Laminated and insulated units take 7 – 12 working days. Large architectural projects are scheduled individually.',
      'Standart temperli cam 3 – 5 iş gününde sevk edilir. Lamine ve ısıcam üniteler 7 – 12 iş günü sürer. Büyük mimari projeler ayrıca planlanır.',
      'يُشحن الزجاج المقسّى القياسي خلال 3 – 5 أيام عمل. وتستغرق الوحدات المصفّحة والعازلة 7 – 12 يوم عمل. أما المشاريع المعمارية الكبيرة فتُجدول بشكل منفصل.',
    ),
  },
  {
    id: 'faq-6',
    group: 'orders',
    question: t3(
      'Which files can I send with my request?',
      'Talebimle hangi dosyaları gönderebilirim?',
      'ما الملفات التي يمكنني إرسالها مع طلبي؟',
    ),
    answer: t3(
      'PDF, DWG and DXF drawings or photos (JPG, PNG) of the opening are all welcome. Even a hand sketch with dimensions helps our team prepare an accurate quote.',
      'PDF, DWG ve DXF çizimleri veya açıklığın fotoğrafları (JPG, PNG) kabul edilir. Ölçülü bir el çizimi bile ekibimizin doğru teklif hazırlamasına yardımcı olur.',
      'نرحّب بمخططات PDF وDWG وDXF أو صور الفتحة (JPG وPNG). وحتى الرسم اليدوي مع المقاسات يساعد فريقنا على إعداد عرض دقيق.',
    ),
  },
  {
    id: 'faq-7',
    group: 'installation',
    question: t3(
      'Do you install outside Istanbul?',
      'İstanbul dışında montaj yapıyor musunuz?',
      'هل تقومون بالتركيب خارج إسطنبول؟',
    ),
    answer: t3(
      'Yes. Our teams work throughout Türkiye, and we manage supply-and-install projects in the Gulf and Southeast Europe with local partners.',
      'Evet. Ekiplerimiz Türkiye genelinde çalışır; Körfez ve Güneydoğu Avrupa’daki tedarik ve montaj projelerini yerel iş ortaklarımızla yürütürüz.',
      'نعم. تعمل فرقنا في جميع أنحاء تركيا، وندير مشاريع التوريد والتركيب في الخليج وجنوب شرق أوروبا مع شركاء محليين.',
    ),
  },
  {
    id: 'faq-8',
    group: 'installation',
    question: t3(
      'How long does a shower enclosure installation take?',
      'Duşakabin montajı ne kadar sürer?',
      'كم يستغرق تركيب كابينة الاستحمام؟',
    ),
    answer: t3(
      'Most enclosures are installed in two to three hours. We measure after tiling is complete, and installation follows roughly one week later.',
      'Çoğu duşakabin iki-üç saatte monte edilir. Fayans işleri bittikten sonra ölçü alırız; montaj yaklaşık bir hafta sonra yapılır.',
      'تُركَّب معظم الكبائن خلال ساعتين إلى ثلاث ساعات. نأخذ القياسات بعد الانتهاء من التبليط، ويتم التركيب بعد نحو أسبوع.',
    ),
  },
  {
    id: 'faq-9',
    group: 'general',
    question: t3('Is there a warranty?', 'Garanti var mı?', 'هل يوجد ضمان؟'),
    answer: t3(
      'All glass products carry a 10-year warranty against manufacturing defects; insulated units are covered against seal failure. Hardware warranties follow the manufacturer, typically 5 – 10 years.',
      'Tüm cam ürünlerimiz üretim hatalarına karşı 10 yıl garantilidir; ısıcam üniteleri sızdırmazlık kaybına karşı da garanti kapsamındadır. Donanım garantileri üreticiye göre genellikle 5 – 10 yıldır.',
      'تحمل جميع منتجات الزجاج ضمانًا لمدة 10 سنوات ضد عيوب التصنيع، وتشمل الوحدات العازلة ضمانًا ضد فشل الإحكام. أما ضمان الإكسسوارات فيتبع المصنّع، وعادةً 5 – 10 سنوات.',
    ),
  },
  {
    id: 'faq-10',
    group: 'general',
    question: t3(
      'Can I visit your showroom?',
      'Showroomunuzu ziyaret edebilir miyim?',
      'هل يمكنني زيارة صالة العرض؟',
    ),
    answer: t3(
      'Of course. Our Tuzla showroom displays glass samples, finishes and hardware. We recommend booking an appointment so a specialist can prepare samples for your project.',
      'Elbette. Tuzla showroomumuzda cam numuneleri, yüzeyler ve donanımlar sergilenir. Bir uzmanın projeniz için numune hazırlayabilmesi için randevu almanızı öneririz.',
      'بالتأكيد. تعرض صالتنا في توزلا عينات الزجاج والتشطيبات والإكسسوارات. ننصح بحجز موعد ليُجهّز أحد المختصين عينات لمشروعك.',
    ),
  },
]
