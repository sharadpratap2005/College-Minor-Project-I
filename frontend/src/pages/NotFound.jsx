import { Link } from "react-router-dom";
import Logo from "../components/Logo";

export default function NotFound() {
  return (
    <div className="center-screen">
      <Logo />
      <h1 className="nf-code">404</h1>
      <p className="muted">This page does not exist or has moved.</p>
      <Link to="/" className="btn btn-primary">Go to the home page</Link>
    </div>
  );
}
