export async function GET() {
  const content = `Contact: mailto:[LEGAL_SECURITY_EMAIL]
Expires: 2027-10-31T00:00:00.000Z
Preferred-Languages: en
Canonical: https://brethrenhq.xyz/.well-known/security.txt
Policy: https://brethrenhq.xyz/security
`;

  return new Response(content, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
    },
  });
}
