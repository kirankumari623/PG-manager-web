import { NextRequest } from "next/server";
import { signInVia } from "@/lib/server/signIn";

export const POST = (req: NextRequest) => signInVia(req, "/api/auth/signup");
