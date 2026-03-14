import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect, useState } from "react";

import { AppLayout } from "@/components/layout/AppLayout";
import { MaintenanceGuard } from "@/components/layout/MaintenanceGuard";

import Landing from "@/pages/Landing";
import Home from "@/pages/Home";
import AnimeDetail from "@/pages/AnimeDetail";
import Anime from "@/pages/Anime";
import MyList from "@/pages/MyList";
import Profile from "@/pages/Profile";
import Donate from "@/pages/Donate";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Admin from "@/pages/Admin";
import SearchResults from "@/pages/SearchResults";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function HomeOrLanding() {
  const [, setLocation] = useLocation();
  const [show, setShow] = useState<"loading" | "landing" | "home">("loading");

  useEffect(() => {
    const seen = sessionStorage.getItem("tf_landing_seen");
    if (!seen) {
      setShow("landing");
    } else {
      setShow("home");
    }
  }, []);

  if (show === "loading") return null;
  if (show === "landing") return <Landing />;
  return <AppLayout><Home /></AppLayout>;
}

function Router() {
  const [location] = useLocation();

  return (
    <Switch>
      {/* Landing explicit path */}
      <Route path="/landing" component={Landing} />

      {/* Admin Route — no layout, no maintenance guard */}
      <Route path="/admin" component={Admin} />

      {/* Main app routes */}
      <Route path="/(.*)">
        <MaintenanceGuard>
          <Switch>
            <Route path="/">
              <HomeOrLanding />
            </Route>
            <Route path="/home">
              <AppLayout><Home /></AppLayout>
            </Route>
            <Route path="/search">
              <AppLayout><SearchResults /></AppLayout>
            </Route>
            <Route path="/anime">
              <AppLayout><Anime /></AppLayout>
            </Route>
            <Route path="/anime/:id">
              {(params) => <AppLayout><AnimeDetail /></AppLayout>}
            </Route>
            <Route path="/mylist">
              <AppLayout><MyList /></AppLayout>
            </Route>
            <Route path="/profile">
              <AppLayout><Profile /></AppLayout>
            </Route>
            <Route path="/donate">
              <AppLayout><Donate /></AppLayout>
            </Route>
            <Route path="/login">
              <AppLayout><Login /></AppLayout>
            </Route>
            <Route path="/register">
              <AppLayout><Register /></AppLayout>
            </Route>
            <Route>
              <AppLayout><NotFound /></AppLayout>
            </Route>
          </Switch>
        </MaintenanceGuard>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
