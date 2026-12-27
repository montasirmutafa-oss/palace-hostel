# Send the letters by email

The website emails the thank-you letter to each guest, and tells the hostel about each booking. It does this through the hostel's own Gmail, with the small script in `Code.gs`. It is free, takes about 5 minutes, and is needed only once.

Until this is done, bookings are still saved in the admin panel under **Bookings**, and guests are asked to send their booking on WhatsApp.

1. On a computer, sign in to the hostel's Gmail. Then open <https://script.new>.
2. Delete the text on that page. Paste everything from [Code.gs](Code.gs) instead.
3. Press **Deploy**, then **New deployment**. Press the wheel beside "Select type" and choose **Web app**. Set **Who has access** to **Anyone**. Press **Deploy**.
4. Press **Authorize access** and choose the hostel's account. Google says it hasn't checked the app, because it is your own. Press **Advanced**, then **Go to Untitled project**, then **Allow**. It asks only to send email.
5. Copy the address under **Web app**. In the admin panel, open **Letters**, paste it, and press **Connect and send a test**.

A test letter arrives in the hostel's inbox. From then on, letters go out by themselves.

## Good to know

- "Anyone" means the website may reach the script without signing in. The script locks itself to the first website that connects, and it can only send email.
- A free Gmail account can send to about 100 people a day. The website stops at 40 new bookings a day, so confirmations still get through. After that, guests are asked to send their booking on WhatsApp.
- If the script changes, choose **Deploy**, **Manage deployments**, the pencil, **New version**, **Deploy**. The address stays the same.
- To stop the emails, press **Stop the emails** under **Letters** in the panel.
