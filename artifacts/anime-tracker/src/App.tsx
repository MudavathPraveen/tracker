import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import { AppLayout } from "@/components/layout/AppLayout";
import { MaintenanceGuard } from "@/components/layout/MaintenanceGuard";

import Home from "@/pages/Home";
import AnimeDetail from "@/pages/AnimeDetail";
import MyList from "@/pages/MyList";
import Profile from "@/pages/Profile";
import Donate from "@/pages/Donate";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Admin from "@/pages/Admin";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      {/* Admin Route - No Layout, No Maintenance Guard */}
      <Route path="/admin" component={Admin} />
      
      {/* App Routes - With Layout and Maintenance Guard */}
      <Route path="/(.*)">
        <MaintenanceGuard>
          <AppLayout>
            <Switch>
              <Route path="/" component={Home} />
              <Route path="/anime/:id" component={AnimeDetail} />
              <Route path="/mylist" component={MyList} />
              <Route path="/profile" component={Profile} />
              <Route path="/donate" component={Donate} />
              <Route path="/login" component={Login} />
              <Route path="/register" component={Register} />
              <Route component={NotFound} />
            </Switch>
          </AppLayout>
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
