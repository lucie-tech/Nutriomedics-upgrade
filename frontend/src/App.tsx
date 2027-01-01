import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ApiStatusProvider } from './context/ApiStatusContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { AdminLayout } from './layouts/AdminLayout';
import { PublicLayout } from './layouts/PublicLayout';
import { AdminContactsPage } from './pages/admin/AdminContactsPage';
import { CrudManager } from './pages/admin/CrudManager';
import { DashboardPage } from './pages/admin/DashboardPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { LoginPage } from './pages/auth/LoginPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';
import { AboutPage } from './pages/public/AboutPage';
import { BlogPage } from './pages/public/BlogPage';
import { ContactPage } from './pages/public/ContactPage';
import { HomePage } from './pages/public/HomePage';
import { PartnershipsPage } from './pages/public/PartnershipsPage';
import { ProductsPage } from './pages/public/ProductsPage';
import { ResearchPage } from './pages/public/ResearchPage';
import { ServicesPage } from './pages/public/ServicesPage';

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <>{children}</> : <Navigate to="/admin/login" replace />;
}

export function App() {
  return (
    <ApiStatusProvider>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Public site */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/products" element={<ProductsPage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/research" element={<ResearchPage />} />
                <Route path="/partnerships" element={<PartnershipsPage />} />
                <Route path="/blog" element={<BlogPage />} />
                <Route path="/contact" element={<ContactPage />} />
              </Route>

              {/* Auth */}
              <Route path="/admin/login" element={<LoginPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />

              {/* Admin portal */}
              <Route
                path="/admin"
                element={
                  <RequireAuth>
                    <AdminLayout />
                  </RequireAuth>
                }
              >
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<DashboardPage />} />
                <Route path="contact" element={<AdminContactsPage />} />
                <Route
                  path="products"
                  element={
                    <CrudManager
                      title="Products"
                      subtitle="Use Cloudinary/HTTPS image URLs (local disk uploads are disabled)."
                      endpoint="/api/products"
                      columns={[
                        { key: 'name', label: 'Name' },
                        { key: 'category', label: 'Category' },
                        { key: 'status', label: 'Status' },
                        { key: 'featured', label: 'Featured' },
                      ]}
                      fields={[
                        { name: 'name', label: 'Name', required: true },
                        { name: 'category', label: 'Category', required: true },
                        { name: 'tagline', label: 'Tagline' },
                        { name: 'slug', label: 'Slug' },
                        { name: 'description', label: 'Description', type: 'textarea', required: true },
                        { name: 'clinicalBenefits', label: 'Clinical Benefits', type: 'textarea' },
                        { name: 'imageUrl', label: 'Image URL (Cloudinary)', placeholder: 'https://res.cloudinary.com/...' },
                        { name: 'status', label: 'Status', type: 'select', options: ['active', 'inactive', 'draft'], defaultValue: 'active' },
                        { name: 'featured', label: 'Featured product', type: 'checkbox', defaultValue: false },
                      ]}
                    />
                  }
                />
                <Route
                  path="hero-slides"
                  element={
                    <CrudManager
                      title="Hero Slides"
                      subtitle="Use Cloudinary/HTTPS image URLs."
                      endpoint="/api/hero-slides"
                      columns={[
                        { key: 'tag', label: 'Tag' },
                        { key: 'title', label: 'Title' },
                        { key: 'displayOrder', label: 'Order' },
                        { key: 'isActive', label: 'Active' },
                      ]}
                      fields={[
                        { name: 'tag', label: 'Tag', required: true },
                        { name: 'title', label: 'Title', required: true },
                        { name: 'description', label: 'Description', type: 'textarea', required: true },
                        { name: 'imageUrl', label: 'Image URL (Cloudinary)', placeholder: 'https://res.cloudinary.com/...' },
                        { name: 'displayOrder', label: 'Display Order', type: 'number', defaultValue: 0 },
                        { name: 'isActive', label: 'Active', type: 'checkbox', defaultValue: true },
                      ]}
                    />
                  }
                />
                <Route
                  path="services"
                  element={
                    <CrudManager
                      title="Services"
                      endpoint="/api/services"
                      columns={[
                        { key: 'title', label: 'Title' },
                        { key: 'displayOrder', label: 'Order' },
                        { key: 'isActive', label: 'Active' },
                      ]}
                      fields={[
                        { name: 'title', label: 'Title', required: true },
                        { name: 'slug', label: 'Slug' },
                        { name: 'iconKey', label: 'Icon Key' },
                        { name: 'description', label: 'Description', type: 'textarea', required: true },
                        { name: 'displayOrder', label: 'Display Order', type: 'number', defaultValue: 0 },
                        { name: 'isActive', label: 'Active', type: 'checkbox', defaultValue: true },
                      ]}
                    />
                  }
                />
                <Route
                  path="research"
                  element={
                    <CrudManager
                      title="Research Areas"
                      endpoint="/api/research"
                      columns={[
                        { key: 'title', label: 'Title' },
                        { key: 'focusTag', label: 'Focus Tag' },
                        { key: 'isActive', label: 'Active' },
                      ]}
                      fields={[
                        { name: 'title', label: 'Title', required: true },
                        { name: 'focusTag', label: 'Focus Tag' },
                        { name: 'description', label: 'Description', type: 'textarea', required: true },
                        { name: 'displayOrder', label: 'Display Order', type: 'number', defaultValue: 0 },
                        { name: 'isActive', label: 'Active', type: 'checkbox', defaultValue: true },
                      ]}
                    />
                  }
                />
                <Route
                  path="partners"
                  element={
                    <CrudManager
                      title="Partnerships"
                      endpoint="/api/partnerships"
                      columns={[
                        { key: 'organizationName', label: 'Organization' },
                        { key: 'partnerType', label: 'Type' },
                        { key: 'isActive', label: 'Active' },
                      ]}
                      fields={[
                        { name: 'organizationName', label: 'Organization Name', required: true },
                        { name: 'partnerType', label: 'Partner Type' },
                        { name: 'description', label: 'Description', type: 'textarea', required: true },
                        { name: 'logoUrl', label: 'Logo URL (Cloudinary)' },
                        { name: 'websiteUrl', label: 'Website URL' },
                        { name: 'displayOrder', label: 'Display Order', type: 'number', defaultValue: 0 },
                        { name: 'isActive', label: 'Active', type: 'checkbox', defaultValue: true },
                      ]}
                    />
                  }
                />
                <Route
                  path="blogs"
                  element={
                    <CrudManager
                      title="Blog Posts"
                      endpoint="/api/blog/posts"
                      listEndpoint="/api/blog/posts/all"
                      columns={[
                        { key: 'title', label: 'Title' },
                        { key: 'status', label: 'Status' },
                        { key: 'documentName', label: 'Document' },
                      ]}
                      fields={[
                        { name: 'title', label: 'Title', required: true },
                        { name: 'content', label: 'Content', type: 'textarea', required: true },
                        { name: 'status', label: 'Status', type: 'select', options: ['published', 'draft'], defaultValue: 'published' },
                        { name: 'imageUrl', label: 'Image URL (Cloudinary)' },
                        { name: 'documentUrl', label: 'Document URL' },
                        { name: 'documentName', label: 'Document Name' },
                      ]}
                    />
                  }
                />
                <Route
                  path="faqs"
                  element={
                    <CrudManager
                      title="FAQs"
                      endpoint="/api/faqs"
                      columns={[
                        { key: 'question', label: 'Question' },
                        { key: 'category', label: 'Category' },
                        { key: 'isActive', label: 'Active' },
                      ]}
                      fields={[
                        { name: 'question', label: 'Question', required: true },
                        { name: 'answer', label: 'Answer', type: 'textarea', required: true },
                        { name: 'additionalInfo', label: 'Additional Info', type: 'textarea' },
                        { name: 'category', label: 'Category', defaultValue: 'General' },
                        { name: 'displayOrder', label: 'Display Order', type: 'number', defaultValue: 0 },
                        { name: 'isActive', label: 'Active', type: 'checkbox', defaultValue: true },
                      ]}
                    />
                  }
                />
                <Route
                  path="users"
                  element={
                    <CrudManager
                      title="Users"
                      subtitle="Passwords are write-only and hashed with BCrypt."
                      endpoint="/api/users"
                      columns={[
                        { key: 'name', label: 'Name' },
                        { key: 'email', label: 'Email' },
                        { key: 'role', label: 'Role' },
                      ]}
                      fields={[
                        { name: 'name', label: 'Name', required: true },
                        { name: 'email', label: 'Email', type: 'email', required: true },
                        { name: 'role', label: 'Role', type: 'select', options: ['admin', 'user'], defaultValue: 'admin' },
                        { name: 'password', label: 'Password (leave blank to keep when editing)', type: 'password', required: true },
                      ]}
                    />
                  }
                />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </ApiStatusProvider>
  );
}
export default App;
