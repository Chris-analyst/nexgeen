'use client';

import { useActionState, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Loader2, Camera, User as UserIcon } from 'lucide-react';
import { updateAccount } from '@/app/(login)/actions';
import useSWR, { mutate } from 'swr';
import { Suspense } from 'react';
import { useRouter } from 'next/navigation';

// Define User type inline for client component
type User = {
  id: string;
  name: string | null;
  email: string;
  avatarUrl: string | null;
};

const fetcher = (url: string) => fetch(url).then((res) => res.json());

type ActionState = {
  name?: string;
  error?: string;
  success?: string;
  avatarUrl?: string | null;
};

type AccountFormProps = {
  state: ActionState;
  nameValue?: string;
  emailValue?: string;
  avatarUrlValue?: string;
};

function AccountForm({
  state,
  nameValue = '',
  emailValue = '',
  avatarUrlValue
}: AccountFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const defaultAvatarUrl = '/default-avatar.svg';

  // Clear preview and selected file when update succeeds
  if (state.success && (previewUrl || selectedFile)) {
    setPreviewUrl(null);
    setSelectedFile(null);
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const displayAvatar = previewUrl || state.avatarUrl || avatarUrlValue || defaultAvatarUrl;

  return (
    <>
      {/* Avatar Upload Section */}
      <div className="flex items-center space-x-4 mb-6">
        <Avatar className="h-20 w-20">
          <AvatarImage src={displayAvatar} alt="User avatar" />
          <AvatarFallback className="bg-orange-100 text-orange-600 text-lg font-semibold">
            {nameValue ? getInitials(nameValue) : <UserIcon className="h-8 w-8" />}
          </AvatarFallback>
        </Avatar>
        <div>
          <input
            ref={fileInputRef}
            type="file"
            name="avatar"
            accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAvatarClick}
            className="mb-2"
          >
            <Camera className="h-4 w-4 mr-2" />
            {displayAvatar ? 'Change Avatar' : 'Upload Avatar'}
          </Button>
          <p className="text-xs text-muted-foreground">
            JPG, PNG, GIF, or WebP. Max 5MB.
          </p>
          {selectedFile && (
            <p className="text-xs text-green-600 mt-1">
              Selected: {selectedFile.name}
            </p>
          )}
        </div>
      </div>

      <div>
        <Label htmlFor="name" className="mb-2">
          Name
        </Label>
        <Input
          id="name"
          name="name"
          placeholder="Enter your name"
          defaultValue={state.name || nameValue}
          required
        />
      </div>
      <div>
        <Label htmlFor="email" className="mb-2">
          Email
        </Label>
        <Input
          id="email"
          name="email"
          type="email"
          placeholder="Enter your email"
          defaultValue={emailValue}
          required
        />
      </div>
    </>
  );
}

function AccountFormWithData({ state }: { state: ActionState }) {
  const { data: user } = useSWR<User>('/api/user', fetcher);
  return (
    <AccountForm
      state={state}
      nameValue={user?.name ?? ''}
      emailValue={user?.email ?? ''}
      avatarUrlValue={user?.avatarUrl ?? undefined}
    />
  );
}

export default function GeneralPage() {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState<ActionState, FormData>(
    async (prevState, formData) => {
      const result = await updateAccount(prevState, formData);
      // Revalidate SWR cache after successful update
      if ('success' in result && result.success) {
        mutate('/api/user');
      }
      return result;
    },
    {}
  );

  return (
    <section className="flex-1 p-4 lg:p-8">
      <h1 className="text-lg lg:text-2xl font-medium text-gray-900 mb-6">
        General Settings
      </h1>

      <Card>
        <CardHeader>
          <CardTitle>Account Information</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" action={formAction}>
            <Suspense fallback={<AccountForm state={state} />}>
              <AccountFormWithData state={state} />
            </Suspense>
            {state.error && (
              <p className="text-red-500 text-sm">{state.error}</p>
            )}
            {state.success && (
              <p className="text-green-500 text-sm">{state.success}</p>
            )}
            <Button
              type="submit"
              className="bg-orange-500 hover:bg-orange-600 text-white"
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </section>
  );
}
