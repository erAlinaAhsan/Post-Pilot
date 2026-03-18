import { createRouter, createWebHistory } from "vue-router";

const routes = [
  {
    path: "/login",
    name: "Login",
    component: () => import("../pages/Login.vue"),
    meta: { guest: true },
  },
  {
    path: "/register",
    name: "Register",
    component: () => import("../pages/Register.vue"),
    meta: { guest: true },
  },
  {
    path: "/",
    component: () => import("../layouts/AppLayout.vue"),
    meta: { auth: true },
    children: [
      { path: "", name: "Dashboard", component: () => import("../pages/Dashboard.vue") },
      { path: "generate", name: "Generate", component: () => import("../pages/GeneratePost.vue") },
      { path: "posts", name: "Posts", component: () => import("../pages/Posts.vue") },
      { path: "scheduled", name: "Scheduled", component: () => import("../pages/ScheduledPosts.vue") },
      { path: "analytics", name: "Analytics", component: () => import("../pages/Analytics.vue") },
      { path: "settings", name: "Settings", component: () => import("../pages/Settings.vue") },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to) => {
  const token = localStorage.getItem("token");
  if (to.meta.auth && !token) return { name: "Login" };
  if (to.meta.guest && token) return { name: "Dashboard" };
});

export default router;
