import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { pool } from '@/lib/db'

// Submit a review for a completed booking
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const { booking_id, rating, comment } = await req.json()

    if (!booking_id || !rating) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json({ error: 'Rating must be between 1 and 5' }, { status: 400 })
    }

    // Verify this booking belongs to this customer and is completed
    const [bookingRows] = await pool.query(
      'SELECT id, provider_id, status FROM bookings WHERE id = ? AND customer_id = ?',
      [booking_id, userId]
    ) as any

    if (bookingRows.length === 0) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
    }

    const booking = bookingRows[0]

    if (booking.status !== 'completed') {
      return NextResponse.json({ error: 'You can only review completed bookings' }, { status: 400 })
    }

    // Check if already reviewed
    const [existing] = await pool.query(
      'SELECT id FROM reviews WHERE booking_id = ?',
      [booking_id]
    ) as any

    if (existing.length > 0) {
      return NextResponse.json({ error: 'You already reviewed this booking' }, { status: 409 })
    }

    // Insert the review
    await pool.query(
      'INSERT INTO reviews (booking_id, reviewer_id, rating, comment) VALUES (?, ?, ?, ?)',
      [booking_id, userId, rating, comment || null]
    )

    // Recalculate the provider's average rating
    const [avgResult] = await pool.query(
      `SELECT AVG(r.rating) as avg_rating
       FROM reviews r
       JOIN bookings b ON r.booking_id = b.id
       WHERE b.provider_id = ?`,
      [booking.provider_id]
    ) as any

    const newAvg = avgResult[0].avg_rating || 0

    await pool.query(
      'UPDATE providers SET rating_avg = ? WHERE id = ?',
      [newAvg, booking.provider_id]
    )

    return NextResponse.json({ message: 'Review submitted' }, { status: 201 })
  } catch (error) {
    console.error('Review submission error:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}

// Get reviews for a specific provider (used on Browse page)
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const providerId = searchParams.get('provider_id')

    if (!providerId) {
      return NextResponse.json({ error: 'provider_id is required' }, { status: 400 })
    }

    const [reviews] = await pool.query(
      `SELECT r.id, r.rating, r.comment, r.created_at, u.name as reviewer_name
       FROM reviews r
       JOIN bookings b ON r.booking_id = b.id
       JOIN users u ON r.reviewer_id = u.id
       WHERE b.provider_id = ?
       ORDER BY r.created_at DESC
       LIMIT 10`,
      [providerId]
    )

    return NextResponse.json({ reviews })
  } catch (error) {
    console.error('Fetch reviews error:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}