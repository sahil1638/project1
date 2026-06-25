import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://labelb2b.com';
  
  const routes = [
    '',
    '/login',
    '/register',
    '/forgot-password',
    '/reset-password',
    '/pending-approval',
    '/customer/products',
    '/customer/orders',
    '/customer/custom-order',
    '/customer/cart',
    '/customer/profile',
    '/admin/dashboard',
    '/admin/users',
    '/admin/customers',
    '/admin/products',
    '/admin/orders',
    '/admin/stock',
    '/admin/masters',
    '/admin/reports/products',
    '/admin/reports/customers',
    '/admin/reports/orders',
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'daily',
    priority: route === '' ? 1.0 : 0.8,
  }));
}
