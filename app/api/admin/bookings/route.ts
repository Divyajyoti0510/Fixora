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

    const [bookings] = await pool.query(
      `SELECT b.id, b.status, b.payment_status, b.amount, b.scheduled_time, b.address, b.created_at,
              s.name as service_name,
              cu.name as customer_name, cu.email as customer_email,
              pu.name as provider_name, pu.email as provider_email
       FROM bookings b
       JOIN services s ON b.service_id = s.id
       JOIN users cu ON b.customer_id = cu.id
       JOIN providers p ON b.provider_id = p.id
       JOIN users pu ON p.user_id = pu.id
       ORDER BY b.created_at DESC
       LIMIT 100`
    )

    return NextResponse.json({ bookings })
  } catch (error) {
    console.error('Admin fetch bookings error:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}