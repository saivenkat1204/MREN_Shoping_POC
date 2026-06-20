const sendWithSmtp = async ({ to, subject, text, html }) => {
  if (!process.env.SMTP_HOST || !process.env.SMTP_PORT || !process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
    return { sent: false, mode: 'log', reason: 'SMTP not configured' };
  }

  try {
    const nodemailerModule = await import('nodemailer');
    const nodemailer = nodemailerModule.default || nodemailerModule;

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    });
  
    console.log("sending email to", to, "with subject", subject);
    const info = await transporter.sendMail({
      from: `E-Commerce <${process.env.SMTP_USER}>`,
      to,
      subject,
      text,
      html,
    });

    return { sent: true, mode: 'smtp', messageId: info.messageId };
  } catch (error) {
    console.warn('⚠️ Mail send failed, fallback to console log:', error.message);
    return { sent: false, mode: 'log', reason: error.message };
  }
};

export const sendOrderConfirmationEmail = async ({ to, order }) => {
  const subject = `Order Confirmed: ${order._id}`;
  const itemLines = order.items
    .map((item) => `${item.productName} x ${item.quantity} = $${(item.price * item.quantity).toFixed(2)}`)
    .join('\n');

  const text = [
    `Hello ${order.userName},`,
    '',
    'Your order has been placed successfully.',
    `Order ID: ${order._id}`,
    `Status: ${order.status}`,
    '',
    'Items:',
    itemLines,
    '',
    `Total: $${Number(order.totalAmount).toFixed(2)}`,
    '',
    'Thank you for shopping with us!',
  ].join('\n');

  const html = `
    <div style="margin:0; padding:24px; background:#f3f4f6; font-family:Arial,Helvetica,sans-serif; color:#111827;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:680px; margin:0 auto; background:#ffffff; border:1px solid #e5e7eb; border-radius:12px; overflow:hidden;">
        <tr>
          <td style="background:#111827; color:#ffffff; padding:20px 24px;">
            <h1 style="margin:0; font-size:20px; font-weight:700;">E-Commerce</h1>
            <p style="margin:6px 0 0; font-size:13px; color:#d1d5db;">Order Confirmation</p>
          </td>
        </tr>

        <tr>
          <td style="padding:24px;">
            <p style="margin:0 0 12px; font-size:15px;">Hi ${order.userName},</p>
            <p style="margin:0 0 16px; font-size:14px; color:#374151;">
              Thank you for your order. We have received your request and started processing it.
            </p>

            <div style="background:#f9fafb; border:1px solid #e5e7eb; border-radius:8px; padding:14px 16px; margin-bottom:18px;">
              <p style="margin:0; font-size:13px; color:#4b5563;"><strong>Order ID:</strong> ${order._id}</p>
              <p style="margin:6px 0 0; font-size:13px; color:#4b5563;"><strong>Status:</strong> <span style="text-transform:capitalize;">${order.status}</span></p>
              <p style="margin:6px 0 0; font-size:13px; color:#4b5563;"><strong>Placed On:</strong> ${new Date(order.createdAt || Date.now()).toLocaleString()}</p>
            </div>

            <h3 style="margin:0 0 10px; font-size:16px;">Order Items</h3>
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse; border:1px solid #e5e7eb; border-radius:8px; overflow:hidden;">
              <thead>
                <tr style="background:#f9fafb;">
                  <th align="left" style="padding:10px 12px; font-size:12px; color:#6b7280; border-bottom:1px solid #e5e7eb;">Product</th>
                  <th align="center" style="padding:10px 12px; font-size:12px; color:#6b7280; border-bottom:1px solid #e5e7eb;">Qty</th>
                  <th align="right" style="padding:10px 12px; font-size:12px; color:#6b7280; border-bottom:1px solid #e5e7eb;">Amount</th>
                </tr>
              </thead>
              <tbody>
                ${order.items
                  .map(
                    (item) => `
                      <tr>
                        <td style="padding:10px 12px; font-size:14px; border-bottom:1px solid #f3f4f6;">${item.productName}</td>
                        <td align="center" style="padding:10px 12px; font-size:14px; border-bottom:1px solid #f3f4f6;">${item.quantity}</td>
                        <td align="right" style="padding:10px 12px; font-size:14px; border-bottom:1px solid #f3f4f6;">$${(item.price * item.quantity).toFixed(2)}</td>
                      </tr>
                    `
                  )
                  .join('')}
              </tbody>
            </table>

            <div style="text-align:right; margin-top:14px;">
              <p style="margin:0; font-size:14px; color:#6b7280;">Total</p>
              <p style="margin:4px 0 0; font-size:24px; font-weight:700; color:#111827;">$${Number(order.totalAmount).toFixed(2)}</p>
            </div>

            <p style="margin:20px 0 0; font-size:13px; color:#6b7280;">
              Need help? Reply to this email and our support team will assist you.
            </p>
          </td>
        </tr>

        <tr>
          <td style="padding:16px 24px; background:#f9fafb; border-top:1px solid #e5e7eb;">
            <p style="margin:0; font-size:12px; color:#9ca3af; text-align:center;">
              © ${new Date().getFullYear()} E-Commerce Platform. All rights reserved.
            </p>
          </td>
        </tr>
      </table>
    </div>
  `;

  const result = await sendWithSmtp({ to, subject, text, html });

  if (!result.sent) {
    console.log('📧 Order email (fallback log)', { to, subject, orderId: order._id });
  }

  return result;
};

export default sendOrderConfirmationEmail;
