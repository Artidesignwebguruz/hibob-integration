
import { NextResponse } from 'next/server';

// HiBob API credentials
const serviceUserId = process.env.SERVICE_USER_ID;
const serviceUserToken = process.env.SERVICE_USER_TOKEN;
const credentials = Buffer.from(
  `${serviceUserId}:${serviceUserToken}`
).toString("base64");

const API_URL = process.env.API_URL;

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
    console.log("Fetching HiBob jobs...", body, API_URL, credentials);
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
    const limit = parseInt(searchParams.get('limit')) || 50;
    const data = await fetchHiBobJobs(limit);
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
