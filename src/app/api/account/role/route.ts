import { ObjectId } from "mongodb";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

const allowedRoles = ["patient", "operator"];

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });

  if (!session) {
    return Response.json({ message: "Please sign in first." }, { status: 401 });
  }

  if (session.user.isSuspended) {
    return Response.json({ message: "Your account is suspended." }, { status: 403 });
  }

  if (session.user.roleChosen !== false) {
    return Response.json(
      { message: "You have already chosen your role." },
      { status: 409 },
    );
  }

  const body = await request.json().catch(() => null);
  const role = body?.role;

  if (!allowedRoles.includes(role)) {
    return Response.json(
      { message: "Please choose patient or doctor." },
      { status: 400 },
    );
  }

  if (!ObjectId.isValid(session.user.id)) {
    return Response.json(
      { message: "Your account could not be found." },
      { status: 404 },
    );
  }

  const result = await db.collection("user").updateOne(
    { _id: new ObjectId(session.user.id), roleChosen: false },
    { $set: { role, roleChosen: true, updatedAt: new Date() } },
  );

  if (result.matchedCount === 0) {
    return Response.json(
      { message: "You have already chosen your role." },
      { status: 409 },
    );
  }

  return Response.json({ role });
}
