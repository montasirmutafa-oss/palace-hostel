# Switch on automatic bookings

After this, every booking lands in your own Google Sheet, the guest's thank-you letter is emailed by itself, and the website shows only rooms that are free. It uses your Google account and costs nothing.

## 1. Make the sheet

1. Go to [sheets.new](https://sheets.new) and name the sheet **Palace Hostel bookings**.
2. Choose **Extensions**, then **Apps Script**. Delete what is there.
3. Paste in everything from `Code.gs` and press the save icon.
4. In the bar at the top, choose the function **setup** and press **Run**. Google asks for permission. Choose your account, then allow it. If Google says it hasn't checked the app, choose **Advanced**, then continue. The app is your own copy of this file.
5. Go back to the sheet. There are now four tabs.

| Tab | What to do |
| --- | --- |
| **Rooms** | Fill in how many of each room you have, and the price per night in baht. Leave the three "% off" columns at 0, because there are no discounts for longer stays. For `dorm`, count the beds. **Until you fill this in, every room shows as full.** |
| **Settings** | Add your website's address. Type `yes` in the last row if bookings should be confirmed without you checking them first. |
| **Bookings** | Bookings arrive here. |
| **Questions** | Messages from the treatment and team pages arrive here. |

## 2. Connect the website

1. In Apps Script, choose **Deploy**, then **New deployment**, then the type **Web app**.
2. Set **Execute as** to **Me**, and **Who has access** to **Anyone**. Press **Deploy**.
3. Copy the web app address. It ends in `/exec`.
4. Paste it into `bookingSystem` in `src/config.mjs`, run `node build.mjs`, and upload the site again.
5. Make a test booking with your own email address, then delete its row.

If you change `Code.gs` later, choose **Deploy**, **Manage deployments**, the pencil, **New version**. The address stays the same.

## Every day

- **To confirm a booking:** click its row in **Bookings**, then choose **Palace Hostel**, **Confirm the selected booking**. The guest gets a second letter, with a calendar file if they gave an email.
- **To cancel:** choose **Cancel the selected booking**. The room becomes free again. Tell the guest yourself.
- **For guests from Agoda, Booking.com or the phone:** add a row with Status `Confirmed`, Arrive, Leave, Room (`dorm`, `twin`, `double` or `triple`) and How many. Those rooms are then held on the website too. Agoda and Booking.com don't update this sheet by themselves.

A normal Gmail account can send to about 100 people a day this way. Each booking uses two. A guest who gives only a WhatsApp number gets nothing by email, so either switch on part 3 or message them yourself. Your own email about the booking has a link that opens the chat.

## 3. Send the letter by WhatsApp too

WhatsApp lets a business message a guest first only through its paid **WhatsApp Business Platform**. Without it, the website never says a WhatsApp letter was sent. The guest gets a button that puts it in their own WhatsApp instead.

1. Set up a number at [developers.facebook.com](https://developers.facebook.com/docs/whatsapp/cloud-api/get-started). A number used there may no longer work in the normal WhatsApp app, so consider a second number.
2. Create a message template with six blanks in this order: name, booking number, arrival day, leaving day, room, link to the letter. For example: *Thank you, {{1}}. Your booking {{2}} at Palace Hostel is from {{3}} to {{4}}, {{5}}. Open your letter here: {{6}} We look forward to meeting you.* Wait for approval.
3. In Apps Script, open **Project settings**, **Script properties**, and add `WA_TOKEN`, `WA_PHONE_ID` and `WA_TEMPLATE`. Add `WA_LANG` if the template isn't in `en`. Never put the token in the website's files.
4. Fill in **Website address** on the **Settings** tab, or the link to the letter will be missing.
