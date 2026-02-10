import { createTradeSchema } from '@/lib/validations/trade';
import { loginSchema, signupSchema } from '@/lib/validations/auth';

export async function GET() {
  // Provide schema information as JSON
  const schemas = {
    trade: {
      create: createTradeSchema.shape,
      fields: Object.keys(createTradeSchema.shape),
    },
    auth: {
      login: loginSchema.shape,
      signup: signupSchema.shape,
    },
  };

  return Response.json(schemas);
}
