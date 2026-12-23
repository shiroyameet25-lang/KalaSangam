import { useEffect, useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { ProfileAvatar } from './ProfileAvatar';

/**
 * Shared Edit Profile modal supporting Name, Username, local Profile Photo,
 * Bio, Location, and optional category field — persists directly to localStorage.
 */
export function EditProfileModal({ open, onClose, user, role = 'buyer', onSave }) {
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('');
  const [avatarUrl, setAvatarUrl] = useState(null);

  useEffect(() => {
    if (!open) return;
    setName(user?.name || '');
    setUsername(user?.username || '');
    setBio(user?.bio || '');
    setLocation(user?.location || '');
    setCategory(user?.craftCategory || '');
    setAvatarUrl(user?.avatarUrl || null);
  }, [open, user]);

  const handleSubmit = (event) => {
    event.preventDefault();
    onSave?.({
      name: name.trim(),
      username: username.trim(),
      bio: bio.trim(),
      location: location.trim(),
      ...(role === 'artisan' ? { craftCategory: category.trim() } : {}),
      avatarUrl,
    });
    onClose?.();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={role === 'artisan' ? 'Edit Artisan Profile' : 'Edit Buyer Profile'}
      description="Changes save immediately to your browser’s local demo storage."
      className="max-h-[92vh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center gap-4 rounded-2xl border border-[#EFE7DB] bg-[#FAF7F2] p-4">
          <ProfileAvatar
            initials={user?.initials || 'KS'}
            avatarUrl={avatarUrl}
            tone={role}
            size="lg"
            editable
            onChangeAvatar={setAvatarUrl}
          />
          <p className="text-[11px] leading-relaxed text-[#7A6F62]">
            JPG, PNG or WEBP under 1.5 MB. Saved locally as a preview.
          </p>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">Full Name</span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="min-h-[44px] w-full rounded-2xl border border-[#D7CCB9] bg-white px-3.5 text-sm text-[#1E1A16] focus:border-[#B8502C] focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">Username</span>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="@name"
              className="min-h-[44px] w-full rounded-2xl border border-[#D7CCB9] bg-white px-3.5 text-sm text-[#1E1A16] focus:border-[#B8502C] focus:outline-none"
            />
          </label>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">Location</span>
            <input
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City, State"
              className="min-h-[44px] w-full rounded-2xl border border-[#D7CCB9] bg-white px-3.5 text-sm text-[#1E1A16] focus:border-[#B8502C] focus:outline-none"
            />
          </label>
          {role === 'artisan' && (
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">Craft Category</span>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Handloom Weaver"
                className="min-h-[44px] w-full rounded-2xl border border-[#D7CCB9] bg-white px-3.5 text-sm text-[#1E1A16] focus:border-[#B8502C] focus:outline-none"
              />
            </label>
          )}
        </div>

        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-[#1E1A16]">Short Bio</span>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full rounded-2xl border border-[#D7CCB9] bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#1E1A16] focus:border-[#B8502C] focus:outline-none"
          />
        </label>

        <div className="flex gap-2.5 pt-2">
          <Button type="submit" variant="primary" size="md" className="flex-1">
            Save Profile
          </Button>
          <Button type="button" variant="outline" size="md" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </form>
    </Modal>
  );
}
