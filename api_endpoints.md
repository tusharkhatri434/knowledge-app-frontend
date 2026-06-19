# Legal Case Management App — API Endpoints

> **Base URL:** `https://api.yourdomain.com/v1`
> **Auth:** All protected routes require `Authorization: Bearer <access_token>` header
> **Database:** MongoDB (Mongoose ODM)
> **Stack:** Node.js + Express

---

## Collections (MongoDB)

| Collection | Description |
|---|---|
| `users` | All users — advocates, clients, admins |
| `advocate_profiles` | Advocate-specific profile data |
| `cases` | Legal cases created by advocates |
| `hearings` | Hearing dates linked to cases |
| `documents` | Generated PDF document records |
| `enquiries` | Client-to-advocate enquiry submissions |
| `notifications` | In-app notification log |
| `fcm_tokens` | Device push notification tokens |

---

## 1. Authentication

### POST `/auth/send-otp`
Send OTP to a mobile number.

**Auth required:** No

**Request Body:**
```json
{
  "phone": "9876543210",
  "country_code": "+91"
}
```

**Response `200`:**
```json
{
  "success": true,
  "message": "OTP sent successfully",
  "expires_in": 60
}
```

---

### POST `/auth/verify-otp`
Verify OTP and return tokens. Creates user if first login.

**Auth required:** No

**Request Body:**
```json
{
  "phone": "9876543210",
  "country_code": "+91",
  "otp": "482910"
}
```

**Response `200`:**
```json
{
  "success": true,
  "is_new_user": true,
  "access_token": "<jwt>",
  "refresh_token": "<jwt>",
  "user": {
    "_id": "64f1a2b3c4d5e6f7a8b9c0d1",
    "phone": "9876543210",
    "role": null,
    "created_at": "2024-01-15T10:30:00Z"
  }
}
```

---

### POST `/auth/select-role`
Set role on first login. One-time action.

**Auth required:** Yes

**Request Body:**
```json
{
  "role": "advocate"
}
```
> `role` must be `"advocate"` or `"client"`

**Response `200`:**
```json
{
  "success": true,
  "role": "advocate"
}
```

---

### POST `/auth/refresh`
Get a new access token using the refresh token.

**Auth required:** No

**Request Body:**
```json
{
  "refresh_token": "<jwt>"
}
```

**Response `200`:**
```json
{
  "access_token": "<jwt>"
}
```

---

### POST `/auth/logout`
Invalidate the refresh token.

**Auth required:** Yes

**Request Body:**
```json
{
  "refresh_token": "<jwt>"
}
```

**Response `200`:**
```json
{
  "success": true
}
```

---

## 2. Advocate Profile

### POST `/advocate/profile`
Create advocate profile (first time setup).

**Auth required:** Yes — `role: advocate`

**Request Body:**
```json
{
  "name": "Rajesh Kumar",
  "advocate_type": "criminal",
  "practice_areas": ["criminal", "civil"],
  "bar_enrolment_number": "BAR/MH/2015/12345",
  "city": "Mumbai",
  "state": "Maharashtra",
  "years_of_experience": 8,
  "phone": "9876543210",
  "email": "rajesh@example.com"
}
```
> `advocate_type`: `"civil"` | `"criminal"`
> `practice_areas`: array of `"civil"` | `"criminal"` | `"others"`

**Response `201`:**
```json
{
  "success": true,
  "profile": {
    "_id": "64f1a2b3c4d5e6f7a8b9c0d2",
    "user_id": "64f1a2b3c4d5e6f7a8b9c0d1",
    "name": "Rajesh Kumar",
    "advocate_type": "criminal",
    "practice_areas": ["criminal", "civil"],
    "bar_enrolment_number": "BAR/MH/2015/12345",
    "city": "Mumbai",
    "state": "Maharashtra",
    "years_of_experience": 8,
    "is_approved": false,
    "created_at": "2024-01-15T10:30:00Z"
  }
}
```

