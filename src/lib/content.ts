export type Lang = "en" | "ar";
export const tradeSlugs = [
  "ac-hvac",
  "electrical",
  "plumbing",
  "property-maintenance",
  "annual-maintenance",
];
export const taskSlugs = [
  ["servicing-repairs", "cooling-faults", "installation-inspections"],
  ["faults-repairs", "lighting", "installation-inspections"],
  ["leaks", "pipes-drainage", "water-supply"],
  ["building-repairs", "inspections", "preventive-care"],
];
export const sectorKeys = [
  "apartments",
  "hotels",
  "restaurants",
  "private-commercial",
];
export const contactEmail = "contact@baitalafnan.com";
export function copy(lang: Lang) {
  const ar = lang === "ar";
  const l = <T>(en: T, arabic: T) => (ar ? arabic : en);
  const services = l(
    [
      [
        "AC & HVAC",
        "Servicing, installation and repairs for your cooling systems.",
        "AC servicing and repairs",
        "Cooling system troubleshooting",
        "Installation and preventive inspections",
      ],
      [
        "Electrical",
        "Fault diagnosis, lighting and electrical installations.",
        "Electrical fault diagnosis and repair",
        "Lighting and fixture maintenance",
        "Installations and preventive inspections",
      ],
      [
        "Plumbing",
        "Leak repairs, drainage and water supply maintenance.",
        "Water leak repairs",
        "Pipe and drainage maintenance",
        "Water supply and sanitary installations",
      ],
      [
        "General Property Maintenance",
        "Inspections, building repairs and preventive maintenance.",
        "Residential and commercial repairs",
        "Property inspections",
        "Preventive care and technical support",
      ],
    ],
    [
      [
        "التكييف والتبريد",
        "صيانة وتركيب وإصلاح أنظمة التكييف.",
        "صيانة المكيفات وإصلاحها",
        "تشخيص أعطال التبريد",
        "التركيب والفحوصات الوقائية",
      ],
      [
        "الكهرباء",
        "تشخيص الأعطال وصيانة الإنارة والتركيبات الكهربائية.",
        "تشخيص وإصلاح الأعطال الكهربائية",
        "صيانة الإنارة والتجهيزات",
        "التركيبات والفحوصات الوقائية",
      ],
      [
        "السباكة",
        "إصلاح التسربات وصيانة الصرف وإمدادات المياه.",
        "معالجة تسربات المياه",
        "صيانة الأنابيب والصرف",
        "تركيب التجهيزات الصحية وشبكات المياه",
      ],
      [
        "الصيانة العامة للعقارات",
        "فحص المباني وإصلاحها وصيانتها بشكل وقائي.",
        "صيانة المباني السكنية والتجارية",
        "فحص العقارات",
        "الصيانة الوقائية والدعم الفني",
      ],
    ],
  );
  const industry = l(
    [
      [
        "Apartments",
        "Tell us whether the issue is inside a unit or in a shared area. Include access instructions so the team can coordinate with building management.",
      ],
      [
        "Hotels",
        "Identify the affected rooms or common areas and your preferred access times so maintenance can be planned around guests.",
      ],
      [
        "Restaurants",
        "Describe the fault, its impact on service and the periods when your team can provide access.",
      ],
      [
        "Individual & commercial properties",
        "From a single home to several premises, share the locations, systems and priorities that need attention.",
      ],
    ],
    [
      [
        "الشقق السكنية",
        "حدّد ما إذا كانت المشكلة داخل الشقة أو في منطقة مشتركة، وأضف تعليمات الدخول للتنسيق مع إدارة المبنى.",
      ],
      [
        "الفنادق",
        "حدّد الغرف أو المناطق المتأثرة والأوقات المناسبة للدخول حتى نراعي راحة النزلاء.",
      ],
      [
        "المطاعم",
        "اشرح العطل وتأثيره على العمل وحدّد الأوقات المناسبة لدخول فريق الصيانة.",
      ],
      [
        "العقارات الخاصة والتجارية",
        "شاركنا المواقع والأنظمة واحتياجات الصيانة لمنزلك أو منشآتك التجارية.",
      ],
    ],
  );
  const [request, proposal, svc, ind, about, projects, contact, amc, more] = l(
    [
      "Request a Service",
      "Request a Commercial Proposal",
      "Services",
      "Industries",
      "About",
      "Projects",
      "Contact",
      "Annual Maintenance Contracts",
      "Explore",
    ],
    [
      "طلب خدمة",
      "طلب عرض تجاري",
      "الخدمات",
      "القطاعات",
      "من نحن",
      "المشاريع",
      "تواصل معنا",
      "عقود الصيانة السنوية",
      "استكشف",
    ],
  );
  const emirates = l(
    [
      "Dubai",
      "Abu Dhabi",
      "Sharjah",
      "Ajman",
      "Ras Al Khaimah",
      "Fujairah",
      "Umm Al Quwain",
    ],
    [
      "دبي",
      "أبوظبي",
      "الشارقة",
      "عجمان",
      "رأس الخيمة",
      "الفجيرة",
      "أم القيوين",
    ],
  );
  let strengths = l(
    [
      [
        "Professional service",
        "Discuss the scope and quotation before work begins.",
      ],
      [
        "Technical expertise",
        "Bring cooling, electrical, plumbing and general repairs into one conversation.",
      ],
      [
        "Planned maintenance",
        "Match inspections and visits to the needs of your property.",
      ],
      [
        "Customer commitment",
        "Share access requirements and concerns directly with the team.",
      ],
    ],
    [
      ["خدمة احترافية", "ناقش نطاق العمل وعرض السعر قبل بدء التنفيذ."],
      [
        "خبرة فنية",
        "ناقش احتياجات التكييف والكهرباء والسباكة والإصلاحات العامة مع فريق واحد.",
      ],
      ["صيانة مخططة", "حدّد الفحوصات والزيارات وفق احتياجات عقارك."],
      ["الاهتمام بالعملاء", "شارك متطلبات الدخول وملاحظاتك مباشرة مع الفريق."],
    ],
  );
  const steps = l(
    [
      ["Understand", "Tell us what needs attention and where."],
      [
        "Assess",
        "We review your request, arrange an inspection if needed and prepare a quote.",
      ],
      [
        "Execute",
        "After your approval, we agree on a time and carry out the work.",
      ],
      [
        "Follow Up",
        "Review the work and discuss any further care your property needs.",
      ],
    ],
    [
      ["نفهم", "أخبرنا بما يحتاج إلى صيانة وموقع العقار."],
      ["نقيّم", "نراجع الطلب وننسّق للفحص عند الحاجة ونعدّ عرض السعر."],
      ["ننفّذ", "بعد موافقتك نحدّد الموعد وننفّذ العمل."],
      ["نتابع", "راجع العمل وناقش أي احتياجات إضافية لعقارك."],
    ],
  );
  let faq = l(
    [
      [
        "Is my appointment confirmed when I submit a request?",
        "No. The team reviews the details and contacts you to discuss availability. Work is scheduled after the quotation is approved.",
      ],
      [
        "Which areas do you cover?",
        "Select any of the seven emirates when you enquire. The team will confirm availability for your area and service.",
      ],
      [
        "Can I request a quote for multiple properties?",
        "Yes. Choose a commercial proposal and list your locations and the services needed at each property.",
      ],
      [
        "What does an annual contract include?",
        "Coverage is agreed for each property. It may include planned visits, inspections and technical support. Tell us which systems you want covered.",
      ],
    ],
    [
      [
        "هل يتم تأكيد الموعد بمجرد تقديم الطلب؟",
        "لا، يراجع الفريق التفاصيل ويتواصل معك لمناقشة التوفر. يُحدّد الموعد بعد الموافقة على عرض السعر.",
      ],
      [
        "ما المناطق التي تشملها الخدمة؟",
        "يمكنك اختيار أي إمارة من الإمارات السبع وسيتأكد الفريق من توفر الخدمة في منطقتك.",
      ],
      [
        "هل يمكن طلب عرض لعدة عقارات؟",
        "نعم، اختر طلب عرض تجاري وأدرج المواقع والخدمات المطلوبة في كل عقار.",
      ],
      [
        "ماذا يشمل عقد الصيانة السنوي؟",
        "يُتفق على التغطية لكل عقار وقد تشمل الزيارات المخططة والفحوصات والدعم الفني.",
      ],
    ],
  );
  const summaries = l(
    [
      "Get help with weak cooling, AC repairs or a new installation.",
      "Request help with faulty lighting, power issues or new fittings.",
      "Arrange repairs for leaking pipes, blocked drains or water supply issues.",
      "Plan a property inspection, building repairs or routine upkeep.",
    ],
    [
      "اطلب المساعدة لمعالجة ضعف التبريد أو إصلاح المكيّف أو تركيب جهاز جديد.",
      "اطلب المساعدة في أعطال الإنارة أو مشاكل الكهرباء أو تركيب تجهيزات جديدة.",
      "اطلب إصلاح تسربات الأنابيب أو انسداد المصارف أو مشاكل إمدادات المياه.",
      "خطّط لفحص العقار أو إصلاح المبنى أو إجراء الصيانة الدورية.",
    ],
  );
  return {
    l,
    ar,
    services,
    industry,
    request,
    proposal,
    svc,
    ind,
    about,
    projects,
    contact,
    amc,
    emirates,
    strengths,
    steps,
    faq,
    summaries,
  };
}
