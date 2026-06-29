import { NextRequest, NextResponse } from 'next/server'
import { pool } from '@/lib/db'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const category = searchParams.get('category')
    const location = searchParams.get('location')

    let query = `
      SELECT 
        p.id as provider_id,
        p.service_category,
        p.bio,
        p.experience_years,
        p.verified,
        p.rating_avg,
        p.profile_photo_url,
        p.location_city,
        u.name as provider_name,
        u.phone
      FROM providers p
      JOIN users u ON p.user_id = u.id
    `
    const conditions: string[] = []
    const params: any[] = []

    if (category) {
      conditions.push('p.service_category = ?')
      params.push(category)
    }

    if (location) {
      conditions.push('p.location_city LIKE ?')
      params.push(`%${location}%`)
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ')
    }

    query += ' ORDER BY p.rating_avg DESC, p.created_at DESC'

    const [providers]: any = await pool.query(query, params)

    // Fetch services for each provider
    for (const provider of providers) {
  const [services] = await pool.query(
    'SELECT id, name, description, price_range FROM services WHERE provider_id = ?',
    [provider.provider_id]
  )
  provider.services = services

  const [reviews] = await pool.query(
    `SELECT r.rating, r.comment, u.name as reviewer_name
     FROM reviews r
     JOIN bookings b ON r.booking_id = b.id
     JOIN users u ON r.reviewer_id = u.id
     WHERE b.provider_id = ?
     ORDER BY r.created_at DESC
     LIMIT 3`,
    [provider.provider_id]
  )
  provider.reviews = reviews
}

    return NextResponse.json({ providers })
  } catch (error) {
    console.error('Browse error:', error)
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 })
  }
}