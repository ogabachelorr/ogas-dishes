const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const nodemailer = require('nodemailer');
const QRCode = require('qrcode');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Core Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Database File Paths
const menuFilePath = path.join(__dirname, '.data', 'menu.json');
const reservationsFilePath = path.join(__dirname, '.data', 'reservations.json');
const ordersFilePath = path.join(__dirname, '.data', 'orders.json');
const reviewsFilePath = path.join(__dirname, '.data', 'reviews.json');
const ridersFilePath = path.join(__dirname, '.data', 'riders.json');

const defaultRiders = [
  { id: 'RIDER-101', name: 'John Kamau', phone: '+254 712 345678', vehicle: 'KMCB 123A (Suzuki)', status: 'active' },
  { id: 'RIDER-102', name: 'Musa Ibrahim', phone: '+234 803 111 2222', vehicle: 'M-50-ABC (Honda)', status: 'active' },
  { id: 'RIDER-103', name: 'Chinedu Okafor', phone: '+234 812 333 4444', vehicle: 'M-100-XYZ (Boxer)', status: 'busy' }
];

if (!fs.existsSync(ridersFilePath)) {
  writeJSON(ridersFilePath, defaultRiders);
}

// Helper to read JSON files safely
function readJSON(filePath, defaultVal = []) {
  try {
    if (!fs.existsSync(filePath)) {
      return defaultVal;
    }
    const content = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(content);
  } catch (err) {
    console.error(`Error reading ${filePath}:`, err);
    return defaultVal;
  }
}

// Helper to write JSON files safely
function writeJSON(filePath, data) {
  try {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error(`Error writing ${filePath}:`, err);
    return false;
  }
}

// Email Transporter Setup
let mailTransporter = null;
let isEthereal = false;

async function getMailTransporter() {
  if (mailTransporter) return mailTransporter;

  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (host && port && user && pass) {
    console.log('Using configured SMTP settings for email delivery.');
    mailTransporter = nodemailer.createTransport({
      host,
      port: parseInt(port),
      secure: parseInt(port) === 465, // true for 465, false for other ports
      auth: { user, pass }
    });
    isEthereal = false;
  } else {
    console.log('No SMTP config found. Setting up auto-generated Ethereal SMTP client for testing.');
    try {
      const testAccount = await nodemailer.createTestAccount();
      mailTransporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass
        }
      });
      isEthereal = true;
      console.log(`Ethereal SMTP Account created. User: ${testAccount.user}`);
    } catch (err) {
      console.error('Failed to create Ethereal SMTP account. Emails will fail to send.', err);
    }
  }
  return mailTransporter;
}

// Helper to send emails
async function sendMailHelper(to, subject, htmlContent, qrCodeBase64 = null) {
  try {
    const transporter = await getMailTransporter();
    if (!transporter) {
      console.warn('Transporter not initialized. Skipping email.');
      return { success: false, error: 'Mail client not configured.' };
    }

    const sender = process.env.SENDER_EMAIL || 'reservations@ogasdishes.com';
    const mailOptions = {
      from: `"Oga's Dishes" <${sender}>`,
      to,
      subject,
      html: htmlContent,
      attachments: []
    };

    // Attach QR code as inline CID if provided
    if (qrCodeBase64) {
      const qrBuffer = Buffer.from(qrCodeBase64.split(',')[1], 'base64');
      mailOptions.attachments.push({
        filename: 'reservation-ticket.png',
        content: qrBuffer,
        cid: 'qrcode'
      });
    }

    const info = await transporter.sendMail(mailOptions);
    console.log(`Email sent successfully to ${to}. Message ID: ${info.messageId}`);

    let testUrl = null;
    if (isEthereal) {
      testUrl = nodemailer.getTestMessageUrl(info);
      console.log('--------------------------------------------------');
      console.log(`TEST EMAIL URL (Click to view): ${testUrl}`);
      console.log('--------------------------------------------------');
    }

    return { success: true, messageId: info.messageId, testUrl };
  } catch (err) {
    console.error('Error sending email:', err);
    return { success: false, error: err.message };
  }
}

