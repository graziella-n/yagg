/* ───────────────  EDIT THIS FILE ONLY  ─────────────── */
window.INVITE = {
  // Wedding date as "YYYY-MM-DD". Day 7, January 2027.
  date: "2027-01-07",
  time: "19:00",          // 24-hour clock
  utcOffset: "+02:00",    // Libya (Africa/Tripoli)
  durationHours: 4,
  venueName: "فايف ستارز",
  mapsUrl: "https://maps.app.goo.gl/SXJ9jv4VbD7T7QvV9",

  // مواعيد الحفل: عدّلي الأسماء والأوقات (ثلاث فقرات)
  program: [
    { title: "استقبال الضيوف", time: "7:00" },
    { title: "دخول العروس", time: "8:30" },
    { title: "العشاء", time: "9:30" }
  ],

  // البريد الذي تصل إليه رسائل المهنئين (عبر FormSubmit، يحتاج تفعيلاً مرة واحدة)
  email: "yussrlatifa@gmail.com",

  // EmailJS (https://www.emailjs.com). These three IDs are designed by EmailJS to be public.
  // NEVER put the EmailJS "Private Key" here. The recipient address is set inside the EmailJS template.
  emailjs: {
    serviceId: "",
    templateId: "",
    publicKey: ""
  }
};
