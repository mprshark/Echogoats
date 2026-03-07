import { NextRequest, NextResponse } from 'next/server';
import { getAllSettings, getSetting, updateSetting } from '@/db/db';

// GET handler to fetch all settings or a specific setting
export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url);
    const key = url.searchParams.get('key');
    
    if (key) {
      const setting = await getSetting(key);
      if (!setting) {
        return NextResponse.json({ error: 'Setting not found' }, { status: 404 });
      }
      return NextResponse.json({ setting });
    } else {
      const settings = await getAllSettings();
      return NextResponse.json({ settings });
    }
  } catch (error) {
    console.error('Error fetching settings:', error);
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 });
  }
}

// POST handler to update a setting
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { key, value } = body;
    
    if (!key || value === undefined) {
      return NextResponse.json({ error: 'Key and value are required' }, { status: 400 });
    }
    
    const success = await updateSetting(key, value);
    
    if (success) {
      return NextResponse.json({ success: true, message: 'Setting updated successfully' });
    } else {
      return NextResponse.json({ error: 'Failed to update setting' }, { status: 500 });
    }
  } catch (error) {
    console.error('Error updating setting:', error);
    return NextResponse.json({ error: 'Failed to update setting' }, { status: 500 });
  }
} 