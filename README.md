# Project Tracker

เว็บติดตามโปรเจกต์ของทีม: Dashboard, Projects, Timeline และ Maintenance

React 19 + Vite + Tailwind CSS 4, ข้อมูลอยู่ใน Cloud Firestore, ล็อกอินด้วย Firebase Auth, โฮสต์บน Firebase Hosting (`project-tracker-bf70c`)

## เริ่มใช้งาน

```bash
npm install
npm run dev            # ต่อฐานข้อมูลจริง
npm run build
```

ทดลองโดยไม่แตะข้อมูลจริง (ต้องมี Java 25 ขึ้นไป): เปิด `npm run emulators` แล้วรัน `npm run dev:emulator` อีกหน้าต่าง

## ผู้ใช้และสิทธิ์

ผู้ใช้ต้องมีครบ 2 อย่างถึงจะเข้าได้

1. บัญชีใน Firebase Console > Authentication > Users
2. เอกสารใน Firestore ที่ `members/{User UID}` (ข้างในใส่ฟิลด์ `name` ก็พอ)

ลบเอกสาร `members/{User UID}` เพื่อถอนสิทธิ์ เพิ่มหรือลบสมาชิกได้จาก Console เท่านั้น

## ติดตั้งครั้งแรก

1. Authentication > Sign-in method: เปิด Email/Password
2. สร้างผู้ใช้และเอกสาร `members` ตามหัวข้อด้านบน
3. `npx firebase login` แล้ว `npm run deploy:hosting`
4. ลองล็อกอินให้ผ่านก่อน แล้วจึง `npm run deploy:rules`

## โครงสร้างข้อมูล

| Path | ฟิลด์ |
| --- | --- |
| `projects/{id}` | name, description, product, owner, status, brdDate, uatStartDate, uatEndDate (`YYYY-MM-DD`), createdAt, updatedAt |
| `projects/{id}/comments/{id}` | text, author, createdAt |
| `settings/main` | owners[], products[], statuses[{label, color}] |
| `members/{uid}` | name |

## โครงสร้างโค้ด

- `src/pages` หน้าต่างๆ
- `src/components` ชิ้นส่วนที่ใช้ร่วมกัน รวมถึง `LoginGate`
- `src/hooks` อ่าน/เขียน Firestore แบบ real-time
- `firestore.rules` กฎสิทธิ์การเข้าถึงข้อมูล
