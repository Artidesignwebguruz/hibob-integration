
import { NextResponse } from 'next/server';

// HiBob API credentials
const serviceUserId = process.env.SERVICE_USER_ID;
const serviceUserToken = process.env.SERVICE_USER_TOKEN;
const credentials = Buffer.from(
  `${serviceUserId}:${serviceUserToken}`
).toString("base64");

// 🎯 Function to fetch single job by ID
async function fetchHiBobJobById(jobId, preferredLanguage) {
  try {
    let jobUrl = `https://api.hibob.com/v1/hiring/job-ads/${jobId}`;
    if (preferredLanguage) {
      jobUrl += `?preferredLanguage=${preferredLanguage}`;
    }

    const response = await fetch(jobUrl, {
      method: "GET",
      headers: {
        Authorization: `Basic ${credentials}`,
        Accept: "application/json",
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        `HiBob API error ${response.status}: ${JSON.stringify(data)}`
      );
    }

    return data;
  } catch (err) {
    console.log("❌ Error fetching HiBob job by ID:", err);
    throw err;
  }
}

export async function GET(request, { params }) {
  try {
    const jobId = params.id;
    const { searchParams } = new URL(request.url);
    const preferredLanguage = searchParams.get('preferredLanguage');
    const data = await fetchHiBobJobById(jobId, preferredLanguage);
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
