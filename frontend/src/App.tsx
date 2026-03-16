import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { LanguageProvider } from "@/context/LanguageContext";
import PageTransition from "./components/PageTransition";
import Landing from "./pages/Landing";
import Consult from "./pages/Consult";
import Upload from "./pages/Upload";
import Analyzing from "./pages/Analyzing";
import Result from "./pages/Result";
import Appointment from "./pages/Appointment";
import DoctorDashboard from "./pages/DoctorDashboard";
import DoctorCaseReview from "./pages/DoctorCaseReview";
import DoctorMap from "./pages/DoctorMap";
import AshaDashboard from "./pages/AshaDashboard";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <LanguageProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <PageTransition>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/consult" element={<Consult />} />
              <Route path="/upload" element={<Upload />} />
              <Route path="/analyzing" element={<Analyzing />} />
              <Route path="/result" element={<Result />} />
              <Route path="/appointment" element={<Appointment />} />
              <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
              <Route path="/doctor/cases/:id" element={<DoctorCaseReview />} />
              <Route path="/doctor/map" element={<DoctorMap />} />
              <Route path="/asha/dashboard" element={<AshaDashboard />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </PageTransition>
        </BrowserRouter>
      </LanguageProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
