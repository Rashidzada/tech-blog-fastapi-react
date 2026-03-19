import { createBrowserRouter } from 'react-router-dom'

import { AdminLayout } from '@/layouts/AdminLayout'
import { MainLayout } from '@/layouts/MainLayout'
import { AboutPage } from '@/pages/AboutPage'
import { BlogDetailPage } from '@/pages/BlogDetailPage'
import { BlogListPage } from '@/pages/BlogListPage'
import { ContactPage } from '@/pages/ContactPage'
import { HomePage } from '@/pages/HomePage'
import { LoginPage } from '@/pages/LoginPage'
import { ProfilePage } from '@/pages/ProfilePage'
import { RegisterPage } from '@/pages/RegisterPage'
import { AdminAboutPage } from '@/pages/admin/AdminAboutPage'
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage'
import { AdminMessagesPage } from '@/pages/admin/AdminMessagesPage'
import { AdminModerationPage } from '@/pages/admin/AdminModerationPage'
import { AdminPostsPage } from '@/pages/admin/AdminPostsPage'
import { AdminTaxonomyPage } from '@/pages/admin/AdminTaxonomyPage'
import { AdminUsersPage } from '@/pages/admin/AdminUsersPage'
import { ProtectedRoute } from '@/routes/ProtectedRoute'

export const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/blog', element: <BlogListPage /> },
      { path: '/blog/:slug', element: <BlogDetailPage /> },
      { path: '/about', element: <AboutPage /> },
      { path: '/contact', element: <ContactPage /> },
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
      {
        element: <ProtectedRoute />,
        children: [{ path: '/profile', element: <ProfilePage /> }],
      },
    ],
  },
  {
    element: <ProtectedRoute adminOnly />,
    children: [
      {
        path: '/admin',
        element: <AdminLayout />,
        children: [
          { index: true, element: <AdminDashboardPage /> },
          { path: 'users', element: <AdminUsersPage /> },
          { path: 'posts', element: <AdminPostsPage /> },
          { path: 'taxonomy', element: <AdminTaxonomyPage /> },
          { path: 'moderation', element: <AdminModerationPage /> },
          { path: 'messages', element: <AdminMessagesPage /> },
          { path: 'about', element: <AdminAboutPage /> },
        ],
      },
    ],
  },
])
