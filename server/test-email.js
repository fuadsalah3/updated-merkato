import 'dotenv/config';
import nodemailer from 'nodemailer';

console.log('\n=== Email Configuration Test ===\n');
console.log('EMAIL_USER:', process.env.EMAIL_USER);
console.log('EMAIL_PASSWORD length:', process.env.EMAIL_PASSWORD?.length);
console.log('EMAIL_PASSWORD (first 4 chars):', process.env.EMAIL_PASSWORD?.substring(0, 4));
console.log('EMAIL_FROM:', process.env.EMAIL_FROM);

console.log('\n=== Testing SMTP Connection ===\n');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT),
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
  debug: true,
});

// Test connection
transporter.verify((error, success) => {
  if (error) {
    console.error('❌ SMTP Connection Failed:', error.message);
    console.error('\n💡 Common Issues:');
    console.error('1. App Password is incorrect');
    console.error('2. Password has spaces or special characters');
    console.error('3. 2-Step Verification not enabled');
    console.error('4. Using regular password instead of App Password');
    console.error('\n📝 Get App Password: https://myaccount.google.com/apppasswords');
    process.exit(1);
  } else {
    console.log('✅ SMTP Connection Successful!');
    console.log('✅ Ready to send emails!');
    
    // Send test email
    console.log('\n=== Sending Test Email ===\n');
    transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: process.env.EMAIL_USER, // Send to yourself
      subject: '✅ Merkato Email Test',
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h1 style="color: #667eea;">🎉 Email System Working!</h1>
          <p>Your Merkato email system is configured correctly and sending emails!</p>
          <p><strong>Test completed at:</strong> ${new Date().toLocaleString()}</p>
        </div>
      `,
    }, (err, info) => {
      if (err) {
        console.error('❌ Email send failed:', err.message);
        process.exit(1);
      } else {
        console.log('✅ Test email sent!');
        console.log('📧 Message ID:', info.messageId);
        console.log('\n🎯 Check your inbox:', process.env.EMAIL_USER);
        process.exit(0);
      }
    });
  }
});
