import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { pool } from '@/lib/db'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const userId = (session.user as any).id
    const { id: bookingId } = await params

    const { status } = await req.json()

    const validStatuses = ['accepted', 'rejected', 'completed', 'cancelled']
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
    }

    const [providerRows] = await pool.query(
      'SELECT id FROM providers WHERE user_id = ?',
      [userId]
    ) as any

    if (providerRows.length === 0) {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 })
    }

    const providerId = providerRows[0].id

    const [bookingRows] = await pool.query(
      'SELECT id FROM bookings WHERE id = ? AND provider_id = ?',
      [bookingId, providerId]
    ) as any

    if (bookingRows.length === 0) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
    }

    await pool.query(
      'UPDATE bookings SET status = ? WHERE id = ?',
      [status, bookingId]
    )

    return NextResponse.json({ message: 'Booking updated' })
  } catch (error) {
    console.error('Update booking error:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}