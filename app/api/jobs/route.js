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

const ALL_FIELDS = [
  "/jobAd/id",
  "/jobAd/title",
  "/jobAd/description",
  "/jobAd/department",
  "/jobAd/employmentType",
  "/jobAd/applyUrl",
  "/jobAd/benefits",
  "/jobAd/responsibilities",
  "/jobAd/requirements",
  "/jobAd/languageCode",
  "/jobAd/country",
  "/jobAd/site",
  "/jobAd/siteId",
  "/jobAd/employmentTypeId",
  "/jobAd/departmentId",
  "/jobAd/sectionLabels/description",
  "/jobAd/sectionLabels/requirements",
  "/jobAd/sectionLabels/responsibilities",
  "/jobAd/sectionLabels/benefits",
];

const CORE_FIELDS = [
  "/jobAd/id",
  "/jobAd/title",
  "/jobAd/description",
  "/jobAd/department",
  "/jobAd/country",
  "/jobAd/site",
  "/jobAd/sectionLabels/description",
  "/jobAd/sectionLabels/requirements",
  "/jobAd/sectionLabels/responsibilities",
  "/jobAd/sectionLabels/benefits",
];

// 🧠 Function to fetch jobs from HiBob API
async function fetchHiBobJobs(limit = 50, fields = ALL_FIELDS) {
  const body = {
    fields,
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
    const err = new Error(
      `HiBob API error ${response.status}: ${JSON.stringify(data)}`
    );
    err.status = response.status;
    throw err;
  }

  return data;
}

export async function GET(request) {
  const origin = getAllowedOrigin(request);
  const corsHeaders = {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  };

  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit")) || 50;

    let data;
    let warnings;

    try {
      data = await fetchHiBobJobs(limit);
    } catch (err) {
      if (err.status === 400) {
        console.log("⚠️ Full field request failed, retrying with core fields only");
        data = await fetchHiBobJobs(limit, CORE_FIELDS);
        warnings = [
          "Some fields were unavailable from HiBob API. Returning partial data with core fields only.",
        ];
      } else {
        throw err;
      }
    }

    const responseBody = warnings ? { ...data, warnings } : data;
    const response = NextResponse.json(responseBody);
    Object.entries(corsHeaders).forEach(([k, v]) => response.headers.set(k, v));
    return response;
  } catch (err) {
    const errorResponse = NextResponse.json(
      { error: err.message },
      { status: 500 }
    );
    Object.entries(corsHeaders).forEach(([k, v]) => errorResponse.headers.set(k, v));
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
