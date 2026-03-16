export const languages = [
    "தமிழ்", "हिंदी", "తెలుగు", "বাংলা", "ಕರ್ನಾಟಕ", "മലയാളം", "ਪੰਜਾਬੀ", "ગુજરાતી", "ओडिया", "English"
];

export const taglines: Record<string, string> = {
    "English": "AI Healthcare Access for Every Village",
    "தமிழ்": "உங்கள் ஆரோக்கியம், எங்கள் முன்னுరిமை",
};

export const ashaCases = [
    { id: "1", name: "Priya R", age: 8, status: "Urgent", lastVisit: "Today", condition: "Fever + Rash" },
    { id: "2", name: "Lakshmi P", age: 28, status: "Follow-up", lastVisit: "2 days ago", condition: "Prenatal Care" },
    { id: "3", name: "Ramu V", age: 62, status: "Stable", lastVisit: "1 week ago", condition: "Hypertension" },
];

export const doctorCases = [
    { id: "1", name: "Priya R", age: 8, gender: "Female", symptoms: "Fever + Rash", urgency: "EMERGENCY" as const, timeAgo: "2 hrs ago", aiResult: "Measles (78%)", village: "Kovilur" },
    { id: "2", name: "Kumar S", age: 45, gender: "Male", symptoms: "Chest Pain", urgency: "HIGH" as const, timeAgo: "4 hrs ago", aiResult: "Angina (65%)", village: "Vaniyambadi" },
    { id: "3", name: "Rani D", age: 32, gender: "Female", symptoms: "Stomach Pain", urgency: "MODERATE" as const, timeAgo: "5 hrs ago", aiResult: "Gastritis (72%)", village: "Ambur" },
];

export const patient = {
    name: "Priya R", age: 8, gender: "Female", village: "Kovilur", symptoms: ["Fever 3 days", "Skin rash"],
};

export const aiResult = {
    urgency: "HIGH" as const,
    conditions: [{ name: "Measles", confidence: 78 }],
    recommendations: ["Visit PHC within 24 hours"],
    facility: "Kovilur PHC", doctor: "Dr. Meena", appointmentDate: "Tomorrow", appointmentTime: "10:00 AM", token: "#A-023",
};

export const outbreak = {
    district: "Vellore District",
    disease: "Fever",
    cases: 47,
    change: "+340%",
    period: "vs last week",
};
