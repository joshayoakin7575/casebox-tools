"use client";
import { SignInButton, SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
export function AccountActions() { return <><SignedOut><SignInButton mode="modal"><button>Sign in to get started</button></SignInButton></SignedOut><SignedIn><UserButton afterSignOutUrl="/" /></SignedIn></>; }
