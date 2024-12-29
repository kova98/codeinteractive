import { PrismaClient } from '@prisma/client';

export async function POST(req) {
  const prisma = new PrismaClient();
  try {
    // Parse the incoming form data
    const bodyText = await req.text();
    const formData = new URLSearchParams(bodyText);

    // Extract the fields
    const name = formData.get('name');
    const email = formData.get('email');
    const comment = formData.get('comment');
    console.log('name:', name);
    console.log('email:', email);
    console.log('comment:', comment);

    // Validate required fields
    if (!name || !email || !comment) {
      return Response.json(
        { msg: 'All fields are required.' },
        {
          status: 400,
        }
      );
    }

    // Store feedback in the database
    const feedback = await prisma.feedback.create({
      data: { name, email, comment },
    });

    const baseUrl = new URL(req.url); // Get the base URL from the request
    const redirectUrl = new URL('/feedback/success', baseUrl);

    return Response.redirect(redirectUrl, 303);
  } catch (error) {
    console.error('Error saving feedback:', error);
    return Response.json(
      { error: 'An error occurred while sending your feedback.' },
      {
        status: 500,
      }
    );
  }
}
