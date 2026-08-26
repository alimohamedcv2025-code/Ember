import { useRef, useState } from 'react'
import { BadgeCheck, Camera } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardHeader, CardContent } from '@/components/ui/Card'
import { Avatar } from '@/components/ui/Avatar'
import { Input, Textarea } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { useAuth } from '@/context/AuthContext'
import { useToast } from '@/context/ToastContext'

export default function ProfileSettings() {
  const { user } = useAuth()
  const { toast } = useToast()

  const initial = useRef({
    firstName: user?.name.split(' ')[0] ?? '',
    lastName: user?.name.split(' ').slice(1).join(' ') ?? '',
    role: user?.role ?? '',
    bio: 'Incident commander at Northbeam. I care about calm response over heroic firefighting.',
  })

  const [firstName, setFirstName] = useState(initial.current.firstName)
  const [lastName, setLastName] = useState(initial.current.lastName)
  const [role, setRole] = useState(initial.current.role)
  const [bio, setBio] = useState(initial.current.bio)
  const [photoUrl, setPhotoUrl] = useState<string | null>(null)

  const [saving, setSaving] = useState(false)
  const [savedTick, setSavedTick] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const dirty =
    firstName !== initial.current.firstName ||
    lastName !== initial.current.lastName ||
    role !== initial.current.role ||
    bio !== initial.current.bio

  const save = async () => {
    if (!dirty || saving) return
    setSaving(true)
    await new Promise((r) => setTimeout(r, 1200))
    setSaving(false)
    setSavedTick(true)
    initial.current = { firstName, lastName, role, bio }
    window.setTimeout(() => setSavedTick(false), 1600)
    toast({ title: 'Profile updated', description: 'Changes are visible to your teammates immediately.', variant: 'success' })
  }

  return (
    <Card>
      <CardHeader title="Profile" description="How you appear across incidents, timelines and approvals." />
      <CardContent className="space-y-6 pt-5">
        {/* Photo */}
        <div className="flex items-center gap-4">
          {photoUrl ? (
            <img src={photoUrl} alt="" className="size-16 rounded-full object-cover ring-1 ring-black/10" />
          ) : (
            <Avatar name={`${firstName} ${lastName}`.trim() || user?.name || ''} size="lg" />
          )}
          <div>
            <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>
              <Camera className="size-3.5" aria-hidden />
              Change photo
            </Button>
            <p className="mt-1.5 text-[11px] text-fg-faint">PNG or JPG, up to 2 MB.</p>
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) setPhotoUrl(URL.createObjectURL(f))
              }}
              aria-label="Upload profile photo"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="First name" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
          <Input label="Last name" value={lastName} onChange={(e) => setLastName(e.target.value)} />
        </div>

        <Input label="Email" value={user?.email ?? ''} readOnly rightSlot={<VerifiedBadge />} hint="Contact support to change your sign-in email." />
        <Input label="Role" value={role} onChange={(e) => setRole(e.target.value)} />
        <Textarea label="Bio" value={bio} onChange={(e) => setBio(e.target.value)} rows={3} />

        <div className="flex items-center gap-3 border-t border-border pt-4">
          <Button variant="primary" onClick={() => void save()} loading={saving} disabled={!dirty}>
            {savedTick ? 'Saved' : saving ? 'Saving…' : 'Save changes'}
          </Button>
          {!dirty && <span className="text-xs text-fg-faint">No unsaved changes</span>}
        </div>
      </CardContent>
    </Card>
  )
}

function VerifiedBadge() {
  return (
    <Badge variant="success">
      <BadgeCheck className="size-3" aria-hidden />
      Verified
    </Badge>
  )
}
