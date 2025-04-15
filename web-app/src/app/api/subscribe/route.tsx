import { PrismaClient } from '@prisma/client';

export async function POST(req: Request) {
  const prisma = new PrismaClient();

  const requestJson = await req.json();
  const email = requestJson['email'];
  if (!email || typeof email !== 'string') {
    return Response.json(`Invalid email`, {
      status: 400,
    });
  }

  try {
    const newSubscription = await prisma.subscription.create({
      data: {
        email,
      },
    });
    return Response.json(newSubscription, {
      status: 200,
    });
  } catch (error) {
    console.error('Error creating subscription: ' + email, error);
    // log it
    return Response.json(
      { error: 'Error saving subscription' },
      {
        status: 500,
      }
    );
  }
}
