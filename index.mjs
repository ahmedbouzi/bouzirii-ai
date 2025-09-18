import { MailtrapClient } from "mailtrap";
const TOKEN = '60701ce11237517eddad988f32771953'
const SENDER_EMAIL = "hello@demomailtrap.co";
const RECIPIENT_EMAIL = "bouzirii@gmail.com";
if (!TOKEN) {
  throw new Error("MAILTRAP_TOKEN environment variable is not set");
}

const client = new MailtrapClient({ token: TOKEN });

const sender = { name: "Mailtrap Test", email: SENDER_EMAIL };

client
  .send({
    from: sender,
    to: [{ email: RECIPIENT_EMAIL }],
    subject: "Hello from Mailtrap!",
    text: "Welcome to Mailtrap Sending!",
  })
  .then(console.log)
  .catch(console.error);