---

### GET `/advocate/profile`
Get own advocate profile.

**Auth required:** Yes — `role: advocate`

**Response `200`:**
```json
{
  "profile": { ...advocate_profile_object }
}
```

---

### PUT `/advocate/profile`
Update own advocate profile.

**Auth required:** Yes — `role: advocate`

**Request Body:** Any subset of profile fields (partial update supported)
```json
{
  "city": "Pune",
  "years_of_experience": 9,
  "practice_areas": ["criminal", "civil", "others"]
}
```

**Response `200`:**
```json
{
  "success": true,
  "profile": { ...updated_advocate_profile_object }
}
```

---

### POST `/advocate/profile/photo`
Upload profile photo.

**Auth required:** Yes — `role: advocate`

**Request:** `multipart/form-data`
| Field | Type |
|---|---|
| `photo` | File (jpg / png, max 2 MB) |

**Response `200`:**
```json
{
  "success": true,
  "photo_url": "https://cdn.yourdomain.com/photos/64f1a2b3.jpg"
}
```

---

## 3. Cases

### POST `/cases`
Create a new case.

**Auth required:** Yes — `role: advocate`

**Request Body:**
```json
{
  "client_name": "Amit Sharma",
  "client_phone": "9123456780",
  "crn_number": "CRN/MH/2024/001",
  "fir_number": "FIR/001/2024",
  "section_and_act": "IPC 302, IPC 307",
  "victim_name": "Priya Singh",
  "advocate_case_id": "ADV-2024-001",
  "opponent_party": "State of Maharashtra",
  "court_name": "Sessions Court, Mumbai",
  "case_description": "Murder case — bail application pending",
  "status": "active"
}
```
> `status`: `"active"` | `"closed"`

**Response `201`:**
```json
{
  "success": true,
  "case": {
    "_id": "64f1a2b3c4d5e6f7a8b9c0d3",
    "advocate_id": "64f1a2b3c4d5e6f7a8b9c0d1",
    "client_name": "Amit Sharma",
    "crn_number": "CRN/MH/2024/001",
    "status": "active",
    "created_at": "2024-01-15T10:30:00Z"
  }
}
```

---

### GET `/cases`
Get all cases for the logged-in advocate.

**Auth required:** Yes — `role: advocate`

**Query Params:**
| Param | Type | Description |
|---|---|---|
| `status` | string | Filter by `active` or `closed` |
| `search` | string | Search by client name, CRN, court |
| `page` | number | Page number (default: 1) |
| `limit` | number | Results per page (default: 20) |

**Response `200`:**
```json
{
  "cases": [ ...case_objects ],
  "total": 42,
  "page": 1,
  "pages": 3
}
```

---

### GET `/cases/:caseId`
Get single case detail.

**Auth required:** Yes — `role: advocate` (own cases) or `role: client` (assigned cases)

**Response `200`:**
```json
{
  "case": {
    "_id": "64f1a2b3c4d5e6f7a8b9c0d3",
    "advocate_id": "...",
    "client_ids": ["..."],
    "collaborator_ids": ["..."],
    "crn_number": "CRN/MH/2024/001",
    "fir_number": "FIR/001/2024",
    "section_and_act": "IPC 302",
    "victim_name": "Priya Singh",
    "advocate_case_id": "ADV-2024-001",
    "opponent_party": "State of Maharashtra",
    "court_name": "Sessions Court, Mumbai",
    "case_description": "...",
    "status": "active",
    "created_at": "2024-01-15T10:30:00Z",
    "updated_at": "2024-01-20T09:00:00Z"
  }
}
```

---

### PUT `/cases/:caseId`
Update case fields.

**Auth required:** Yes — `role: advocate` (case owner only)

**Request Body:** Any subset of case fields
```json
{
  "status": "closed",
  "case_description": "Updated notes after verdict"
}
```

**Response `200`:**
```json
{
  "success": true,
  "case": { ...updated_case_object }
}
```