// Create Email HTML Layouts
function getReservationEmailTemplate(reservation, qrAttached = true) {
  const statusLabel = reservation.status.toUpperCase();
  const statusColor = reservation.status === 'confirmed' ? '#0f5132' : '#842029';
  const qrHtml = qrAttached 
    ? `<div style="text-align: center; margin: 25px 0;">
         <img src="cid:qrcode" alt="Reservation QR Ticket" style="width: 180px; height: 180px; padding: 10px; border: 2px solid #d4af37; border-radius: 8px; background-color: #fff;" />
         <p style="font-size: 12px; color: #666; margin-top: 5px;">Scan upon arrival at the reception desk</p>
       </div>`
    : '';

  return `
    <div style="font-family: 'Outfit', 'Inter', Arial, sans-serif; background-color: #f7f9f8; padding: 40px 20px; color: #1f2937;">
      <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.05); border-top: 6px solid #0f5132;">
        
        <!-- Header -->
        <div style="background-color: #0a0f0d; padding: 30px; text-align: center;">
          <h1 style="color: #d4af37; margin: 0; font-size: 26px; letter-spacing: 2px; text-transform: uppercase;">Oga's Dishes</h1>
          <p style="color: #f3f4f6; margin: 5px 0 0 0; font-size: 14px; font-style: italic;">Taste Nigeria, Reserve Your Experience</p>
        </div>

        <!-- Body -->
        <div style="padding: 40px 30px;">
          <h2 style="color: #0f5132; margin-top: 0; font-size: 20px;">Reservation Confirmation</h2>
          <p>Dear <strong>${reservation.name}</strong>,</p>
          <p>Thank you for choosing Oga's Dishes. Your table reservation is <strong style="color: ${statusColor};">${statusLabel}</strong>. Please find your reservation details below:</p>

          <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #e5e7eb; color: #666;">Booking Code:</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #e5e7eb; font-weight: bold; text-align: right; color: #d4af37;">${reservation.code}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #e5e7eb; color: #666;">Date:</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #e5e7eb; font-weight: bold; text-align: right;">${reservation.date}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #e5e7eb; color: #666;">Time Slot:</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #e5e7eb; font-weight: bold; text-align: right;">${reservation.time}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; border-bottom: 1px solid #e5e7eb; color: #666;">Number of Guests:</td>
              <td style="padding: 10px 0; border-bottom: 1px solid #e5e7eb; font-weight: bold; text-align: right;">${reservation.guests} ${reservation.guests == 1 ? 'Guest' : 'Guests'}</td>
            </tr>
          </table>

          ${qrHtml}

          <div style="background-color: #fff9f2; padding: 20px; border-left: 4px solid #e05a10; border-radius: 4px; margin-bottom: 25px;">
            <h4 style="margin: 0 0 5px 0; color: #e05a10;">Important Information:</h4>
            <ul style="margin: 0; padding-left: 20px; font-size: 14px; line-height: 1.5;">
              <li>Please arrive 10 minutes prior to your booking.</li>
              <li>Tables are held for a maximum of 15 minutes past the reserved time.</li>
              <li>To modify or cancel your booking, use the reservation dashboard on our website and input your booking code: <strong>${reservation.code}</strong>.</li>
            </ul>
          </div>

          <div style="text-align: center; margin: 30px 0 10px 0;">
            <a href="http://localhost:3000/?booking=${reservation.code}" style="background-color: #0f5132; color: #ffffff; padding: 12px 25px; border-radius: 6px; text-decoration: none; font-weight: bold; font-size: 15px; display: inline-block;">Manage My Reservation</a>
          </div>
        </div>

        <!-- Footer -->
        <div style="background-color: #1f2937; padding: 25px; text-align: center; color: #9ca3af; font-size: 12px; border-top: 1px solid #374151;">
          <p style="margin: 0 0 5px 0; font-weight: bold; color: #f3f4f6;">OGA'S DISHES RESTAURANT</p>
          <p style="margin: 0 0 15px 0;">45 Adetokunbo Ademola Crescent, Wuse II, Abuja, Nigeria</p>
          <p style="margin: 0;">Phone: +234 812 345 6789 | Email: hello@ogasdishes.com</p>
          <p style="margin: 15px 0 0 0; font-size: 10px; color: #6b7280;">© 2026 Oga's Dishes. All rights reserved.</p>
        </div>
      </div>
    </div>
  `;
}

