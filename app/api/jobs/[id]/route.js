
import { NextResponse } from 'next/server';

// HiBob API credentials
const serviceUserId = process.env.SERVICE_USER_ID;
const serviceUserToken = process.env.SERVICE_USER_TOKEN;
const credentials = Buffer.from(
  `${serviceUserId}:${serviceUserToken}`
).toString("base64");

const ALLOWED_ORIGINS = [
  'https://overdose-site.webflow.io',
  'https://overdose.digital'
];

function getAllowedOrigin(request) {
  const origin = request.headers.get('origin');
  return ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
}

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
      const err = new Error(
        `HiBob API error ${response.status}: ${JSON.stringify(data)}`
      );
      err.status = response.status;
      throw err;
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
    
    const response = NextResponse.json(data);
    response.headers.set(
      "Access-Control-Allow-Origin",
      getAllowedOrigin(request)
    );
    response.headers.set("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
    response.headers.set(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization"
    );
    
    return response;
  } catch (err) {
    const status = err.status || 500;
    const errorResponse = NextResponse.json(
      { error: err.message },
      { status }
    );
    errorResponse.headers.set(
      "Access-Control-Allow-Origin",
      getAllowedOrigin(request)
    );
    return errorResponse;
  }
}

export async function OPTIONS(request) {
  return new Response(null, {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": getAllowedOrigin(request),
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    },
  });
}
