import { NextResponse } from "next/server";

// HiBob API credentials
const serviceUserId = process.env.SERVICE_USER_ID;
const serviceUserToken = process.env.SERVICE_USER_TOKEN;
const credentials = Buffer.from(
  `${serviceUserId}:${serviceUserToken}`
).toString("base64");

const API_URL = process.env.API_URL;

const ALLOWED_ORIGINS = [
  'https://overdose-site.webflow.io',
  'https://overdose.digital'
];

function getAllowedOrigin(request) {
  const origin = request.headers.get('origin');
  return ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
}

// 🧠 Function to fetch jobs from HiBob API
async function fetchHiBobJobs(limit = 50) {
  try {
    const body = {
      fields: [
        "/jobAd/id",
        "/jobAd/title",
        "/jobAd/description",
        "/jobAd/department",
        "/jobAd/employmentType",
        "jobAd/applyUrl",
        "/jobAd/benefits",
        "/jobAd/responsibilities",
        "/jobAd/requirements",
        "/jobAd/languageCode",
        "/jobAd/country",
        "/jobAd/site",
        "/jobAd/siteId",
        "/jobAd/employmentTypeId",
        "/jobAd/departmentId",
      ],
      filters: [],
      pagination: { limit },
      includeHumanReadable: true,
    };
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        Authorization: `Basic ${credentials}`,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        `HiBob API error ${response.status}: ${JSON.stringify(data)}`
      );
    }

    return data;
  } catch (err) {
    console.log("❌ Error fetching HiBob jobs:", err);
    throw err;
  }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit")) || 50;
    const data = await fetchHiBobJobs(limit);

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
    const errorResponse = NextResponse.json(
      { error: err.message },
      { status: 500 }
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
