# Send the letters by themselves

The thank-you letter can reach each guest in two ways: by email, and as a photo on WhatsApp. Each is set up once, in the admin panel under **Letters**.

Until then, bookings are still saved in the admin panel under **Bookings**, and guests are asked to send their booking on WhatsApp.

## By email

The website emails the letter to each guest, and tells the hostel about each booking. It does this through the hostel's own Gmail, with the small script in `Code.gs`. It is free, and takes about 5 minutes.

1. On a computer, sign in to the hostel's Gmail. Then open <https://script.new>.
2. Delete the text on that page. Paste everything from [Code.gs](Code.gs) instead.
3. Press **Deploy**, then **New deployment**. Press the wheel beside "Select type" and choose **Web app**. Set **Who has access** to **Anyone**. Press **Deploy**.
4. Press **Authorize access** and choose the hostel's account. Google says it hasn't checked the app, because it is your own. Press **Advanced**, then **Go to Untitled project**, then **Allow**. It asks only to send email.
5. Copy the address under **Web app**. In the admin panel, open **Letters**, paste it, and press **Connect and send a test**.

A test letter arrives in the hostel's inbox. From then on, letters go out by themselves.

- "Anyone" means the website may reach the script without signing in. The script locks itself to the first website that connects, and it can only send email.
- A free Gmail account can send to about 100 people a day. The website stops at 40 new bookings a day, so confirmations still get through. After that, guests are asked to send their booking on WhatsApp.
- If the script changes, choose **Deploy**, **Manage deployments**, the pencil, **New version**, **Deploy**. The address stays the same.
- To stop the emails, press **Stop the emails** under **Letters** in the panel.

## By WhatsApp: a photo of the letter

The guest sends the booking to the hostel on WhatsApp, and the photo of the letter goes back into the same chat by itself, from the hostel's own number. When someone presses **Confirm** within 24 hours of the guest's last message, the guest is told in the chat too.

This goes through [YCloud](https://www.ycloud.com). WhatsApp only lets companies that Meta has approved connect a number that is also used in the WhatsApp Business app. YCloud's Free plan is enough, and WhatsApp gives each number 1,000 free answers a month.

1. On the hostel's phone, update the WhatsApp Business app. Turn off its greeting message and away message, so guests don't get two answers.
2. On a computer, make a free account at <https://www.ycloud.com>.
3. In YCloud, open **WhatsApp accounts**, press **Create Channel**, and choose **WhatsApp Business APP Coexistence**. Choose **Connect by QR code**. Type the company name exactly as it is on the registration papers, the address of the website, and the hostel's WhatsApp number.
4. Scan the code with the WhatsApp Business app on the hostel's phone. When the phone asks about sharing chats, choose not to share them.
5. If YCloud or Meta asks you to verify the business, give the registration papers there.
6. In YCloud, open **Developers**, then **API key**. Press the eye, and copy the key. In the admin panel, open **Letters**, paste it, and press **Connect WhatsApp**. Never put this key in these files or in a message.

Good to know:

- **The guest has to write first.** WhatsApp doesn't let a business send the first message for free.
- **A few guests get no photo,** for example if they write from the WhatsApp program for Windows. **Bookings** marks them in yellow, with a link to the letter, so you can save the photo and send it yourself.
- **YCloud can see the one-to-one chats** on the hostel's number from the day it is connected. This website doesn't save them. It looks only for bookings made here.
- Open the WhatsApp Business app at least every 13 days, or WhatsApp ends the connection. The WhatsApp program for Windows doesn't work fully with a connected number. WhatsApp Web does.
- To stop the photos, press **Stop the photos** under **Letters**. To cut YCloud off as well, open **Settings**, **Account**, **Business Platform** in the WhatsApp Business app and disconnect it. YCloud's [guide](https://docs.ycloud.com/en/documentation/channels/whatsapp-accounts-management/coexistence/onboard-whatsapp-business-app.md) says that removing the number from the platform completely takes one more step: back up the chats, move the number to the normal WhatsApp app, and then move it back.
