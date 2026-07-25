import 'dotenv/config';
import { sendEmail, emailTemplates } from './utils/emailService.js';

const testOrderEmail = async () => {
  try {
    console.log('=== Testing Order Confirmation Email ===\n');

    // Mock order data
    const mockOrder = {
      orderId: 'ORD-TEST123',
      id: 'ORD-TEST123',
      items: [
        {
          name: 'Test Product',
          quantity: 2,
          price: 500,
        }
      ],
      total: 1000,
      createdAt: new Date(),
    };

    const mockCustomer = {
      name: 'Test Customer',
      email: 'henok2121u@gmail.com', // Your email for testing
      phone: '+251 911 123456',
      address: 'Bole, Addis Ababa',
      city: 'Addis Ababa',
    };

    console.log('📧 Sending test order confirmation to:', mockCustomer.email);
    console.log('📦 Order ID:', mockOrder.orderId);
    console.log('💰 Total:', mockOrder.total, 'Birr\n');

    const emailData = emailTemplates.orderConfirmation(mockOrder, mockCustomer);
    
    await sendEmail({
      to: mockCustomer.email,
      ...emailData,
    });

    console.log('✅ Test order confirmation email sent successfully!');
    console.log('📬 Check your inbox:', mockCustomer.email);
    console.log('📝 Subject:', emailData.subject);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error sending test email:', error.message);
    if (error.response) {
      console.error('Response:', error.response);
    }
    process.exit(1);
  }
};

testOrderEmail();
