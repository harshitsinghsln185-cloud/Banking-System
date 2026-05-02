
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    type: 'OAuth2',
    user: process.env.EMAIL_USER,
    clientId: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
    refreshToken: process.env.REFRESH_TOKEN,
  },
});

// Verify the connection configuration
transporter.verify((error, success) => {
  if (error) {
    console.error('Error connecting to email server:', error);
  } else {
    console.log('Email server is ready to send messages');
  }
});



// Function to send email
const sendEmail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      from: `"Banking-System" <${process.env.EMAIL_USER}>`, // sender address
      to, // list of receivers
      subject, // Subject line
      text, // plain text body
      html, // html body
    });

    console.log('Message sent: %s', info.messageId);
    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

async function sendRegistrationEmail(userEmail,name){
  const subject ="welcome to banking-system by Harshit !";
  const text =`Hello ${name},\n\nThank you for registering at Banking-System by Harshit.
  we are exited to have you on our community!\n\nBest regards,\nThe Banking-System by Harshit team`;
 const html = `<p>Hello ${name},\n\nThank you for registering at Banking-System by Harshit.
  we are exited to have you on our community!\n\nBest regards,\nThe Banking-System by Harshit team</p>`;

  await sendEmail(userEmail,subject,text,html);


}

async function sendTransactionEmail(userEmail,name,amount,toAccount){
  const subject = "Transaction Succesful !";
  const text = `Hello ${name},\n\n Thanks for doing transaction with banking-system by harshit \n\n.
   your transaction of amount ${amount},\n\n from ${toAccount},\n\n has been succesfully completed.\n\n
  Thanks and best resgard,\n\n the banking system-system by harshit team.`

    const html = `<p>Hello ${name},\n\n Thanks for doing transaction with banking-system by harshit .
  we are inform you your transaction of amount ${amount},\n\n from ${toAccount},\n\n has been succesfully completed.\n\n
  Thanks and best resgard,\n\n the banking system-system by harshit team<p>`

    await sendEmail(userEmail,subject,text,html)
}

async function sendTransactionFailureEmail(userEamil,name,amount,toAccount){
  const subject = "Transaction Failed !";
  const text = `Hello ${name},\n\n Thanks for doing transaction with banking-system by harshit \n\n.
   your transaction of amount ${amount},\n\n from ${toAccount},\n\n has been failed\n\n
  Thanks and best resgard,\n\n the banking system-system by harshit team.`

  const html = `<p>Hello ${name},\n\n Thanks for doing transaction with banking-system by harshit \n\n.
   your transaction of amount ${amount},\n\n from ${toAccount},\n\n has been failed\n\n
  Thanks and best resgard,\n\n the banking system-system by harshit team.
</p>`

    await sendEmail(userEmail,subject,text,html)

}


module.exports ={
  sendRegistrationEmail,
  sendTransactionEmail,
  sendTransactionFailureEmail
};