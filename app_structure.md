# Legal Case Management App — React Native App Structure

> **Framework:** React Native (Expo managed workflow)
> **Navigation:** React Navigation v6
> **State:** Zustand (global) + React Query (server state)
> **Design System:** Snitch DS

---

## Project Structure

```
src/
├── app/                        # Root entry, providers, theme
│   ├── index.tsx
│   └── providers.tsx
├── navigation/                 # All navigators
│   ├── RootNavigator.tsx
│   ├── AuthNavigator.tsx
│   ├── AdvocateNavigator.tsx
│   ├── ClientNavigator.tsx
│   └── AdminNavigator.tsx
├── screens/                    # All screens (grouped by role)
│   ├── auth/
│   ├── advocate/
│   ├── client/
│   └── shared/
├── components/                 # Reusable UI components
│   ├── case/
│   ├── hearing/
│   ├── document/
│   ├── lawyer/
│   ├── notification/
│   └── common/
├── hooks/                      # Custom hooks (API calls via React Query)
│   ├── useAuth.ts
│   ├── useCases.ts
│   ├── useHearings.ts
│   ├── useDocuments.ts
│   ├── useLawyers.ts
│   ├── useEnquiries.ts
│   └── useNotifications.ts
├── store/                      # Zustand global state
│   ├── authStore.ts
│   └── appStore.ts
├── services/                   # API client and service functions
│   ├── api.ts                  # Axios instance with interceptors
│   ├── authService.ts
│   ├── caseService.ts
│   ├── hearingService.ts
│   ├── documentService.ts
│   ├── lawyerService.ts
│   ├── enquiryService.ts
│   ├── notificationService.ts
│   └── fcmService.ts
├── utils/
│   ├── storage.ts              # react-native-keychain wrapper
│   ├── dateUtils.ts
│   └── validators.ts
├── constants/
│   ├── routes.ts
│   ├── api.ts
│   └── enums.ts
└── types/
    ├── user.types.ts
    ├── case.types.ts
    ├── hearing.types.ts
    ├── document.types.ts
    └── api.types.ts
```

---

## Navigation Structure

```
RootNavigator
├── AuthNavigator (unauthenticated)
│   ├── PhoneEntryScreen
│   ├── OTPVerifyScreen
│   └── RoleSelectScreen
│
├── AdvocateNavigator (role: advocate)
│   ├── BottomTabNavigator
│   │   ├── Tab: Dashboard       → AdvocateDashboardScreen
│   │   ├── Tab: Cases           → CaseListScreen
│   │   ├── Tab: Discover        → LawyerSearchScreen
│   │   └── Tab: Profile         → AdvocateProfileScreen
│   │
│   └── Stack (modals & detail screens, on top of tabs)
│       ├── CaseDetailScreen
│       ├── CaseCreateScreen
│       ├── CaseEditScreen
│       ├── HearingAddScreen
│       ├── HearingEditScreen
│       ├── CollaboratorManageScreen
│       ├── DocumentGenerateScreen
│       ├── DocumentPreviewScreen
│       ├── LawyerProfileScreen
│       ├── EnquiriesScreen
│       ├── NotificationsScreen
│       └── SettingsScreen
│
└── ClientNavigator (role: client)
    ├── BottomTabNavigator
    │   ├── Tab: My Cases        → ClientDashboardScreen
    │   ├── Tab: Find a Lawyer   → LawyerSearchScreen
    │   └── Tab: Profile         → ClientProfileScreen
    │
    └── Stack
        ├── CaseDetailClientScreen
        ├── DocumentViewScreen
        ├── LawyerProfileScreen
        ├── EnquiryFormScreen
        ├── NotificationsScreen
        └── SettingsScreen
```

---

## Screens

---

### Auth Screens

---

#### `PhoneEntryScreen`
**Route:** `Auth/PhoneEntry`
**File:** `src/screens/auth/PhoneEntryScreen.tsx`

**Purpose:** Collect mobile number and trigger OTP.

**UI Elements:**
- Country code selector (default `+91`)
- Phone number input (numeric keyboard)
- `Continue` button — disabled until 10 digits entered
- "By continuing you agree to our Terms" footer

**State:**
```ts
phone: string
countryCode: string
isLoading: boolean
error: string | null
```

