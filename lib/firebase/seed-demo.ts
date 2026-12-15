import {
  COLLECTIONS,
  DEFAULT_LEARNING_TRACKS,
  createDocument,
} from "@/lib/firebase/db"

export async function seedDemoData(): Promise<void> {
  const ops: Promise<unknown>[] = []

  // 1. Learning Tracks
  for (const track of DEFAULT_LEARNING_TRACKS) {
    ops.push(createDocument(COLLECTIONS.LEARNING_TRACKS, { ...track }, track.slug))
  }

  // 2. Lecturers
  const lecturers = [
    {
      id: "demo-lec-1",
      name: "د. عبد الله الشافعي",
      specialization: "الأدب العربي والبلاغة",
      bio: "أستاذ الأدب العربي والبيان القرآني، له عدة مؤلفات وشروح في الشعر العربي القديم.",
      email: "shafie@afras.com",
      phone: "+966 50 111 2233",
      photo_url: "",
      is_active: true,
    },
    {
      id: "demo-lec-2",
      name: "أ. سارة المنصور",
      specialization: "السرد والتاريخ الإسلامي",
      bio: "باحثة ومقدمة سلاسل قصصية وتربوية في التاريخ والحضارة.",
      email: "sara@afras.com",
      phone: "+966 55 444 5566",
      photo_url: "",
      is_active: true,
    },
    {
      id: "demo-lec-3",
      name: "د. محمد القحطاني",
      specialization: "الفكر والمعرفة المعاصرة",
      bio: "محاور ومشرف على الندوات الفكرية والحوارات المفتوحة.",
      email: "qahtani@afras.com",
      phone: "+966 54 777 8899",
      photo_url: "",
      is_active: true,
    },
  ]
  for (const lec of lecturers) {
    const { id, ...data } = lec
    ops.push(createDocument(COLLECTIONS.LECTURERS, data, id))
  }

  // 3. Zad Alrakb Courses & Lectures
  ops.push(
    createDocument(
      COLLECTIONS.ZAD_COURSES,
      {
        title: "مدخل إلى البلاغة العربية والبيان",
        description: "دورة تأسيسية شاملة في علوم المعاني والبيان والبديع مع تطبيقات من الشعر العربي.",
        lecturer_id: "demo-lec-1",
        is_published: true,
        is_featured: true,
      },
      "demo-course-1"
    ),
    createDocument(
      COLLECTIONS.ZAD_COURSES,
      {
        title: "مهارات القراءة المنهجية والتلخيص",
        description: "منهج عملي لبناء عادة القراءة المثمرة وتلخيص الكتب التراثية والمعاصرة.",
        lecturer_id: "demo-lec-3",
        is_published: false,
        is_featured: false,
      },
      "demo-course-2"
    ),
    createDocument(
      COLLECTIONS.ZAD_LECTURES,
      {
        title: "الدرس الأول: نشأة علم البلاغة ومفهوم الفصاحة",
        description: "تعريف الفصاحة والبلاغة والفرق بينهما في كلام العرب.",
        course_id: "demo-course-1",
        lecturer_id: "demo-lec-1",
        order_number: 1,
        duration_minutes: 35,
        video_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        audio_url: "https://example.com/audio/balagha-1.mp3",
        transcript: "بسم الله الرحمن الرحيم، نبدأ في هذا الدرس بالتعرف على نشأة علم البلاغة عند العرب...",
        is_published: true,
      },
      "demo-zlec-1"
    ),
    createDocument(
      COLLECTIONS.ZAD_LECTURES,
      {
        title: "الدرس الثاني: علم المعاني والخبر والإنشاء",
        description: "تقسيم الكلام إلى خبر وإنشاء وأغراضهما البلاغية.",
        course_id: "demo-course-1",
        lecturer_id: "demo-lec-1",
        order_number: 2,
        duration_minutes: 42,
        video_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        audio_url: null,
        transcript: "ينقسم الكلام عند البلاغيين إلى قسمين رئيسيين: الخبر والإنشاء...",
        is_published: true,
      },
      "demo-zlec-2"
    ),
    createDocument(
      COLLECTIONS.ZAD_LECTURES,
      {
        title: "الدرس الثالث: التشبيه وأركانه (مسودة)",
        description: "شرح أركان التشبيه الأربعة وأقسامه.",
        course_id: "demo-course-1",
        lecturer_id: "demo-lec-1",
        order_number: 3,
        duration_minutes: 28,
        video_url: null,
        audio_url: null,
        transcript: null,
        is_published: false,
      },
      "demo-zlec-3"
    )
  )

  // 4. Ajdal Meetings
  ops.push(
    createDocument(
      COLLECTIONS.AJDAL_MEETINGS,
      {
        title: "ندوة: اللغة العربية والهوية في العصر الرقمي",
        description: "لقاء حواري مفتوح يناقش تحديات المحتوى العربي الرقمي وسبل تطويره.",
        lecturer_id: "demo-lec-3",
        meeting_date: "2026-11-20T18:00:00Z",
        location: "الرياض - مركز أفراس الثقافي",
        moderator: "د. محمد القحطاني",
        participants: "د. عبد الله الشافعي، أ. سارة المنصور",
        video_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        audio_url: "https://example.com/audio/ajdal-1.mp3",
        transcript: "ملخص محاور الندوة: أولاً أهمية اللغة في تشكيل الوعي...",
        is_published: true,
        is_featured: true,
      },
      "demo-ajdal-1"
    ),
    createDocument(
      COLLECTIONS.AJDAL_MEETINGS,
      {
        title: "لقاء: صناعة المبادرات المعرفية الشبابية",
        description: "تجارب عملية في إدارة المشاريع الثقافية والتعليمية المستدامة.",
        lecturer_id: "demo-lec-2",
        meeting_date: "2026-12-05T19:30:00Z",
        location: "بث مباشر عن بُعد",
        moderator: "أ. سارة المنصور",
        participants: "فريق أفراس",
        video_url: null,
        audio_url: "https://example.com/audio/ajdal-2.mp3",
        transcript: null,
        is_published: true,
        is_featured: false,
      },
      "demo-ajdal-2"
    )
  )

  // 5. Mortajez Articles & Transcripts
  ops.push(
    createDocument(
      COLLECTIONS.MORTAJEZ_ARTICLES,
      {
        title: "جماليات الصورة الشعرية في الشعر الجاهلي",
        excerpt: "قراءة تحليلية في بناء الاستعارة والتشبيه لدى شعراء المعلقات.",
        content: "تُعد الصورة الشعرية في القصيدة الجاهلية مرآةً حية لبيئة الشاعر ووجدانه، حيث استطاع الشاعر القديم أن يصوغ من مفردات الصحراء لوحات فنية نابضة بالحياة...",
        category: "الأدب والنقد",
        tags: ["الشعر الجاهلي", "البلاغة", "المعلقات"],
        author_id: "demo-lec-1",
        is_published: true,
        is_featured: true,
      },
      "demo-art-1"
    ),
    createDocument(
      COLLECTIONS.MORTAJEZ_ARTICLES,
      {
        title: "كيف نبني مكتبة رقمية عربية موثوقة؟",
        excerpt: "معايير التحرير والتوثيق الرقمي في المنصات المعرفية الحديثة.",
        content: "تحتاج المشاريع المعرفية العربية اليوم إلى الجمع بين الرصانة العلمية وسهولة الوصول الرقمي...",
        category: "المعرفة الرقمية",
        tags: ["التوثيق", "المحتوى العربي"],
        author_id: "demo-lec-3",
        is_published: true,
        is_featured: false,
      },
      "demo-art-2"
    ),
    createDocument(
      COLLECTIONS.MORTAJEZ_TRANSCRIPTS,
      {
        title: "تفريغ محاضرة: منهجية دراسة المتون الأدبية",
        content: "النص الكامل المفرغ لمحاضرة منهجية دراسة المتون الأدبية مع الحواشي والتنبيهات...",
        file_url: "https://example.com/files/mutoon-transcript.pdf",
        file_type: "PDF",
        file_size_mb: 2.4,
        is_published: true,
        is_featured: false,
      },
      "demo-trans-1"
    )
  )

  // 6. Fateh Content
  ops.push(
    createDocument(
      COLLECTIONS.FATEH_CONTENT,
      {
        title: "سلسلة فاتح: قصص من تراث العلماء والرحالة",
        description: "سلسلة قصصية مشوقة تستعرض مواقف ملهمة من رحلات العلماء في طلب العلم.",
        content_type: "meeting",
        category: "السلاسل القصصية",
        lecturer_id: "demo-lec-2",
        meeting_date: "2026-11-12T17:00:00Z",
        location: "استوديو أفراس",
        video_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        audio_url: "https://example.com/audio/fateh-1.mp3",
        document_url: "https://example.com/docs/fateh-1.pdf",
        story_series_order: 1,
        story_series_part: "الحلقة الأولى",
        is_published: true,
        is_featured: true,
      },
      "demo-fateh-1"
    )
  )

  // 7. Special Diplomas & Lectures
  ops.push(
    createDocument(
      COLLECTIONS.SPECIAL_DIPLOMAS,
      {
        title: "دبلوم التحرير اللغوي وصناعة المحتوى",
        description: "برنامج تأهيلي متكامل يجمع بين القواعد النحوية ومهارات الصياغة والتحرير الصحفي والرقمي.",
        lecturer_id: "demo-lec-1",
        requirements: "إلمام أساسي بقواعد اللغة العربية.",
        certificate_template: "شهادة إتمام معتمدة من منصة أفراس",
        is_published: true,
        is_featured: true,
      },
      "demo-dip-1"
    ),
    createDocument(
      COLLECTIONS.SPECIAL_DIPLOMA_LECTURES,
      {
        title: "الوحدة الأولى: الأخطاء الشائعة في الكتابة المعاصرة",
        description: "رصد وتحليل أبرز الأخطاء الإملائية والنحوية في المقالات.",
        diploma_id: "demo-dip-1",
        lecturer_id: "demo-lec-1",
        order_number: 1,
        duration_minutes: 50,
        video_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        audio_url: null,
        transcript: "نستعرض في هذه الوحدة قائمة بأشهر الأخطاء الإملائية وطرق تصويبها...",
        is_published: true,
      },
      "demo-dlec-1"
    ),
    createDocument(
      COLLECTIONS.SPECIAL_DIPLOMA_LECTURES,
      {
        title: "الوحدة الثانية: علامات الترقيم وبناء الفقرة",
        description: "توظيف علامات الترقيم لتحسين وضوح المعنى وإيقاع النص.",
        diploma_id: "demo-dip-1",
        lecturer_id: "demo-lec-1",
        order_number: 2,
        duration_minutes: 40,
        video_url: null,
        audio_url: "https://example.com/audio/diploma-2.mp3",
        transcript: null,
        is_published: true,
      },
      "demo-dlec-2"
    )
  )

  // 8. Alsakb & Janah Track Content
  ops.push(
    createDocument(
      COLLECTIONS.TRACK_CONTENT,
      {
        track_slug: "alsakb",
        title: "مختارات السكب: روائع النثر العربي",
        description: "قراءات مختارة من أمهات كتب الأدب والنثر العربي مع تعليقات صوتية.",
        video_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        audio_url: "https://example.com/audio/alsakb-1.mp3",
        document_url: null,
        is_published: true,
      },
      "demo-alsakb-1"
    ),
    createDocument(
      COLLECTIONS.TRACK_CONTENT,
      {
        track_slug: "janah",
        title: "مبادرة جناح: ورشة الإلقاء والخطابة",
        description: "تدريبات عملية على مهارات الإلقاء المؤثر وبناء الثقة أمام الجمهور.",
        video_url: null,
        audio_url: null,
        document_url: "https://example.com/docs/janah-1.pdf",
        is_published: true,
      },
      "demo-janah-1"
    )
  )

  // 9. Media Library
  ops.push(
    createDocument(
      COLLECTIONS.MEDIA_LIBRARY,
      {
        title: "برومو التعريف بمنصة أفراس التعليمية",
        description: "فيديو تعريفي قصير يستعرض مسارات المنصة السبعة وأهدافها.",
        file_type: "video",
        media_type: "video",
        file_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        external_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        thumbnail_url: null,
        tags: ["أفراس", "تعريفي", "فيديو"],
        is_published: true,
        is_featured: true,
      },
      "demo-media-1"
    ),
    createDocument(
      COLLECTIONS.MEDIA_LIBRARY,
      {
        title: "دليل الخط العربي والهوية البصرية (PDF)",
        description: "ملف تعريفي بالهوية البصرية والألوان الرسمية لمسارات أفراس.",
        file_type: "document",
        media_type: "document",
        file_url: "https://example.com/docs/afras-brand.pdf",
        external_url: "https://example.com/docs/afras-brand.pdf",
        thumbnail_url: null,
        tags: ["الهوية", "تصميم", "PDF"],
        is_published: true,
        is_featured: false,
      },
      "demo-media-2"
    )
  )

  await Promise.all(ops)
}
