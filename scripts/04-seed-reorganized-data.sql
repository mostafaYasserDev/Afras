-- =====================================================
-- ملء البيانات الأساسية للقاعدة المنظمة حسب المسارات (بدون تحديد UUID يدوي)
-- =====================================================

-- 1. إدخال المسارات التعليمية (UUID يتم إنشاؤه تلقائياً)
INSERT INTO learning_tracks (name, description, color, sort_order) VALUES
    ('زاد الركب', 'مسار الدورات والمحاضرات المتقدمة', '#1e40af', 1),
    ('الأجدل', 'مسار اللقاءات الصوتية والمرئية', '#059669', 2),
    ('السكب', 'مسار مغلق حالياً', '#00441f', 3),
    ('مجلة المرتجز', 'مقالات وتفريغات في ملفات PDF وصور', '#58595b', 4),
    ('فاتح', 'لقاءات وسلاسل قصصية مع تصنيفات', '#625ac4', 5),
    ('جناح', 'مسار مغلق حالياً', '#229799', 6),
    ('الدبلومات الخاصة', 'دبلومات متخصصة في مجالات مختلفة', '#8B5CF6', 7);

-- 2. إدخال محاضرين تجريبيين (UUID يتم إنشاؤه تلقائياً)
INSERT INTO lecturers (name, bio, specialization, email, phone) VALUES
    ('د. أحمد محمد', 'أستاذ في الدراسات الإسلامية', 'الفقه الإسلامي', 'ahmed@example.com', '+966501234567'),
    ('د. فاطمة علي', 'أستاذة في الأدب العربي', 'الأدب العربي', 'fatima@example.com', '+966507654321'),
    ('د. محمد حسن', 'أستاذ في التاريخ الإسلامي', 'التاريخ الإسلامي', 'mohammed@example.com', '+966509876543'),
    ('د. عائشة أحمد', 'أستاذة في علوم القرآن', 'علوم القرآن', 'aisha@example.com', '+966501112223');

-- =====================================================
-- مسار زاد الركب - الدورات والمحاضرات
-- =====================================================

-- 3. إدخال دورات زاد الركب (ربط بالمحاضر عبر البريد الإلكتروني)
INSERT INTO zad_alrakb_courses (title, description, lecturer_id, duration_hours, is_published, is_featured) VALUES
    ('أصول الفقه الإسلامي', 'دورة شاملة في أصول الفقه', (SELECT id FROM lecturers WHERE email='ahmed@example.com' LIMIT 1), 24, true, true),
    ('الأدب العربي في العصر العباسي', 'دراسة الأدب العربي في العصر العباسي', (SELECT id FROM lecturers WHERE email='fatima@example.com' LIMIT 1), 20, true, false),
    ('تاريخ الدولة العثمانية', 'تاريخ الدولة العثمانية من النشأة إلى السقوط', (SELECT id FROM lecturers WHERE email='mohammed@example.com' LIMIT 1), 18, true, false);

-- 4. إدخال محاضرات زاد الركب (ربط بالدورة عبر العنوان)
INSERT INTO zad_alrakb_lectures (title, description, course_id, order_number, duration_minutes, video_url, audio_url, is_published) VALUES
    ('مقدمة في أصول الفقه', 'مقدمة شاملة في علم أصول الفقه', (SELECT id FROM zad_alrakb_courses WHERE title='أصول الفقه الإسلامي' LIMIT 1), 1, 90, 'https://example.com/video1.mp4', 'https://example.com/audio1.mp3', true),
    ('أدلة الأحكام', 'شرح أدلة الأحكام في الفقه الإسلامي', (SELECT id FROM zad_alrakb_courses WHERE title='أصول الفقه الإسلامي' LIMIT 1), 2, 90, 'https://example.com/video2.mp4', 'https://example.com/audio2.mp3', true),
    ('مقدمة في الأدب العباسي', 'مقدمة في الأدب العربي في العصر العباسي', (SELECT id FROM zad_alrakb_courses WHERE title='الأدب العربي في العصر العباسي' LIMIT 1), 1, 90, 'https://example.com/video3.mp4', 'https://example.com/audio3.mp3', true);

-- =====================================================
-- مسار الأجدل - اللقاءات الصوتية والمرئية
-- =====================================================

-- 5. إدخال لقاءات الأجدل (ربط بالمحاضر عبر البريد الإلكتروني)
INSERT INTO ajdal_meetings (title, description, lecturer_id, meeting_date, location, moderator, participants, video_url, audio_url, is_published, is_featured) VALUES
    ('لقاء حول التربية الإسلامية', 'لقاء شامل حول التربية الإسلامية وأساليبها', (SELECT id FROM lecturers WHERE email='ahmed@example.com' LIMIT 1), NOW() + INTERVAL '1 day', 'القاعة الرئيسية', 'د. أحمد محمد', 'مجموعة من المعلمين والمربين', 'https://example.com/dialogue1.mp4', 'https://example.com/dialogue1.mp3', true, true),
    ('حوار حول الأدب المعاصر', 'حوار حول الأدب العربي المعاصر وتحدياته', (SELECT id FROM lecturers WHERE email='fatima@example.com' LIMIT 1), NOW() + INTERVAL '2 days', 'القاعة الصوتية', 'د. فاطمة علي', 'مجموعة من الأدباء والنقاد', 'https://example.com/dialogue2.mp4', 'https://example.com/dialogue2.mp3', true, false);

-- =====================================================
-- مسار مجلة المرتجز - المقالات والتفريغات
-- =====================================================

