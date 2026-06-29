import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { pool } from '@/lib/db'

async function requireAdmin() {
  const session = await getServerSession(authOptions)
  if (!session || !session.user || !(session.user as any).is_admin) {
    return null
  }
  return session
}

export async function GET(req: NextRequest) {
  try {
    const session = await requireAdmin()
    if (!session) {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 })
    }

    const [reviews] = await pool.query(
      `SELECT r.id, r.rating, r.comment, r.created_at,
              u.name as reviewer_name,
              pu.name as provider_name
       FROM reviews r
       JOIN bookings b ON r.booking_id = b.id
       JOIN users u ON r.reviewer_id = u.id
       JOIN providers p ON b.provider_id = p.id
       JOIN users pu ON p.user_id = pu.id
       ORDER BY r.created_at DESC`
    )

    return NextResponse.json({ reviews })
  } catch (error) {
    console.error('Admin fetch reviews error:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await requireAdmin()
    if (!session) {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 })
    }

    const { searchParams } = new URL(req.url)
    const reviewId = searchParams.get('id')

    if (!reviewId) {
      return NextResponse.json({ error: 'Review id is required' }, { status: 400 })
    }

    await pool.query('DELETE FROM reviews WHERE id = ?', [reviewId])

    return NextResponse.json({ message: 'Review deleted' })
  } catch (error) {
    console.error('Admin delete review error:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}