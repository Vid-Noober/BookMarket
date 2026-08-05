import { NextResponse } from "next/server";

const STRAPI_URL = process.env.NEXT_PUBLIC_STRAPI_API_URL;
const STRAPI_ADMIN_TOKEN = process.env.STRAPI_ADMIN_TOKEN;

export async function PUT(req, { params }) {
  if (!STRAPI_ADMIN_TOKEN || !STRAPI_URL) {
    return new Response(
      JSON.stringify({ error: "Missing STRAPI_ADMIN_TOKEN or NEXT_PUBLIC_STRAPI_API_URL on server" }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
  const id = params.id;
  const body = await req.json();
  const res = await fetch(`${STRAPI_URL}/api/announcements/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${STRAPI_ADMIN_TOKEN}`,
    },
    body: JSON.stringify({ data: body }),
  });
  const data = await res.json().catch(() => null);
  return NextResponse.json(data, { status: res.status });
}

export async function DELETE(req, { params }) {
  if (!STRAPI_ADMIN_TOKEN || !STRAPI_URL) {
    return new Response(
      JSON.stringify({ error: "Missing STRAPI_ADMIN_TOKEN or NEXT_PUBLIC_STRAPI_API_URL on server" }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }
  const id = params.id;
  const res = await fetch(`${STRAPI_URL}/api/announcements/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${STRAPI_ADMIN_TOKEN}`,
    },
  });
  const data = await res.json().catch(() => null);
  return NextResponse.json(data, { status: res.status });
}