**Actions:**
- `handleSendOTP()` → calls `POST /auth/send-otp` → navigates to `OTPVerifyScreen` with `{ phone, countryCode }`

---

#### `OTPVerifyScreen`
**Route:** `Auth/OTPVerify`
**File:** `src/screens/auth/OTPVerifyScreen.tsx`

**Purpose:** Verify OTP entered by user.

**Props (route params):**
```ts
phone: string
countryCode: string
```

**UI Elements:**
- 6-cell OTP input (auto-advance on digit entry)
- Countdown timer (60s) with `Resend OTP` link (disabled during countdown)
- `Verify` button
- Back to edit phone number link

**State:**
```ts
otp: string
countdown: number
isLoading: boolean
error: string | null
```

**Actions:**
- `handleVerify()` → calls `POST /auth/verify-otp` → if `is_new_user: true` navigate to `RoleSelectScreen`, else navigate to role-based navigator
- `handleResend()` → resets countdown, calls `POST /auth/send-otp` again
- On success: store `access_token` + `refresh_token` in Keychain

---

#### `RoleSelectScreen`
**Route:** `Auth/RoleSelect`
**File:** `src/screens/auth/RoleSelectScreen.tsx`

**Purpose:** First-time login role selection.

**UI Elements:**
- Two large selectable cards:
  - **Advocate / Lawyer** — icon + description
  - **Client / User** — icon + description
- `Continue` button — disabled until role selected

**State:**
```ts
selectedRole: 'advocate' | 'client' | null
isLoading: boolean
```

**Actions:**
- `handleConfirm()` → calls `POST /auth/select-role` → navigates to appropriate navigator based on role

---

### Advocate Screens

---

#### `AdvocateDashboardScreen`
**Route:** `Advocate/Dashboard`
**File:** `src/screens/advocate/AdvocateDashboardScreen.tsx`

**Purpose:** Advocate home — overview of activity and quick actions.

**UI Elements:**
- Welcome header with advocate name
- Stats row: Active Cases count · Upcoming Hearings count · Pending Enquiries count
- `+ New Case` quick action button
- Upcoming hearings list (next 7 days) — `HearingCard` component each
- Recent enquiries preview (top 3) with `View All` link
- Unread notification badge on top-right bell icon

**Data fetched:**
```ts
GET /cases?status=active                // active case count
GET /cases/:id/hearings (all active)    // upcoming hearings
GET /enquiries?status=pending           // pending enquiries
GET /notifications?unread=true          // unread count
```

**Actions:**
- Tap hearing → `CaseDetailScreen`
- Tap enquiry → `EnquiriesScreen`
- Tap bell → `NotificationsScreen`
- Tap `+ New Case` → `CaseCreateScreen`

---

#### `CaseListScreen`
**Route:** `Advocate/CaseList`
**File:** `src/screens/advocate/CaseListScreen.tsx`

**Purpose:** Browse and search all advocate's cases.

**UI Elements:**
- Search bar (search by client name, CRN, court)
- Filter chips: `All` · `Active` · `Closed`
- Sorted case list — `CaseCard` component each
- FAB `+` button to create new case
- Empty state with illustration when no cases

**State:**
```ts
searchQuery: string
statusFilter: 'all' | 'active' | 'closed'
page: number
```

**Data fetched:**
```ts
GET /cases?status=&search=&page=
```

**Actions:**
- Tap case → `CaseDetailScreen`
- Tap FAB → `CaseCreateScreen`

---

#### `CaseDetailScreen`
**Route:** `Advocate/CaseDetail`
**File:** `src/screens/advocate/CaseDetailScreen.tsx`

**Props (route params):**
```ts
caseId: string
```

**Purpose:** Full case view for advocate — all fields, hearings, documents, collaborators, notes.

**UI Elements:**
- Case header: CRN, client name, status chip (Active / Closed)
- Tabbed layout:
  - **Details tab** — all case fields in a read-friendly layout
  - **Hearings tab** — `HearingTimeline` component + `Add Hearing` button
  - **Documents tab** — list of generated docs + `Generate Document` button
  - **Collaborators tab** — list of added lawyers + `Add Collaborator` button
  - **Notes tab** — shared case notes + input to post new note
- Edit button (top-right) → `CaseEditScreen`
- Assign Client button

