import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import { useAuth } from '../store/auth';

const Login = () => import('../views/Login.vue');
const Profile = () => import('../views/Profile.vue');
const CatchNew = () => import('../views/CatchNew.vue');
const Feed = () => import('../views/Feed.vue');

const routes: RouteRecordRaw[] = [
  { path: '/', redirect: '/feed' },
  { path: '/login', component: Login },
  { path: '/profile', component: Profile, meta: { requiresAuth: true } },
  { path: '/catch/new', component: CatchNew, meta: { requiresAuth: true } },
  { path: '/feed', component: Feed }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

router.beforeEach((to) => {
  const { isAuthenticated } = useAuth();
  if (to.meta.requiresAuth && !isAuthenticated.value) {
    return { path: '/login', query: { redirect: to.fullPath } };
  }
  return true;
});

export default router;
