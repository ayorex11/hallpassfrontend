import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const LandingView = () => import('../views/LandingView.vue')
const LoginView = () => import('../views/auth/LoginView.vue')
const RegisterView = () => import('../views/auth/RegisterView.vue')
const HomeView = () => import('../views/student/HomeView.vue')
const HostelDetailView = () => import('../views/student/HostelDetailView.vue')
const RoomView = () => import('../views/student/RoomView.vue')
const BookingFlowView = () => import('../views/student/BookingFlowView.vue')
const HoldView = () => import('../views/student/HoldView.vue')
const MyBookingsView = () => import('../views/student/MyBookingsView.vue')
const ReceiptView = () => import('../views/student/ReceiptView.vue')
const ProfileView = () => import('../views/student/ProfileView.vue')
const PorterDashboardView = () => import('../views/porter/PorterDashboardView.vue')
const VerifyView = () => import('../views/porter/VerifyView.vue')
const AdminDashboardView = () => import('../views/admin/AdminDashboardView.vue')
const PaymentCallbackView = () => import('../views/PaymentCallbackView.vue')
const NotFoundView = () => import('../views/NotFoundView.vue')

const routes = [
  { path: '/', name: 'landing', component: LandingView },
  { path: '/login', name: 'login', component: LoginView, meta: { guest: true } },
  { path: '/register', name: 'register', component: RegisterView, meta: { guest: true } },
  { path: '/home', name: 'home', component: HomeView, meta: { requiresAuth: true, role: 'student' } },
  { path: '/profile', name: 'profile', component: ProfileView, meta: { requiresAuth: true, role: 'student' } },
  { path: '/hostels/:id', name: 'hostel-detail', component: HostelDetailView, meta: { requiresAuth: true, role: 'student' } },
  { path: '/rooms/:id', name: 'room', component: RoomView, meta: { requiresAuth: true, role: 'student' } },
  { path: '/book/:roomId', name: 'booking-flow', component: BookingFlowView, meta: { requiresAuth: true, role: 'student' } },
  { path: '/hold/:holdCode', name: 'hold', component: HoldView, meta: { requiresAuth: true, role: 'student' } },
  { path: '/my-bookings', name: 'my-bookings', component: MyBookingsView, meta: { requiresAuth: true, role: 'student' } },
  { path: '/receipt/:ref', name: 'receipt', component: ReceiptView, meta: { requiresAuth: true, role: 'student' } },
  { path: '/admin', name: 'admin-dashboard', component: AdminDashboardView, meta: { requiresAuth: true, role: 'admin' } },
  { path: '/porter', name: 'porter-dashboard', component: PorterDashboardView, meta: { requiresAuth: true, role: 'porter' } },
  { path: '/porter/verify', name: 'porter-verify', component: VerifyView, meta: { requiresAuth: true, role: 'porter' } },
  { path: '/payment/callback', name: 'payment-callback', component: PaymentCallbackView },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

router.beforeEach(async (to, _from, next) => {
  const auth = useAuthStore()

  if (auth.accessToken && !auth.user) {
    try {
      await auth.fetchMe()
    } catch {
      /* use token role if any */
    }
  }

  if (to.meta.guest && auth.isAuthenticated) {
    return next(auth.getHomeRoute())
  }

  if (to.name === 'landing' && auth.isAuthenticated) {
    return next(auth.getHomeRoute())
  }

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return next({ path: '/login', query: { redirect: to.fullPath } })
  }

  if (to.meta.role && auth.role && to.meta.role !== auth.role) {
    return next(auth.getHomeRoute())
  }

  next()
})

export default router