function getOrderEmailTemplate(order) {
  const itemsHtml = order.items.map(item => `
    <tr>
      <td style="padding: 10px 0; border-bottom: 1px solid #e5e7eb;">
        <strong>${item.name}</strong> x ${item.quantity}
      </td>
      <td style="padding: 10px 0; border-bottom: 1px solid #e5e7eb; text-align: right;">
        ₦${(item.price * item.quantity).toLocaleString()}
      </td>
    </tr>
  `).join('');

  return `
    <div style="font-family: 'Outfit', 'Inter', Arial, sans-serif; background-color: #f7f9f8; padding: 40px 20px; color: #1f2937;">
      <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.05); border-top: 6px solid #e05a10;">
        
        <!-- Header -->
        <div style="background-color: #0a0f0d; padding: 30px; text-align: center;">
          <h1 style="color: #d4af37; margin: 0; font-size: 26px; letter-spacing: 2px; text-transform: uppercase;">Oga's Dishes</h1>
          <p style="color: #f3f4f6; margin: 5px 0 0 0; font-size: 14px; font-style: italic;">Taste Nigeria, Served with Excellence</p>
        </div>

        <!-- Body -->
        <div style="padding: 40px 30px;">
          <h2 style="color: #e05a10; margin-top: 0; font-size: 20px;">Order Confirmation</h2>
          <p>Dear <strong>${order.name}</strong>,</p>
          <p>We've received your order! Our chefs are preparing your delicious Nigerian meal. Here is a copy of your receipt:</p>

          <div style="background-color: #f9fafb; padding: 15px; border-radius: 8px; margin: 20px 0; font-size: 14px;">
            <p style="margin: 0 0 8px 0;"><strong>Order Reference:</strong> ${order.orderId}</p>
            <p style="margin: 0 0 8px 0;"><strong>Service Type:</strong> ${order.type.toUpperCase()}</p>
            <p style="margin: 0 0 8px 0;"><strong>Payment Method:</strong> Cash on Delivery / Pickup</p>
            ${order.type === 'delivery' ? `<p style="margin: 0;"><strong>Delivery Address:</strong> ${order.address}</p>` : ''}
          </div>

          <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
            <thead>
              <tr style="border-bottom: 2px solid #e5e7eb; text-align: left; color: #666; font-size: 14px;">
                <th style="padding-bottom: 10px;">Item</th>
                <th style="padding-bottom: 10px; text-align: right;">Price</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
              <tr>
                <td style="padding: 15px 0 0 0; font-weight: bold; font-size: 16px;">Total Amount:</td>
                <td style="padding: 15px 0 0 0; font-weight: bold; font-size: 18px; text-align: right; color: #e05a10;">₦${order.total.toLocaleString()}</td>
              </tr>
            </tbody>
          </table>

          <div style="background-color: #ecfdf5; padding: 15px; border-left: 4px solid #10b981; border-radius: 4px; margin-top: 25px; font-size: 14px;">
            <strong>Estimated Time:</strong> ${order.type === 'delivery' ? '45 - 60 minutes' : '20 - 30 minutes'} for pickup. We will text you once your order leaves the kitchen.
          </div>
        </div>

        <!-- Footer -->
        <div style="background-color: #1f2937; padding: 25px; text-align: center; color: #9ca3af; font-size: 12px; border-top: 1px solid #374151;">
          <p style="margin: 0 0 5px 0; font-weight: bold; color: #f3f4f6;">OGA'S DISHES RESTAURANT</p>
          <p style="margin: 0 0 15px 0;">45 Adetokunbo Ademola Crescent, Wuse II, Abuja, Nigeria</p>
          <p style="margin: 0;">Phone: +234 812 345 6789 | Email: hello@ogasdishes.com</p>
          <p style="margin: 15px 0 0 0; font-size: 10px; color: #6b7280;">© 2026 Oga's Dishes. All rights reserved.</p>
        </div>
      </div>
    </div>
  `;
}

// API ENDPOINTS

