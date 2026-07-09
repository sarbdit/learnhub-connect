export type SubjectPreset = {
  name: string;
  name_bn: string;
  code?: string;
  full_marks?: number;
  pass_marks?: number;
  is_optional?: boolean;
};

export type PresetLevel = "primary" | "secondary" | "college";

/**
 * Ready-made subject lists aligned with the Bangladesh national curriculum,
 * grouped by education level. Used to bulk-add subjects to a class.
 */
export const SUBJECT_PRESETS: Record<PresetLevel, SubjectPreset[]> = {
  // প্রাথমিক বিদ্যালয় (Class 1–5)
  primary: [
    { name: "Bangla", name_bn: "বাংলা", code: "BAN", full_marks: 100, pass_marks: 33 },
    { name: "English", name_bn: "ইংরেজি", code: "ENG", full_marks: 100, pass_marks: 33 },
    { name: "Mathematics", name_bn: "গণিত", code: "MATH", full_marks: 100, pass_marks: 33 },
    { name: "Bangladesh & Global Studies", name_bn: "বাংলাদেশ ও বিশ্বপরিচয়", code: "BGS", full_marks: 100, pass_marks: 33 },
    { name: "Elementary Science", name_bn: "প্রাথমিক বিজ্ঞান", code: "SCI", full_marks: 100, pass_marks: 33 },
    { name: "Religion & Moral Education", name_bn: "ধর্ম ও নৈতিক শিক্ষা", code: "REL", full_marks: 100, pass_marks: 33 },
  ],

  // মাধ্যমিক (Class 6–10)
  secondary: [
    { name: "Bangla 1st Paper", name_bn: "বাংলা ১ম পত্র", code: "BAN1", full_marks: 100, pass_marks: 33 },
    { name: "Bangla 2nd Paper", name_bn: "বাংলা ২য় পত্র", code: "BAN2", full_marks: 100, pass_marks: 33 },
    { name: "English 1st Paper", name_bn: "ইংরেজি ১ম পত্র", code: "ENG1", full_marks: 100, pass_marks: 33 },
    { name: "English 2nd Paper", name_bn: "ইংরেজি ২য় পত্র", code: "ENG2", full_marks: 100, pass_marks: 33 },
    { name: "Mathematics", name_bn: "গণিত", code: "MATH", full_marks: 100, pass_marks: 33 },
    { name: "General Science", name_bn: "সাধারণ বিজ্ঞান", code: "SCI", full_marks: 100, pass_marks: 33 },
    { name: "Bangladesh & Global Studies", name_bn: "বাংলাদেশ ও বিশ্বপরিচয়", code: "BGS", full_marks: 100, pass_marks: 33 },
    { name: "ICT", name_bn: "তথ্য ও যোগাযোগ প্রযুক্তি", code: "ICT", full_marks: 50, pass_marks: 17 },
    { name: "Religion & Moral Education", name_bn: "ধর্ম ও নৈতিক শিক্ষা", code: "REL", full_marks: 100, pass_marks: 33 },
    { name: "Physics", name_bn: "পদার্থবিজ্ঞান", code: "PHY", full_marks: 100, pass_marks: 33 },
    { name: "Chemistry", name_bn: "রসায়ন", code: "CHE", full_marks: 100, pass_marks: 33 },
    { name: "Biology", name_bn: "জীববিজ্ঞান", code: "BIO", full_marks: 100, pass_marks: 33, is_optional: true },
    { name: "Higher Mathematics", name_bn: "উচ্চতর গণিত", code: "HMATH", full_marks: 100, pass_marks: 33, is_optional: true },
    { name: "Accounting", name_bn: "হিসাববিজ্ঞান", code: "ACC", full_marks: 100, pass_marks: 33 },
    { name: "Business Entrepreneurship", name_bn: "ব্যবসায় উদ্যোগ", code: "BENT", full_marks: 100, pass_marks: 33 },
    { name: "Finance & Banking", name_bn: "ফিন্যান্স ও ব্যাংকিং", code: "FIN", full_marks: 100, pass_marks: 33 },
    { name: "History & Social Science", name_bn: "ইতিহাস ও সামাজিক বিজ্ঞান", code: "HIS", full_marks: 100, pass_marks: 33 },
    { name: "Geography & Environment", name_bn: "ভূগোল ও পরিবেশ", code: "GEO", full_marks: 100, pass_marks: 33 },
    { name: "Civics & Citizenship", name_bn: "পৌরনীতি ও নাগরিকতা", code: "CIV", full_marks: 100, pass_marks: 33 },
    { name: "Agriculture Studies", name_bn: "কৃষি শিক্ষা", code: "AGR", full_marks: 100, pass_marks: 33, is_optional: true },
    { name: "Physical Education", name_bn: "শারীরিক শিক্ষা", code: "PE", full_marks: 100, pass_marks: 33 },
  ],

  // কলেজ / উচ্চ মাধ্যমিক (Class 11–12)
  college: [
    { name: "Bangla", name_bn: "বাংলা", code: "BAN", full_marks: 100, pass_marks: 33 },
    { name: "English", name_bn: "ইংরেজি", code: "ENG", full_marks: 100, pass_marks: 33 },
    { name: "ICT", name_bn: "তথ্য ও যোগাযোগ প্রযুক্তি", code: "ICT", full_marks: 100, pass_marks: 33 },
    { name: "Physics", name_bn: "পদার্থবিজ্ঞান", code: "PHY", full_marks: 100, pass_marks: 33 },
    { name: "Chemistry", name_bn: "রসায়ন", code: "CHE", full_marks: 100, pass_marks: 33 },
    { name: "Biology", name_bn: "জীববিজ্ঞান", code: "BIO", full_marks: 100, pass_marks: 33, is_optional: true },
    { name: "Higher Mathematics", name_bn: "উচ্চতর গণিত", code: "HMATH", full_marks: 100, pass_marks: 33, is_optional: true },
    { name: "Accounting", name_bn: "হিসাববিজ্ঞান", code: "ACC", full_marks: 100, pass_marks: 33 },
    { name: "Business Organization & Management", name_bn: "ব্যবসায় সংগঠন ও ব্যবস্থাপনা", code: "BOM", full_marks: 100, pass_marks: 33 },
    { name: "Finance, Banking & Insurance", name_bn: "ফিন্যান্স, ব্যাংকিং ও বিমা", code: "FBI", full_marks: 100, pass_marks: 33 },
    { name: "Production Management & Marketing", name_bn: "উৎপাদন ব্যবস্থাপনা ও বিপণন", code: "PMM", full_marks: 100, pass_marks: 33 },
    { name: "Economics", name_bn: "অর্থনীতি", code: "ECO", full_marks: 100, pass_marks: 33 },
    { name: "Civics & Good Governance", name_bn: "পৌরনীতি ও সুশাসন", code: "CGG", full_marks: 100, pass_marks: 33 },
    { name: "History", name_bn: "ইতিহাস", code: "HIS", full_marks: 100, pass_marks: 33 },
    { name: "Geography", name_bn: "ভূগোল", code: "GEO", full_marks: 100, pass_marks: 33 },
    { name: "Sociology", name_bn: "সমাজবিজ্ঞান", code: "SOC", full_marks: 100, pass_marks: 33 },
    { name: "Logic", name_bn: "যুক্তিবিদ্যা", code: "LOG", full_marks: 100, pass_marks: 33 },
    { name: "Islamic History & Culture", name_bn: "ইসলামের ইতিহাস ও সংস্কৃতি", code: "IHC", full_marks: 100, pass_marks: 33, is_optional: true },
    { name: "Statistics", name_bn: "পরিসংখ্যান", code: "STA", full_marks: 100, pass_marks: 33, is_optional: true },
  ],
};
