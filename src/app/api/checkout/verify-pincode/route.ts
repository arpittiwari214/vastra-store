import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { pincode } = await request.json();

    if (!pincode || pincode.length !== 6) {
      return NextResponse.json({ serviceable: false, message: "Invalid PIN code" }, { status: 400 });
    }

    // Future architecture: Verify against delivery partner API (Delhivery/BlueDart)
    // For Version 1, all valid Indian PIN codes are serviceable.
    
    return NextResponse.json({ 
      serviceable: true, 
      message: "Delivery Available" 
    });
    
  } catch (error) {
    return NextResponse.json({ error: "Server error checking PIN code" }, { status: 500 });
  }
}
