import os
import sys
from datetime import datetime
import gspread
from google.oauth2.service_account import Credentials

SPREADSHEET_ID = '12i6aYTfTqXyCTYwOw4PvlWLmQcuJdSExI6_5B9p5zN0'
CREDENTIALS_FILE = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'ga-credentials.json')

CATEGORIES = [
    {
        "category": "👦 АНГЛІЙСЬКА ДЛЯ ДІТЕЙ (English for Children)",
        "items": [
            {
                "id": "eng-child/quiz-plan",
                "product": "Англійська для дітей",
                "audience": "Батьки дітей 4–17 років",
                "url": "https://lp.justschool.me/eng-child/quiz-plan/?leadType=english-for-children",
                "lead_type": "english-for-children",
                "description": "13-кроковий квіз-план з динамічною персоналізацією за іменем дитини, вибором статі, віку, рівня знань, мети та інтенсивності занять.",
                "analytics": "GA4: quiz_step_reach, form_success\nFB Pixel: Lead, Purchase\nCRM: qa, utm_subject=Child"
            },
            {
                "id": "eng-child/quiz-bo-v1",
                "product": "Англійська для дітей",
                "audience": "Батьки дітей шкільного віку",
                "url": "https://lp.justschool.me/eng-child/quiz-bo-v1/?leadType=english-for-children",
                "lead_type": "english-for-children",
                "description": "13-кроковий класичний квіз з виявленням шкільних труднощів, мовного бар'єру та підбором викладача.",
                "analytics": "GA4: quiz_step_reach, form_success\nFB Pixel: Lead"
            },
            {
                "id": "eng-child/quiz-bo-v1-white",
                "product": "Англійська для дітей",
                "audience": "Батьки дітей (A/B тест)",
                "url": "https://lp.justschool.me/eng-child/quiz-bo-v1-white/?leadType=english-for-children",
                "lead_type": "english-for-children",
                "description": "Світла колірна варіація квізу quiz-bo-v1 для спліт-тестування візуалу та конверсії.",
                "analytics": "GA4: quiz_step_reach, form_success\nFB Pixel: Lead"
            },
            {
                "id": "eng-child/quiz-bo-v2",
                "product": "Англійська для дітей",
                "audience": "Батьки дітей 5–17 років (JustSchool Design System)",
                "url": "https://lp.justschool.me/eng-child/quiz-bo-v2/?leadType=english-for-children",
                "lead_type": "english-for-children",
                "description": "Оновлений 13-кроковий квіз у фірмовій дизайн-системі JustSchool з екранами переваг, статистики, порівняння, вибором інтересів та PDF-подарунком.",
                "analytics": "GTM: quiz_step_reach, form_success\nFB Pixel: PageView, Lead, Purchase\nGoogle Ads: AW-11192598375\nCRM: /api/submit"
            },
            {
                "id": "eng-child/lp-js-child",
                "product": "Англійська для дітей",
                "audience": "Батьки школярів",
                "url": "https://lp.justschool.me/eng-child/lp-js-child/?leadType=english-for-children",
                "lead_type": "english-for-children",
                "description": "Швидкий квіз-лендинг із фокусом на подолання мовного бар'єру та підвищення оцінок у школі.",
                "analytics": "GA4: quiz_step_reach, form_success\nFB Pixel: Lead"
            },
            {
                "id": "eng-child/season-90",
                "product": "🎬 Мамо, не пропусти! (90 днів клубів)",
                "audience": "Батьки дітей (відео-креатив)",
                "url": "https://lp.justschool.me/eng-child/season-90/?leadType=english-for-children",
                "lead_type": "english-for-children",
                "description": "Подарунковий квіз «90 днів розмовних клубів безкоштовно» під відео-креатив. Також доступний короткий аліас /season.",
                "analytics": "GTM: GTM-P6BDRT25 (quiz_step_reach, season_complete, form_success)\nFB Pixel: 9067851526565677\nCRM: /api/submit"
            }
        ]
    },
    {
        "category": "💻 ПРОГРАМУВАННЯ ДЛЯ ДІТЕЙ (Programming for Children)",
        "items": [
            {
                "id": "prog/quiz-plan",
                "product": "Програмування для дітей",
                "audience": "Батьки дітей 6–17 років (Roblox, Python, Сайти, Game Design)",
                "url": "https://lp.justschool.me/prog/quiz-plan/?leadType=programming-for-children",
                "lead_type": "programming-for-children",
                "description": "10-кроковий тест із реальними MP4 відео-прев'ю робіт учнів, підбором курсу (Scratch, Roblox, Python, Web) та персоналізацією плану.",
                "analytics": "GA4: quiz_step_reach, form_success\nFB Pixel: Lead, Purchase\nCRM: qa, utm_subject=programming"
            }
        ]
    },
    {
        "category": "👨‍💼 АНГЛІЙСЬКА ДЛЯ ДОРОСЛИХ (English for Adults)",
        "items": [
            {
                "id": "eng-adult/adults-offer",
                "product": "Англійська для дорослих: 1-й урок 0 грн",
                "audience": "Дорослі студенти (18+), універсальний під усі креативи",
                "url": "https://lp.justschool.me/eng-adult/adults-offer/?leadType=english-for-adults",
                "lead_type": "english-for-adults",
                "description": "Офер від 86 грн/урок (при 4 заняттях на тиждень) з інтерактивним вибором днів та пробним уроком 0 грн. Також доступний короткий аліас /adults.",
                "analytics": "GTM: GTM-P6BDRT25 (quiz_step_reach, days_selected, form_success)\nFB Pixel: 9067851526565677\nCRM: /api/submit"
            },
            {
                "id": "eng-adult/email-winter",
                "product": "✉️ Один пункт зі списку на 2026 (Email-реактивація)",
                "audience": "База повторних лідів (email-розсилка base_winter)",
                "url": "https://lp.justschool.me/eng-adult/email-winter/?leadType=english-for-adults",
                "lead_type": "english-for-adults",
                "description": "Покрокове продовження email-розсилки з інтерактивним чеклистом, відкриттям подарунка та записом на 50-хв пробний урок. Також доступний короткий аліас /email.",
                "analytics": "GTM: GTM-P6BDRT25 (email_landing_view, quiz_step_reach, checklist_tick, gift_open, form_success)\nFB Pixel: 9067851526565677\nCRM: /api/submit"
            },
            {
                "id": "eng-adult/new-year-3",
                "product": "🎅 Подарунки від Діда Мороза (3 подарунки, до −50%)",
                "audience": "Дорослі (18+) та батьки дітей (4–17)",
                "url": "https://lp.justschool.me/eng-adult/new-year-3/?leadType=english-for-adults",
                "lead_type": "english-for-adults / english-for-children",
                "description": "Новорічна воронка з 3 подарунками в мішку (знижка до -50%, пробний урок, розмовні клуби), V2 та V1. Короткі аліаси: /new-year-3, /new-year-3-v1 (та /eng-adult/new-year-3-v1/).",
                "analytics": "GTM: GTM-P6BDRT25 (quiz_step_reach, form_success)\nFB Pixel: 9067851526565677\nCRM: /api/submit"
            },
            {
                "id": "eng-adult/new-year",
                "product": "🎅 Подарунки від Діда Мороза (4 подарунки, до −50%)",
                "audience": "Дорослі (18+) та батьки дітей (4–17)",
                "url": "https://lp.justschool.me/eng-adult/new-year/?leadType=english-for-adults",
                "lead_type": "english-for-adults / english-for-children",
                "description": "Новорічна воронка з 4 подарунками в мішку (знижка до -50%, пробний урок, розмовні клуби, 200 фраз), V2 та V1. Короткі аліаси: /new-year, /new-year-v1 (та /eng-adult/new-year-v1/).",
                "analytics": "GTM: GTM-P6BDRT25 (quiz_step_reach, form_success)\nFB Pixel: 9067851526565677\nCRM: /api/submit"
            },
            {
                "id": "eng-adult/private-club",
                "product": "🔐 Клуб JustSchool. Вхід за паролем",
                "audience": "Дорослі (18+) та батьки дітей (4–17)",
                "url": "https://lp.justschool.me/eng-adult/private-club/?leadType=english-for-adults",
                "lead_type": "english-for-adults / english-for-children",
                "description": "Гейміфікований квіз із фейс-контролем та збором пароля HELLO для персональної пропозиції, V2 та V1. Короткі аліаси: /club, /club-v1 (та /eng-adult/private-club-v1/).",
                "analytics": "GTM: GTM-P6BDRT25 (quiz_step_reach, password_complete, form_success)\nFB Pixel: 9067851526565677\nCRM: /api/submit"
            },
            {
                "id": "eng-adult/fluent-city",
                "product": "🎮 FLUENT CITY. Місія: заговорити",
                "audience": "Дорослі (18+) та батьки дітей (4–17)",
                "url": "https://lp.justschool.me/eng-adult/fluent-city/?leadType=english-for-adults",
                "lead_type": "english-for-adults / english-for-children",
                "description": "Ігровий квіз із 5 місій зі збором бонусів для обміну на подарунки, V2 та V1. Короткі аліаси: /fluent-city, /fluent-city-v1 (та /eng-adult/fluent-city-v1/).",
                "analytics": "GTM: GTM-P6BDRT25 (quiz_step_reach, form_success)\nFB Pixel: 9067851526565677\nCRM: /api/submit"
            },
            {
                "id": "eng-adult/black-friday-50",
                "product": "🖤 Black Friday: до −50% (від 1 670 грн/міс)",
                "audience": "Дорослі (18+) та батьки дітей (4–17)",
                "url": "https://lp.justschool.me/eng-adult/black-friday-50/?leadType=english-for-adults",
                "lead_type": "english-for-adults / english-for-children",
                "description": "Акційний квіз із персональним планом та знижкою до -50% (від 1 670 грн/міс), V2 та V1. Короткі аліаси: /black-friday-50, /black-friday-50-v1 (та /eng-adult/black-friday-50-v1/).",
                "analytics": "GTM: GTM-P6BDRT25 (quiz_step_reach, form_success)\nFB Pixel: 9067851526565677\nCRM: /api/submit"
            },
            {
                "id": "eng-adult/black-friday",
                "product": "🖤 Black Friday: Рік англійської (1 670 грн/міс)",
                "audience": "Дорослі (18+) та батьки дітей (4–17 років)",
                "url": "https://lp.justschool.me/eng-adult/black-friday/?leadType=english-for-adults",
                "lead_type": "english-for-adults / english-for-children",
                "description": "Спеціальна Black Friday воронка за емейл-розсилкою JustSchool: 48 уроків (1 670 грн/міс) + рік розмовних клубів у подарунок (вигода 26 000+ грн), V2 та V1. Короткі аліаси: /black-friday, /bf, /bf-v1 (та /eng-adult/black-friday-v1/).",
                "analytics": "GA4: quiz_step_reach, form_success\nFB Pixel: 9067851526565677\nGTM: GTM-P6BDRT25\nCRM: Creatio, Supabase, NocoDB"
            },
            {
                "id": "eng-adult/b2b_evo",
                "product": "B2B Англійська: EVO",
                "audience": "Співробітники холдингу EVO",
                "url": "https://lp.justschool.me/eng-adult/b2b_evo/?leadType=english-for-adults",
                "lead_type": "english-for-adults-b2b",
                "description": "Корпоративний квіз JustSchool × EVO для співробітників холдингу без створення угод у Creatio, збереження в Google Sheets. Також доступний короткий аліас /b2b_evo.",
                "analytics": "GTM: GTM-P6BDRT25 (quiz_step_reach, form_success)\nFB Pixel: 9067851526565677\nCRM: Google Sheets (EVO)"
            },
            {
                "id": "eng-adult/b2b_kyivstar",
                "product": "B2B Англійська: Київстар",
                "audience": "Співробітники компанії Київстар",
                "url": "https://lp.justschool.me/eng-adult/b2b_kyivstar/?leadType=english-for-adults",
                "lead_type": "english-for-adults-b2b",
                "description": "Корпоративний квіз JustSchool × Київстар для співробітників без створення угод у Creatio, збереження у вкладку 'Київстар' Google Таблиці. Також доступний короткий аліас /b2b_kyivstar.",
                "analytics": "GTM: GTM-P6BDRT25 (quiz_step_reach, form_success)\nFB Pixel: 9067851526565677\nCRM: Google Sheets (Київстар)"
            },
            {
                "id": "eng-adult/b2b_ukrsib",
                "product": "B2B Англійська: UKRSIBBANK",
                "audience": "Співробітники UKRSIBBANK BNP Paribas Group",
                "url": "https://lp.justschool.me/eng-adult/b2b_ukrsib/?leadType=english-for-adults",
                "lead_type": "english-for-adults-b2b",
                "description": "Спеціальний корпоративний квіз для співробітників UKRSIBBANK BNP Paribas: визначення рівня, цілей, інтенсивності, викладача та графіка занять із збереженням в Excel/Google Sheets.",
                "analytics": "GA4: quiz_step_reach, form_success\nFB Pixel: Lead, Purchase\nCRM: NocoDB (Excel), Google Sheets, eSputnik"
            },
            {
                "id": "eng-adult/b2b_metinvest",
                "product": "B2B Англійська: Метінвест",
                "audience": "Співробітники компанії Метінвест",
                "url": "https://lp.justschool.me/eng-adult/b2b_metinvest/?leadType=english-for-adults",
                "lead_type": "english-for-adults-b2b",
                "description": "Корпоративний квіз JustSchool × Метінвест: визначення рівня, цілей, інтенсивності занять без переходу в онбординг, збереження у вкладку 'Метінвест' Google Таблиці.",
                "analytics": "FB Pixel: Lead, Purchase\nGTM: GTM-P6BDRT25\nCRM: Google Sheets (Метінвест)"
            },
            {
                "id": "eng-adult/b2b_brsm",
                "product": "B2B Англійська: БРСМ-Нафта",
                "audience": "Співробітники мережі АЗК БРСМ-Нафта",
                "url": "https://lp.justschool.me/eng-adult/b2b_brsm/?leadType=english-for-adults",
                "lead_type": "english-for-adults-b2b",
                "description": "Корпоративний квіз JustSchool × БРСМ-Нафта: фірмовий янтарно-чорний дизайн, опитування без редіректу в онбординг, збереження у вкладку 'БРСМ-Нафта' Google Таблиці. Також доступний короткий аліас /b2b_brsm.",
                "analytics": "FB Pixel: Lead, Purchase\nGTM: GTM-P6BDRT25\nCRM: Google Sheets (БРСМ-Нафта)"
            },
            {
                "id": "b2b_calc",
                "product": "B2B HR-Калькулятор рутини",
                "audience": "HRD, HR Generalist, People Partner, CEO, COO",
                "url": "https://lp.justschool.me/b2b_calc",
                "lead_type": "b2b-corporate",
                "description": "Інтерактивний HR-калькулятор рутини за ТЗ: визначення масштабу компанії, 12 запитань по HR-рутині, динамічний підрахунок втрачених годин та бюджету щомісяця, розподіл на Червону/Жовту/Зелену зони, топ-5 вузьких місць і форма запису на демо B2B-кабінету JustSchool.",
                "analytics": "GTM: GTM-P6BDRT25 (quiz_step_reach, form_success, cta_click)\nFB Pixel: 9067851526565677 (PageView, Lead)\nCRM: Supabase, NocoDB, Google Sheets"
            },
            {
                "id": "eng-adult/lp_test1",
                "product": "Англійська для дорослих (LP Test 1)",
                "audience": "Дорослі студенти (18+)",
                "url": "https://lp.justschool.me/eng-adult/lp_test1/?leadType=english-for-adults",
                "lead_type": "english-for-adults",
                "description": "Новий презентаційний лендинг за офіційною JustSchool Design System: Hero з персоналізованою формою та гарантіями, блок довіри з метриками, 4 переваги, дорожня карта уроку, викладачі з реальними відгуками, FAQ та плаваючий закріплений бар.",
                "analytics": "GA4: form_success, cta_click, faq_toggle\nFB Pixel: Lead, Purchase\nGTM: GTM-P6BDRT25"
            },
            {
                "id": "eng-adult/main_page_copy",
                "product": "Головний лендинг (Design System)",
                "audience": "Усі вікові групи (дорослі, діти, підлітки)",
                "url": "https://lp.justschool.me/eng-adult/main_page_copy/?leadType=english-for-adults",
                "lead_type": "english-for-adults",
                "description": "Сучасний лендинг за скріншотом та JustSchool Design System: Hero з плаваючими метриками, стрічка переваг, курси для всіх вікових груп, відгуки та модальна лід-форма.",
                "analytics": "GA4: form_success\nFB Pixel: Lead, Purchase\nCRM: qa, utm_subject=English"
            },
            {
                "id": "eng-adult/quiz-plan-v2",
                "product": "Англійська для дорослих (Design System v2)",
                "audience": "Дорослі студенти (18+)",
                "url": "https://lp.justschool.me/eng-adult/quiz-plan-v2/?leadType=english-for-adults",
                "lead_type": "english-for-adults",
                "description": "Новий дизайн за JustSchool Design System: 13-кроковий квіз-план з фірмовими шейпами, оновленою типографікою Montserrat, матрицею слів A1–C1 та безкоштовним пробним уроком.",
                "analytics": "GA4: quiz_step_reach, form_success\nFB Pixel: Lead, Purchase\nCRM: qa, utm_subject=English"
            },
            {
                "id": "eng-adult/quiz-plan",
                "product": "Англійська для дорослих",
                "audience": "Дорослі студенти (18+)",
                "url": "https://lp.justschool.me/eng-adult/quiz-plan/?leadType=english-for-adults",
                "lead_type": "english-for-adults",
                "description": "12-кроковий квіз-план з інтерактивним тестом слів на матриці, оцінкою рівня знань, мети (робота, подорожі, переїзд) та графіка занять.",
                "analytics": "GA4: quiz_step_reach, form_success\nFB Pixel: Lead, Purchase\nCRM: qa, utm_subject=English"
            },
            {
                "id": "eng-adult/120-days",
                "product": "Англійська для дорослих",
                "audience": "Дорослі (інтенсивний курс)",
                "url": "https://lp.justschool.me/eng-adult/120-days/?leadType=english-for-adults",
                "lead_type": "english-for-adults",
                "description": "Промо-лендинг флагманської програми «Англійська за 120 днів» з формою швидкої заявки.",
                "analytics": "GA4: form_success\nFB Pixel: Lead"
            },
            {
                "id": "eng-adult/lp-check-up",
                "product": "",
                "audience": "",
                "url": "",
                "lead_type": "",
                "description": "",
                "analytics": "",
                "skip_updated_at": True
            },
            {
                "id": "eng-adult/lp-check-up-dark",
                "product": "",
                "audience": "",
                "url": "",
                "lead_type": "",
                "description": "",
                "analytics": "",
                "skip_updated_at": True
            },
            {
                "id": "eng-adult/lp-reviews",
                "product": "",
                "audience": "",
                "url": "",
                "lead_type": "",
                "description": "",
                "analytics": "",
                "skip_updated_at": True
            },
            {
                "id": "eng-adult/lp-js-adult",
                "product": "",
                "audience": "",
                "url": "",
                "lead_type": "",
                "description": "",
                "analytics": "",
                "skip_updated_at": True
            },
            {
                "id": "eng-adult/lp1",
                "product": "",
                "audience": "",
                "url": "",
                "lead_type": "",
                "description": "",
                "analytics": "",
                "skip_updated_at": True
            },
            {
                "id": "eng-adult/lp1-tg",
                "product": "",
                "audience": "",
                "url": "",
                "lead_type": "",
                "description": "",
                "analytics": "",
                "skip_updated_at": True
            },
            {
                "id": "eng-adult/lp_pains",
                "product": "Англійська для дорослих",
                "audience": "Аудиторія з мовними бар'єрами",
                "url": "https://lp.justschool.me/eng-adult/lp_pains/?leadType=english-for-adults",
                "lead_type": "english-for-adults",
                "description": "Глибокий 22-кроковий квіз, що детально розбирає та закриває ключові страхи учнів.",
                "analytics": "GA4: quiz_step_reach, form_success\nFB Pixel: Lead"
            },
            {
                "id": "eng-adult/main",
                "product": "",
                "audience": "",
                "url": "",
                "lead_type": "",
                "description": "",
                "analytics": "",
                "skip_updated_at": True
            }
        ]
    },
    {
        "category": "🎁 БЕЗКОШТОВНІ ПРОДУКТИ / СПЕЦПРОЄКТИ / ЛІД-МАГНІТИ",
        "items": [
            {
                "id": "blogger/halloween",
                "product": "🎃 Хелловін Sale до -50% (Блогери & Платний трафік)",
                "audience": "Трафік від інфлюенсерів, блогерів та платний трафік (дорослі, діти, підлітки)",
                "url": "https://lp.justschool.me/blogger",
                "lead_type": "english-for-adults / english-for-children / programming-for-children / math-for-children",
                "description": "Хелловінська інтерактивна мультинаправлена воронка за SMM-креативом (казан із зіллям, привиди, кажани) зі знижкою до -50% на всі курси (англійська для дорослих/дітей, програмування, математика). Автоматичний редірект в онбординг, GTM, FB Pixel.",
                "analytics": "GTM: GTM-P6BDRT25 (quiz_step_reach, form_success)\nFB Pixel: 9067851526565677 (PageView, Lead, Purchase)\nCRM: /api/submit -> n8n -> Onboarding"
            },
            {
                "id": "blogger/lp1",
                "product": "Англійська (Блогери)",
                "audience": "Трафік від інфлюенсерів",
                "url": "https://lp.justschool.me/blogger/lp1/?leadType=english-for-adults",
                "lead_type": "english-for-adults",
                "description": "Спеціальний квіз-лендинг під блогерські інтеграції та промокоди.",
                "analytics": "GA4: quiz_step_reach, form_success\nFB Pixel: Lead"
            },
            {
                "id": "free-products/astro-english",
                "product": "Гейміфікація / Промо",
                "audience": "Широка розважальна аудиторія",
                "url": "https://lp.justschool.me/free-products/astro-english/?leadType=english-for-adults",
                "lead_type": "english-for-adults",
                "description": "Інтерактивний астрологічний квіз «Астро-Англійська» (гороскоп + підбір формату навчання).",
                "analytics": "GA4, FB Pixel: Lead"
            },
            {
                "id": "free-products/combo-lead-magnit",
                "product": "",
                "audience": "",
                "url": "",
                "lead_type": "",
                "description": "",
                "analytics": "",
                "skip_updated_at": True
            }
        ]
    },
    {
        "category": "💼 РЕКРУТИНГ ТА ВАКАНСІЇ (Recruitment)",
        "items": [
            {
                "id": "job_justtech",
                "product": "JustTech: Робота в чатах зі смартфона",
                "audience": "Кандидати на вакансію чат-менеджера (16–35 років)",
                "url": "https://lp.justschool.me/job_justtech",
                "lead_type": "job_justtech",
                "description": "Онбординг-воронка для пошуку кандидатів у команду чат-підтримки зі смартфона. Інтеграція з окремою Google Таблицею та Facebook Pixel.",
                "analytics": "FB Pixel: 9067851526565677 (Lead, Purchase)\nCRM: Google Sheets, NocoDB"
            }
        ]
    }
]

