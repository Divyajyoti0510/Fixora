import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/app/api/auth/[...nextauth]/route'
import { pool } from '@/lib/db'

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const userId = (session.user as any).id

    // Find this user's provider profile
    const [providerRows] = await pool.query(
      'SELECT id FROM providers WHERE user_id = ?',
      [userId]
    ) as any

    if (providerRows.length === 0) {
      return NextResponse.json({ error: 'You need a provider profile first' }, { status: 403 })
    }

    const providerId = providerRows[0].id

    const { name, description, price_range } = await req.json()

    if (!name) {
      return NextResponse.json({ error: 'Service name is required' }, { status: 400 })
    }

    const [result] = await pool.query(
      'INSERT INTO services (provider_id, name, description, price_range) VALUES (?, ?, ?, ?)',
      [providerId, name, description || null, price_range || null]
    ) as any

    return NextResponse.json({ message: 'Service added', serviceId: result.insertId }, { status: 201 })
  } catch (error) {
    console.error('Add service error:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || !session.user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const userId = (session.user as any).id

    const [providerRows] = await pool.query(
      'SELECT id FROM providers WHERE user_id = ?',
      [userId]
    ) as any

    if (providerRows.length === 0) {
      return NextResponse.json({ services: [] })
    }

    const providerId = providerRows[0].id

    const [services] = await pool.query(
      'SELECT * FROM services WHERE provider_id = ? ORDER BY created_at DESC',
      [providerId]
    )

    return NextResponse.json({ services })
  } catch (error) {
    console.error('Fetch services error:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}