**Data fetched:**
```ts
GET /cases/:caseId
GET /cases/:caseId/hearings
GET /cases/:caseId/documents
GET /cases/:caseId/collaborators
GET /cases/:caseId/notes
```

**Actions:**
- Add Hearing → `HearingAddScreen`
- Generate Document → `DocumentGenerateScreen`
- Add Collaborator → `CollaboratorManageScreen`
- Edit → `CaseEditScreen`
- Tap doc → `DocumentPreviewScreen`

---

#### `CaseCreateScreen`
**Route:** `Advocate/CaseCreate`
**File:** `src/screens/advocate/CaseCreateScreen.tsx`

**Purpose:** Multi-step form to create a new case.

**Step structure:**

| Step | Fields |
|---|---|
| 1 — Client Info | Client Name, Client Phone |
| 2 — Case Identity | CRN Number, FIR Number, Advocate Case ID |
| 3 — Legal Details | Section & Act, Victim Name, Opponent Party |
| 4 — Court Info | Court Name, Case Description |

**UI Elements:**
- Step indicator (1 of 4)
- Form fields per step (Snitch `FormField` components)
- `Next` / `Back` navigation
- `Submit` on final step
- Validation inline per field

**State:**
```ts
step: number
formData: Partial<CreateCasePayload>
errors: Record<string, string>
isLoading: boolean
```

**Actions:**
- `handleSubmit()` → calls `POST /cases` → navigates to `CaseDetailScreen` with new case ID

---

#### `CaseEditScreen`
**Route:** `Advocate/CaseEdit`
**File:** `src/screens/advocate/CaseEditScreen.tsx`

**Props (route params):**
```ts
caseId: string
```

**Purpose:** Edit all fields of an existing case.

**UI Elements:**
- All case fields pre-filled and editable
- Status toggle (Active / Closed)
- `Save Changes` button
- `Delete Case` option (with confirmation modal)

**Actions:**
- `handleSave()` → calls `PUT /cases/:caseId`
- `handleDelete()` → calls `DELETE /cases/:caseId` → navigates back to `CaseListScreen`

---

#### `HearingAddScreen`
**Route:** `Advocate/HearingAdd`
**File:** `src/screens/advocate/HearingAddScreen.tsx`

**Props (route params):**
```ts
caseId: string
```

**Purpose:** Add a new hearing date to a case.

**UI Elements:**
- Date picker (calendar modal)
- Time picker
- Status selector: `Scheduled` / `Completed` / `Adjourned`
- Notes text input
- `Save Hearing` button

**Actions:**
- `handleSave()` → calls `POST /cases/:caseId/hearings` → navigates back to `CaseDetailScreen`

---

#### `HearingEditScreen`
**Route:** `Advocate/HearingEdit`
**File:** `src/screens/advocate/HearingEditScreen.tsx`

**Props (route params):**
```ts
hearingId: string
caseId: string
```

**UI Elements:** Same as `HearingAddScreen` but pre-filled + Delete option.

**Actions:**
- `handleSave()` → calls `PUT /hearings/:hearingId`
- `handleDelete()` → calls `DELETE /hearings/:hearingId`

---

#### `CollaboratorManageScreen`
**Route:** `Advocate/CollaboratorManage`
**File:** `src/screens/advocate/CollaboratorManageScreen.tsx`

**Props (route params):**
```ts
caseId: string
```

**Purpose:** Add and remove advocate collaborators on a case.

**UI Elements:**
- Current collaborators list with remove (×) option
- Phone number input to search and add a registered advocate
- `Add` button
- Confirmation modal before removing

**Data fetched:**
```ts
GET /cases/:caseId/collaborators
```

**Actions:**
- `handleAdd()` → calls `POST /cases/:caseId/collaborators`
- `handleRemove(advocateId)` → calls `DELETE /cases/:caseId/collaborators/:advocateId`

---

#### `DocumentGenerateScreen`
**Route:** `Advocate/DocumentGenerate`
**File:** `src/screens/advocate/DocumentGenerateScreen.tsx`

**Props (route params):**
```ts
caseId: string
```

**Purpose:** Select a document template and generate PDF.

**UI Elements:**
- Template selection cards:
  - Gate Pass
  - Exemption Application
  - Summoning Notice
- Selected template auto-fill preview (read-only field list showing what will be filled)
- `Generate PDF` button

**State:**
```ts
selectedTemplate: 'gate_pass' | 'exemption' | 'summoning' | null
isGenerating: boolean
```

