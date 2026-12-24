import { copy, type Lang } from "./content";
export function catalogueData(lang: Lang) {
  const { l } = copy(lang);
  return l(
    [
      [
        [
          "If your AC struggles to cool a room, makes a new sound or needs routine servicing, tell us which unit is affected.",
          "The team reviews the symptoms and checks the affected unit if a visit is needed. We distinguish routine servicing from repairs and agree on the work before scheduling it.",
          "The location and number of units, the symptoms and when you last had them serviced.",
        ],
        [
          "For uneven temperatures, weak airflow or cooling that comes and goes.",
          "We compare the rooms affected and when the problem occurs. An inspection can help identify whether one unit or a shared cooling system needs attention.",
          "Which rooms feel warmer, when the problem began and whether other units still cool normally.",
        ],
        [
          "For a new AC installation or a planned inspection of an existing cooling system.",
          "We review the space, the intended unit location and access. For an inspection, we agree which units to check and discuss any recommended follow-up work.",
          "Whether this is a new installation or an existing system, the number of rooms and any building access rules.",
        ],
      ],
      [
        [
          "For intermittent power, a circuit that keeps cutting out or a fitting that has stopped working.",
          "We establish which rooms and fixtures are affected. A technician can inspect the relevant circuit and identify what needs repair before the work is agreed.",
          "Where you noticed the problem, when it occurs and what else is affected. No testing is required from you.",
        ],
        [
          "For faulty lights, flickering fixtures and lighting maintenance in homes, corridors or commercial spaces.",
          "The team reviews the affected fittings and checks whether the issue is local to a fixture or part of a wider electrical fault. We discuss suitable repair or replacement work.",
          "The number and type of fixtures, where they are installed and any access restrictions.",
        ],
        [
          "For new electrical installations or preventive inspections of existing systems.",
          "We review the proposed installation or inspection area, check access and discuss any work that could interrupt normal use of the property.",
          "What you need installed or checked, the location and suitable access times.",
        ],
      ],
      [
        [
          "For water dripping from a fitting, damp areas near a pipe or recurring leaks.",
          "We review where water appears and inspect the affected fittings or pipework if needed. The team discusses access and the proposed repair before work starts.",
          "Where the leak is visible, whether it is continuous and any shared areas affected.",
        ],
        [
          "For slow drainage, recurring blockages and maintenance of pipework.",
          "We check whether the issue affects a single fixture or several drains, then agree which accessible sections need inspection or maintenance.",
          "Which drains are affected, how long the problem has lasted and whether it has happened before.",
        ],
        [
          "For water supply problems or installation and maintenance of sanitary fittings.",
          "We clarify the affected outlets and existing connections, then discuss the scope and any access or interruption the work may require.",
          "The rooms and fixtures involved, whether you need repair or installation and any access arrangements.",
        ],
      ],
      [
        [
          "For building repairs in homes, apartments, common areas and business premises.",
          "We review the affected areas with you, group related tasks and identify any work that needs a closer inspection before scheduling.",
          "A list of repairs by room or area, the property type and who can provide access.",
        ],
        [
          "For owners or managers who want to identify maintenance needs across a property.",
          "We agree which spaces and systems to review. After the visit, we discuss the observations, priorities and any repairs to consider separately.",
          "Areas to include, known issues, access times and any spaces that are occupied.",
        ],
        [
          "For recurring issues and maintenance tasks you want to plan ahead.",
          "We review your priorities and previous issues, then discuss which checks could be planned together and whether ongoing maintenance would suit the property.",
          "A list of systems, past problems, preferred visiting times and any recurring requirements.",
        ],
      ],
      [
        [
          "An annual maintenance contract brings agreed inspections, preventive work and technical support into one plan for your property.",
          "We review the properties, systems and priorities with you. We then discuss coverage, visit frequency, access, exclusions and renewal terms before you approve an agreement.",
          "Property locations, the systems to cover, previous maintenance issues and any operating hours we should work around.",
        ],
      ],
    ],
    [
      [
        [
          "إذا كان التبريد ضعيفاً أو لاحظت صوتاً غير معتاد أو احتجت إلى صيانة دورية، أخبرنا عن الوحدة المعنية.",
          "نراجع الأعراض ونفحص المكيّف عند الحاجة ونوضّح الفرق بين الصيانة الدورية والإصلاح المطلوب قبل تحديد الموعد.",
          "موقع المكيّفات وعددها والأعراض وتاريخ آخر صيانة إن أمكن.",
        ],
        [
          "لمشاكل تفاوت درجات الحرارة أو ضعف تدفق الهواء أو انقطاع التبريد بشكل متكرر.",
          "نراجع الغرف المتأثرة وأوقات ظهور العطل. يساعد الفحص في تحديد ما إذا كان الخلل في وحدة واحدة أو في نظام مشترك.",
          "الغرف الأكثر حرارة وتاريخ بدء المشكلة وأداء بقية المكيّفات.",
        ],
        [
          "لتركيب مكيّف جديد أو إجراء فحص وقائي لنظام التكييف الحالي.",
          "نراجع المساحة وموقع الوحدة وسهولة الوصول إليها. وعند الفحص نتفق على الوحدات المطلوبة ونناقش أعمال المتابعة المقترحة.",
          "نوع الطلب وعدد الغرف وأي تعليمات للدخول إلى المبنى.",
        ],
      ],
      [
        [
          "لانقطاع الكهرباء المتكرر أو تعطل أحد التجهيزات الكهربائية.",
          "نحدّد الغرف والتجهيزات المتأثرة، ويمكن للفني فحص الدائرة المعنية لتحديد الإصلاح المطلوب قبل الاتفاق على التنفيذ.",
          "مكان العطل وأوقات حدوثه والأجهزة المتأثرة. لا يلزمك إجراء أي اختبارات.",
        ],
        [
          "للإضاءة المتقطعة وصيانة وحدات الإنارة في المنازل والممرات والمنشآت التجارية.",
          "نراجع التجهيزات ونفحص ما إذا كان العطل في وحدة الإنارة أو في الدائرة الكهربائية ثم نناقش الإصلاح أو الاستبدال.",
          "عدد وحدات الإنارة ونوعها ومواقعها وأي قيود على الوصول إليها.",
        ],
        [
          "للتركيبات الكهربائية الجديدة أو الفحوصات الوقائية للأنظمة القائمة.",
          "نراجع موقع التركيب أو الفحص ونناقش إمكانية الوصول وأي أعمال قد تؤثر في استخدام العقار.",
          "ما ترغب بتركيبه أو فحصه والموقع وأوقات الدخول المناسبة.",
        ],
      ],
      [
        [
          "لتسرّب المياه من التجهيزات أو ظهور رطوبة قرب الأنابيب أو تكرار التسربات.",
          "نراجع مكان ظهور المياه ونفحص التوصيلات والأنابيب عند الحاجة. نناقش الوصول إلى موقع العطل وطريقة الإصلاح قبل البدء.",
          "مكان التسرب ومدى استمراره وأي مناطق مشتركة متأثرة.",
        ],
        [
          "لبطء تصريف المياه والانسدادات المتكررة وصيانة الأنابيب.",
          "نتحقق مما إذا كانت المشكلة في مصرف واحد أو أكثر ثم نحدّد الأجزاء التي تحتاج إلى فحص أو صيانة.",
          "المصارف المتأثرة ومدة المشكلة وما إذا كانت قد تكررت سابقاً.",
        ],
        [
          "لمشاكل إمدادات المياه أو تركيب التجهيزات الصحية وصيانتها.",
          "نحدّد المخارج والوصلات المعنية ونناقش نطاق العمل ومتطلبات الدخول وأي انقطاع محتمل أثناء التنفيذ.",
          "الغرف والتجهيزات المطلوبة ونوع العمل وترتيبات الدخول.",
        ],
      ],
      [
        [
          "لإصلاحات المباني في المنازل والشقق والمناطق المشتركة والمنشآت التجارية.",
          "نراجع المناطق المتأثرة معك ونجمع المهام ذات الصلة ونحدّد ما يحتاج إلى فحص إضافي قبل تحديد الموعد.",
          "قائمة الإصلاحات حسب الغرفة ونوع العقار والشخص المسؤول عن الدخول.",
        ],
        [
          "للملاك والمديرين الراغبين في تحديد احتياجات صيانة العقار.",
          "نتفق على المساحات والأنظمة التي يشملها الفحص. بعد الزيارة نناقش الملاحظات والأولويات والإصلاحات الممكنة.",
          "المناطق المطلوبة والمشاكل المعروفة وأوقات الدخول والمساحات المشغولة.",
        ],
        [
          "للمشاكل المتكررة وأعمال الصيانة التي ترغب في التخطيط لها مسبقاً.",
          "نراجع أولوياتك والأعطال السابقة ونناقش الفحوصات التي يمكن جمعها ومدى ملاءمة الصيانة الدورية لعقارك.",
          "الأنظمة والمشاكل السابقة وأوقات الزيارة المناسبة والاحتياجات المتكررة.",
        ],
      ],
      [
        [
          "يجمع عقد الصيانة السنوي الفحوصات والأعمال الوقائية والدعم الفني المتفق عليه ضمن خطة واحدة لعقارك.",
          "نراجع العقارات والأنظمة والأولويات معك ثم نناقش التغطية ودورية الزيارات والدخول والاستثناءات والتجديد قبل اعتماد الاتفاقية.",
          "مواقع العقارات والأنظمة المطلوبة والأعطال السابقة وأوقات العمل التي ينبغي مراعاتها.",
        ],
      ],
    ],
  );
}
