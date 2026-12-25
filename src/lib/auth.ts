import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";
import { client, db } from "@/lib/db";
import { getImageUrlError } from "@/lib/image-url";
import { getPasswordError } from "@/lib/password-rules";

const signUpRoles = ["patient", "operator"];

function checkText(value: unknown, label: string, min: number, max: number) {
  if (value === undefined || value === null) return;

  if (typeof value !== "string") {
    throw APIError.fromStatus("BAD_REQUEST", { message: `${label} must be text.` });
  }

  const length = value.trim().length;

  if (length < min || length > max) {
    throw APIError.fromStatus("BAD_REQUEST", {
      message:
        min > 0
          ? `${label} must be ${min} to ${max} characters.`
          : `${label} must be ${max} characters or less.`,
    });
  }
}

function checkImage(value: unknown) {
  if (value === undefined || value === null || value === "") return;

  const error = getImageUrlError(value);

  if (error) {
    throw APIError.fromStatus("BAD_REQUEST", { message: error });
  }
}

export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      prompt: "select_account",
    },
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
      },
      roleChosen: {
        type: "boolean",
        required: false,
        input: false,
      },
      isSuspended: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      phone: {
        type: "string",
        required: false,
      },
      bio: {
        type: "string",
        required: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user, context) => {
          if (context?.path === "/sign-up/email") {
            return { data: { ...user, roleChosen: true, isSuspended: false } };
          }

          return {
            data: { ...user, role: "patient", roleChosen: false, isSuspended: false },
          };
        },
      },
    },
    session: {
      create: {
        before: async (session, context) => {
          const user = (await context?.context.internalAdapter.findUserById(
            session.userId,
          )) as { isSuspended?: boolean } | null | undefined;

          if (user?.isSuspended) {
            throw APIError.fromStatus("FORBIDDEN", {
              code: "ACCOUNT_SUSPENDED",
              message: "Your account is suspended. Please contact support.",
            });
          }
        },
      },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path === "/sign-up/email") {
        const { role, password, name, image, phone, bio } = ctx.body ?? {};

        if (!signUpRoles.includes(role)) {
          throw APIError.fromStatus("BAD_REQUEST", {
            message: "Please choose patient or doctor as your role.",
          });
        }

        const passwordError =
          typeof password === "string"
            ? getPasswordError(password)
            : "Password is required.";

        if (passwordError) {
          throw APIError.fromStatus("BAD_REQUEST", { message: passwordError });
        }

        checkText(name, "Name", 2, 80);
        checkImage(image);

        if (phone !== undefined || bio !== undefined) {
          throw APIError.fromStatus("BAD_REQUEST", {
            message: "Add your phone and bio from your profile after sign up.",
          });
        }
      }

      if (ctx.path === "/update-user" && ctx.body) {
        if ("role" in ctx.body) {
          throw APIError.fromStatus("FORBIDDEN", {
            message: "You cannot change your role.",
          });
        }

        const { name, image, phone, bio } = ctx.body;

        checkText(name, "Name", 2, 80);
        checkText(phone, "Phone number", 0, 20);
        checkText(bio, "Bio", 0, 500);
        checkImage(image);

        if (
          typeof phone === "string" &&
          phone.trim() &&
          !/^\+?[0-9\s-]{6,20}$/.test(phone.trim())
        ) {
          throw APIError.fromStatus("BAD_REQUEST", {
            message: "Please enter a valid phone number.",
          });
        }
      }
    }),
  },
  plugins: [
    jwt({
      jwt: {
        expirationTime: "15m",
        definePayload: ({ user }) => ({ id: user.id, email: user.email }),
      },
    }),
    nextCookies(),
  ],
});
