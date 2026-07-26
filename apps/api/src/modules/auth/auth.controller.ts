import type { Request, Response, NextFunction } from "express";
import {
  signupService,
  loginService,
  refreshTokenService,
  logoutService,
  forgotPasswordService,
  resetPasswordService,
  googleOAuthService,
} from "./auth.service";
import {
  signupSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "./auth.schema";

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

function setRefreshCookie(res: Response, token: string) {
  res.cookie("refreshToken", token, COOKIE_OPTIONS);
}

function clearRefreshCookie(res: Response) {
  res.clearCookie("refreshToken", COOKIE_OPTIONS);
}

export async function signup(req: Request, res: Response, next: NextFunction) {
  try {
    const data = signupSchema.parse(req.body);
    const { user, accessToken, refreshToken } = await signupService(data);
    setRefreshCookie(res, refreshToken);
    res.status(201).json({
      accessToken,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const data = loginSchema.parse(req.body);
    const { user, accessToken, refreshToken } = await loginService(data);
    setRefreshCookie(res, refreshToken);
    res.json({
      accessToken,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function refresh(req: Request, res: Response, next: NextFunction) {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) {
      res.status(401).json({ error: "Refresh token missing" });
      return;
    }
    const { accessToken, refreshToken } = await refreshTokenService(token);
    setRefreshCookie(res, refreshToken);
    res.json({ accessToken });
  } catch (err) {
    next(err);
  }
}

export async function logout(req: Request, res: Response, next: NextFunction) {
  try {
    if (req.user?.userId) {
      await logoutService(req.user.userId);
    }
    clearRefreshCookie(res);
    res.json({ message: "Logged out successfully" });
  } catch (err) {
    next(err);
  }
}

export async function forgotPassword(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { email } = forgotPasswordSchema.parse(req.body);
    await forgotPasswordService(email);
    // Always 200 to prevent email enumeration
    res.json({ message: "If that email exists, a reset link has been sent." });
  } catch (err) {
    next(err);
  }
}

export async function resetPassword(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { token, password } = resetPasswordSchema.parse(req.body);
    await resetPasswordService(token, password);
    res.json({ message: "Password reset successfully. Please log in." });
  } catch (err) {
    next(err);
  }
}

export async function googleCallback(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    // Profile comes from passport — for manual OAuth we extract from query
    const code = req.query.code as string;
    if (!code) {
      res.redirect(`${process.env.FRONTEND_URL}/login?error=oauth_failed`);
      return;
    }

    // Exchange code for profile via Google API
    const { default: axios } = await import("axios");

    const tokenRes = await axios.post(
      "https://oauth2.googleapis.com/token",
      new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: process.env.GOOGLE_CALLBACK_URL!,
        grant_type: "authorization_code",
      }),
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );

    const profileRes = await axios.get(
      "https://www.googleapis.com/oauth2/v2/userinfo",
      { headers: { Authorization: `Bearer ${tokenRes.data.access_token}` } }
    );

    const profile = profileRes.data;
    const { user, accessToken, refreshToken } = await googleOAuthService({
      id: profile.id,
      email: profile.email,
      name: profile.name,
      avatarUrl: profile.picture,
    });

    setRefreshCookie(res, refreshToken);
    // Redirect to frontend with token in URL fragment (client extracts and stores)
    res.redirect(
      `${process.env.FRONTEND_URL}/oauth/callback#access_token=${accessToken}`
    );
  } catch (err) {
    next(err);
  }
}

export function getMe(req: Request, res: Response) {
  res.json({ user: req.user });
}