---

### DELETE `/cases/:caseId`
Delete a case (soft delete — marks as deleted, not removed from DB).

**Auth required:** Yes — `role: advocate` (case owner only)

**Response `200`:**
```json
{
  "success": true
}
```

---

### POST `/cases/:caseId/assign`
Assign case to a client by phone or email.

**Auth required:** Yes — `role: advocate`

**Request Body:**
```json
{
  "phone": "9123456780"
}
```
> Either `phone` or `email` required. If client is not registered, an SMS invite is sent.

**Response `200`:**
```json
{
  "success": true,
  "client_registered": true,
  "client_id": "64f1a2b3c4d5e6f7a8b9c0d4"
}
```

---

### DELETE `/cases/:caseId/assign/:clientId`
Remove a client from a case.

**Auth required:** Yes — `role: advocate` (case owner only)

**Response `200`:**
```json
{
  "success": true
}
```

---

## 4. Hearings

### POST `/cases/:caseId/hearings`
Add a hearing date to a case.

**Auth required:** Yes — `role: advocate`

**Request Body:**
```json
{
  "date": "2024-03-15T10:00:00Z",
  "status": "scheduled",
  "notes": "Bail application hearing"
}
```
> `status`: `"scheduled"` | `"completed"` | `"adjourned"`

**Response `201`:**
```json
{
  "success": true,
  "hearing": {
    "_id": "64f1a2b3c4d5e6f7a8b9c0d5",
    "case_id": "64f1a2b3c4d5e6f7a8b9c0d3",
    "date": "2024-03-15T10:00:00Z",
    "status": "scheduled",
    "notes": "Bail application hearing",
    "created_at": "2024-01-15T10:30:00Z"
  }
}
```

---

### GET `/cases/:caseId/hearings`
Get all hearings for a case in chronological order.

**Auth required:** Yes — `role: advocate` (own case) or `role: client` (assigned case)

**Response `200`:**
```json
{
  "hearings": [ ...hearing_objects ]
}
```

---

### PUT `/hearings/:hearingId`
Update a hearing.

**Auth required:** Yes — `role: advocate`

**Request Body:**
```json
{
  "date": "2024-03-20T10:00:00Z",
  "status": "adjourned",
  "notes": "Adjourned to next month — judge unavailable"
}
```

**Response `200`:**
```json
{
  "success": true,
  "hearing": { ...updated_hearing_object }
}
```

---

### DELETE `/hearings/:hearingId`
Delete a hearing.

**Auth required:** Yes — `role: advocate`

**Response `200`:**
```json
{
  "success": true
}
```

---

## 5. Collaboration

### POST `/cases/:caseId/collaborators`
Add a registered advocate as a collaborator on a case.

**Auth required:** Yes — `role: advocate` (case owner only)

**Request Body:**
```json
{
  "advocate_phone": "9988776655"
}
```

**Response `200`:**
```json
{
  "success": true,
  "collaborator": {
    "_id": "64f1a2b3c4d5e6f7a8b9c0d6",
    "name": "Sunita Rao",
    "city": "Bengaluru"
  }
}
```

---

### GET `/cases/:caseId/collaborators`
List all collaborators on a case.

**Auth required:** Yes — `role: advocate`

**Response `200`:**
```json
{
  "collaborators": [ ...advocate_profile_objects ]
}
```

---

### DELETE `/cases/:caseId/collaborators/:advocateId`
Remove a collaborator from a case.

**Auth required:** Yes — `role: advocate` (case owner only)

**Response `200`:**
```json
{
  "success": true
}
```

---

### POST `/cases/:caseId/notes`
Post a shared note on a case (visible to all collaborators).

**Auth required:** Yes — `role: advocate` (owner or collaborator)

**Request Body:**
```json
{
  "note": "Client confirmed bail surety arrangement for next hearing"
}
```