**Actions:**
- `handleGenerate()` → calls `POST /cases/:caseId/documents/generate` → navigates to `DocumentPreviewScreen`

---

#### `DocumentPreviewScreen`
**Route:** `Advocate/DocumentPreview`
**File:** `src/screens/advocate/DocumentPreviewScreen.tsx`

**Props (route params):**
```ts
documentId: string
fileUrl: string
```

**Purpose:** Preview generated PDF and share/download.

**UI Elements:**
- PDF viewer (`react-native-pdf`)
- `Download` button — saves to device
- `Share` button — opens native share sheet (WhatsApp, email, etc.)

**Actions:**
- `handleDownload()` → fetch signed URL from `GET /documents/:documentId/download` → save file
- `handleShare()` → open native share sheet with file

---

#### `AdvocateProfileScreen`
**Route:** `Advocate/Profile`
**File:** `src/screens/advocate/AdvocateProfileScreen.tsx`

**Purpose:** View and edit own advocate profile.

**UI Elements:**
- Profile photo with edit overlay
- All profile fields in editable form
- Approval status badge (Pending / Approved / Rejected)
- `Save` button (appears on field change)

**Data fetched:**
```ts
GET /advocate/profile
```

**Actions:**
- `handlePhotoUpload()` → opens image picker → calls `POST /advocate/profile/photo`
- `handleSave()` → calls `PUT /advocate/profile`

---

#### `EnquiriesScreen`
**Route:** `Advocate/Enquiries`
**File:** `src/screens/advocate/EnquiriesScreen.tsx`

**Purpose:** View and manage incoming client enquiries.

**UI Elements:**
- Filter tabs: `All` · `Pending` · `Responded` · `Dismissed`
- Enquiry list — `EnquiryCard` component each (name, phone, message preview, timestamp)
- Tap card to expand full message
- Action buttons per enquiry: `Mark Responded` · `Dismiss`

**Data fetched:**
```ts
GET /enquiries?status=&page=
```

**Actions:**
- `handleStatusUpdate(enquiryId, status)` → calls `PUT /enquiries/:enquiryId`

---

### Client Screens

---

#### `ClientDashboardScreen`
**Route:** `Client/Dashboard`
**File:** `src/screens/client/ClientDashboardScreen.tsx`

**Purpose:** Client home — list of assigned cases.

**UI Elements:**
- Welcome header with client name
- Cases list — `CaseCard` component (CRN, court, next hearing date, status chip)
- Empty state: "No cases assigned yet. Ask your advocate to assign your case."
- Bell icon → `NotificationsScreen`

**Data fetched:**
```ts
GET /client/cases
```

**Actions:**
- Tap case → `CaseDetailClientScreen`
- Tap bell → `NotificationsScreen`

---

#### `CaseDetailClientScreen`
**Route:** `Client/CaseDetail`
**File:** `src/screens/client/CaseDetailClientScreen.tsx`

**Props (route params):**
```ts
caseId: string
```

**Purpose:** Read-only full case view for client.

**UI Elements:**
- Case header: CRN, court name, status chip
- Tabbed layout:
  - **Details tab** — all case fields (read-only, no edit controls)
  - **Hearings tab** — `HearingTimeline` component (view only)
  - **Documents tab** — documents shared by advocate with download button
- Advocate info card at bottom: name, phone (tap to call), WhatsApp button

**Data fetched:**
```ts
GET /client/cases/:caseId
GET /cases/:caseId/hearings
GET /cases/:caseId/documents
```

**Actions:**
- Tap download on doc → calls `GET /documents/:documentId/download` → open PDF viewer
- Tap advocate phone → `tel:` link
- Tap WhatsApp → `wa.me/` link

---

#### `DocumentViewScreen`
**Route:** `Client/DocumentView`
**File:** `src/screens/client/DocumentViewScreen.tsx`

**Props (route params):**
```ts
documentId: string
fileUrl: string
```

**UI Elements:**
- PDF viewer (`react-native-pdf`)
- `Download` button
- `Share` button

---

#### `ClientProfileScreen`
**Route:** `Client/Profile`
**File:** `src/screens/client/ClientProfileScreen.tsx`

**Purpose:** View client's own profile info and settings.

**UI Elements:**
- Name and phone number (read-only)
- Language selector
- Notification preferences toggle
- `Logout` button

