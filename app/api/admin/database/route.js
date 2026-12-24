import { NextResponse } from "next/server";
import { clearScoreboardData } from "@/db/queries/lap-times";
import { isPasswordChangeRequired, isValidAdminSessionToken } from "@/lib/auth";
import { ADMIN_SESSION_COOKIE, CLEAR_DATABASE_CONFIRMATION } from "@/lib/constants";
import { adminText } from "@/lib/admin-text";

export async function DELETE(request) {
  try {
    const sessionToken = request.cookies.get(ADMIN_SESSION_COOKIE)?.value || "";

    if (!isValidAdminSessionToken(sessionToken)) {
      return NextResponse.json({ error: adminText.auth.notAuthenticated }, { status: 401 });
    }

    if (await isPasswordChangeRequired()) {
      return NextResponse.json({ error: adminText.auth.passwordChangeRequired }, { status: 403 });
    }

    const body = await request.json().catch(() => null);

    if (body?.confirmation !== CLEAR_DATABASE_CONFIRMATION) {
      return NextResponse.json({ error: adminText.clearDatabase.confirmationError }, { status: 400 });
    }

    const result = await clearScoreboardData();

    return NextResponse.json({
      success: true,
      message: adminText.clearDatabase.success
        .replace("{count}", String(result.lapTimeCount))
        .replace("{drivers}", String(result.driverCount))
    });
  } catch (error) {
    console.error("Failed to clear database", error);

    return NextResponse.json({ error: adminText.clearDatabase.serverError }, { status: 500 });
  }
}