**Response `201`:**
```json
{
  "success": true,
  "note": {
    "_id": "...",
    "case_id": "...",
    "author_id": "...",
    "author_name": "Rajesh Kumar",
    "note": "Client confirmed bail surety arrangement for next hearing",
    "created_at": "2024-01-15T10:30:00Z"
  }
}
```

---

### GET `/cases/:caseId/notes`
Get all shared notes for a case.

**Auth required:** Yes — `role: advocate` (owner or collaborator)

**Response `200`:**
```json
{
  "notes": [ ...note_objects ]
}
```

---

## 6. Documents

### POST `/cases/:caseId/documents/generate`
Generate a legal document PDF for a case.

**Auth required:** Yes — `role: advocate`

**Request Body:**
```json
{
  "template": "gate_pass"
}
```
> `template`: `"gate_pass"` | `"exemption"` | `"summoning"`

**Response `201`:**
```json
{
  "success": true,
  "document": {
    "_id": "64f1a2b3c4d5e6f7a8b9c0d7",
    "case_id": "64f1a2b3c4d5e6f7a8b9c0d3",
    "template": "gate_pass",
    "file_url": "https://cdn.yourdomain.com/docs/gate_pass_001.pdf",
    "generated_at": "2024-01-15T10:30:00Z"
  }
}
```

---

### GET `/cases/:caseId/documents`
List all documents generated for a case.

**Auth required:** Yes — `role: advocate` (own case) or `role: client` (assigned case)

**Response `200`:**
```json
{
  "documents": [ ...document_objects ]
}
```

---

### GET `/documents/:documentId/download`
Get a signed download URL for a document.

**Auth required:** Yes — `role: advocate` or `role: client` (if assigned to case)

**Response `200`:**
```json
{
  "download_url": "https://cdn.yourdomain.com/docs/gate_pass_001.pdf?token=...",
  "expires_in": 300
}
```

---

## 7. Client

### GET `/client/cases`
Get all cases assigned to the logged-in client.

**Auth required:** Yes — `role: client`

**Response `200`:**
```json
{
  "cases": [
    {
      "_id": "...",
      "crn_number": "CRN/MH/2024/001",
      "court_name": "Sessions Court, Mumbai",
      "status": "active",
      "next_hearing": "2024-03-15T10:00:00Z",
      "advocate": {
        "name": "Rajesh Kumar",
        "phone": "9876543210"
      }
    }
  ]
}
```

---

### GET `/client/cases/:caseId`
Get full case detail for a client (read-only).

**Auth required:** Yes — `role: client` (assigned cases only)

**Response `200`:** Same as `GET /cases/:caseId` but without edit metadata

---

## 8. Lawyer Discovery

### GET `/lawyers`
Search advocates across India.

**Auth required:** No (public endpoint)

**Query Params:**
| Param | Type | Description |
|---|---|---|
| `state` | string | Filter by state |
| `city` | string | Filter by city |
| `practice_area` | string | `civil` \| `criminal` \| `others` |
| `search` | string | Search by advocate name |
| `page` | number | Page number (default: 1) |
| `limit` | number | Results per page (default: 20) |

**Response `200`:**
```json
{
  "lawyers": [
    {
      "_id": "...",
      "name": "Rajesh Kumar",
      "photo_url": "https://cdn.yourdomain.com/photos/...",
      "advocate_type": "criminal",
      "practice_areas": ["criminal", "civil"],
      "city": "Mumbai",
      "state": "Maharashtra",
      "years_of_experience": 8,
      "phone": "9876543210",
      "email": "rajesh@example.com"
    }
  ],
  "total": 120,
  "page": 1,
  "pages": 6
}
```

---

### GET `/lawyers/:advocateId`
Get full advocate profile.

**Auth required:** No (public endpoint)

**Response `200`:**
```json
{
  "lawyer": { ...full_advocate_profile_object }
}
```

---

## 9. Enquiries

### POST `/enquiries`
Submit an enquiry to an advocate.

**Auth required:** No (public endpoint — any user can enquire)

