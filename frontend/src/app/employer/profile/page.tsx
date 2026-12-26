'use client';

import { readApiError } from '@/lib/api';
import { getAccessRole, getAccessToken } from '@/lib/auth/tokens';
import { getApiBaseUrl } from '@/lib/env';
import { Alert, TextInput } from '@mantine/core';
import axios from 'axios';
import { CircleAlert } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import classes from '../employer.module.css';

type ProfileData = {
  _id: string;
  userName: string;
  email: string;
  phone?: string;
  companyName?: string;
  logo?: string;
  logoUrl?: string;
  role: string;
};

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

export default function ProfilePage() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [userName, setUserName] = useState('');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string[] | null>(null);
  const router = useRouter();

  async function loadProfile() {
    const token = getAccessToken();
    if (!token) {
      router.replace('/Login');
      return;
    }
    if (getAccessRole() !== 'employer') {
      router.replace('/');
      return;
    }

    try {
      const { data } = await axios.get<ProfileData>(
        `${getApiBaseUrl()}/users/me`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      setProfile(data);
      setUserName(data.userName);
      setPhone(data.phone ?? '');
      setCompanyName(data.companyName ?? '');
      setError(null);
    } catch (error) {
      setError(readApiError(error, 'Could not load the profile.'));
    } finally {
      setLoading(false);
    }
  }

  useCallback(() => {
    void loadProfile();
  }, [router]);

  async function onSave() {
    const token = getAccessToken();
    if (!token) {
      router.replace('/Login');
      return;
    }

    const nextUserName = userName.trim();
    const nextPhone = phone.trim();
    const nextCompanyName = companyName.trim();

    if (
      nextUserName.length < 3 ||
      nextUserName.length > 30 ||
      !/^[a-zA-Z0-9_]+$/.test(nextUserName)
    ) {
      setError([
        'Username must be 3 to 30 characters, letters, numbers, and underscores.',
      ]);
      return;
    }

    if (nextPhone && !/^\+?[0-9]{8,15}$/.test(nextPhone)) {
      setError(['Phone must be 8 to 15 digits, with an optional leading +.']);
      return;
    }

    const body: {
      userName?: string;
      phone?: string;
      companyName?: string;
    } = {};

    if (nextUserName) body.userName = nextUserName;
    if (nextPhone) body.phone = nextPhone;
    if (nextCompanyName) body.companyName = nextCompanyName;

    setSaving(true);
    setError(null);

    try {
      const { data } = await axios.patch<ProfileData>(
        `${getApiBaseUrl()}/users/me`,
        body,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setProfile(data);
      setUserName(data.userName);
      setPhone(data.phone ?? '');
      setCompanyName(data.companyName ?? '');
    } catch (error) {
      setError(readApiError(error));
    } finally {
      setSaving(false);
    }
  }

  async function onUploadLogo() {
    const token = getAccessToken();
    if (!token) {
      router.replace('/Login');
      return;
    }
    if (
      !file ||
      !IMAGE_TYPES.includes(file.type) ||
      file.size > 2 * 1024 * 1024
    ) {
      setError(['Choose a JPEG, PNG, WEBP, or GIF image of 2 MB or less.']);
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    setSaving(true);
    try {
      await axios.post(`${getApiBaseUrl()}/users/me/logo`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFile(null);
      await loadProfile();
    } catch (error) {
      setError(readApiError(error, 'Could not upload the logo.'));
    } finally {
      setSaving(false);
    }
  }

  async function onRemoveLogo() {
    const token = getAccessToken();
    if (!token) {
      router.replace('/Login');
      return;
    }
    setSaving(true);
    try {
      await axios.delete(`${getApiBaseUrl()}/users/me/logo`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      await loadProfile();
    } catch (error) {
      setError(readApiError(error, 'Could not remove the logo.'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={classes.page}>
      <div className={classes.inner}>
        <h1 className={classes.title}>Profile</h1>
        {loading && <div className={classes.empty}>Loading</div>}
        {!loading && (
          <div className={classes.card}>
            {profile?.logoUrl && (
              <Image
                className={classes.logo}
                src={profile.logoUrl}
                alt={profile.companyName || profile.userName}
              />
            )}
            <form
              className={classes.form}
              onSubmit={(event) => {
                event.preventDefault();
                void onSave();
              }}
            >
              <TextInput
                label="Username"
                placeholder="please enter your username"
                value={userName}
                onChange={(event) => setUserName(event.currentTarget.value)}
              />
              <TextInput
                label="Phone"
                placeholder="please enter your phone"
                value={phone}
                onChange={(event) => setPhone(event.currentTarget.value)}
              />
              <TextInput
                label="Company name"
                placeholder="please enter your company name"
                value={companyName}
                onChange={(event) => setCompanyName(event.currentTarget.value)}
              />
              <button
                className={classes.primary}
                type="submit"
                disabled={saving}
              >
                Save
              </button>
            </form>
            <div className={classes.form}>
              <input
                className={classes.file}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={(event) =>
                  setFile(event.currentTarget.files?.[0] ?? null)
                }
              />
              <button
                className={classes.primary}
                type="button"
                disabled={saving}
                onClick={() => {
                  void onUploadLogo();
                }}
              >
                Upload logo
              </button>
              {profile?.logoUrl && (
                <button
                  className={classes.danger}
                  type="button"
                  disabled={saving}
                  onClick={() => {
                    void onRemoveLogo();
                  }}
                >
                  Remove logo
                </button>
              )}
            </div>
          </div>
        )}
        {error && (
          <Alert
            color="red"
            variant="light"
            radius="md"
            icon={<CircleAlert size={18} />}
            title="Could not save the profile"
            withCloseButton
            onClose={() => setError(null)}
          >
            {error.map((message, index) => (
              <div key={`${message}-${index}`}>{message}</div>
            ))}
          </Alert>
        )}
      </div>
    </div>
  );
}
