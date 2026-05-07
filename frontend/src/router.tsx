import React from 'react';
import { createRootRoute, createRoute, createRouter } from '@tanstack/react-router';
import Layout from './routes/Layout';
import EnrollPage from './routes/EnrollPage';
import TeachersPage from './routes/TeachersPage';
import StudentsPage from './routes/StudentsPage';
import CoursesPage from './routes/CoursesPage';

const rootRoute = createRootRoute({
  component: () => <Layout />,
});

const enrollRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: EnrollPage,
});

const teachersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/teachers',
  component: TeachersPage,
});

const studentsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/students',
  component: StudentsPage,
});

const coursesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/courses',
  component: CoursesPage,
});

const routeTree = rootRoute.addChildren([enrollRoute, teachersRoute, studentsRoute, coursesRoute]);
export const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