**Request Body:**
```json
{
  "advocate_id": "64f1a2b3c4d5e6f7a8b9c0d2",
  "name": "Amit Sharma",
  "phone": "9123456780",
  "message": "I need help with a property dispute in Mumbai"
}
```

**Response `201`:**
```json
{
  "success": true,
  "enquiry_id": "64f1a2b3c4d5e6f7a8b9c0d8"
}
```

---

### GET `/enquiries`
Get all enquiries received by the logged-in advocate.

**Auth required:** Yes — `role: advocate`

**Query Params:**
| Param | Type | Description |
|---|---|---|
| `status` | string | `pending` \| `responded` \| `dismissed` |
| `page` | number | Page number (default: 1) |
| `limit` | number | Results per page (default: 20) |

**Response `200`:**
```json
{
  "enquiries": [
    {
      "_id": "...",
      "name": "Amit Sharma",
      "phone": "9123456780",
      "message": "I need help with a property dispute",
      "status": "pending",
      "created_at": "2024-01-15T10:30:00Z"
    }
  ],
  "total": 14
}
```

---

### PUT `/enquiries/:enquiryId`
Update enquiry status (advocate marks as responded or dismissed).

**Auth required:** Yes — `role: advocate`

**Request Body:**
```json
{
  "status": "responded"
}
```
> `status`: `"pending"` | `"responded"` | `"dismissed"`

**Response `200`:**
```json
{
  "success": true
}
```

---

## 10. Notifications

### GET `/notifications`
Get in-app notifications for the logged-in user.

**Auth required:** Yes

**Query Params:**
| Param | Type | Description |
|---|---|---|
| `unread` | boolean | Return only unread notifications |
| `page` | number | Page number (default: 1) |
| `limit` | number | Results per page (default: 30) |

**Response `200`:**
```json
{
  "notifications": [
    {
      "_id": "...",
      "type": "hearing_reminder",
      "title": "Hearing Tomorrow",
      "body": "Hearing for CRN/MH/2024/001 is scheduled tomorrow at 10:00 AM",
      "case_id": "...",
      "is_read": false,
      "created_at": "2024-03-14T09:00:00Z"
    }
  ],
  "unread_count": 3
}
```

---

### PUT `/notifications/:notificationId/read`
Mark a single notification as read.

**Auth required:** Yes

**Response `200`:**
```json
{
  "success": true
}
```

---

### PUT `/notifications/read-all`
Mark all notifications as read.

**Auth required:** Yes

**Response `200`:**
```json
{
  "success": true
}
```

---

## 11. FCM Tokens

### POST `/fcm/token`
Register or update device FCM token for push notifications.

**Auth required:** Yes

**Request Body:**
```json
{
  "token": "fcm_device_token_string",
  "platform": "android"
}
```
> `platform`: `"android"` | `"ios"`

**Response `200`:**
```json
{
  "success": true
}
```

---

### DELETE `/fcm/token`
Remove FCM token on logout.

**Auth required:** Yes

**Request Body:**
```json
{
  "token": "fcm_device_token_string"
}
```

**Response `200`:**
```json
{
  "success": true
}
```

---

## 12. Admin

> All admin routes require `role: admin` and a separate admin JWT.

### GET `/admin/profiles/pending`
List all advocate profiles pending approval.

**Auth required:** Yes — `role: admin`

**Query Params:**
| Param | Type | Description |
|---|---|---|
| `page` | number | Page number (default: 1) |
| `limit` | number | Results per page (default: 20) |

**Response `200`:**
```json
{
  "profiles": [ ...advocate_profile_objects ],
  "total": 7
}
```

---

### POST `/admin/profiles/:advocateId/approve`
Approve an advocate profile.

**Auth required:** Yes — `role: admin`

**Response `200`:**
```json
{
  "success": true
}
```

---

### POST `/admin/profiles/:advocateId/reject`
Reject an advocate profile with a reason.

