import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/client/HomeView.vue'

const adminPlaceholders = {
  dashboard: {
    title: 'Admin Dashboard',
    description: 'Operational overview for rentals, fleet availability, inspection status, and business alerts.',
  },
  vehicleTypes: {
    title: 'Vehicle Types',
    description: 'Manage vehicle type catalog records such as automobile, SUV, cargo van, and truck.',
  },
  brands: {
    title: 'Brands',
    description: 'Manage vehicle brands including Toyota, Honda, Kia, BMW, Mercedes-Benz, and other fleet makers.',
  },
  models: {
    title: 'Models',
    description: 'Manage model records and associate them with brands before assigning vehicles to the fleet.',
  },
  fuelTypes: {
    title: 'Fuel Types',
    description: 'Manage fuel classifications such as gasoline, diesel, natural gas, hybrid, and electric.',
  },
  vehicles: {
    title: 'Vehicles',
    description: 'Manage physical fleet units, plates, VINs, availability, pricing, and operational status.',
  },
  clients: {
    title: 'Clients',
    description: 'Review customer records, license status, rental history, and account category.',
  },
  inspections: {
    title: 'Inspections',
    description: 'Prepare the pre-rental vehicle inspection workflow and damage/fuel validation records.',
  },
  rentals: {
    title: 'Rentals & Returns',
    description: 'Track rental checkout, active contracts, return processing, and vehicle recovery.',
  },
  reports: {
    title: 'Reports & Queries',
    description: 'Query rentals by customer, date, vehicle, status, and export rental reports between dates.',
  },
  settings: {
    title: 'Admin Settings',
    description: 'Configure administrative preferences and system-level options for the RentCar portal.',
  },
  support: {
    title: 'Admin Support',
    description: 'Centralize support resources for fleet administrators and operational escalations.',
  },
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/vehicles',
      name: 'available-vehicles',
      component: () => import('../views/client/AvailableVehiclesView.vue'),
    },
    {
      path: '/reservation',
      name: 'reservation-details',
      component: () => import('../views/client/ReservationDetailsView.vue'),
    },
    {
      path: '/payment',
      name: 'payment-portal',
      component: () => import('../views/client/PaymentPortalView.vue'),
    },
    {
      path: '/dashboard',
      alias: '/Dashboard',
      name: 'user-dashboard',
      component: () => import('../views/client/UserDashboardView.vue'),
    },
    {
      path: '/payments',
      alias: '/Payments',
      name: 'user-payments',
      component: () => import('../views/client/UserPaymentsView.vue'),
    },
    {
      path: '/settings',
      alias: '/Settings',
      name: 'user-settings',
      component: () => import('../views/client/UserSettingsView.vue'),
    },
    {
      path: '/support',
      alias: '/Support',
      name: 'user-support',
      component: () => import('../views/client/UserSupportView.vue'),
    },
    {
      path: '/login',
      name: 'client-login',
      component: () => import('../views/client/LoginView.vue'),
    },
    {
      path: '/register',
      name: 'client-register',
      component: () => import('../views/client/RegisterView.vue'),
    },
    {
      path: '/about',
      name: 'about',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/client/AboutView.vue'),
    },
    {
      path: '/admin',
      redirect: '/admin/dashboard',
    },
    {
      path: '/admin/login',
      name: 'admin-login',
      component: () => import('../views/admin/AdminLoginView.vue'),
    },
    {
      path: '/admin/dashboard',
      name: 'admin-dashboard',
      component: () => import('../views/admin/AdminPlaceholderView.vue'),
      props: { activeSection: 'dashboard', ...adminPlaceholders.dashboard },
    },
    {
      path: '/admin/vehicle-types',
      name: 'admin-vehicle-types',
      component: () => import('../views/admin/AdminVehicleTypesView.vue'),
    },
    {
      path: '/admin/brands',
      name: 'admin-brands',
      component: () => import('../views/admin/AdminBrandsView.vue'),
    },
    {
      path: '/admin/models',
      name: 'admin-models',
      component: () => import('../views/admin/AdminModelsView.vue'),
    },
    {
      path: '/admin/fuel-types',
      name: 'admin-fuel-types',
      component: () => import('../views/admin/AdminFuelTypesView.vue'),
    },
    {
      path: '/admin/vehicles',
      name: 'admin-vehicles',
      component: () => import('../views/admin/AdminVehiclesView.vue'),
    },
    {
      path: '/admin/clients',
      name: 'admin-clients',
      component: () => import('../views/admin/AdminClientsView.vue'),
    },
    {
      path: '/admin/employees',
      name: 'admin-employees',
      component: () => import('../views/admin/AdminEmployeesView.vue'),
    },
    {
      path: '/admin/inspections',
      name: 'admin-inspections',
      component: () => import('../views/admin/AdminInspectionsView.vue'),
    },
    {
      path: '/admin/rentals',
      name: 'admin-rentals',
      component: () => import('../views/admin/AdminRentalsView.vue'),
    },
    {
      path: '/admin/reports',
      name: 'admin-reports',
      component: () => import('../views/admin/AdminPlaceholderView.vue'),
      props: { activeSection: 'reports', ...adminPlaceholders.reports },
    },
    {
      path: '/admin/settings',
      name: 'admin-settings',
      component: () => import('../views/admin/AdminPlaceholderView.vue'),
      props: { activeSection: 'settings', ...adminPlaceholders.settings },
    },
    {
      path: '/admin/support',
      name: 'admin-support',
      component: () => import('../views/admin/AdminPlaceholderView.vue'),
      props: { activeSection: 'support', ...adminPlaceholders.support },
    },
  ],
})

export default router
