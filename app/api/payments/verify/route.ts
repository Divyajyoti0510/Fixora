import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { pool } from '@/lib/db'
import crypto from 'crypto'

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const { booking_id, razorpay_order_id, razorpay_payment_id, razorpay_signature } = await req.json()

    if (!booking_id || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json({ error: 'Missing payment details' }, { status: 400 })
    }

    // Verify the signature using HMAC SHA256 with our secret key
    const body = `${razorpay_order_id}|${razorpay_payment_id}`
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
      .update(body)
      .digest('hex')

    if (expectedSignature !== razorpay_signature) {
      return NextResponse.json({ error: 'Payment verification failed' }, { status: 400 })
    }

    // Signature is valid — mark booking as paid
    await pool.query(
      'UPDATE bookings SET payment_status = ?, razorpay_payment_id = ? WHERE id = ?',
      ['paid', razorpay_payment_id, booking_id]
    )

    return NextResponse.json({ message: 'Payment verified successfully' })
  } catch (error) {
    console.error('Verify payment error:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}