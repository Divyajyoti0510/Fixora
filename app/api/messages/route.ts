import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { pool } from '@/lib/db'
import { pusherServer } from '@/lib/pusher'

// Send a message
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const senderId = (session.user as any).id
    const { booking_id, message } = await req.json()

    if (!booking_id || !message?.trim()) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Verify this user is part of this booking (either the customer or the provider)
    const [bookingRows] = await pool.query(
      `SELECT b.customer_id, p.user_id as provider_user_id
       FROM bookings b
       JOIN providers p ON b.provider_id = p.id
       WHERE b.id = ?`,
      [booking_id]
    ) as any

    if (bookingRows.length === 0) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
    }

    const booking = bookingRows[0]
    const isAuthorized = String(booking.customer_id) === String(senderId) || String(booking.provider_user_id) === String(senderId)

    if (!isAuthorized) {
      return NextResponse.json({ error: 'Not authorized for this booking' }, { status: 403 })
    }

    const [result] = await pool.query(
      'INSERT INTO messages (booking_id, sender_id, message) VALUES (?, ?, ?)',
      [booking_id, senderId, message.trim()]
    ) as any

    const newMessage = {
      id: result.insertId,
      booking_id,
      sender_id: senderId,
      sender_name: session.user.name,
      message: message.trim(),
      created_at: new Date().toISOString(),
    }

    // Broadcast to everyone subscribed to this booking's chat channel
    await pusherServer.trigger(`booking-${booking_id}`, 'new-message', newMessage)

    return NextResponse.json({ message: newMessage }, { status: 201 })
  } catch (error) {
    console.error('Send message error:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}

// Fetch message history for a booking
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const { searchParams } = new URL(req.url)
    const bookingId = searchParams.get('booking_id')

    if (!bookingId) {
      return NextResponse.json({ error: 'booking_id is required' }, { status: 400 })
    }

    // Verify authorization again
    const [bookingRows] = await pool.query(
      `SELECT b.customer_id, p.user_id as provider_user_id
       FROM bookings b
       JOIN providers p ON b.provider_id = p.id
       WHERE b.id = ?`,
      [bookingId]
    ) as any

    if (bookingRows.length === 0) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
    }

    const booking = bookingRows[0]
    const isAuthorized = String(booking.customer_id) === String(userId) || String(booking.provider_user_id) === String(userId)

    if (!isAuthorized) {
      return NextResponse.json({ error: 'Not authorized for this booking' }, { status: 403 })
    }

    const [messages] = await pool.query(
      `SELECT m.id, m.booking_id, m.sender_id, m.message, m.created_at, u.name as sender_name
       FROM messages m
       JOIN users u ON m.sender_id = u.id
       WHERE m.booking_id = ?
       ORDER BY m.created_at ASC`,
      [bookingId]
    )

    return NextResponse.json({ messages })
  } catch (error) {
    console.error('Fetch messages error:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}