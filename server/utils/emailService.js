import nodemailer from 'nodemailer';

// Create transporter
const createTransporter = () => {
  // Check if email credentials are configured
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD || process.env.EMAIL_PASSWORD === 'your-16-char-app-password-here') {
    console.warn('⚠️  Email credentials not configured. Emails will be simulated.');
    return null;
  }

  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });

  return transporter;
};

// Send email
export const sendEmail = async ({ to, subject, html, text }) => {
  const transporter = createTransporter();

  if (!transporter) {
    // Simulate email in development
    console.log('\n📧 ========== EMAIL SIMULATION ==========');
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Body: ${text || 'HTML content'}`);
    console.log('========================================\n');
    return { simulated: true };
  }

  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || '"Merkato" <noreply@merkato.com>',
      to,
      subject,
      text,
      html,
    });

    console.log('✓ Email sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('✗ Email send error:', error);
    throw error;
  }
};

// Email templates
export const emailTemplates = {
  // Order confirmation email
  orderConfirmation: (order, customer) => ({
    subject: `Order Confirmation - ${order.orderId}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .order-details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
            .item { border-bottom: 1px solid #eee; padding: 10px 0; }
            .total { font-size: 18px; font-weight: bold; color: #667eea; margin-top: 15px; }
            .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; color: #999; font-size: 12px; margin-top: 30px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎉 Order Confirmed!</h1>
              <p>Thank you for your purchase, ${customer.name}!</p>
            </div>
            <div class="content">
              <p>Hi ${customer.name},</p>
              <p>Your order has been confirmed and is being processed.</p>
              
              <div class="order-details">
                <h3>Order Details</h3>
                <p><strong>Order ID:</strong> ${order.orderId}</p>
                <p><strong>Order Date:</strong> ${new Date(order.createdAt).toLocaleDateString()}</p>
                
                <h4>Items:</h4>
                ${order.items.map(item => `
                  <div class="item">
                    <strong>${item.name}</strong><br>
                    Quantity: ${item.quantity} × ${item.price} ETB = ${item.quantity * item.price} ETB
                  </div>
                `).join('')}
                
                ${order.discount > 0 ? `<p><strong>Discount:</strong> -${order.discount} ETB ${order.couponCode ? `(${order.couponCode})` : ''}</p>` : ''}
                <p class="total">Total: ${order.total} ETB</p>
              </div>
              
              <p><strong>Shipping Address:</strong><br>
                ${customer.name}<br>
                ${customer.phone}<br>
                ${customer.address}
              </p>
              
              <center>
                <a href="${process.env.CLIENT_URL}/track?order=${order.orderId}" class="button">Track Your Order</a>
              </center>
              
              <p>We'll send you another email when your order ships.</p>
              
              <div style="background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; border-radius: 5px;">
                <p style="margin: 0; font-size: 14px;"><strong>📧 Can't find this email?</strong> Check your spam/junk folder and mark it as "Not Spam" to receive future updates.</p>
              </div>
            </div>
            
            <div class="footer">
              <p>© ${new Date().getFullYear()} Merkato. All rights reserved.</p>
              <p>Questions? Contact us at support@merkato.com</p>
            </div>
          </div>
        </body>
      </html>
    `,
    text: `Order Confirmation - ${order.orderId}\n\nThank you for your purchase, ${customer.name}!\n\nYour order has been confirmed and is being processed.\n\nOrder ID: ${order.orderId}\nTotal: ${order.total} ETB\n\nTrack your order: ${process.env.CLIENT_URL}/track?order=${order.orderId}`,
  }),

  // Payment success email
  paymentSuccess: (order, customer) => ({
    subject: `Payment Received - ${order.orderId}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .success-icon { font-size: 60px; margin: 20px 0; }
            .amount { font-size: 36px; font-weight: bold; color: #10b981; margin: 20px 0; }
            .details { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="success-icon">✓</div>
              <h1>Payment Successful!</h1>
            </div>
            <div class="content">
              <p>Hi ${customer.name},</p>
              <p>We've received your payment. Thank you!</p>
              
              <div class="amount">${order.total} ETB</div>
              
              <div class="details">
                <p><strong>Transaction Date:</strong> ${new Date(order.paidAt || order.createdAt).toLocaleString()}</p>
                <p><strong>Order ID:</strong> ${order.orderId}</p>
                <p><strong>Payment Method:</strong> ${order.paymentMethod}</p>
                ${order.transactionRef ? `<p><strong>Transaction Ref:</strong> ${order.transactionRef}</p>` : ''}
              </div>
              
              <p>Your order is now being prepared for shipment.</p>
            </div>
          </div>
        </body>
      </html>
    `,
    text: `Payment Successful!\n\nHi ${customer.name},\n\nWe've received your payment of ${order.total} ETB.\n\nOrder ID: ${order.orderId}\nTransaction Date: ${new Date(order.paidAt || order.createdAt).toLocaleString()}`,
  }),

  // Order status update email
  orderStatusUpdate: (order, customer, status) => ({
    subject: `Order ${status} - ${order.orderId}`,
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .status-badge { display: inline-block; padding: 10px 20px; background: #667eea; color: white; border-radius: 20px; font-weight: bold; margin: 20px 0; }
            .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Order Status Update</h1>
            </div>
            <div class="content">
              <p>Hi ${customer.name},</p>
              <p>Your order status has been updated:</p>
              
              <center>
                <div class="status-badge">${status}</div>
              </center>
              
              <p><strong>Order ID:</strong> ${order.orderId}</p>
              
              ${status === 'Shipped' ? '<p>Your order is on its way! 🚚</p>' : ''}
              ${status === 'Delivered' ? '<p>Your order has been delivered! We hope you enjoy your purchase. 🎉</p>' : ''}
              
              <center>
                <a href="${process.env.CLIENT_URL}/track?order=${order.orderId}" class="button">Track Order</a>
              </center>
            </div>
          </div>
        </body>
      </html>
    `,
    text: `Order Status Update\n\nHi ${customer.name},\n\nYour order ${order.orderId} status: ${status}\n\nTrack: ${process.env.CLIENT_URL}/track?order=${order.orderId}`,
  }),

  // Welcome email
  welcome: (user) => ({
    subject: 'Welcome to Merkato! 🎉',
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 40px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .welcome-icon { font-size: 80px; margin: 20px 0; }
            .button { display: inline-block; padding: 15px 40px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .features { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 30px 0; }
            .feature { background: white; padding: 20px; border-radius: 8px; text-align: center; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="welcome-icon">👋</div>
              <h1>Welcome to Merkato!</h1>
              <p>Ethiopia's Premier Online Marketplace</p>
            </div>
            <div class="content">
              <p>Hi ${user.name},</p>
              <p>Welcome to Merkato! We're excited to have you join our community.</p>
              
              <div class="features">
                <div class="feature">
                  <div style="font-size: 40px;">🛍️</div>
                  <p><strong>Shop Quality Products</strong></p>
                </div>
                <div class="feature">
                  <div style="font-size: 40px;">🚚</div>
                  <p><strong>Fast Delivery</strong></p>
                </div>
                <div class="feature">
                  <div style="font-size: 40px;">💳</div>
                  <p><strong>Secure Payment</strong></p>
                </div>
                <div class="feature">
                  <div style="font-size: 40px;">🎁</div>
                  <p><strong>Great Deals</strong></p>
                </div>
              </div>
              
              <p>Use code <strong>WELCOME10</strong> for 10% off your first order!</p>
              
              <center>
                <a href="${process.env.CLIENT_URL}" class="button">Start Shopping</a>
              </center>
            </div>
          </div>
        </body>
      </html>
    `,
    text: `Welcome to Merkato!\n\nHi ${user.name},\n\nWelcome to Ethiopia's Premier Online Marketplace!\n\nUse code WELCOME10 for 10% off your first order.\n\nStart shopping: ${process.env.CLIENT_URL}`,
  }),
};
