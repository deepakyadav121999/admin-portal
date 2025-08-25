# DocPOC Admin Dashboard

A modern, lightweight admin dashboard built with Next.js, TypeScript, Tailwind CSS, and Heroicons.

## Features

- **Admin Dashboard**: Overview with statistics and quick actions
- **User Management**: View, edit, and manage registered users
- **Clinic Management**: Manage registered clinics and their details
- **Pending Verification**: Review and approve users with pending documents
- **Dark/Light Mode**: Toggle between dark and light themes
- **Responsive Design**: Works on desktop and mobile devices
- **Modern UI**: Built with Heroicons and Tailwind CSS

## Pages

- `/admin` - Main dashboard with overview
- `/admin/users` - Registered users management
- `/admin/clinics` - Registered clinics management  
- `/admin/pending` - Pending verification users

## Components

- `AdminLayout` - Main layout with sidebar and header
- `AdminSidebar` - Navigation sidebar with menu items
- `AdminHeader` - Top header with dark mode toggle and user menu
- `AdminDashboard` - Dashboard overview with stats and actions
- `RegisteredUsers` - Users table with search and filter
- `RegisteredClinics` - Clinics grid view
- `PendingVerification` - Pending users with approval actions

## API Integration

The dashboard integrates with the DocPOC API endpoints:

- `GET /admin/users/pending-documents` - Fetch pending verification users
- `GET /admin/users` - Fetch all registered users
- `GET /admin/clinics` - Fetch all registered clinics

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the development server:
```bash
npm run dev
   ```

3. Navigate to `/admin` to access the dashboard

## Dependencies

- Next.js 15
- React 19
- TypeScript
- Tailwind CSS
- Heroicons
- Headless UI

## Customization

- Update API endpoints in the component files
- Modify the sidebar menu items in `AdminSidebar.tsx`
- Customize the dashboard stats in `AdminDashboard.tsx`
- Adjust styling using Tailwind CSS classes

## Authentication

The dashboard uses the `admin_token` from localStorage for API authentication. Ensure this token is set when accessing admin routes.
