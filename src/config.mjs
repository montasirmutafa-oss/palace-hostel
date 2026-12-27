// Everything about the hostel that may change. Edit here, then run: node build.mjs
export default {
  // The address the site will live at, without a slash at the end, for example
  // 'https://yourname.github.io/palace-hostel'. Search engines and link previews need it.
  url: 'https://palace-hostel.pages.dev',

  phone: '66948085005',        // digits only, starting with 66
  whatsapp: '66948085005',     // the number that receives bookings on WhatsApp
  line: '',                    // LINE ID, for example '@palacehostel'
  email: '',                   // for example 'stay@yourdomain.com'

  // The booking system's web address (see booking-system/SETUP.md). While this is empty,
  // guests send their booking to you on WhatsApp. Once it is filled in, bookings are saved,
  // emailed and checked for free rooms automatically, and prices come from your Google Sheet.
  bookingSystem: '',

  // EXAMPLE PRICES in baht. Put in your real prices, then set pricesAreReal to true.
  // Until then the site marks every price as an example.
  pricesAreReal: false,
  rooms: {
    dorm:   { price: 290, sleeps: 1 },   // per bed, per night
    twin:   { price: 690, sleeps: 2 },   // per room, per night
    double: { price: 750, sleeps: 2 },
    triple: { price: 950, sleeps: 3 },
  },
  // Longer stays cost less: [from this many nights, per cent off]
  longStay: [[180, 35], [30, 25], [7, 10]],

  // Partner hospitals you are allowed to name, for example ['First Hospital', 'Second Hospital'].
  hospitals: [],

  // House details: ['English', 'ไทย']. Leave as null to hide.
  // From the hostel's Agoda page, December 2026. Each line is ['English', 'ไทย'], or null to leave it out.
  checkIn: ['From 2 pm to 11 pm', '14.00 ถึง 23.00 น.'],
  checkOut: ['By 12 noon', 'ก่อนเที่ยงวัน'],
  reception: ['Open until 11 pm. Coming later? Message us first.', 'เปิดถึง 23.00 น. หากมาถึงช้ากว่านี้ ส่งข้อความบอกเราก่อน'],
  children: ['Up to 6 years old, free in your bed', 'อายุไม่เกิน 6 ปี นอนเตียงเดียวกับคุณ พักฟรี'],
  pickup: ['Around 700 baht. Ask us before you fly.', 'ราว 700 บาท แจ้งเราก่อนขึ้นเครื่อง'],
  payment: null,     // how guests pay you
  cancel: null,      // cancellation rule
};
