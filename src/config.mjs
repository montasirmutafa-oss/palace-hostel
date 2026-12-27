// Everything about the hostel that may change. Edit here, then run: node build.mjs
export default {
  // The address the site will live at, without a slash at the end, for example
  // 'https://yourname.github.io/palace-hostel'. Search engines and link previews need it.
  url: 'https://palace-hostel.pages.dev',

  phone: '66948085005',        // digits only, starting with 66
  whatsapp: '66631694707',     // the number that receives bookings on WhatsApp
  line: '+66631694707',        // a phone number that has LINE, an ID such as '@palacehostel', or your link from the LINE app
  email: 'thaibdbusinesscenter@gmail.com',

  // The booking system's web address (see booking-system/SETUP.md). While this is empty,
  // guests send their booking to you on WhatsApp. Once it is filled in, bookings are saved,
  // emailed and checked for free rooms automatically, and prices come from your Google Sheet.
  bookingSystem: '',

  // Prices in baht: the full prices, before any sale, from the hostel's Booking.com page on
  // 27 December 2026 (2,658, 5,925 and 1,644 taka).
  // The double is the owner's own price, for the room, with one or two guests. A price of null shows "Ask us for the price".
  // Set pricesAreReal to false to make the site call every price a guide price.
  pricesAreReal: true,
  rooms: {
    dorm:   { price: 447, sleeps: 1 },   // per bed, per night
    twin:   { price: 722, sleeps: 2 },   // per room, per night
    double: { price: 722, sleeps: 2 },
    triple: { price: 1610, sleeps: 3 },
  },
  // No discount for longer stays. To add one: [from this many nights, per cent off], longest first,
  // for example [[30, 20], [7, 10]].
  longStay: [],

  // Partner hospitals you are allowed to name, for example ['First Hospital', 'Second Hospital'].
  hospitals: [],

  // House details, from the hostel's Booking.com and Agoda pages in December 2026.
  // Each line is ['English', 'ไทย'], or null to leave it out.
  checkIn: ['From 2 pm', 'ตั้งแต่ 14.00 น.'],
  checkOut: ['By 12 noon', 'ก่อนเที่ยงวัน'],
  reception: ['Open 24 hours. Tell us when you’ll arrive, so we expect you.', 'เปิด 24 ชั่วโมง บอกเวลาที่จะมาถึง เราจะได้รอรับ'],
  parking: ['We don’t have a car park', 'ไม่มีที่จอดรถ'],
  languages: ['Thai, English, Bengali and Indonesian', 'ไทย อังกฤษ เบงกาลี และอินโดนีเซีย'],
  children: ['Welcome at any age. Up to 6, they sleep free in your bed. From 7, they pay as adults.', 'ยินดีต้อนรับทุกวัย อายุไม่เกิน 6 ปี นอนเตียงเดียวกับคุณฟรี ตั้งแต่ 7 ปี คิดราคาผู้ใหญ่'],
  extraBeds: ['We don’t have cots or extra beds', 'ไม่มีเปลเด็กและเตียงเสริม'],
  age: ['You must be 18 or older to check in', 'ผู้เช็กอินต้องมีอายุ 18 ปีขึ้นไป'],
  pets: ['Sorry, neither is allowed', 'ขออภัย ไม่อนุญาตทั้งสองอย่าง'],
  pickup: ['Around 700 baht. Ask us before you fly.', 'ราว 700 บาท แจ้งเราก่อนขึ้นเครื่อง'],
  // How guests pay. Never put bank numbers or the QR code here: these files are public.
  payment: ['Thai QR (PromptPay) or bank transfer. Message us on WhatsApp for the details.', 'สแกนจ่ายด้วย Thai QR (พร้อมเพย์) หรือโอนเงินผ่านธนาคาร สอบถามรายละเอียดได้ทาง WhatsApp'],
  cancel: ['Free until 2 days before you arrive. Later than that, message us.', 'ยกเลิกฟรีจนถึง 2 วันก่อนเข้าพัก หลังจากนั้นโปรดส่งข้อความหาเรา'],
};
