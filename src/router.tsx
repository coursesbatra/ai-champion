import { createBrowserRouter, Navigate } from "react-router-dom";
import { LessonLayout } from "./layouts/LessonLayout";
import { RootLayout } from "./layouts/RootLayout";
import { CapstonePage } from "./pages/CapstonePage";
import { HomePage } from "./pages/HomePage";
import { InterviewPage } from "./pages/InterviewPage";
import { LessonStepPage } from "./pages/LessonStepPage";
import { MilestonesPage } from "./pages/MilestonesPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ResourcesPage } from "./pages/ResourcesPage";
import { ChapterList } from "./pages/ChapterList";

/**
 * /                          → milestones + all 12 chapters
 * /:phaseId                  → milestones + the two chapters of one milestone
 * /learn/:chapterId             → redirects to the first step
 * /learn/:chapterId/:stepId     → one step of a chapter (what, prerequisites, setup, ...)
 * /capstone, /interview, /milestones, /resources
 */
export const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    errorElement: <NotFoundPage />,
    children: [
      { path: "capstone", element: <CapstonePage /> },
      { path: "interview", element: <InterviewPage /> },
      { path: "milestones", element: <MilestonesPage /> },
      { path: "resources", element: <ResourcesPage /> },
      {
        path: "learn/:chapterId",
        element: <LessonLayout />,
        children: [
          { index: true, element: <Navigate to="what" replace /> },
          { path: ":stepId", element: <LessonStepPage /> },
        ],
      },
      {
        element: <HomePage />,
        children: [
          { index: true, element: <ChapterList /> },
          { path: ":phaseId", element: <ChapterList /> },
        ],
      },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