---

### Shared Screens (Both Roles)

---

#### `LawyerSearchScreen`
**Route:** `Shared/LawyerSearch`
**File:** `src/screens/shared/LawyerSearchScreen.tsx`

**Purpose:** Pan-India lawyer discovery with filters.

**UI Elements:**
- Search bar (by name)
- Filter row:
  - State dropdown
  - City dropdown (cascades from state)
  - Practice Area chips: `All` · `Civil` · `Criminal` · `Others`
- Results list — `LawyerCard` component each
- Loading skeleton while fetching
- Empty state: "No lawyers found for these filters"

**State:**
```ts
searchQuery: string
stateFilter: string
cityFilter: string
practiceAreaFilter: string
page: number
```

**Data fetched:**
```ts
GET /lawyers?state=&city=&practice_area=&search=&page=
```

**Actions:**
- Tap lawyer card → `LawyerProfileScreen`

---

#### `LawyerProfileScreen`
**Route:** `Shared/LawyerProfile`
**File:** `src/screens/shared/LawyerProfileScreen.tsx`

**Props (route params):**
```ts
advocateId: string
```

**Purpose:** Full advocate profile view with contact and enquiry options.

**UI Elements:**
- Profile photo + name + advocate type badge
- Practice areas (chips)
- City, State, Experience
- Contact actions row:
  - `Call` button → `tel:` link
  - `WhatsApp` button → `wa.me/` link
  - `Send Enquiry` button → `EnquiryFormScreen`

**Data fetched:**
```ts
GET /lawyers/:advocateId
```

---

#### `EnquiryFormScreen`
**Route:** `Shared/EnquiryForm`
**File:** `src/screens/shared/EnquiryFormScreen.tsx`

**Props (route params):**
```ts
advocateId: string
advocateName: string
```

**Purpose:** Submit an enquiry to an advocate.

**UI Elements:**
- Name input
- Phone number input
- Message textarea ("Briefly describe your legal matter")
- `Send Enquiry` button

**State:**
```ts
name: string
phone: string
message: string
isLoading: boolean
isSubmitted: boolean
```

**Actions:**
- `handleSubmit()` → calls `POST /enquiries` → show success state with confirmation message

---

#### `NotificationsScreen`
**Route:** `Shared/Notifications`
**File:** `src/screens/shared/NotificationsScreen.tsx`

**Purpose:** In-app notification inbox for all users.

**UI Elements:**
- `Mark All Read` button (top-right, shown only if unread exist)
- Notification list — `NotificationItem` component each
  - Icon based on type (hearing, case, enquiry, system)
  - Title + body + timestamp
  - Unread dot indicator
- Empty state: "You're all caught up"

**Data fetched:**
```ts
GET /notifications?page=
```

**Actions:**
- Tap notification → mark as read (`PUT /notifications/:id/read`) + navigate to relevant case/screen
- `handleMarkAllRead()` → calls `PUT /notifications/read-all`

---

#### `SettingsScreen`
**Route:** `Shared/Settings`
**File:** `src/screens/shared/SettingsScreen.tsx`

**Purpose:** App preferences and account actions.

**UI Elements:**
- Language selector (11 options: English + 10 Indian languages)
- Notification preferences:
  - Hearing reminders toggle
  - Case assignment toggle
  - Enquiry alerts toggle (advocate only)
- `Logout` button (with confirmation modal)
- App version info

**Actions:**
- Language change → update `i18n` locale + store preference
- `handleLogout()` → calls `POST /auth/logout` → clears Keychain tokens → navigate to `AuthNavigator`

---

## Reusable Components

### Case Components — `src/components/case/`

#### `CaseCard`
```ts
Props:
  caseId: string
  crnNumber: string
  clientName: string
  courtName: string
  nextHearingDate: Date | null
  status: 'active' | 'closed'
  onPress: () => void
```
Displays a summary card for a case in list views.

---

#### `HearingTimeline`
```ts
Props:
  hearings: Hearing[]
  onAddPress?: () => void        // shown for advocates only
  onHearingPress?: (id: string) => void
```
Renders chronological list of hearing entries with status indicators. Upcoming hearings shown at top with visual emphasis.

---

