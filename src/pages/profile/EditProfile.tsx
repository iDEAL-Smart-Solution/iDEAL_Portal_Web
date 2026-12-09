import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore, useProfileStore, type SelfProfile } from '@/store'
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { resolveMediaUrl } from '@/lib/utils'

export default function EditProfile() {
  const user = useAuthStore((state) => state.user)
  const getSelfProfile = useProfileStore((state) => state.getSelfProfile)
  const updateSelfProfile = useProfileStore((state) => state.updateSelfProfile)
  const [profile, setProfile] = useState<SelfProfile | null>(null)
  const [picture, setPicture] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [loadError, setLoadError] = useState(false)

  useEffect(() => {
    let active = true
    getSelfProfile().then((data) => { if (active) setProfile(data) })
      .catch(() => { if (active) setLoadError(true) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [getSelfProfile])

  useEffect(() => {
    if (!picture) { setPreview(null); return }
    const url = URL.createObjectURL(picture)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [picture])

  const updateField = (field: keyof SelfProfile, value: string) => {
    setProfile((current) => current ? { ...current, [field]: value } : current)
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!profile || saving) return
    const data = new FormData()
    data.append('FirstName', profile.firstName.trim())
    data.append('LastName', profile.lastName.trim())
    data.append('MiddleName', profile.middleName?.trim() || '')
    data.append('PhoneNumber', profile.phoneNumber?.trim() || '')
    data.append('Address', profile.address?.trim() || '')
    data.append('Gender', profile.gender || '')
    if (picture) data.append('ProfilePicture', picture)
    setSaving(true)
    try {
      const saved = await updateSelfProfile(data)
      setProfile(saved)
      setPicture(null)
      const current = useAuthStore.getState().user
      if (current) useAuthStore.setState({ user: { ...current, firstName: saved.firstName, lastName: saved.lastName,
        name: `${saved.firstName} ${saved.lastName}`, avatar: saved.profilePicture || undefined,
        phoneNumber: saved.phoneNumber || undefined, gender: saved.gender || undefined } })
    } catch {
      // The API client displays the error message.
    } finally { setSaving(false) }
  }

  const inputClass = 'w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-black'
  const editableFields: { key: 'firstName' | 'lastName' | 'middleName' | 'phoneNumber' | 'address'; label: string; required: boolean }[] = [
    { key: 'firstName', label: 'First name', required: true },
    { key: 'lastName', label: 'Last name', required: true },
    { key: 'middleName', label: 'Middle name', required: false },
    { key: 'phoneNumber', label: 'Phone number', required: true },
    { key: 'address', label: 'Address', required: true },
  ]

  return (
    <DashboardLayout>
      <div className="container mx-auto max-w-2xl px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>My Profile</CardTitle>
            <CardDescription>Update your personal information and profile picture.</CardDescription>
          </CardHeader>
          <CardContent>
            {user?.isProfileComplete === false && (
              <div className="mb-6 rounded-lg border border-primary-200 bg-primary-50 p-4">
                <p className="mb-3 text-sm text-text-primary">
                  You can complete the remaining profile details whenever you’re ready.
                </p>
                <Button asChild variant="outline">
                  <Link to="/profile/complete">Continue profile setup</Link>
                </Button>
              </div>
            )}
            {loading ? <p>Loading profile...</p> : loadError || !profile ? (
              <p role="alert">Unable to load your profile. Please refresh the page and try again.</p>
            ) : (
              <form className="space-y-5" onSubmit={submit}>
                <div className="space-y-2">
                  <label htmlFor="profile-picture" className="block text-sm font-medium">Profile picture</label>
                  {(preview || profile.profilePicture) && <img src={preview || resolveMediaUrl(profile.profilePicture || undefined)} alt="Profile" className="h-20 w-20 rounded-full object-cover" />}
                  <input id="profile-picture" type="file" accept=".jpg,.jpeg,.png" onChange={(event) => setPicture(event.target.files?.[0] || null)} className={inputClass} />
                  <p className="text-sm text-text-tertiary">JPG, JPEG or PNG; maximum 3 MB.</p>
                </div>
                {editableFields.map(({ key, label, required }) => (
                  <div key={key} className="space-y-2">
                    <label htmlFor={key} className="block text-sm font-medium">{label}{required && ' *'}</label>
                    <input id={key} type={key === 'phoneNumber' ? 'tel' : 'text'} required={required} value={profile[key] || ''} onChange={(event) => updateField(key, event.target.value)} className={inputClass} />
                  </div>
                ))}
                <div className="space-y-2">
                  <label htmlFor="gender" className="block text-sm font-medium">Gender *</label>
                  <select id="gender" required value={profile.gender || ''} onChange={(event) => updateField('gender', event.target.value)} className={inputClass}>
                    <option value="">Select gender</option>
                    {['Male', 'Female', 'Other'].map((option) => <option key={option} value={option}>{option}</option>)}
                  </select>
                </div>
                {[{ label: 'UIN', value: profile.uin }, { label: 'Email', value: profile.email },
                  ...(user?.role === 'staff' ? [{ label: 'Username', value: profile.userName || '' }] : [])].map(({ label, value }) => (
                  <div key={label} className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span id={`account-${label}`} className="text-sm font-medium">{label}</span>
                      <span className="text-xs text-text-tertiary">Read only</span>
                    </div>
                    <div aria-labelledby={`account-${label}`} className="w-full rounded-lg border border-neutral-200 bg-neutral-100 px-3 py-2 text-neutral-600 break-all">
                      {value || '—'}
                    </div>
                  </div>
                ))}
                <p className="text-sm text-text-tertiary">Contact your school administrator if your account details need changing.</p>
                <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save changes'}</Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