-- 6. إدخال مقالات المرتجز (ربط بالمؤلف عبر البريد الإلكتروني)
INSERT INTO mortajez_articles (title, content, excerpt, category, tags, author_id, is_published, is_featured) VALUES
    ('أهمية دراسة الفقه الإسلامي', 'محتوى المقال حول أهمية دراسة الفقه الإسلامي...', 'مقال يتحدث عن أهمية دراسة الفقه الإسلامي في العصر الحديث', 'الفقه الإسلامي', ARRAY['فقه', 'إسلام', 'دراسة'], (SELECT id FROM lecturers WHERE email='ahmed@example.com' LIMIT 1), true, true),
    ('الأدب العربي وأثره في الحضارة', 'محتوى المقال حول الأدب العربي وأثره في الحضارة...', 'مقال يتحدث عن تأثير الأدب العربي في الحضارة العالمية', 'الأدب العربي', ARRAY['أدب', 'عربي', 'حضارة'], (SELECT id FROM lecturers WHERE email='fatima@example.com' LIMIT 1), true, false);

-- 7. إدخال تفريغات المرتجز
INSERT INTO mortajez_transcripts (title, content, file_url, file_type, file_size_mb, is_published, is_featured) VALUES
    ('تفريغ لقاء التربية الإسلامية', 'تفريغ كامل للقاء حول التربية الإسلامية...', 'https://example.com/transcript1.pdf', 'pdf', 2.5, true, true),
    ('تفريغ حوار الأدب المعاصر', 'تفريغ كامل لحوار حول الأدب المعاصر...', 'https://example.com/transcript2.pdf', 'pdf', 1.8, true, false);

-- =====================================================
-- مسار فاتح - اللقاءات والسلاسل القصصية
-- =====================================================

-- 8. إدخال محتوى فاتح (ربط بالمحاضر عبر البريد الإلكتروني)
INSERT INTO fateh_content (title, description, content_type, category, lecturer_id, meeting_date, video_url, audio_url, location, is_published, is_featured) VALUES
    ('لقاء حول القصص الدينية في التراث الإسلامي', 'لقاء شامل حول القصص الدينية وأهميتها في التراث الإسلامي', 'meeting', 'القصص الدينية', (SELECT id FROM lecturers WHERE email='ahmed@example.com' LIMIT 1), NOW() + INTERVAL '3 days', 'https://example.com/fateh1.mp4', 'https://example.com/fateh1.mp3', 'القاعة الصوتية', true, true),
    ('قصة النبي يوسف عليه السلام', 'سلسلة قصصية حول قصة النبي يوسف عليه السلام', 'story_series', 'قصص الأنبياء', (SELECT id FROM lecturers WHERE email='fatima@example.com' LIMIT 1), NULL, 'https://example.com/fateh2.mp4', 'https://example.com/fateh2.mp3', NULL, true, false);

-- =====================================================
-- مسار الدبلومات الخاصة
-- =====================================================

-- 9. إدخال دبلومات خاصة (ربط بالمحاضر عبر البريد الإلكتروني)
INSERT INTO special_diplomas (title, description, lecturer_id, duration_hours, requirements, is_published, is_featured) VALUES
    ('دبلوم في الدراسات الإسلامية المتقدمة', 'دبلوم شامل في الدراسات الإسلامية', (SELECT id FROM lecturers WHERE email='ahmed@example.com' LIMIT 1), 120, 'شهادة جامعية في الدراسات الإسلامية', true, true),
    ('دبلوم في الأدب العربي المعاصر', 'دبلوم متخصص في الأدب العربي', (SELECT id FROM lecturers WHERE email='fatima@example.com' LIMIT 1), 100, 'خلفية في الأدب العربي', true, false);

-- 10. إدخال محاضرات الدبلومات (ربط بالدبلوم عبر العنوان)
INSERT INTO special_diploma_lectures (title, description, diploma_id, order_number, duration_minutes, video_url, audio_url, is_published) VALUES
    ('مقدمة في الدراسات الإسلامية', 'مقدمة شاملة في الدراسات الإسلامية', (SELECT id FROM special_diplomas WHERE title='دبلوم في الدراسات الإسلامية المتقدمة' LIMIT 1), 1, 90, 'https://example.com/diploma1.mp4', 'https://example.com/diploma1.mp3', true),
    ('أساسيات الأدب العربي', 'أساسيات دراسة الأدب العربي', (SELECT id FROM special_diplomas WHERE title='دبلوم في الأدب العربي المعاصر' LIMIT 1), 1, 90, 'https://example.com/diploma2.mp4', 'https://example.com/diploma2.mp3', true);

-- =====================================================
-- المكتبة الإعلامية المشتركة
-- =====================================================

-- 11. إدخال ملفات إعلامية (ربط بالعنصر المصدر عبر العنوان)
INSERT INTO media_library (title, description, file_url, file_type, file_size_mb, tags, source_track, source_id, is_published, is_featured) VALUES
    ('ملف PDF حول الفقه الإسلامي', 'ملف PDF شامل حول الفقه الإسلامي', 'https://example.com/fiqh.pdf', 'pdf', 2.5, ARRAY['فقه', 'إسلام', 'PDF'], 'زاد الركب', (SELECT id FROM zad_alrakb_courses WHERE title='أصول الفقه الإسلامي' LIMIT 1), true, true),
    ('صورة توضيحية للأدب العربي', 'صورة توضيحية لمفاهيم الأدب العربي', 'https://example.com/literature.jpg', 'image', 1.2, ARRAY['أدب', 'عربي', 'صورة'], 'مجلة المرتجز', (SELECT id FROM mortajez_articles WHERE title='أهمية دراسة الفقه الإسلامي' LIMIT 1), true, false);

-- =====================================================
-- تم ملء البيانات الأساسية بنجاح
-- =====================================================