#### `HearingCard`
```ts
Props:
  hearingId: string
  date: Date
  status: 'scheduled' | 'completed' | 'adjourned'
  notes?: string
  caseTitle?: string
  onPress: () => void
```
Single hearing entry — used in dashboard upcoming list and timeline.

---

#### `CaseStatusChip`
```ts
Props:
  status: 'active' | 'closed'
```
Coloured badge pill. Green for active, grey for closed.

---

### Document Components — `src/components/document/`

#### `DocumentCard`
```ts
Props:
  documentId: string
  template: 'gate_pass' | 'exemption' | 'summoning'
  generatedAt: Date
  onDownload: () => void
  onShare: () => void
```

---

#### `TemplateSelectCard`
```ts
Props:
  template: 'gate_pass' | 'exemption' | 'summoning'
  label: string
  description: string
  isSelected: boolean
  onPress: () => void
```

---

### Lawyer Components — `src/components/lawyer/`

#### `LawyerCard`
```ts
Props:
  advocateId: string
  name: string
  photoUrl?: string
  advocateType: 'civil' | 'criminal'
  practiceAreas: string[]
  city: string
  state: string
  yearsOfExperience: number
  onPress: () => void
```
Discovery list card with photo, name, type badge, city.

---

#### `ContactActionsRow`
```ts
Props:
  phone: string
  onEnquiryPress: () => void
```
Row with Call, WhatsApp, and Send Enquiry buttons. Used on `LawyerProfileScreen`.

---

### Notification Components — `src/components/notification/`

#### `NotificationItem`
```ts
Props:
  notificationId: string
  type: 'hearing_reminder' | 'case_assigned' | 'hearing_updated' | 'enquiry' | 'profile_approved' | 'profile_rejected' | 'collaborator_added'
  title: string
  body: string
  isRead: boolean
  createdAt: Date
  onPress: () => void
```

---

### Common Components — `src/components/common/`

#### `OTPInput`
```ts
Props:
  length: number          // 6
  value: string
  onChange: (val: string) => void
  onComplete: (val: string) => void
  autoFocus?: boolean
```
6-cell OTP input with auto-advance on digit entry.

---

#### `StepIndicator`
```ts
Props:
  totalSteps: number
  currentStep: number
```
Visual step progress bar for multi-step forms.

---

#### `ConfirmModal`
```ts
Props:
  visible: boolean
  title: string
  message: string
  confirmLabel: string
  cancelLabel?: string
  onConfirm: () => void
  onCancel: () => void
  isDanger?: boolean
```
Reusable confirmation modal. Red confirm button when `isDanger: true`.

---

#### `EmptyState`
```ts
Props:
  illustration?: ReactNode
  title: string
  subtitle?: string
  actionLabel?: string
  onAction?: () => void
```

---

#### `SkeletonLoader`
```ts
Props:
  type: 'card' | 'list' | 'profile'
  count?: number
```
Loading placeholder that matches the layout of the content it's replacing.

---

## Hooks

### `useAuth` — `src/hooks/useAuth.ts`
```ts
sendOTP(phone, countryCode)     → mutation
verifyOTP(phone, otp)           → mutation (stores tokens on success)
selectRole(role)                → mutation
refresh()                       → mutation
logout()                        → mutation (clears tokens)
```

---

### `useCases` — `src/hooks/useCases.ts`
```ts
useCaseList(filters)            → query  → GET /cases
useCase(caseId)                 → query  → GET /cases/:caseId
useClientCases()                → query  → GET /client/cases
createCase(data)                → mutation → POST /cases
updateCase(caseId, data)        → mutation → PUT /cases/:caseId
deleteCase(caseId)              → mutation → DELETE /cases/:caseId
assignClient(caseId, phone)     → mutation → POST /cases/:caseId/assign
removeClient(caseId, clientId)  → mutation → DELETE /cases/:caseId/assign/:clientId
```

---

### `useHearings` — `src/hooks/useHearings.ts`
```ts
useHearings(caseId)             → query  → GET /cases/:caseId/hearings
addHearing(caseId, data)        → mutation → POST /cases/:caseId/hearings
updateHearing(hearingId, data)  → mutation → PUT /hearings/:hearingId
deleteHearing(hearingId)        → mutation → DELETE /hearings/:hearingId
```

---

