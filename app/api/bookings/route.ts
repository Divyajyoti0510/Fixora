import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { pool } from '@/lib/db'

// Create a new booking (customer books a service)
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const customerId = (session.user as any).id

    const { service_id, provider_id, scheduled_time, address } = await req.json()

    if (!service_id || !provider_id || !scheduled_time || !address) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const [result] = await pool.query(
      'INSERT INTO bookings (customer_id, provider_id, service_id, scheduled_time, address, status) VALUES (?, ?, ?, ?, ?, ?)',
      [customerId, provider_id, service_id, scheduled_time, address, 'pending']
    ) as any

    return NextResponse.json({ message: 'Booking created', bookingId: result.insertId }, { status: 201 })
  } catch (error) {
    console.error('Booking creation error:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}

// Get bookings — for customer (their own bookings) or provider (bookings they received)
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const role = (session.user as any).role

    if (role === 'provider') {
      // Find this provider's profile id
      const [providerRows] = await pool.query(
        'SELECT id FROM providers WHERE user_id = ?',
        [userId]
      ) as any

      if (providerRows.length === 0) {
        return NextResponse.json({ bookings: [] })
      }

      const providerId = providerRows[0].id

      const [bookings] = await pool.query(
  `SELECT b.*, s.name as service_name, u.name as customer_name, u.phone as customer_phone,
          EXISTS(
            SELECT 1 FROM messages m
            LEFT JOIN message_reads mr ON mr.booking_id = m.booking_id AND mr.user_id = ?
            WHERE m.booking_id = b.id
              AND m.sender_id != ?
              AND (mr.last_read_at IS NULL OR m.created_at > mr.last_read_at)
          ) as has_unread
   FROM bookings b
   JOIN services s ON b.service_id = s.id
   JOIN users u ON b.customer_id = u.id
   WHERE b.provider_id = ?
   ORDER BY b.created_at DESC`,
  [userId, userId, providerId]
)

      return NextResponse.json({ bookings })
    } else {
      // Customer's own bookings
      const [bookings] = await pool.query(
  `SELECT b.*, s.name as service_name, u.name as provider_name, u.phone as provider_phone,
          EXISTS(SELECT 1 FROM reviews r WHERE r.booking_id = b.id) as has_review,
          EXISTS(
            SELECT 1 FROM messages m
            LEFT JOIN message_reads mr ON mr.booking_id = m.booking_id AND mr.user_id = ?
            WHERE m.booking_id = b.id
              AND m.sender_id != ?
              AND (mr.last_read_at IS NULL OR m.created_at > mr.last_read_at)
          ) as has_unread
   FROM bookings b
   JOIN services s ON b.service_id = s.id
   JOIN providers p ON b.provider_id = p.id
   JOIN users u ON p.user_id = u.id
   WHERE b.customer_id = ?
   ORDER BY b.created_at DESC`,
  [userId, userId, userId]
)

      return NextResponse.json({ bookings })
    }
  } catch (error) {
    console.error('Fetch bookings error:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}