import { auth } from "@/auth";
import { CSV_TEMPLATE_HEADER, toCsv } from "@/lib/csv";

export async function GET() {
  const session = await auth();
  if (!session?.user) return new Response("Unauthorised", { status: 401 });
  const example = [
    "Example Brand",
    "EX-25ELPT",
    "Example 25 Electric Start",
    "25",
    "4-stroke",
    "long",
    "electric",
    "tiller",
    "power trim",
    "EFI",
    "498",
    "71",
    "standard",
    "used",
    "2020",
    "150",
    "INTERNAL-SERIAL",
    "",
    "in stock",
    "",
    "3 months workshop warranty, honoured by us",
    "Delete this example row. Write your own description here.",
    "Engine\nOwner's manual",
    "",
    "",
    "",
    "https://example.com/photo-1.jpg | https://example.com/photo-2.jpg",
  ];
  return new Response("﻿" + toCsv([CSV_TEMPLATE_HEADER, example]), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="engine-import-template.csv"',
    },
  });
}