// 1. Get Menu
app.get('/api/menu', (req, res) => {
  const menu = readJSON(menuFilePath, []);
  res.json(menu);
});

// 2. Make Reservation
app.post('/api/reservations', async (req, res) => {
  const { name, email, phone, date, time, guests, notes } = req.body;

  // Validation
  if (!name || !email || !phone || !date || !time || !guests) {
    return res.status(400).json({ error: 'All fields (name, email, phone, date, time, guests) are required.' });
  }

  const reservations = readJSON(reservationsFilePath, []);

  // Availability Check: Limit to max 30 guests total in any given time slot per date
  const timeSlotGuests = reservations
    .filter(res => res.date === date && res.time === time && res.status !== 'cancelled')
    .reduce((sum, res) => sum + parseInt(res.guests), 0);

  const requestedGuests = parseInt(guests);
  const maxCapacity = 30;

  if (timeSlotGuests + requestedGuests > maxCapacity) {
    return res.status(400).json({ 
      error: `Fully Booked. Only ${maxCapacity - timeSlotGuests} seats available for ${time} on ${date}.` 
    });
  }

  // Generate Booking Code: OGA-XXXXXX
  const bookingCode = `OGA-${Math.floor(100000 + Math.random() * 900000)}`;

  // Generate QR Code
  let qrCodeBase64 = null;
  try {
    qrCodeBase64 = await QRCode.toDataURL(bookingCode);
  } catch (err) {
    console.error('Failed to generate QR Code image', err);
  }

  const newReservation = {
    id: uuidv4(),
    code: bookingCode,
    name,
    email,
    phone,
    date,
    time,
    guests: requestedGuests,
    notes: notes || '',
    status: 'confirmed',
    createdAt: new Date().toISOString()
  };

  reservations.push(newReservation);
  writeJSON(reservationsFilePath, reservations);

  // Send Email (async background)
  const emailHtml = getReservationEmailTemplate(newReservation, true);
  const emailResult = await sendMailHelper(
    email, 
    `Table Reservation Confirmed - ${bookingCode}`, 
    emailHtml, 
    qrCodeBase64
  );

  res.status(201).json({
    success: true,
    message: 'Reservation booked successfully.',
    reservation: {
      code: newReservation.code,
      name: newReservation.name,
      date: newReservation.date,
      time: newReservation.time,
      guests: newReservation.guests,
      status: newReservation.status,
      qrCode: qrCodeBase64
    },
    debugEmailUrl: emailResult.testUrl // returned for local debugging UI link
  });
});

// 3. Lookup Reservation by Code
app.get('/api/reservations/:code', (req, res) => {
  const { code } = req.params;
  const reservations = readJSON(reservationsFilePath, []);
  
  const reservation = reservations.find(r => r.code === code.toUpperCase().trim());
  
  if (!reservation) {
    return res.status(404).json({ error: 'Reservation not found.' });
  }

  res.json(reservation);
});

// 4. Update Reservation
app.put('/api/reservations/:code', async (req, res) => {
  const { code } = req.params;
  const { date, time, guests, name, email, phone, notes } = req.body;
  
  const reservations = readJSON(reservationsFilePath, []);
  const index = reservations.findIndex(r => r.code === code.toUpperCase().trim());
  
  if (index === -1) {
    return res.status(404).json({ error: 'Reservation not found.' });
  }

  const oldReservation = reservations[index];

  // Availability Check if date/time or guest count changed
  if (date !== oldReservation.date || time !== oldReservation.time || parseInt(guests) !== oldReservation.guests) {
    const timeSlotGuests = reservations
      .filter(res => res.date === date && res.time === time && res.code !== oldReservation.code && res.status !== 'cancelled')
      .reduce((sum, res) => sum + parseInt(res.guests), 0);

    const requestedGuests = parseInt(guests || oldReservation.guests);
    const maxCapacity = 30;

    if (timeSlotGuests + requestedGuests > maxCapacity) {
      return res.status(400).json({ 
        error: `Modify failed: Overcapacity. Only ${maxCapacity - timeSlotGuests} seats available for ${time} on ${date}.` 
      });
    }
  }

  // Update
  const updatedReservation = {
    ...oldReservation,
    name: name || oldReservation.name,
    email: email || oldReservation.email,
    phone: phone || oldReservation.phone,
    date: date || oldReservation.date,
    time: time || oldReservation.time,
    guests: guests ? parseInt(guests) : oldReservation.guests,
    notes: notes !== undefined ? notes : oldReservation.notes,
    updatedAt: new Date().toISOString()
  };

  reservations[index] = updatedReservation;
  writeJSON(reservationsFilePath, reservations);

  // Generate QR Code
  let qrCodeBase64 = null;
  try {
    qrCodeBase64 = await QRCode.toDataURL(updatedReservation.code);
  } catch (err) {
    console.error(err);
  }

  // Send email notice
  const emailHtml = getReservationEmailTemplate(updatedReservation, true);
  const emailResult = await sendMailHelper(
    updatedReservation.email, 
    `Reservation Modified - ${updatedReservation.code}`, 
    emailHtml, 
    qrCodeBase64
  );

  res.json({
    success: true,
    message: 'Reservation updated successfully.',
    reservation: updatedReservation,
    debugEmailUrl: emailResult.testUrl
  });
});

