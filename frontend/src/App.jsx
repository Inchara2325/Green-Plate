import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import Admin from "./pages/Admin";
import Compost from "./pages/Compost";
import Donor from "./pages/Donor";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Receiver from "./pages/Receiver";
import Register from "./pages/Register";
import Volunteer from "./pages/Volunteer";
import "./App.css";

const pages = {
  "/": Home,
  "/login": Login,
  "/register": Register,
  "/compost": Compost,
  "/donor": Donor,
  "/receiver": Receiver,
  "/volunteer": Volunteer,
  "/admin": Admin,
};

export default function App() {
  const Page = pages[window.location.pathname] || Home;

  return (
    <div className="app-shell">
      <Navbar />
      <main className="main-content">
        <Page />
      </main>
      <Footer />
    </div>
  );
}
