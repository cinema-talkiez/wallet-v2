// netlify/functions/auto-credit.js
const jwt = require('jsonwebtoken');
const User = require('../../backend/models/User');
const connectDB = require('../../backend/db');

exports.handler = async (event) => {
  const headers = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers, body: '{}' };

  const token = event.headers.authorization?.split('Bearer ')[1];
  if (!token) return { statusCode: 401, headers, body: '{}' };

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return { statusCode: 401, headers, body: '{}' };
  }

  let body;
  try { body = JSON.parse(event.body); } catch { return { statusCode: 400, headers, body: '{}' }; }

  const { userId, amount } = body;

  if (userId !== payload.id || amount !== 10) {
    return { statusCode: 403, headers, body: '{}' };
  }

  await connectDB();

  const user = await User.findByIdAndUpdate(
    userId,
    { $inc: { wallet: 10 } },
    { new: true }
  );

  if (!user) return { statusCode: 404, headers, body: '{}' };

  console.log('₹10 BONUS CLAIMED SUCCESSFULLY');
  console.log('User:', user.name, '| Email:', user.email, '| New Balance: ₹' + user.wallet);

  return {
    statusCode: 200,
    headers,
    body: JSON.stringify({ success: true, newBalance: user.wallet })
  };
};