// 5. Cancel Reservation
app.delete('/api/reservations/:code', async (req, res) => {
  const { code } = req.params;
  const reservations = readJSON(reservationsFilePath, []);
  
  const index = reservations.findIndex(r => r.code === code.toUpperCase().trim());
  
  if (index === -1) {
    return res.status(404).json({ error: 'Reservation not found.' });
  }

  const reservation = reservations[index];
  reservation.status = 'cancelled';
  reservation.updatedAt = new Date().toISOString();
  
  writeJSON(reservationsFilePath, reservations);

  // Send cancellation email
  const emailHtml = `
    <div style="font-family: Arial, sans-serif; padding: 30px; background-color: #f7f9f8; color: #333;">
      <div style="max-width: 600px; margin: 0 auto; background-color: #fff; padding: 30px; border-radius: 8px; border-top: 6px solid #842029; box-shadow: 0 4px 10px rgba(0,0,0,0.05);">
        <h2 style="color: #842029; margin-top: 0;">Reservation Cancelled</h2>
        <p>Dear <strong>${reservation.name}</strong>,</p>
        <p>This email confirms that your table reservation (Code: <strong>${reservation.code}</strong>) for <strong>${reservation.date}</strong> at <strong>${reservation.time}</strong> has been successfully cancelled.</p>
        <p>We are sorry we won't be hosting you this time. We hope to serve you in the future!</p>
        <p style="margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px; font-size: 12px; color: #666;">
          Oga's Dishes Restaurant | 45 Adetokunbo Ademola Crescent, Wuse II, Abuja
        </p>
      </div>
    </div>
  `;
  const emailResult = await sendMailHelper(
    reservation.email, 
    `Reservation Cancelled - ${reservation.code}`, 
    emailHtml
  );

  res.json({
    success: true,
    message: 'Reservation cancelled successfully.',
    debugEmailUrl: emailResult.testUrl
  });
});

// 6. Place Order
app.post('/api/orders', async (req, res) => {
  const { name, email, phone, type, address, items, total } = req.body;

  if (!name || !email || !phone || !type || !items || !items.length || !total) {
    return res.status(400).json({ error: 'All ordering details (name, email, phone, type, items, total) are required.' });
  }

  if (type === 'delivery' && !address) {
    return res.status(400).json({ error: 'Delivery address is required for delivery orders.' });
  }

  const orders = readJSON(ordersFilePath, []);
  
  const orderId = `OGA-ORDER-${Math.floor(100000 + Math.random() * 900000)}`;

  const newOrder = {
    id: uuidv4(),
    orderId,
    name,
    email,
    phone,
    type,
    address: type === 'delivery' ? address : '',
    items,
    total: parseInt(total),
    status: 'pending',
    createdAt: new Date().toISOString()
  };

  orders.push(newOrder);
  writeJSON(ordersFilePath, orders);

  // Send Order Receipt Email
  const emailHtml = getOrderEmailTemplate(newOrder);
  const emailResult = await sendMailHelper(
    email, 
    `Order Received - ${orderId}`, 
    emailHtml
  );

  res.status(201).json({
    success: true,
    message: 'Order placed successfully.',
    orderId,
    debugEmailUrl: emailResult.testUrl
  });
});

