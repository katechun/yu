import { createRouter, createWebHistory, NavigationGuardNext, RouteLocationNormalized } from 'vue-router';
import Login from '@/views/Login.vue';
import Profile from '@/views/Profile.vue';
import CatchNew from '@/views/CatchNew.vue';
import { useAuthStore } from '@/stores/auth';

const Home = { template: '<div>Home</div>' };

const routes = [
  { path: '/', name: 'home', component: Home },
  { path: '/login', name: 'login', component: Login, meta: { public: true } },
  { path: '/profile', name: 'profile', component: Profile, meta: { requiresAuth: true } },
  { path: '/catch/new', name: 'catch-new', component: CatchNew, meta: { requiresAuth: true } },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

function guard(to: RouteLocationNormalized, from: RouteLocationNormalized, next: NavigationGuardNext) {
  const auth = useAuthStore();
  auth.init();

  if (to.meta.requiresAuth) {
    if (!auth.isAuthenticated) {
      const redirect = encodeURIComponent(to.fullPath);
      next({ name: 'login', query: { redirect } });
      return;
    }
  }

  if (to.name === 'login' && auth.isAuthenticated) {
    next({ name: 'home' });
    return;
  }

  next();
}

router.beforeEach(guard);

export default router;
