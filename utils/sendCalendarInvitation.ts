import ical from 'ical-generator';
import { ICalCalendarMethod } from 'ical-generator';
import nodemailer from 'nodemailer';
import SMTPTransport from 'nodemailer/lib/smtp-transport';

const sendCalendarInvitation = async (
  candidateEmail,
  candidateName,
  recruiterEmail,
  recruiterName
) => {
  const calendar = ical({ name: 'my first iCal' });

  // A method is required for outlook to display event as an invitation
  calendar.method(ICalCalendarMethod.REQUEST);
  const startTime = new Date();
  const endTime = new Date(startTime.getTime() + 60 * 60 * 1000);

  calendar.createEvent({
    start: startTime,
    end: endTime,
    summary: 'Example Event',
    description: 'It works ;)',
    organizer: {
      name: 'Petra Kohler',
      email: 'petrakohler@gmx.de',
    },
    location: 'My Room',
    url: 'http://sebbo.net/',
  });

  const content = calendar.toString();

  const smtpConfig: SMTPTransport.Options = {
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    auth: {
      user: process.env.SMTP_EMAIL,
      pass: process.env.SMTP_PASSWORD,
    },
  };

  const transporter = nodemailer.createTransport(smtpConfig);

  // const message = {
  //   from: `${process.env.FROM_NAME} <${process.env.FROM_EMAIL}> `,
  //   to: process.env.TEST_MAIL,
  //   subject: 'Calendar Invitation',
  //   text: 'Here is your calendar invitation!',
  //   alternatives: [
  //     {
  //       contentType: 'text/calendar; method=REQUEST; charset=UTF-8',
  //       content: content,
  //     },
  //   ],
  // };

  const googleCalendarLink = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=Example+Event&dates=${startTime
    .toISOString()
    .replace(/-|:|\.\d\d\d/g, '')}/${endTime
    .toISOString()
    .replace(/-|:|\.\d\d\d/g, '')}&details=It+works+;)`;

  const message = {
    from: `${process.env.FROM_NAME} <${process.env.FROM_EMAIL}> `,
    to: process.env.TEST_MAIL,
    subject: 'Calendar Invitation',
    text: `Here is your calendar invitation! You can also add it to your Google Calendar: ${googleCalendarLink}`,
    alternatives: [
      {
        contentType: 'text/calendar; method=REQUEST; charset=UTF-8',
        content: content,
      },
    ],
  };

  try {
    const info = await transporter.sendMail(message);
    console.log('Email sent: ' + info.response);
  } catch (error) {
    console.error(error);
  }
};

export default sendCalendarInvitation;
