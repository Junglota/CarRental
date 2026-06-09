import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/client/HomeView.vue'
import { getCurrentCustomer, getCurrentStaff } from '../services/api'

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
      path: '/services',
      alias: '/Services',
      name: 'user-services',
      component: () => import('../views/client/UserServicesView.vue'),
    },
    {
      path: '/location',
      alias: '/Location',
      name: 'user-location',
      component: () => import('../views/client/UserLocationView.vue'),
    },
    {
      path: '/contact',
      alias: '/Contact',
      name: 'user-contact',
      component: () => import('../views/client/UserContactView.vue'),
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
      component: () => import('../views/admin/AdminDashboardView.vue'),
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
      redirect: '/admin/dashboard',
    },
    {
      path: '/admin/settings',
      redirect: '/admin/dashboard',
    },
    {
      path: '/admin/support',
      redirect: '/admin/dashboard',
    },
  ],
})

router.beforeEach(async (to) => {
  const isAdminRoute = to.path.startsWith('/admin')
  const isAdminLogin = to.name === 'admin-login'
  const clientProtectedRoutes = new Set([
    'user-dashboard',
    'user-payments',
    'user-settings',
    'user-support',
  ])

  if (!isAdminRoute || isAdminLogin) {
    if (!clientProtectedRoutes.has(String(to.name))) {
      return true
    }

    try {
      await getCurrentCustomer()
      return true
    } catch {
      return {
        name: 'client-login',
        query: { redirect: to.fullPath },
      }
    }
  }

  try {
    const user = await getCurrentStaff()

    if (to.name === 'admin-employees' && user.role !== 'Admin') {
      return { name: 'admin-dashboard' }
    }

    return true
  } catch {
    return {
      name: 'admin-login',
      query: { redirect: to.fullPath },
    }
  }
})

export default router
