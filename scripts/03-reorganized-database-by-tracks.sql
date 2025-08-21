-- =====================================================
-- قاعدة بيانات أفراس منظمة حسب المسارات التعليمية
-- =====================================================

-- 1. جدول المسارات التعليمية (أساسي)
CREATE TABLE IF NOT EXISTS learning_tracks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    color VARCHAR(7) DEFAULT '#000000',
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. جدول المحاضرين (مشترك بين جميع المسارات)
CREATE TABLE IF NOT EXISTS lecturers (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    bio TEXT,
    specialization VARCHAR(200),
    email VARCHAR(255),
    phone VARCHAR(20),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. جدول المستخدمين الإداريين
CREATE TABLE IF NOT EXISTS admin_users (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    name VARCHAR(100),
    role VARCHAR(50) DEFAULT 'admin',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- مسار زاد الركب - الدورات والمحاضرات
-- =====================================================

-- 3.1 جدول دورات زاد الركب
CREATE TABLE IF NOT EXISTS zad_alrakb_courses (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    lecturer_id UUID REFERENCES lecturers(id) ON DELETE SET NULL,
    duration_hours INTEGER DEFAULT 0,
    is_published BOOLEAN DEFAULT false,
    is_featured BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3.2 جدول محاضرات زاد الركب
CREATE TABLE IF NOT EXISTS zad_alrakb_lectures (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    course_id UUID REFERENCES zad_alrakb_courses(id) ON DELETE CASCADE,
    order_number INTEGER DEFAULT 0,
    duration_minutes INTEGER DEFAULT 0,
    video_url TEXT,
    audio_url TEXT,
    transcript TEXT,
    is_published BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- مسار الأجدل - اللقاءات الصوتية والمرئية
-- =====================================================

-- 4.1 جدول لقاءات الأجدل
CREATE TABLE IF NOT EXISTS ajdal_meetings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    lecturer_id UUID REFERENCES lecturers(id) ON DELETE SET NULL,
    meeting_date TIMESTAMP WITH TIME ZONE,
    location VARCHAR(200),
    moderator VARCHAR(100),
    participants TEXT,
    video_url TEXT,
    audio_url TEXT,
    transcript TEXT,
    is_published BOOLEAN DEFAULT false,
    is_featured BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- مسار مجلة المرتجز - المقالات والتفريغات
-- =====================================================

-- 5.1 جدول مقالات المرتجز
CREATE TABLE IF NOT EXISTS mortajez_articles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    content TEXT,
    excerpt TEXT,
    category VARCHAR(100),
    tags TEXT[],
    author_id UUID REFERENCES lecturers(id) ON DELETE SET NULL,
    is_published BOOLEAN DEFAULT false,
    is_featured BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5.2 جدول تفريغات المرتجز
CREATE TABLE IF NOT EXISTS mortajez_transcripts (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    content TEXT,
    source_meeting_id UUID, -- يمكن أن يكون من أي مسار
    file_url TEXT,
    file_type VARCHAR(50),
    file_size_mb DECIMAL(10,2),
    is_published BOOLEAN DEFAULT false,
    is_featured BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- مسار فاتح - اللقاءات والسلاسل القصصية
-- =====================================================

-- 6.1 جدول محتوى فاتح
CREATE TABLE IF NOT EXISTS fateh_content (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    content_type VARCHAR(50) DEFAULT 'meeting', -- meeting, story_series
    category VARCHAR(100),
    lecturer_id UUID REFERENCES lecturers(id) ON DELETE SET NULL,
    meeting_date TIMESTAMP WITH TIME ZONE,
    video_url TEXT,
    audio_url TEXT,
    document_url TEXT,
    location VARCHAR(200),
    story_series_order INTEGER DEFAULT 0,
    story_series_part VARCHAR(100),
    is_published BOOLEAN DEFAULT false,
    is_featured BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- مسار الدبلومات الخاصة - الدورات المتخصصة
-- =====================================================

-- 7.1 جدول دبلومات خاصة
CREATE TABLE IF NOT EXISTS special_diplomas (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    lecturer_id UUID REFERENCES lecturers(id) ON DELETE SET NULL,
    duration_hours INTEGER DEFAULT 0,
    requirements TEXT,
    certificate_template TEXT,
    is_published BOOLEAN DEFAULT false,
    is_featured BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7.2 جدول محاضرات الدبلومات
CREATE TABLE IF NOT EXISTS special_diploma_lectures (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    diploma_id UUID REFERENCES special_diplomas(id) ON DELETE CASCADE,
    order_number INTEGER DEFAULT 0,
    duration_minutes INTEGER DEFAULT 0,
    video_url TEXT,
    audio_url TEXT,
    transcript TEXT,
    is_published BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- المكتبة الإعلامية المشتركة
-- =====================================================

-- 8. جدول المكتبة الإعلامية
CREATE TABLE IF NOT EXISTS media_library (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    file_url TEXT,
    file_type VARCHAR(50),
    file_size_mb DECIMAL(10,2),
    tags TEXT[],
    source_track VARCHAR(50), -- اسم المسار المصدر
    source_id UUID, -- معرف العنصر المصدر
    is_published BOOLEAN DEFAULT false,
    is_featured BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- إنشاء الفهارس لتحسين الأداء
-- =====================================================

-- فهارس المسارات التعليمية
CREATE INDEX IF NOT EXISTS idx_learning_tracks_active ON learning_tracks(is_active);
CREATE INDEX IF NOT EXISTS idx_learning_tracks_sort ON learning_tracks(sort_order);

-- فهارس المحاضرين
CREATE INDEX IF NOT EXISTS idx_lecturers_active ON lecturers(is_active);
CREATE INDEX IF NOT EXISTS idx_lecturers_name ON lecturers(name);

-- فهارس زاد الركب
CREATE INDEX IF NOT EXISTS idx_zad_courses_lecturer ON zad_alrakb_courses(lecturer_id);
CREATE INDEX IF NOT EXISTS idx_zad_courses_published ON zad_alrakb_courses(is_published);
CREATE INDEX IF NOT EXISTS idx_zad_lectures_course ON zad_alrakb_lectures(course_id);
CREATE INDEX IF NOT EXISTS idx_zad_lectures_order ON zad_alrakb_lectures(order_number);

-- فهارس الأجدل
CREATE INDEX IF NOT EXISTS idx_ajdal_lecturer ON ajdal_meetings(lecturer_id);
CREATE INDEX IF NOT EXISTS idx_ajdal_date ON ajdal_meetings(meeting_date);
CREATE INDEX IF NOT EXISTS idx_ajdal_published ON ajdal_meetings(is_published);

-- فهارس المرتجز
CREATE INDEX IF NOT EXISTS idx_mortajez_articles_author ON mortajez_articles(author_id);
CREATE INDEX IF NOT EXISTS idx_mortajez_articles_published ON mortajez_articles(is_published);
CREATE INDEX IF NOT EXISTS idx_mortajez_transcripts_published ON mortajez_transcripts(is_published);

-- فهارس فاتح
CREATE INDEX IF NOT EXISTS idx_fateh_type ON fateh_content(content_type);
CREATE INDEX IF NOT EXISTS idx_fateh_category ON fateh_content(category);
CREATE INDEX IF NOT EXISTS idx_fateh_lecturer ON fateh_content(lecturer_id);
CREATE INDEX IF NOT EXISTS idx_fateh_published ON fateh_content(is_published);

-- فهارس الدبلومات
CREATE INDEX IF NOT EXISTS idx_diplomas_lecturer ON special_diplomas(lecturer_id);
CREATE INDEX IF NOT EXISTS idx_diplomas_published ON special_diplomas(is_published);
CREATE INDEX IF NOT EXISTS idx_diploma_lectures_diploma ON special_diploma_lectures(diploma_id);

-- فهارس المكتبة الإعلامية
CREATE INDEX IF NOT EXISTS idx_media_source_track ON media_library(source_track);
CREATE INDEX IF NOT EXISTS idx_media_published ON media_library(is_published);
CREATE INDEX IF NOT EXISTS idx_media_featured ON media_library(is_featured);

-- =====================================================
-- إنشاء دالة تحديث updated_at
-- =====================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- =====================================================
-- إنشاء Triggers لتحديث updated_at
-- =====================================================

CREATE TRIGGER update_learning_tracks_updated_at BEFORE UPDATE ON learning_tracks FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_lecturers_updated_at BEFORE UPDATE ON lecturers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_admin_users_updated_at BEFORE UPDATE ON admin_users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- زاد الركب
CREATE TRIGGER update_zad_courses_updated_at BEFORE UPDATE ON zad_alrakb_courses FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_zad_lectures_updated_at BEFORE UPDATE ON zad_alrakb_lectures FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- الأجدل
CREATE TRIGGER update_ajdal_meetings_updated_at BEFORE UPDATE ON ajdal_meetings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- المرتجز
CREATE TRIGGER update_mortajez_articles_updated_at BEFORE UPDATE ON mortajez_articles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_mortajez_transcripts_updated_at BEFORE UPDATE ON mortajez_transcripts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- فاتح
CREATE TRIGGER update_fateh_content_updated_at BEFORE UPDATE ON fateh_content FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- الدبلومات
CREATE TRIGGER update_special_diplomas_updated_at BEFORE UPDATE ON special_diplomas FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_special_diploma_lectures_updated_at BEFORE UPDATE ON special_diploma_lectures FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- المكتبة الإعلامية
CREATE TRIGGER update_media_library_updated_at BEFORE UPDATE ON media_library FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- تم إنشاء قاعدة البيانات المنظمة حسب المسارات بنجاح
-- =====================================================
