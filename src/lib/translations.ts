// Bilingual dictionary (Bangla default + English). Flat keys, t(key) lookup.
export type Lang = "bn" | "en";

type Dict = Record<string, string>;

export const translations: Record<Lang, Dict> = {
  bn: {
    // brand / common
    "app.name": "স্মার্ট এডু ম্যানেজার",
    "common.loading": "লোড হচ্ছে...",
    "common.getStarted": "শুরু করুন",
    "common.learnMore": "বিস্তারিত জানুন",
    "common.submit": "জমা দিন",
    "common.cancel": "বাতিল",
    "common.next": "পরবর্তী",
    "common.back": "পূর্ববর্তী",
    "common.finish": "সম্পন্ন করুন",
    "common.viewAll": "সব দেখুন",
    "common.optional": "ঐচ্ছিক",

    // nav
    "nav.home": "হোম",
    "nav.about": "পরিচিতি",
    "nav.courses": "কোর্স",
    "nav.facilities": "সুবিধাসমূহ",
    "nav.teachers": "শিক্ষকবৃন্দ",
    "nav.notices": "নোটিশ",
    "nav.gallery": "গ্যালারি",
    "nav.contact": "যোগাযোগ",
    "nav.studentLogin": "শিক্ষার্থী লগইন",
    "nav.guardianLogin": "অভিভাবক লগইন",
    "nav.login": "লগইন",
    "nav.dashboard": "ড্যাশবোর্ড",
    "nav.admission": "অনলাইন ভর্তি",

    // hero
    "hero.badge": "ভর্তি চলছে · শিক্ষাবর্ষ",
    "hero.title": "শিক্ষার আলোয় গড়ি আগামীর প্রজন্ম",
    "hero.subtitle": "আধুনিক শিক্ষা ব্যবস্থাপনা, দক্ষ শিক্ষকমণ্ডলী এবং সুশৃঙ্খল পরিবেশে আপনার সন্তানের উজ্জ্বল ভবিষ্যৎ নিশ্চিত করুন।",
    "hero.ctaAdmission": "অনলাইনে ভর্তির আবেদন",
    "hero.ctaResult": "ফলাফল দেখুন",
    "hero.stat.students": "শিক্ষার্থী",
    "hero.stat.teachers": "শিক্ষক",
    "hero.stat.passRate": "পাসের হার",
    "hero.stat.years": "বছরের অভিজ্ঞতা",

    // admission open
    "admissionOpen.title": "ভর্তি চলছে",
    "admissionOpen.subtitle": "সীমিত আসন — আজই আবেদন করুন এবং আপনার সন্তানের ভবিষ্যৎ সুরক্ষিত করুন।",
    "admissionOpen.cta": "এখনই আবেদন করুন",

    // about
    "about.tag": "আমাদের পরিচিতি",
    "about.title": "একটি ঐতিহ্যবাহী শিক্ষা প্রতিষ্ঠান",
    "about.body": "আমরা মানসম্মত শিক্ষা, নৈতিক মূল্যবোধ এবং আধুনিক প্রযুক্তির সমন্বয়ে প্রতিটি শিক্ষার্থীকে যোগ্য নাগরিক হিসেবে গড়ে তুলতে প্রতিশ্রুতিবদ্ধ। আমাদের অভিজ্ঞ শিক্ষকমণ্ডলী ও সুশৃঙ্খল পরিবেশ শিক্ষার্থীদের সর্বোচ্চ সাফল্যে পৌঁছাতে সহায়তা করে।",

    // why choose
    "why.tag": "কেন আমরা",
    "why.title": "কেন আমাদের প্রতিষ্ঠান বেছে নেবেন",
    "why.1.title": "অভিজ্ঞ শিক্ষকমণ্ডলী",
    "why.1.body": "দক্ষ ও নিবেদিতপ্রাণ শিক্ষকদের মাধ্যমে মানসম্মত পাঠদান।",
    "why.2.title": "আধুনিক পাঠ্যক্রম",
    "why.2.body": "যুগোপযোগী ও বিজ্ঞানভিত্তিক পাঠ্যক্রম ও সহশিক্ষা কার্যক্রম।",
    "why.3.title": "ডিজিটাল ব্যবস্থাপনা",
    "why.3.body": "ফলাফল, উপস্থিতি ও ফি — সবকিছু অনলাইনে অভিভাবকের হাতের মুঠোয়।",
    "why.4.title": "নিরাপদ পরিবেশ",
    "why.4.body": "সিসিটিভি নিরাপত্তা ও শৃঙ্খলাপূর্ণ শিক্ষার পরিবেশ।",

    // courses
    "courses.tag": "শ্রেণি ও বিভাগ",
    "courses.title": "আমাদের কোর্স ও শ্রেণিসমূহ",
    "courses.subtitle": "প্রতিটি স্তরে মানসম্মত শিক্ষার নিশ্চয়তা।",

    // facilities
    "facilities.tag": "সুযোগ-সুবিধা",
    "facilities.title": "আধুনিক সুযোগ-সুবিধা",

    // teachers
    "teachers.tag": "আমাদের শিক্ষকবৃন্দ",
    "teachers.title": "অভিজ্ঞ ও নিবেদিতপ্রাণ শিক্ষকমণ্ডলী",

    // success
    "success.tag": "শিক্ষার্থীদের সাফল্য",
    "success.title": "আমাদের গর্ব, আমাদের শিক্ষার্থীরা",

    // notices
    "notices.tag": "নোটিশ বোর্ড",
    "notices.title": "সর্বশেষ নোটিশ ও ঘোষণা",
    "notices.empty": "এই মুহূর্তে কোনো নোটিশ নেই।",

    // gallery
    "gallery.tag": "গ্যালারি",
    "gallery.title": "আমাদের ক্যাম্পাসের মুহূর্তগুলো",

    // calendar
    "calendar.tag": "একাডেমিক ক্যালেন্ডার",
    "calendar.title": "গুরুত্বপূর্ণ তারিখসমূহ",

    // faq
    "faq.tag": "জিজ্ঞাসা",
    "faq.title": "সাধারণ প্রশ্নোত্তর",

    // contact
    "contact.tag": "যোগাযোগ",
    "contact.title": "আমাদের সাথে যোগাযোগ করুন",
    "contact.address": "ঠিকানা",
    "contact.phone": "ফোন",
    "contact.email": "ইমেইল",
    "contact.hotline": "হটলাইন",

    // admission form
    "admform.title": "অনলাইন ভর্তি আবেদন",
    "admform.subtitle": "নিচের ফরমটি পূরণ করে আবেদন জমা দিন। আমরা শীঘ্রই আপনার সাথে যোগাযোগ করব।",
    "admform.studentName": "শিক্ষার্থীর নাম",
    "admform.guardianName": "অভিভাবকের নাম",
    "admform.mobile": "মোবাইল নম্বর",
    "admform.class": "যে শ্রেণিতে ভর্তি হতে চান",
    "admform.gender": "লিঙ্গ",
    "admform.male": "ছেলে",
    "admform.female": "মেয়ে",
    "admform.dob": "জন্ম তারিখ",
    "admform.address": "ঠিকানা",
    "admform.prevInstitution": "পূর্ববর্তী প্রতিষ্ঠান",
    "admform.submit": "আবেদন জমা দিন",
    "admform.success": "আপনার আবেদন সফলভাবে জমা হয়েছে!",
    "admform.error": "আবেদন জমা দিতে সমস্যা হয়েছে। আবার চেষ্টা করুন।",

    // auth
    "auth.signin": "লগইন",
    "auth.signup": "নতুন অ্যাকাউন্ট",
    "auth.email": "ইমেইল",
    "auth.password": "পাসওয়ার্ড",
    "auth.fullName": "পূর্ণ নাম",
    "auth.google": "গুগল দিয়ে লগইন",
    "auth.noAccount": "অ্যাকাউন্ট নেই?",
    "auth.haveAccount": "ইতিমধ্যে অ্যাকাউন্ট আছে?",
    "auth.signinCta": "লগইন করুন",
    "auth.signupCta": "নিবন্ধন করুন",
    "auth.or": "অথবা",
    "auth.welcome": "স্বাগতম",
    "auth.subtitle": "আপনার অ্যাকাউন্টে প্রবেশ করুন",

    // setup wizard
    "setup.title": "প্রাথমিক সেটআপ",
    "setup.subtitle": "আপনার প্রতিষ্ঠান কনফিগার করুন",
    "setup.step1": "প্রতিষ্ঠানের ধরন",
    "setup.step2": "প্রতিষ্ঠানের তথ্য",
    "setup.step3": "অ্যাডমিন অ্যাকাউন্ট",
    "setup.chooseType": "আপনি কোন ধরনের প্রতিষ্ঠান পরিচালনা করছেন?",
    "setup.instName": "প্রতিষ্ঠানের নাম",
    "setup.instNameBn": "প্রতিষ্ঠানের নাম (বাংলা)",
    "setup.slogan": "স্লোগান",
    "setup.eiin": "EIIN নম্বর",
    "setup.academicYear": "শিক্ষাবর্ষ",
    "setup.adminNote": "এই অ্যাকাউন্টটি হবে প্রধান অ্যাডমিন। সাবধানে তথ্য দিন।",
    "setup.complete": "সেটআপ সম্পন্ন করুন",
    "setup.done": "সেটআপ সম্পন্ন হয়েছে!",

    // institution types
    "type.school": "স্কুল",
    "type.college": "কলেজ",
    "type.madrasa": "মাদ্রাসা",
    "type.coaching": "কোচিং সেন্টার",
    "type.kindergarten": "কিন্ডারগার্টেন",
    "type.academy": "একাডেমি",

    // footer
    "footer.madeBy": "Made by Alpha Tech",
    "footer.rights": "সর্বস্বত্ব সংরক্ষিত",
    "footer.quickLinks": "দ্রুত লিংক",
    "footer.tagline": "আধুনিক শিক্ষা প্রতিষ্ঠান ব্যবস্থাপনা সফটওয়্যার।",
  },

  en: {
    "app.name": "Smart Edu Manager",
    "common.loading": "Loading...",
    "common.getStarted": "Get Started",
    "common.learnMore": "Learn More",
    "common.submit": "Submit",
    "common.cancel": "Cancel",
    "common.next": "Next",
    "common.back": "Back",
    "common.finish": "Finish",
    "common.viewAll": "View all",
    "common.optional": "optional",

    "nav.home": "Home",
    "nav.about": "About",
    "nav.courses": "Courses",
    "nav.facilities": "Facilities",
    "nav.teachers": "Teachers",
    "nav.notices": "Notices",
    "nav.gallery": "Gallery",
    "nav.contact": "Contact",
    "nav.studentLogin": "Student Login",
    "nav.guardianLogin": "Guardian Login",
    "nav.login": "Login",
    "nav.dashboard": "Dashboard",
    "nav.admission": "Online Admission",

    "hero.badge": "Admission Open · Academic Year",
    "hero.title": "Building Tomorrow's Leaders Through Quality Education",
    "hero.subtitle": "Modern management, dedicated teachers and a disciplined environment to secure a bright future for your child.",
    "hero.ctaAdmission": "Apply for Admission",
    "hero.ctaResult": "Check Results",
    "hero.stat.students": "Students",
    "hero.stat.teachers": "Teachers",
    "hero.stat.passRate": "Pass Rate",
    "hero.stat.years": "Years of Excellence",

    "admissionOpen.title": "Admission Open",
    "admissionOpen.subtitle": "Limited seats — apply today and secure your child's future.",
    "admissionOpen.cta": "Apply Now",

    "about.tag": "About Us",
    "about.title": "A Trusted Institution of Learning",
    "about.body": "We are committed to quality education, moral values and modern technology to shape every student into a capable citizen. Our experienced faculty and disciplined environment help students reach their highest potential.",

    "why.tag": "Why Us",
    "why.title": "Why Choose Our Institution",
    "why.1.title": "Experienced Faculty",
    "why.1.body": "Skilled and dedicated teachers delivering quality instruction.",
    "why.2.title": "Modern Curriculum",
    "why.2.body": "Up-to-date, science-based curriculum and co-curricular activities.",
    "why.3.title": "Digital Management",
    "why.3.body": "Results, attendance and fees — all online at guardians' fingertips.",
    "why.4.title": "Safe Environment",
    "why.4.body": "CCTV security and a disciplined learning environment.",

    "courses.tag": "Classes & Departments",
    "courses.title": "Our Courses & Classes",
    "courses.subtitle": "Quality education assured at every level.",

    "facilities.tag": "Facilities",
    "facilities.title": "Modern Facilities",

    "teachers.tag": "Our Faculty",
    "teachers.title": "Experienced & Dedicated Teachers",

    "success.tag": "Student Success",
    "success.title": "Our Pride, Our Students",

    "notices.tag": "Notice Board",
    "notices.title": "Latest Notices & Announcements",
    "notices.empty": "No notices at the moment.",

    "gallery.tag": "Gallery",
    "gallery.title": "Moments From Our Campus",

    "calendar.tag": "Academic Calendar",
    "calendar.title": "Important Dates",

    "faq.tag": "FAQ",
    "faq.title": "Frequently Asked Questions",

    "contact.tag": "Contact",
    "contact.title": "Get in Touch With Us",
    "contact.address": "Address",
    "contact.phone": "Phone",
    "contact.email": "Email",
    "contact.hotline": "Hotline",

    "admform.title": "Online Admission Application",
    "admform.subtitle": "Fill in the form below to submit your application. We will contact you soon.",
    "admform.studentName": "Student Name",
    "admform.guardianName": "Guardian Name",
    "admform.mobile": "Mobile Number",
    "admform.class": "Class to apply for",
    "admform.gender": "Gender",
    "admform.male": "Male",
    "admform.female": "Female",
    "admform.dob": "Date of Birth",
    "admform.address": "Address",
    "admform.prevInstitution": "Previous Institution",
    "admform.submit": "Submit Application",
    "admform.success": "Your application has been submitted successfully!",
    "admform.error": "Failed to submit application. Please try again.",

    "auth.signin": "Sign In",
    "auth.signup": "Sign Up",
    "auth.email": "Email",
    "auth.password": "Password",
    "auth.fullName": "Full Name",
    "auth.google": "Continue with Google",
    "auth.noAccount": "Don't have an account?",
    "auth.haveAccount": "Already have an account?",
    "auth.signinCta": "Sign In",
    "auth.signupCta": "Create Account",
    "auth.or": "or",
    "auth.welcome": "Welcome",
    "auth.subtitle": "Sign in to your account",

    "setup.title": "Initial Setup",
    "setup.subtitle": "Configure your institution",
    "setup.step1": "Institution Type",
    "setup.step2": "Institution Details",
    "setup.step3": "Admin Account",
    "setup.chooseType": "What type of institution are you managing?",
    "setup.instName": "Institution Name",
    "setup.instNameBn": "Institution Name (Bangla)",
    "setup.slogan": "Slogan",
    "setup.eiin": "EIIN Number",
    "setup.academicYear": "Academic Year",
    "setup.adminNote": "This account will be the main administrator. Enter details carefully.",
    "setup.complete": "Complete Setup",
    "setup.done": "Setup complete!",

    "type.school": "School",
    "type.college": "College",
    "type.madrasa": "Madrasa",
    "type.coaching": "Coaching Center",
    "type.kindergarten": "Kindergarten",
    "type.academy": "Academy",

    "footer.madeBy": "Made by Alpha Tech",
    "footer.rights": "All rights reserved",
    "footer.quickLinks": "Quick Links",
    "footer.tagline": "Modern institution management software.",
  },
};