// 7. Get and Post Reviews
app.get('/api/reviews', (req, res) => {
  const reviews = readJSON(reviewsFilePath, []);
  res.json(reviews);
});

app.post('/api/reviews', (req, res) => {
  const { name, rating, comment, dish } = req.body;

  if (!name || !rating || !comment) {
    return res.status(400).json({ error: 'Name, rating, and comment are required.' });
  }

  const reviews = readJSON(reviewsFilePath, []);
  
  const newReview = {
    id: `review-${uuidv4().substring(0, 8)}`,
    name,
    rating: parseInt(rating),
    comment,
    dish: dish || 'General Experience',
    date: new Date().toISOString().split('T')[0]
  };

  reviews.unshift(newReview); // add newest review first
  writeJSON(reviewsFilePath, reviews);

  res.status(201).json({
    success: true,
    review: newReview
  });
});

// 8. Get Blog Posts
app.get('/api/blog', (req, res) => {
  const blog = readJSON(path.join(__dirname, '.data', 'blog.json'), []);
  res.json(blog);
});

// ====================================================================
// ADMIN CONTROLLER & SECURE API ENDPOINTS
// ====================================================================

// Admin Authentication Middleware
function checkAdminAuth(req, res, next) {
  const auth = req.headers['authorization'];
  const expectedPassword = process.env.ADMIN_PASSWORD || 'admin';
  if (auth === expectedPassword) {
    next();
  } else {
    res.status(401).json({ error: 'Unauthorized admin access.' });
  }
}

// Admin Password Login verification
app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;
  const expectedPassword = process.env.ADMIN_PASSWORD || 'admin';
  if (password === expectedPassword) {
    res.json({ success: true, token: expectedPassword });
  } else {
    res.status(401).json({ error: 'Incorrect admin passcode.' });
  }
});

// Get all Reservations (Admin only)
app.get('/api/admin/reservations', checkAdminAuth, (req, res) => {
  const reservations = readJSON(reservationsFilePath, []);
  res.json(reservations);
});

// Update Reservation Status (Admin only)
app.put('/api/admin/reservations/:code/status', checkAdminAuth, (req, res) => {
  const { code } = req.params;
  const { status } = req.body;
  
  if (!status) {
    return res.status(400).json({ error: 'Status is required.' });
  }

  const reservations = readJSON(reservationsFilePath, []);
  const index = reservations.findIndex(r => r.code === code.toUpperCase().trim());
  
  if (index === -1) {
    return res.status(404).json({ error: 'Reservation not found.' });
  }

  reservations[index].status = status;
  reservations[index].updatedAt = new Date().toISOString();
  writeJSON(reservationsFilePath, reservations);
  
  res.json({ success: true, reservation: reservations[index] });
});

// Get all Orders (Admin only)
app.get('/api/admin/orders', checkAdminAuth, (req, res) => {
  const orders = readJSON(ordersFilePath, []);
  res.json(orders);
});

// Update Order Status (Admin only)
app.put('/api/admin/orders/:orderId/status', checkAdminAuth, (req, res) => {
  const { orderId } = req.params;
  const { status } = req.body;
  
  if (!status) {
    return res.status(400).json({ error: 'Status is required.' });
  }

  const orders = readJSON(ordersFilePath, []);
  const index = orders.findIndex(o => o.orderId === orderId.toUpperCase().trim());
  
  if (index === -1) {
    return res.status(404).json({ error: 'Order not found.' });
  }

  orders[index].status = status;
  orders[index].updatedAt = new Date().toISOString();
  writeJSON(ordersFilePath, orders);
  
  res.json({ success: true, order: orders[index] });
});

// Get SMTP Configuration Details (Admin only)
app.get('/api/admin/smtp-status', checkAdminAuth, (req, res) => {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  res.json({
    isEthereal: isEthereal,
    configured: !!(host && user),
    host: host || 'Ethereal Mail (Mock Mode)',
    sender: process.env.SENDER_EMAIL || 'reservations@ogasdishes.com'
  });
});