def sync():
    scopes = ['https://www.googleapis.com/auth/spreadsheets', 'https://www.googleapis.com/auth/drive']
    creds = Credentials.from_service_account_file(CREDENTIALS_FILE, scopes=scopes)
    gc = gspread.authorize(creds)
    sh = gc.open_by_key(SPREADSHEET_ID)
    ws = sh.worksheet('Лист1')
    
    # Clear sheet
    ws.clear()
    
    headers = [
        "Назва / ID воронки",
        "Продукт / Напрямок",
        "Цільова аудиторія",
        "URL лендингу",
        "leadType (CRM тег)",
        "Опис та механіка воронки",
        "Аналітика та трекінг",
        "Останнє оновлення"
    ]
    
    rows = [headers]
    category_row_indices = []
    
    updated_at = datetime.now().strftime("%Y-%m-%d %H:%M")
    
    for cat in CATEGORIES:
        category_row_indices.append(len(rows) + 1)
        rows.append([cat["category"], "", "", "", "", "", "", ""])
        for item in cat["items"]:
            rows.append([
                item["id"],
                item["product"],
                item["audience"],
                item["url"],
                item["lead_type"],
                item["description"],
                item["analytics"],
                "" if item.get("skip_updated_at") else updated_at
            ])
        rows.append(["", "", "", "", "", "", "", ""]) # Spacer
        
    ws.update(rows, 'A1')
    
    # Apply formatting
    sheet_id = ws.id
    
    requests = [
        # Format Header Row
        {
            "repeatCell": {
                "range": {
                    "sheetId": sheet_id,
                    "startRowIndex": 0,
                    "endRowIndex": 1,
                    "startColumnIndex": 0,
                    "endColumnIndex": 8
                },
                "cell": {
                    "userEnteredFormat": {
                        "backgroundColor": {"red": 0.15, "green": 0.15, "blue": 0.25},
                        "textFormat": {"bold": True, "foregroundColor": {"red": 1, "green": 1, "blue": 1}, "fontSize": 10},
                        "horizontalAlignment": "CENTER",
                        "verticalAlignment": "MIDDLE",
                        "wrapStrategy": "WRAP"
                    }
                },
                "fields": "userEnteredFormat(backgroundColor,textFormat,horizontalAlignment,verticalAlignment,wrapStrategy)"
            }
        },
        # Freeze Top Header Row
        {
            "updateSheetProperties": {
                "properties": {
                    "sheetId": sheet_id,
                    "gridProperties": {
                        "frozenRowCount": 1
                    }
                },
                "fields": "gridProperties.frozenRowCount"
            }
        }
    ]
    
    # Format Category Rows
    for r_idx in category_row_indices:
        requests.append({
            "repeatCell": {
                "range": {
                    "sheetId": sheet_id,
                    "startRowIndex": r_idx - 1,
                    "endRowIndex": r_idx,
                    "startColumnIndex": 0,
                    "endColumnIndex": 8
                },
                "cell": {
                    "userEnteredFormat": {
                        "backgroundColor": {"red": 0.93, "green": 0.94, "blue": 0.98},
                        "textFormat": {"bold": True, "foregroundColor": {"red": 0.2, "green": 0.2, "blue": 0.5}, "fontSize": 11},
                        "verticalAlignment": "MIDDLE"
                    }
                },
                "fields": "userEnteredFormat(backgroundColor,textFormat,verticalAlignment)"
            }
        })
        # Merge category header cells across columns
        requests.append({
            "mergeCells": {
                "range": {
                    "sheetId": sheet_id,
                    "startRowIndex": r_idx - 1,
                    "endRowIndex": r_idx,
                    "startColumnIndex": 0,
                    "endColumnIndex": 8
                },
                "mergeType": "MERGE_ALL"
            }
        })

    # Set column widths
    col_widths = [180, 160, 200, 360, 180, 320, 220, 130]
    for col_idx, width in enumerate(col_widths):
        requests.append({
            "updateDimensionProperties": {
                "range": {
                    "sheetId": sheet_id,
                    "dimension": "COLUMNS",
                    "startIndex": col_idx,
                    "endIndex": col_idx + 1
                },
                "properties": {
                    "pixelSize": width
                },
                "fields": "pixelSize"
            }
        })

    sh.batch_update({"requests": requests})
    print("SUCCESS: Google Sheet updated and styled successfully!")

if __name__ == "__main__":
    sync()
