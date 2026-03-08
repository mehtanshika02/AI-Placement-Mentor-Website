import { createBrowserRouter } from "react-router-dom";
import { Home } from "./pages/home";
import { ResumeAnalyzer } from "./pages/resume-analyzer";
import { ResumeResults } from "./pages/resume-results";
import { Interview } from "./pages/interview";
import { Dashboard } from "./pages/dashboard";
import { ConfidenceCoach } from "./pages/confidence-coach";
import { Privacy } from "./pages/privacy";
import { Terms } from "./pages/terms";
import { Contact } from "./pages/contact";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Home,
  },
  {
    path: "/resume",
    Component: ResumeAnalyzer,
  },
  {
    path: "/resume-results",
    Component: ResumeResults,
  },
  {
    path: "/interview",
    Component: Interview,
  },
  {
    path: "/dashboard",
    Component: Dashboard,
  },
  {
    path: "/confidence",
    Component: ConfidenceCoach,
  },
  {
    path: "/privacy",
    Component: Privacy,
  },
  {
    path: "/terms",
    Component: Terms,
  },
  {
    path: "/contact",
    Component: Contact,
  },
]);