// ==========================================
// RIDERS MANAGEMENT API (Admin only)
// ==========================================

// Get all Riders
app.get('/api/admin/riders', checkAdminAuth, (req, res) => {
  const riders = readJSON(ridersFilePath, defaultRiders);
  res.json(riders);
});

// Add a Rider
app.post('/api/admin/riders', checkAdminAuth, (req, res) => {
  const { name, phone, vehicle, status } = req.body;
  if (!name || !phone || !vehicle) {
    return res.status(400).json({ error: 'Rider name, phone and vehicle are required.' });
  }

  const riders = readJSON(ridersFilePath, defaultRiders);
  const newRider = {
    id: `RIDER-${Math.floor(100 + Math.random() * 900)}`,
    name,
    phone,
    vehicle,
    status: status || 'active'
  };

  riders.push(newRider);
  writeJSON(ridersFilePath, riders);
  res.json({ success: true, rider: newRider });
});

// Update Rider status/info
app.put('/api/admin/riders/:riderId', checkAdminAuth, (req, res) => {
  const { riderId } = req.params;
  const { name, phone, vehicle, status } = req.body;

  const riders = readJSON(ridersFilePath, defaultRiders);
  const index = riders.findIndex(r => r.id === riderId);

  if (index === -1) {
    return res.status(404).json({ error: 'Rider not found.' });
  }

  if (name) riders[index].name = name;
  if (phone) riders[index].phone = phone;
  if (vehicle) riders[index].vehicle = vehicle;
  if (status) riders[index].status = status;

  writeJSON(ridersFilePath, riders);
  res.json({ success: true, rider: riders[index] });
});

// Delete a Rider
app.delete('/api/admin/riders/:riderId', checkAdminAuth, (req, res) => {
  const { riderId } = req.params;
  const riders = readJSON(ridersFilePath, defaultRiders);
  const filteredRiders = riders.filter(r => r.id !== riderId);

  if (riders.length === filteredRiders.length) {
    return res.status(404).json({ error: 'Rider not found.' });
  }

  writeJSON(ridersFilePath, filteredRiders);
  res.json({ success: true });
});

// Assign Rider to Order
app.put('/api/admin/orders/:orderId/assign-rider', checkAdminAuth, (req, res) => {
  const { orderId } = req.params;
  const { riderId } = req.body; // Pass null or empty string to unassign

  const orders = readJSON(ordersFilePath, []);
  const index = orders.findIndex(o => o.orderId === orderId.toUpperCase().trim());

  if (index === -1) {
    return res.status(404).json({ error: 'Order not found.' });
  }

  if (riderId) {
    const riders = readJSON(ridersFilePath, defaultRiders);
    const riderExists = riders.some(r => r.id === riderId);
    if (!riderExists) {
      return res.status(400).json({ error: 'Invalid Rider ID.' });
    }
    orders[index].riderId = riderId;
  } else {
    orders[index].riderId = null;
  }

  orders[index].updatedAt = new Date().toISOString();
  writeJSON(ordersFilePath, orders);
  
  res.json({ success: true, order: orders[index] });
});

// Get single Order details (Public tracker)
app.get('/api/orders/:orderId', (req, res) => {
  const { orderId } = req.params;
  const orders = readJSON(ordersFilePath, []);
  const order = orders.find(o => o.orderId === orderId.toUpperCase().trim());
  
  if (!order) {
    return res.status(404).json({ error: 'Order not found.' });
  }

  // Load rider details if assigned
  let riderInfo = null;
  if (order.riderId) {
    const riders = readJSON(ridersFilePath, defaultRiders);
    riderInfo = riders.find(r => r.id === order.riderId) || null;
  }

  res.json({
    orderId: order.orderId,
    name: order.name,
    phone: order.phone,
    type: order.type,
    address: order.address,
    status: order.status,
    total: order.total,
    items: order.items,
    createdAt: order.createdAt,
    rider: riderInfo
  });
});

// Serve Frontend App (Fallback)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start Server
app.listen(PORT, () => {
  console.log(`===================================================`);
  console.log(` Oga's Dishes Backend Server running on port ${PORT}`);
  console.log(` Address: http://localhost:${PORT}`);
  console.log(`===================================================`);
});