**Auth required:** Yes — `role: admin`

**Request Body:**
```json
{
  "reason": "Bar enrolment number could not be verified. Please resubmit with a valid certificate."
}
```

**Response `200`:**
```json
{
  "success": true
}
```

---

### DELETE `/admin/profiles/:advocateId/revoke`
Revoke an already-approved advocate profile.

**Auth required:** Yes — `role: admin`

**Response `200`:**
```json
{
  "success": true
}
```

---

### GET `/admin/users`
List all users on the platform.

**Auth required:** Yes — `role: admin`

**Query Params:**
| Param | Type | Description |
|---|---|---|
| `role` | string | Filter by `advocate` \| `client` |
| `search` | string | Search by name or phone |
| `page` | number | Page number (default: 1) |
| `limit` | number | Results per page (default: 20) |

**Response `200`:**
```json
{
  "users": [ ...user_objects ],
  "total": 3450
}
```

---

### PUT `/admin/users/:userId/deactivate`
Deactivate a user account.

**Auth required:** Yes — `role: admin`

**Response `200`:**
```json
{
  "success": true
}
```

---

### PUT `/admin/users/:userId/reactivate`
Reactivate a deactivated user account.

**Auth required:** Yes — `role: admin`

**Response `200`:**
```json
{
  "success": true
}
```

---

### GET `/admin/stats`
Get platform-wide analytics.

**Auth required:** Yes — `role: admin`

**Response `200`:**
```json
{
  "users": {
    "total": 3450,
    "advocates": 820,
    "clients": 2630,
    "new_this_month": 210
  },
  "cases": {
    "total": 4100,
    "active": 2900,
    "closed": 1200
  },
  "hearings": {
    "scheduled_this_month": 680
  },
  "documents": {
    "generated_total": 1540
  },
  "enquiries": {
    "total": 390,
    "pending": 87
  },
  "approvals": {
    "pending": 7,
    "approved_total": 750,
    "rejected_total": 63
  }
}
```

---

## Error Responses

All endpoints return consistent error shapes:

```json
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Access token is missing or invalid"
  }
}
```

| HTTP Status | Code | Meaning |
|---|---|---|
| `400` | `VALIDATION_ERROR` | Request body failed validation |
| `401` | `UNAUTHORIZED` | Missing or invalid token |
| `403` | `FORBIDDEN` | Valid token but insufficient role/permissions |
| `404` | `NOT_FOUND` | Resource does not exist |
| `409` | `CONFLICT` | Duplicate entry (e.g. phone already registered) |
| `429` | `RATE_LIMITED` | Too many OTP requests |
| `500` | `SERVER_ERROR` | Internal server error |

---

## MongoDB Index Recommendations

```js
// users
db.users.createIndex({ phone: 1 }, { unique: true })
db.users.createIndex({ role: 1 })

// advocate_profiles
db.advocate_profiles.createIndex({ user_id: 1 }, { unique: true })
db.advocate_profiles.createIndex({ state: 1, city: 1 })
db.advocate_profiles.createIndex({ practice_areas: 1 })
db.advocate_profiles.createIndex({ is_approved: 1 })

// cases
db.cases.createIndex({ advocate_id: 1 })
db.cases.createIndex({ client_ids: 1 })
db.cases.createIndex({ collaborator_ids: 1 })
db.cases.createIndex({ status: 1 })
db.cases.createIndex({ crn_number: 1 })

// hearings
db.hearings.createIndex({ case_id: 1 })
db.hearings.createIndex({ date: 1 })

// enquiries
db.enquiries.createIndex({ advocate_id: 1 })
db.enquiries.createIndex({ status: 1 })

// notifications
db.notifications.createIndex({ user_id: 1, is_read: 1 })
db.notifications.createIndex({ created_at: -1 })

// fcm_tokens
db.fcm_tokens.createIndex({ user_id: 1 })
db.fcm_tokens.createIndex({ token: 1 }, { unique: true })
```
