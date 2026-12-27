'use client';

import { clearAuthTokens, getAccessRole } from '@/lib/auth/tokens';
import { Burger, Text } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { LogOut, Plane } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import classes from './navbar.module.css';
import NotificationBell from './NotificationBell';
const HIDDEN_ON = [
  '/Login',
  '/Signup',
  '/ConfirmEmail',
  '/ForgetPassword',
  '/ResetPassword',
  '/auth/callback',
];
export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [role, setRole] = useState<string | null>(null);
  const [opened, { toggle, close }] = useDisclosure();
  useEffect(() => {
    queueMicrotask(() => {
      // keeps the effect but moves what is inside out of the effect.
      setRole(getAccessRole());
      close();
    });
  }, [pathname, close]);
  function handleLogout() {
    clearAuthTokens();
    setRole(null);
    router.push('/Login');
  }
  function isActive(href: string) {
    if (href === '/') {
      return pathname === '/' || pathname.startsWith('/jobs');
    }
    return pathname.startsWith(href);
  }
  if (HIDDEN_ON.includes(pathname)) {
    return null;
  }

  return (
    <header className={classes.bar} data-open={opened}>
      <div className={classes.inner}>
        <Link className={classes.brand} href="/">
          <span className={classes.brandIcon}>
            <Plane />
          </span>
          <Text className={classes.brandName}>GULF</Text>
          <span className={classes.brandAccent}>JOBS</span>
        </Link>
        <nav className={classes.links}>
          <Link
            className={`${classes.link} ${isActive('/') ? classes.active : ''}`}
            href="/"
          >
            Jobs
          </Link>

          {role === 'candidate' && (
            <>
              <Link
                className={`${classes.link} ${isActive('/candidate/applications') ? classes.active : ''}`}
                href="/candidate/applications"
              >
                Applications
              </Link>
              <Link
                className={`${classes.link} ${isActive('/candidate/saved') ? classes.active : ''}`}
                href="/candidate/saved"
              >
                Saved
              </Link>
            </>
          )}
          {role === 'employer' && (
            <>
              <Link
                className={`${classes.link} ${isActive('/employer/jobs') ? classes.active : ''}`}
                href={'/employer/jobs'}
              >
                My jobs
              </Link>
              <Link
                className={`${classes.link} ${isActive('/employer/profile') ? classes.active : ''}`}
                href={'/employer/profile'}
              >
                Profile
              </Link>
            </>
          )}
        </nav>

        <div className={classes.actions}>
          {role && (
            <>
              <span className={classes.roleTag}>{role}</span>
              <button className={classes.logout} onClick={handleLogout}>
                <LogOut size={16} />
                Logout
              </button>
            </>
          )}
          {!role && (
            <>
              <Link
                className={`${classes.link} ${isActive('/Login') ? classes.active : ''}`}
                href="/Login"
              >
                Login
              </Link>
              <Link className={classes.cta} href="/Signup">
                Sign up
              </Link>
            </>
          )}
        </div>
        {role && <NotificationBell></NotificationBell>}
        <Burger
          opened={opened}
          onClick={toggle}
          className={classes.burger}
          color="white"
          size="sm"
          aria-label="Toggle navigation"
        />
      </div>
    </header>
  );
}
