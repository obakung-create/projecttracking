# Project Tracker

เว็บติดตามโปรเจกต์ของทีม: Dashboard, Projects, Timeline และ Maintenance

React 19 + Vite + Tailwind CSS 4, ข้อมูลอยู่ใน Cloud Firestore (โปรเจกต์ `project-tracker-bf70c`), โฮสต์บน GitHub Pages

## เริ่มใช้งาน

```bash
npm install
npm run dev            # ต่อฐานข้อมูลจริง
npm run build
```

## การเข้าใช้งาน

ทีมใช้รหัสผ่านเดียวร่วมกัน เปลี่ยนได้ที่ `PASSWORD` ใน `src/components/LoginGate.jsx`
รหัสนี้ตรวจในเบราว์เซอร์เท่านั้น ไม่ได้จำกัดสิทธิ์เข้าถึง Firestore

## Deploy

ทุกครั้งที่ push เข้า `main` GitHub Actions จะ build และอัปเดตเว็บให้เอง

https://obakung-create.github.io/projecttracking/

## โครงสร้างข้อมูล

| Path | ฟิลด์ |
| --- | --- |
| `projects/{id}` | name, description, product, owner, status, brdDate, uatStartDate, uatEndDate (`YYYY-MM-DD`), createdAt, updatedAt |
| `projects/{id}/comments/{id}` | text, author, createdAt |
| `settings/main` | owners[], products[], statuses[{label, color}] |

## โครงสร้างโค้ด

- `src/pages` หน้าต่างๆ
- `src/components` ชิ้นส่วนที่ใช้ร่วมกัน รวมถึง `LoginGate`
- `src/hooks` อ่าน/เขียน Firestore แบบ real-time
