// services/emailService.ts
import nodemailer from 'nodemailer'

interface IOrderProduct {
  title: string
  unitPrice: number
  quantity: number
  totalPrice?: number
  cuttingOption?: string
  weightPerUnit?: number
}

interface IOrderEmailData {
  orderId: any
  customerName: string
  customerEmail: string
  customerPhone?: string
  products: IOrderProduct[]
  subTotal: number
  couponDiscount?: number
  deliveryCharge?: number
  totalAmount: number
  shippingAddress?: string
  orderDate: Date
}

const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
})

const generateOrderEmailHTML = (orderData: IOrderEmailData): string => {
  const productsHTML = orderData.products
    .map(
      (product) => `
    <tr>
      <td style="padding: 12px; border-bottom: 1px solid #eee;">
        <strong>${product.title}</strong>
        ${product.cuttingOption ? `<br><small style="color: #666;">Cutting: ${product.cuttingOption}</small>` : ''}
        ${product.weightPerUnit ? `<br><small style="color: #666;">Weight: ${product.weightPerUnit}kg</small>` : ''}
      </td>
      <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: center;">
        ${product.quantity}
      </td>
      <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right;">
        ৳${product.unitPrice.toFixed(2)}
      </td>
      <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right;">
        <strong>৳${product.totalPrice && product.totalPrice.toFixed(2)}</strong>
      </td>
    </tr>
  `
    )
    .join('')

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>New Order Received</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f7fa;">
      <table role="presentation" style="width: 100%; border-collapse: collapse;">
        <tr>
          <td align="center" style="padding: 40px 0;">
            <table role="presentation" style="width: 600px; border-collapse: collapse; background-color: #ffffff; box-shadow: 0 4px 6px rgba(0,0,0,0.1); border-radius: 8px; overflow: hidden;">
              
              <!-- Header -->
              <tr>
                <td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 30px; text-align: center;">
                  <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 600;">
                    🎉 New Order Received!
                  </h1>
                  <p style="margin: 10px 0 0; color: #e0e7ff; font-size: 16px;">
                    Order #${orderData.orderId}
                  </p>
                </td>
              </tr>

              <!-- Order Info -->
              <tr>
                <td style="padding: 30px;">
                  <table style="width: 100%; border-collapse: collapse;">
                    <tr>
                      <td style="padding: 15px; background-color: #f8fafc; border-radius: 6px;">
                        <table style="width: 100%;">
                          <tr>
                            <td style="padding: 8px 0;">
                              <strong style="color: #334155;">Customer:</strong>
                              <span style="color: #64748b; float: right;">${orderData.customerName}</span>
                            </td>
                          </tr>
                          <tr>
                            <td style="padding: 8px 0;">
                              <strong style="color: #334155;">Email:</strong>
                              <span style="color: #64748b; float: right;">${orderData.customerEmail}</span>
                            </td>
                          </tr>
                          ${
                            orderData.customerPhone
                              ? `
                          <tr>
                            <td style="padding: 8px 0;">
                              <strong style="color: #334155;">Phone:</strong>
                              <span style="color: #64748b; float: right;">${orderData.customerPhone}</span>
                            </td>
                          </tr>
                          `
                              : ''
                          }
                          <tr>
                            <td style="padding: 8px 0;">
                              <strong style="color: #334155;">Date:</strong>
                              <span style="color: #64748b; float: right;">${new Date(orderData.orderDate).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                            </td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                  </table>

                  ${
                    orderData.shippingAddress
                      ? `
                  <div style="margin-top: 20px; padding: 15px; background-color: #fef3c7; border-left: 4px solid #f59e0b; border-radius: 4px;">
                    <strong style="color: #92400e; display: block; margin-bottom: 8px;">📍 Shipping Address:</strong>
                    <p style="margin: 0; color: #78350f; line-height: 1.6;">${orderData.shippingAddress}</p>
                  </div>
                  `
                      : ''
                  }
                </td>
              </tr>

              <!-- Products Table -->
              <tr>
                <td style="padding: 0 30px 30px;">
                  <h2 style="color: #1e293b; font-size: 20px; margin: 0 0 20px; padding-bottom: 10px; border-bottom: 2px solid #e2e8f0;">
                    Order Items
                  </h2>
                  <table style="width: 100%; border-collapse: collapse; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 6px; overflow: hidden;">
                    <thead>
                      <tr style="background-color: #f8fafc;">
                        <th style="padding: 12px; text-align: left; color: #475569; font-weight: 600;">Product</th>
                        <th style="padding: 12px; text-align: center; color: #475569; font-weight: 600;">Qty</th>
                        <th style="padding: 12px; text-align: right; color: #475569; font-weight: 600;">Price</th>
                        <th style="padding: 12px; text-align: right; color: #475569; font-weight: 600;">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${productsHTML}
                    </tbody>
                  </table>
                </td>
              </tr>

              <!-- Order Summary -->
              <tr>
                <td style="padding: 0 30px 30px;">
                  <table style="width: 100%; max-width: 300px; margin-left: auto; border-collapse: collapse;">
                    <tr>
                      <td style="padding: 8px 0; color: #64748b;">Subtotal:</td>
                      <td style="padding: 8px 0; text-align: right; color: #334155;">৳${orderData.subTotal.toFixed(2)}</td>
                    </tr>
                    ${
                      orderData.couponDiscount
                        ? `
                    <tr>
                      <td style="padding: 8px 0; color: #059669;">Discount:</td>
                      <td style="padding: 8px 0; text-align: right; color: #059669;">-৳${orderData.couponDiscount.toFixed(2)}</td>
                    </tr>
                    `
                        : ''
                    }
                    ${
                      orderData.deliveryCharge
                        ? `
                    <tr>
                      <td style="padding: 8px 0; color: #64748b;">Delivery:</td>
                      <td style="padding: 8px 0; text-align: right; color: #334155;">৳${orderData.deliveryCharge.toFixed(2)}</td>
                    </tr>
                    `
                        : ''
                    }
                    <tr style="border-top: 2px solid #e2e8f0;">
                      <td style="padding: 12px 0; font-size: 18px; font-weight: 600; color: #1e293b;">Total:</td>
                      <td style="padding: 12px 0; text-align: right; font-size: 18px; font-weight: 600; color: #7c3aed;">৳${orderData.totalAmount.toFixed(2)}</td>
                    </tr>
                  </table>
                </td>
              </tr>

              <!-- Footer -->
              <tr>
                <td style="background-color: #f8fafc; padding: 20px 30px; text-align: center; border-top: 1px solid #e2e8f0;">
                  <p style="margin: 0; color: #64748b; font-size: 14px;">
                    This is an automated notification for order management.
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `
}

export const sendOrderNotificationToAdmin = async (
  orderData: IOrderEmailData
) => {
  try {
    const mailOptions = {
      from: `"${process.env.BUSINESS_NAME || 'Your Store'}" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_USER,
      subject: `🛒 New Order #${orderData.orderId} - ৳${orderData.totalAmount.toFixed(2)}`,
      html: generateOrderEmailHTML(orderData)
    }

    const info = await transporter.sendMail(mailOptions)
    console.log('Order notification email sent:', info.messageId)
    return { success: true, messageId: info.messageId }
  } catch (error) {
    console.error('Error sending order notification email:', error)
    throw error
  }
}
