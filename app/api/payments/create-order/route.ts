import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { pool } from '@/lib/db'
import Razorpay from 'razorpay'

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
})

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const { booking_id, amount } = await req.json()

    if (!booking_id || !amount) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Verify this booking belongs to this customer and is accepted
    const [bookingRows] = await pool.query(
      'SELECT id, status, payment_status FROM bookings WHERE id = ? AND customer_id = ?',
      [booking_id, userId]
    ) as any

    if (bookingRows.length === 0) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
    }

    const booking = bookingRows[0]

    if (booking.status !== 'accepted') {
      return NextResponse.json({ error: 'You can only pay for accepted bookings' }, { status: 400 })
    }

    if (booking.payment_status === 'paid') {
      return NextResponse.json({ error: 'This booking is already paid' }, { status: 409 })
    }

    // Razorpay expects amount in paise (smallest currency unit)
    const order = await razorpay.orders.create({
      amount: Math.round(Number(amount) * 100),
      currency: 'INR',
      receipt: `booking_${booking_id}`,
    })

    // Store the order id and amount on the booking
    await pool.query(
      'UPDATE bookings SET razorpay_order_id = ?, amount = ? WHERE id = ?',
      [order.id, amount, booking_id]
    )

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
    })
  } catch (error) {
    console.error('Create order error:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}