### `useCollaboration` — `src/hooks/useCollaboration.ts`
```ts
useCollaborators(caseId)        → query  → GET /cases/:caseId/collaborators
addCollaborator(caseId, phone)  → mutation → POST /cases/:caseId/collaborators
removeCollaborator(caseId, id)  → mutation → DELETE /cases/:caseId/collaborators/:id
useNotes(caseId)                → query  → GET /cases/:caseId/notes
postNote(caseId, note)          → mutation → POST /cases/:caseId/notes
```

---

### `useDocuments` — `src/hooks/useDocuments.ts`
```ts
useDocuments(caseId)            → query  → GET /cases/:caseId/documents
generateDocument(caseId, tmpl)  → mutation → POST /cases/:caseId/documents/generate
getDownloadUrl(documentId)      → mutation → GET /documents/:documentId/download
```

---

### `useLawyers` — `src/hooks/useLawyers.ts`
```ts
useLawyerSearch(filters)        → query  → GET /lawyers
useLawyer(advocateId)           → query  → GET /lawyers/:advocateId
```

---

### `useEnquiries` — `src/hooks/useEnquiries.ts`
```ts
useEnquiries(filters)           → query  → GET /enquiries
submitEnquiry(data)             → mutation → POST /enquiries
updateEnquiryStatus(id, status) → mutation → PUT /enquiries/:id
```

---

### `useNotifications` — `src/hooks/useNotifications.ts`
```ts
useNotifications(filters)       → query  → GET /notifications
markRead(notificationId)        → mutation → PUT /notifications/:id/read
markAllRead()                   → mutation → PUT /notifications/read-all
useUnreadCount()                → query  → GET /notifications?unread=true (returns count)
```

---

## Global State (Zustand)

### `authStore` — `src/store/authStore.ts`
```ts
user: User | null
role: 'advocate' | 'client' | 'admin' | null
isAuthenticated: boolean
accessToken: string | null

setUser(user)
setRole(role)
setAccessToken(token)
clearAuth()
```

---

### `appStore` — `src/store/appStore.ts`
```ts
language: string                // 'en' | 'hi' | 'ta' | ...
notificationPreferences: {
  hearingReminders: boolean
  caseAssigned: boolean
  enquiryAlerts: boolean
}
unreadNotificationCount: number

setLanguage(lang)
setNotificationPreferences(prefs)
setUnreadCount(count)
```

---

## Push Notifications (FCM)

### Setup flow
1. On app launch after login → request push notification permission
2. Get FCM token via `firebase/messaging`
3. Register token with backend → `POST /fcm/token`
4. On logout → delete token → `DELETE /fcm/token`

### Foreground notification handling
```ts
// src/services/fcmService.ts
messaging().onMessage(async remoteMessage => {
  // show in-app banner using Snitch Toast / Alert component
  // increment unreadNotificationCount in appStore
})
```

### Background / killed state
```ts
messaging().setBackgroundMessageHandler(async remoteMessage => {
  // handled by OS — shown as system notification
})
```

### Notification tap (deep link)
```ts
// On notification tap → parse remoteMessage.data
// data.type === 'hearing_reminder' → navigate to CaseDetailScreen
// data.type === 'case_assigned'    → navigate to ClientDashboardScreen
// data.type === 'enquiry'          → navigate to EnquiriesScreen
// data.type === 'profile_approved' → navigate to AdvocateProfileScreen
```

---

## API Client Setup

### `src/services/api.ts`
```ts
// Axios instance with:
// - baseURL from constants
// - request interceptor: attach access_token from authStore
// - response interceptor: on 401 → attempt token refresh → retry original request
//                         on refresh fail → clearAuth() → navigate to AuthNavigator
```

---

## Key Libraries

| Purpose | Library |
|---|---|
| Navigation | `@react-navigation/native` v6 |
| Bottom tabs | `@react-navigation/bottom-tabs` |
| Stack navigator | `@react-navigation/native-stack` |
| Server state | `@tanstack/react-query` |
| Global state | `zustand` |
| HTTP client | `axios` |
| Secure storage | `react-native-keychain` |
| Push notifications | `@react-native-firebase/messaging` |
| PDF viewer | `react-native-pdf` |
| Image picker | `expo-image-picker` |
| Date picker | `@react-native-community/datetimepicker` |
| Internationalisation | `i18next` + `react-i18next` |
| Form validation | `zod` |
| PDF generation | `react-native-html-to-pdf` |
